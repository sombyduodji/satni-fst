"""Käyttäjän vahvistamat sanat (omat_sanat.tsv, 2026-11-28): käyttäjä on pohjoissaamen äidinkielinen puhuja.
Lisätään hakusanoina suomen-, norjan- ja englanninkielisellä käännöksellä ja esimerkillä. new_from = "fin": sana otetaan
mukaan, vaikka analysaattori ei tunne sitä (filter_new_words karsisi muuten). Taivutustaulukko tulee, jos GiellaLT:n
generaattori osaa sanan.
"""
import csv
import os

# Etunimet: englanti puuttui kaikilta (suomi "miehen nimi", norja "mannsnavn"; 2026-12-25)
NAME_EN = {"mannsnavn": "man's name", "kvinnenavn": "woman's name"}
FILE = os.path.join(os.path.dirname(os.path.abspath(__file__)), "omat_sanat.tsv")


def add(entries, by_lemma, new_meaning):
    if not os.path.exists(FILE):
        return
    n = 0
    with open(FILE, encoding="utf-8") as f:
        for r in csv.DictReader((line for line in f if not line.startswith("#")), delimiter="\t"):
            same = [k for k in by_lemma.get(r["sme"], []) if k[1] == r["pos"]]
            # Homonyymit (mii = me / mikä): se sana, jolla on rivin suomennos
            key = next((k for k in same if r["fi"] and r["fi"] in entries[k]["translations"].get("fin", [])), None) or next(iter(same), None) or (r["sme"], r["pos"], "")
            if key not in entries:
                entries[key] = {"sem_type": "", "translations": {}, "meanings": [], "freq": None, "notes": [], "new_from": "fin"}
                by_lemma.setdefault(r["sme"], []).append(key)
                n += 1
            data = entries[key]
            for lang, col, ex in (("fin", "fi", "esimerkki_fi"), ("nob", "nb", "esimerkki_nb"), ("eng", "en", None)):
                if r.get(col) and not data["translations"].get(lang):
                    data["translations"][lang] = [r[col]]
                    m = new_meaning(lang, [r[col]])
                    if ex and r.get("esimerkki_sme") and r.get(ex):
                        m["examples"].append((r["esimerkki_sme"], r[ex], "omat"))
                    data["meanings"].append(m)
    names = 0
    for data in entries.values():
        en = NAME_EN.get(", ".join(data["translations"].get("nob", [])))
        if en and not data["translations"].get("eng"):
            data["translations"]["eng"] = [en]
            data["meanings"].append(new_meaning("eng", [en]))
            names += 1
    print(f"  omat sanat: {n} uutta sanaa, {names} etunimelle englanti")


def add_paradigms(cursor):
    """Yhdyssanalle, jota generaattori ei taivuta, taivutustaulukko viimeisen osan (taipuu_kuin) muodoista: yhdyssana
    taipuu viimeisen osansa mukaan (guovtteolbmobeavdi: guovtteolbmo + beavdi, beavddi, beavddis ...). Aste kopioidaan."""
    if not os.path.exists(FILE):
        return
    n = 0
    with open(FILE, encoding="utf-8") as f:
        rows = list(csv.DictReader((line for line in f if not line.startswith("#")), delimiter="\t"))
    cols = {r[1] for r in cursor.execute("PRAGMA table_info(paradigms)")}
    for r in rows:
        base = r.get("taipuu_kuin") or ""
        if not base or not r["sme"].endswith(base):
            continue
        prefix = r["sme"][: -len(base)]
        w = cursor.execute("SELECT id FROM dictionary WHERE sme_lemma = ? AND pos = ?", (r["sme"], r["pos"])).fetchone()
        b = cursor.execute("SELECT id FROM dictionary WHERE sme_lemma = ? AND pos = ? ORDER BY id", (base, r["pos"])).fetchone()
        if not w or not b or cursor.execute("SELECT 1 FROM paradigms WHERE word_id = ? LIMIT 1", (w[0],)).fetchone():
            continue
        sel = "tag, surface, grade" if "grade" in cols else "tag, surface"
        forms = cursor.execute(f"SELECT {sel} FROM paradigms WHERE word_id = ?", (b[0],)).fetchall()
        if "grade" in cols:
            cursor.executemany("INSERT INTO paradigms (word_id, tag, surface, grade) VALUES (?, ?, ?, ?)",
                               [(w[0], t, prefix + s, g) for t, s, g in forms])
        else:
            cursor.executemany("INSERT INTO paradigms (word_id, tag, surface) VALUES (?, ?, ?)", [(w[0], t, prefix + s) for t, s in forms])
        n += 1
    print(f"  omat sanat: taivutustaulukko viimeisen osan mukaan {n} sanalle")


def add_to_db(cursor):
    """Puuttuvat sanat ja käännökset valmiiseen tietokantaan ilman koko tuontia. Uudet sanat saavat tunnisteen listan
    lopusta, joten vanhojen sanojen tunnisteet (ja satni-px.db) eivät siirry. Astevaihtelu ja taivutusluokka taipuu_kuin-sanalta."""
    copied = ("gradation", "gd_cluster", "hd_cluster", "gradation_group", "gradation_row", "inflection_class")
    with open(FILE, encoding="utf-8") as f:
        rows = list(csv.DictReader((line for line in f if not line.startswith("#")), delimiter="\t"))
    new = filled = 0
    for r in rows:
        w = cursor.execute("SELECT id FROM dictionary WHERE sme_lemma = ? AND pos = ? ORDER BY finnish_translation = ? DESC, id",
                           (r["sme"], r["pos"], r["fi"] or None)).fetchone()
        if not w and cursor.execute("SELECT 1 FROM dictionary WHERE pos = ? AND ', ' || dial_same || ', ' LIKE '%, ' || ? || ', %'",
                                    (r["pos"], r["sme"])).fetchone():
            continue  # toisen sanan kirjoitusasu (kirjoitusasut.tsv: dearvvašvuođačálli = dearvvasvuođačálli)
        if not w:
            empty = ("subtype", "finnish_translation", "nob_translation", "eng_translation", "smn_translation",
                     "smj_translation", "sma_translation", "spa_translation", "notes")
            cursor.execute(f"INSERT INTO dictionary (sme_lemma, pos, fst_tags, {', '.join(empty)}) VALUES (?, ?, ?{', \'\'' * len(empty)})",
                           (r["sme"], r["pos"], f"{r['sme']}+{r['pos']}"))
            w = (cursor.lastrowid,)
            base = r.get("taipuu_kuin")
            if base:
                b = cursor.execute(f"SELECT {', '.join(copied)} FROM dictionary WHERE sme_lemma = ? AND pos = ? ORDER BY id",
                                   (base, r["pos"])).fetchone()
                if b:
                    cursor.execute(f"UPDATE dictionary SET {', '.join(c + ' = ?' for c in copied)} WHERE id = ?", (*b, w[0]))
            new += 1
        for lang, col, dbcol, ex in (("fin", "fi", "finnish_translation", "esimerkki_fi"),
                                     ("nob", "nb", "nob_translation", "esimerkki_nb"), ("eng", "en", "eng_translation", None)):
            old = cursor.execute(f"SELECT {dbcol} FROM dictionary WHERE id = ?", w).fetchone()[0]
            if not r.get(col) or old or cursor.execute("SELECT 1 FROM meanings WHERE word_id = ? AND lang = ?", (w[0], lang)).fetchone():
                continue
            cursor.execute(f"UPDATE dictionary SET {dbcol} = ? WHERE id = ?", (r[col], w[0]))
            cursor.execute("INSERT INTO meanings (word_id, lang, nr, translations, explanations, restrictions, labels, geo) "
                           "VALUES (?, ?, 1, ?, '', '', '', '')", (w[0], lang, r[col]))
            if ex and r.get("esimerkki_sme") and r.get(ex):
                cursor.execute("INSERT INTO examples (word_id, lang, meaning_nr, sme, translation, source) VALUES (?, ?, 1, ?, ?, 'omat')",
                               (w[0], lang, r["esimerkki_sme"], r[ex]))
            filled += 1
            print(f"    {r['sme']} {lang}: {r[col]}")
    for nb, en in NAME_EN.items():
        for (i,) in cursor.execute("SELECT id FROM dictionary WHERE nob_translation = ? AND COALESCE(eng_translation, '') = ''", (nb,)).fetchall():
            cursor.execute("UPDATE dictionary SET eng_translation = ? WHERE id = ?", (en, i))
            cursor.execute("INSERT INTO meanings (word_id, lang, nr, translations, explanations, restrictions, labels, geo) VALUES (?, 'eng', 1, ?, '', '', '', '')", (i, en))
            filled += 1
    print(f"  omat sanat valmiiseen tietokantaan: {new} uutta sanaa, {filled} käännöstä")


if __name__ == "__main__":
    # Valmiiseen satni.db:hen ilman koko tuontia: python3 omat_sanat.py
    import sqlite3
    c = sqlite3.connect(os.path.join(os.path.dirname(os.path.abspath(__file__)), "satni.db"))
    add_to_db(c.cursor())
    add_paradigms(c.cursor())
    c.commit()
