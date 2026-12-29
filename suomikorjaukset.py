"""Väärien suomennosten korjaus (suomikorjaukset.tsv). Ajetaan tuonnissa ennen suomen muotoja (import_full_dict.py) ja yksinään olemassa
olevaan tietokantaan: python3 suomikorjaukset.py && python3 fin_forms.py. Sana tunnistetaan saamen sanasta, sanaluokasta ja vanhasta
suomennoksesta, ei numerosta. python3 suomikorjaukset.py --check: virhe, jos korjaus ei ole voimassa (check_web_data.py ajaa tämän
jokaisen datakoonnin lopussa). Käänteishaussa vanha sana poistuu ja uusi tulee tilalle: yhteistyö ei enää löydä sanaa ovddidanbargu."""
import os
import sqlite3
import sys

from samannimiset import items

SCRIPT_DIR = os.path.dirname(os.path.abspath(__file__))
TSV = os.path.join(SCRIPT_DIR, "suomikorjaukset.tsv")


def rows():
    out = []
    for n, line in enumerate(open(TSV, encoding="utf-8"), 1):
        if line.startswith("#") or not line.strip():
            continue
        c = line.rstrip("\n").split("\t")
        if len(c) != 4 or not all(c):
            sys.exit(f"suomikorjaukset.tsv rivi {n}: virheellinen rivi")
        out.append((n, *c))
    return out


def find(cursor, sme, pos, fin):
    return [i for (i,) in cursor.execute("SELECT id FROM dictionary WHERE sme_lemma = ? AND pos = ? AND finnish_translation = ?", (sme, pos, fin)).fetchall()]


def apply(cursor):
    done = 0
    for n, sme, pos, old, new in rows():
        if len(find(cursor, sme, pos, new)) == 1 and not find(cursor, sme, pos, old):
            continue  # jo korjattu
        ids = find(cursor, sme, pos, old)
        # Suomen merkitykset järjestyksessä: yhdessä sama kuin vanha suomennos (päätös | vahvistus, vahvistuminen). Ne yhdistyvät
        # yhdeksi, mutta rivi, jolla on oma huomautus (melkein: negatiivisessa mielessä), jää omaksi merkityksekseen
        mean = cursor.execute("SELECT rowid, translations, explanations || restrictions || labels || geo FROM meanings WHERE word_id = ? AND lang = 'fin' ORDER BY nr, rowid", (ids[0],)).fetchall() if len(ids) == 1 else []
        if ", ".join(m[1] for m in mean) != old:
            print(f"  HUOM suomikorjaukset.tsv rivi {n} EI TÄSMÄÄ: {sme} {pos} \"{old}\", sanoja {len(ids)}, merkityksiä {len(mean)}")
            continue
        w = ids[0]
        cursor.execute("UPDATE dictionary SET finnish_translation = ? WHERE id = ?", (new, w))
        keep = [m for m in mean if len(mean) > 1 and m[2] and m[1] in items(new)]
        rest = [m for m in mean if m not in keep]
        cursor.execute("UPDATE meanings SET translations = ? WHERE rowid = ?", (", ".join(x for x in items(new) if x not in [m[1] for m in keep]), rest[0][0]))
        cursor.executemany("DELETE FROM meanings WHERE rowid = ?", [(m[0],) for m in rest[1:]])
        cursor.executemany("UPDATE meanings SET nr = ? WHERE rowid = ?", [(k, m[0]) for k, m in enumerate(keep, 2)])
        for x in dict.fromkeys([*items(old), *([old] if "," in old else [])]):
            if x not in items(new):
                cursor.execute("DELETE FROM reverse_index WHERE word_id = ? AND lang = 'fin' AND headword = ?", (w, x))
        have = {h for (h,) in cursor.execute("SELECT headword FROM reverse_index WHERE word_id = ? AND lang = 'fin'", (w,))}
        cursor.executemany("INSERT INTO reverse_index (word_id, lang, headword, nr) VALUES (?, 'fin', ?, 0)", [(w, x) for x in items(new) if x not in have])
        done += 1
    print(f"  suomennosten korjauksia: {done}")


def check(cursor):
    bad = []
    for n, sme, pos, old, new in rows():
        ids = find(cursor, sme, pos, new)
        if len(ids) != 1:
            now = [f for (f,) in cursor.execute("SELECT finnish_translation FROM dictionary WHERE sme_lemma = ? AND pos = ?", (sme, pos))]
            bad.append(f"rivi {n}: {sme} {pos}: pitäisi olla \"{new}\", nyt {now or 'sanaa ei ole'}")
            continue
        head = {h for (h,) in cursor.execute("SELECT headword FROM reverse_index WHERE word_id = ? AND lang = 'fin'", ids)}
        mean = [t for (t,) in cursor.execute("SELECT translations FROM meanings WHERE word_id = ? AND lang = 'fin' ORDER BY nr, rowid", ids)]
        gone = [x for x in items(old) if x not in items(new)]
        if ", ".join(mean) != new or not set(items(new)) <= head or head & set(gone):
            bad.append(f"rivi {n}: {sme}: merkitys tai käänteishaku ei vastaa korjausta")
    return bad


if __name__ == "__main__":
    conn = sqlite3.connect(os.path.join(SCRIPT_DIR, "satni.db"))
    if "--check" not in sys.argv:
        apply(conn.cursor())
        conn.commit()
    errors = check(conn.cursor())
    conn.close()
    print("\n".join(errors) if errors else "suomikorjaukset.tsv: kaikki rivit voimassa", file=sys.stderr if errors else sys.stdout)
    sys.exit(1 if errors else 0)
