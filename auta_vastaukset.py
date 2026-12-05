"""Auta käännöksissä -vastaukset (auta_vastaukset.tsv): äidinkielisen puhujan suomennokset sanoille, joilta suomennos puuttui.
Lisätään vain, jos sanalla ei vielä ole suomennosta: dictionary.finnish_translation, merkitys (meanings) ja käänteishaku
(reverse_index). Ajetaan tuonnissa ennen fin_forms-vaihetta (import_full_dict.py), jotta suomennosten taivutetut muodot
löytyvät haussa, ja yksinään valmiiseen tietokantaan: python3 auta_vastaukset.py && python3 fin_forms.py"""
import csv
import os
import sqlite3

SCRIPT_DIR = os.path.dirname(os.path.abspath(__file__))
TSV = os.path.join(SCRIPT_DIR, "auta_vastaukset.tsv")


def rows():
    if not os.path.exists(TSV):
        return []
    with open(TSV, encoding="utf-8") as f:
        return list(csv.DictReader((line for line in f if not line.startswith("#")), delimiter="\t"))


def apply(cursor):
    n = 0
    for r in rows():
        terms = [t.strip() for t in r["fi"].split(",") if t.strip()]
        if not terms:
            continue
        for wid, fin in cursor.execute("SELECT id, finnish_translation FROM dictionary WHERE sme_lemma = ? AND pos = ?",
                                       (r["sme"], r["pos"])).fetchall():
            if fin or cursor.execute("SELECT 1 FROM meanings WHERE word_id = ? AND lang = 'fin'", (wid,)).fetchone():
                continue
            cursor.execute("UPDATE dictionary SET finnish_translation = ? WHERE id = ?", (", ".join(terms), wid))
            cursor.execute("INSERT INTO meanings (word_id, lang, nr, translations, explanations, restrictions, labels, geo) "
                           "VALUES (?, 'fin', 1, ?, '', '', '', '')", (wid, ", ".join(terms)))
            cursor.executemany("INSERT INTO reverse_index (word_id, lang, headword, nr) VALUES (?, 'fin', ?, 0)",
                               [(wid, t) for t in terms])
            n += 1
    print(f"Auta-vastaukset: suomennos {n} sanalle")


if __name__ == "__main__":
    conn = sqlite3.connect(os.path.join(SCRIPT_DIR, "satni.db"))
    apply(conn.cursor())
    conn.commit()
    conn.close()
