"""Google SMOL (CC BY 4.0, https://huggingface.co/datasets/google/smol): englannin käännöksiä sanoille, joilta englanti
puuttuu (smol_sanat.tsv; käyttäjä 25.12.2026: "Add the 500"). Mukana vain parit, joille ihmisten tekemä lähde antaa saman
englannin samalla sanaluokalla: Wiktionaryn oma pohjoissaamen selitys (taso A) tai sekä dict-sme-fin että dict-sme-nob ja
niiden suomen ja norjan sanojen Wiktionary-selitys (taso B). Saamenkielinen ei ole tarkistanut näitä. Olemassa olevaa
englantia ei korvata, vaan pari lisätään omaksi merkityksekseen, jonka merkintä on "Google SMOL". Uusia sanoja ei lisätä.
Homonyymeissä (mii = me / mikä) rivin suomi tai norja kertoo, mikä sana on kyseessä.
"""
import csv
import os

FILE = os.path.join(os.path.dirname(os.path.abspath(__file__)), "smol_sanat.tsv")
LABEL = "Google SMOL"


def _rows():
    if not os.path.exists(FILE):
        return []
    with open(FILE, encoding="utf-8") as f:
        return list(csv.DictReader((line for line in f if not line.startswith("#")), delimiter="\t", quoting=csv.QUOTE_NONE))


def _split(text):
    return [x.strip() for x in (text or "").split(",") if x.strip()]


def _missing(row, old):
    bare = {x.lower().removeprefix("to ") for x in old}
    return [x for x in _split(row["en"]) if x.lower().removeprefix("to ") not in bare]


def _pick(row, candidates):
    """candidates: [(tunniste, suomi, norja)]. Ainoa ehdokas, muuten se, jolla on rivin suomi tai norja."""
    if len(candidates) == 1:
        return candidates[0][0]
    for col, i in (("fi", 1), ("nb", 2)):
        hits = [c[0] for c in candidates if row[col] and row[col] in c[i]]
        if len(hits) == 1:
            return hits[0]
    return None


def add(entries, by_lemma, new_meaning):
    """Koko tuonti: wiktionary_eng.fill_englishin jälkeen, jotta muiden lähteiden englanti on ensin."""
    n, skipped = 0, []
    for r in _rows():
        tr = lambda k, lang: _split(", ".join(entries[k]["translations"].get(lang, [])))
        key = _pick(r, [(k, tr(k, "fin"), tr(k, "nob")) for k in by_lemma.get(r["sme"], []) if k in entries and k[1] == r["pos"]])
        if key is None:
            skipped.append(r["sme"])
            continue
        words = _missing(r, tr(key, "eng"))
        if words:
            entries[key]["translations"]["eng"] = entries[key]["translations"].get("eng", []) + words
            m = new_meaning("eng", words)
            m["labels"].append(LABEL)
            entries[key]["meanings"].append(m)
            n += 1
    print(f"  Google SMOL: englanti {n} sanalle" + (f", ei löytynyt: {', '.join(skipped)}" if skipped else ""))


def add_to_db(cursor):
    """Sama valmiiseen tietokantaan ilman koko tuontia (sanojen tunnisteet eivät muutu)."""
    n, skipped = 0, []
    for r in _rows():
        c = [(i, _split(fi), _split(nb)) for i, fi, nb in cursor.execute(
            "SELECT id, finnish_translation, nob_translation FROM dictionary WHERE sme_lemma = ? AND pos = ? ORDER BY id", (r["sme"], r["pos"]))]
        i = _pick(r, c)
        if i is None:
            skipped.append(r["sme"])
            continue
        old = cursor.execute("SELECT COALESCE(eng_translation, '') FROM dictionary WHERE id = ?", (i,)).fetchone()[0]
        words = _missing(r, _split(old))
        if not words:
            continue
        nr = cursor.execute("SELECT COALESCE(MAX(nr), 0) + 1 FROM meanings WHERE word_id = ? AND lang = 'eng'", (i,)).fetchone()[0]
        cursor.execute("UPDATE dictionary SET eng_translation = ? WHERE id = ?", (", ".join(_split(old) + words), i))
        cursor.execute("INSERT INTO meanings (word_id, lang, nr, translations, explanations, restrictions, labels, geo) "
                       "VALUES (?, 'eng', ?, ?, '', '', ?, '')", (i, nr, ", ".join(words), LABEL))
        n += 1
    print(f"  Google SMOL valmiiseen tietokantaan: englanti {n} sanalle" + (f", ei löytynyt: {', '.join(skipped)}" if skipped else ""))


if __name__ == "__main__":
    # Valmiiseen satni.db:hen ilman koko tuontia: python3 smol_sanat.py
    import sqlite3
    c = sqlite3.connect(os.path.join(os.path.dirname(os.path.abspath(__file__)), "satni.db"))
    add_to_db(c.cursor())
    c.commit()
