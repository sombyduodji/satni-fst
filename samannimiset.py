"""Samannimisten sanojen käännökset oikealle sanalle (samannimiset.tsv). Ajetaan tuonnissa (import_full_dict.py) ja yksinään
olemassa olevaan tietokantaan: python3 samannimiset.py. Sana tunnistetaan saamen sanasta, sanaluokasta, suomennoksesta ja norjannoksesta,
ei numerosta, koska numerot muuttuvat tuonnissa. python3 samannimiset.py --check: virhe, jos jokin rivi ei enää täsmää tai käännös on yhä
väärällä sanalla (check_web_data.py ajaa tämän jokaisen datakoonnin lopussa)."""
import os
import re
import sqlite3
import sys

SCRIPT_DIR = os.path.dirname(os.path.abspath(__file__))
TSV = os.path.join(SCRIPT_DIR, "samannimiset.tsv")
COLS = {"eng": "eng_translation", "spa": "spa_translation"}


def items(text):
    """Pilkuin erotetut käännökset; sulkeiden sisäinen pilkku ei erota."""
    return [x.strip() for x in re.split(r"[,;]\s*(?![^()]*\))", text or "") if x.strip()]


def rows():
    out = []
    for n, line in enumerate(open(TSV, encoding="utf-8"), 1):
        if line.startswith("#") or not line.strip():
            continue
        c = line.rstrip("\n").split("\t")
        if len(c) != 8 or c[0] not in COLS or c[5] not in ("pois", "lisää", "haku"):
            sys.exit(f"samannimiset.tsv rivi {n}: virheellinen rivi")
        out.append((n, *c[:6], [x.strip() for x in c[6].split("|")], c[7]))
    return out


def find(cursor, sme, pos, fin, nob):
    def plain(text):
        return {re.sub(r"\s*\(.*?\)", "", x).lower() for x in items(text)}
    return [i for i, f, b in cursor.execute(
        "SELECT id, finnish_translation, nob_translation FROM dictionary WHERE sme_lemma = ? AND pos = ?", (sme, pos)).fetchall()
        if fin in plain(f) and (not plain(b) if nob == "-" else nob in plain(b))]


def search_rows(cursor):
    """[(word_id, kieli, sana)]: sanat, jotka löytyivät ennen siirtoa ja joita oikea kortti ei sano samalla asulla (rišša: match, kortilla matches)"""
    return [(i, lang, x) for _, lang, sme, pos, fin, nob, act, texts, _ in rows() if act == "haku" for i in find(cursor, sme, pos, fin, nob) for x in texts]


def check(cursor):
    bad = []
    for n, lang, sme, pos, fin, nob, act, texts, _ in rows():
        ids = find(cursor, sme, pos, fin, nob)
        if len(ids) != 1:
            bad.append(f"rivi {n}: {sme} {pos} ({fin} / {nob}): sanoja {len(ids)}, pitäisi olla 1")
            continue
        have = items(cursor.execute(f"SELECT {COLS[lang]} FROM dictionary WHERE id = ?", ids).fetchone()[0])
        mean = [x for (t,) in cursor.execute("SELECT translations FROM meanings WHERE word_id = ? AND lang = ?", (ids[0], lang)) for x in items(t)]
        for x in texts:
            if act == "pois" and (x in have or x in mean):
                bad.append(f"rivi {n}: {sme} ({fin}): \"{x}\" on yhä väärällä sanalla")
            if act == "lisää" and not (x in have and x in mean):
                bad.append(f"rivi {n}: {sme} ({fin}): \"{x}\" puuttuu")
    return bad


def apply(cursor):
    n = 0
    for no, lang, sme, pos, fin, nob, act, texts, label in rows():
        if act == "haku":
            continue  # export_web_data.py
        ids = find(cursor, sme, pos, fin, nob)
        if len(ids) != 1:
            print(f"  HUOM samannimiset.tsv rivi {no} EI TÄSMÄÄ: {sme} {pos} ({fin} / {nob}), sanoja {len(ids)}")
            continue
        w, col = ids[0], COLS[lang]
        have = items(cursor.execute(f"SELECT {col} FROM dictionary WHERE id = ?", (w,)).fetchone()[0])
        mean = cursor.execute("SELECT rowid, nr, translations FROM meanings WHERE word_id = ? AND lang = ? ORDER BY nr", (w, lang)).fetchall()
        in_mean = {x for _, _, t in mean for x in items(t)}
        if act == "pois":
            missing = [x for x in texts if x not in have and x not in in_mean]
            if missing:
                print(f"  HUOM samannimiset.tsv rivi {no}: {sme} ({fin}) ei sisällä enää: {', '.join(missing)}")
            if len(missing) == len(texts):
                continue
            have, nr = [x for x in have if x not in texts], 0
            for rid, old_nr, t in mean:
                left = [x for x in items(t) if x not in texts]
                if not left:
                    if cursor.execute("SELECT 1 FROM examples WHERE word_id = ? AND lang = ? AND meaning_nr = ?", (w, lang, old_nr)).fetchone():
                        # Esimerkki seuraa käännöstään: Mii fertet sierranit = Nosotros debemos … on sanan mii "me" esimerkki
                        to = [find(cursor, sme, *r[3:6]) for r in rows() if r[6] == "lisää" and (r[1], r[2], r[7]) == (lang, sme, texts)]
                        if len(to) == 1 and len(to[0]) == 1:
                            cursor.execute("UPDATE examples SET word_id = ?, meaning_nr = 1 WHERE word_id = ? AND lang = ? AND meaning_nr = ?", (to[0][0], w, lang, old_nr))
                        else:
                            print(f"  HUOM samannimiset.tsv rivi {no}: {sme} ({fin}): poistetulla merkityksellä on esimerkki")
                    cursor.execute("DELETE FROM meanings WHERE rowid = ?", (rid,))
                    continue
                nr += 1
                cursor.execute("UPDATE meanings SET translations = ?, nr = ? WHERE rowid = ?", (t if len(left) == len(items(t)) else ", ".join(left), nr, rid))
                if nr != old_nr:
                    cursor.execute("UPDATE examples SET meaning_nr = ? WHERE word_id = ? AND lang = ? AND meaning_nr = ?", (nr, w, lang, old_nr))
        else:
            new = [x for x in texts if x not in in_mean]
            if not new:
                continue
            have += [x for x in new if x not in have]
            if mean and not label:  # sama kieli on jo: samaan merkitykseen
                text = items(mean[0][2]) + new
                cursor.execute("UPDATE meanings SET translations = ? WHERE rowid = ?", (", ".join(text), mean[0][0]))
                if set(text) <= set(texts):  # koko teksti on nyt siirretystä sanakirjasta (mii "me": ei enää NorthEuraLex)
                    cursor.execute("UPDATE meanings SET labels = '' WHERE rowid = ?", (mean[0][0],))
            else:
                cursor.execute("INSERT INTO meanings (word_id, lang, nr, translations, explanations, restrictions, labels, geo) VALUES (?, ?, ?, ?, '', '', ?, '')",
                               (w, lang, len(mean) + 1, ", ".join(new), label))
        cursor.execute(f"UPDATE dictionary SET {col} = ? WHERE id = ?", (", ".join(have), w))
        n += 1
    print(f"Samannimiset: {n} riviä korjattu")


if __name__ == "__main__":
    conn = sqlite3.connect(os.path.join(SCRIPT_DIR, "satni.db"))
    if "--check" not in sys.argv:
        apply(conn.cursor())
        conn.commit()
    errors = check(conn.cursor())
    conn.close()
    print("\n".join(errors) if errors else "samannimiset.tsv: kaikki rivit täsmäävät", file=sys.stderr if errors else sys.stdout)
    sys.exit(1 if errors else 0)
