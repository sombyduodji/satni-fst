"""NorthEuraLex 0.9 (Dellert ym. 2020, CC BY-SA 4.0): ihmisten tekemiä saksan ja espanjan sanoja (northeuralex.tsv; käyttäjä 26.12.2026).
Espanja tulee sanakirjan käännökseksi vain sanalle, jolla ei ole espanjaa. Saksalle ei ole sanakirjan saraketta: sanat menevät
webin deu_mt-tauluun tasolla 0 (= ihmisen tekemä, ei konekäännös) konekäännöksen tilalle (export_web_data.py).
"""
import csv
import os
import re

FILE = os.path.join(os.path.dirname(os.path.abspath(__file__)), "northeuralex.tsv")


def rows(lang):
    with open(FILE, encoding="utf-8") as f:
        return [r for r in csv.DictReader((line for line in f if not line.startswith("#")), delimiter="\t", quoting=csv.QUOTE_NONE)
                if r["kieli"] == lang]


def german():
    """Ihmisten tekemä saksa: NorthEuraLex, lajien nimet Wikidatasta (lajinimet_wikidata.tsv, uudet_lajit.tsv)."""
    import uudet_lajit
    out = rows("deu")
    with open(os.path.join(os.path.dirname(FILE), "lajinimet_wikidata.tsv"), encoding="utf-8") as f:
        out += [r for r in csv.DictReader((line for line in f if not line.startswith("#")), delimiter="\t", quoting=csv.QUOTE_NONE)
                if r["kieli"] == "deu"]
    for sme, species in uudet_lajit._words().items():
        if uudet_lajit._join(species, "de"):
            out.append({"sme": sme, "pos": "N", "fi": None, "sanat": ", ".join(uudet_lajit._join(species, "de"))})
    return out


def words(text):
    return [x for x in (re.sub(r"\s*\([^)]*\)", "", x).strip().lower() for x in re.split(r"[,;]", text or "")) if x]


def add(entries, by_lemma, new_meaning):
    """Koko tuonti: espanja."""
    n = 0
    for r in rows("spa"):
        key = next((k for k in by_lemma.get(r["sme"], []) if k in entries and k[1] == r["pos"]
                    and r["fi"] in words(", ".join(entries[k]["translations"].get("fin", [])))), None)
        if key is None or entries[key]["translations"].get("spa"):
            continue
        entries[key]["translations"]["spa"] = r["sanat"].split(", ")
        m = new_meaning("spa", r["sanat"].split(", "))
        m["labels"].append("NorthEuraLex")
        entries[key]["meanings"].append(m)
        n += 1
    print(f"  NorthEuraLex: espanja {n} sanalle")


def find(cursor, r):
    """Sanan tunniste: sama sana, sanaluokka ja suomennos."""
    return next((i for i, fi in cursor.execute("SELECT id, finnish_translation FROM dictionary WHERE sme_lemma = ? AND pos = ? ORDER BY id",
                                               (r["sme"], r["pos"])).fetchall() if r["fi"] is None or r["fi"] in words(fi)), None)


def add_to_db(cursor):
    n = 0
    for r in rows("spa"):
        i = find(cursor, r)
        if i is None or cursor.execute("SELECT 1 FROM dictionary WHERE id = ? AND COALESCE(spa_translation, '') <> ''", (i,)).fetchone():
            continue
        cursor.execute("UPDATE dictionary SET spa_translation = ? WHERE id = ?", (r["sanat"], i))
        cursor.execute("INSERT INTO meanings (word_id, lang, nr, translations, explanations, restrictions, labels, geo) "
                       "VALUES (?, 'spa', 1, ?, '', '', 'NorthEuraLex', '')", (i, r["sanat"]))
        n += 1
    print(f"  NorthEuraLex valmiiseen tietokantaan: espanja {n} sanalle")


if __name__ == "__main__":
    import sqlite3
    c = sqlite3.connect(os.path.join(os.path.dirname(FILE), "satni.db"))
    add_to_db(c.cursor())
    c.commit()
