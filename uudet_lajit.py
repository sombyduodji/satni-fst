"""Pohjoismaissa tavattavien lajien pohjoissaamenkieliset nimet uusina hakusanoina (uudet_lajit.tsv; käyttäjä 26.12.2026).
Norja: Artsdatabanken, Artsnavnebasen (CC BY 4.0), suomi, englanti, espanja ja saksa: Wikidata (CC0) saman tieteellisen nimen mukaan. Tieteellinen
nimi on merkityksen selitteessä. Taivutustaulukko vain, kun GiellaLT:n jäsennin vahvistaa sanan: yhdyssana viimeisen osansa mukaan.
Sama saamen nimi kahdella lajilla = yksi sana, kaksi merkitystä.
"""
import csv
import os
import re

HERE = os.path.dirname(os.path.abspath(__file__))
FILE = os.path.join(HERE, "uudet_lajit.tsv")
LANGS = (("nob", "nb", "nob_translation", "Artsdatabanken"), ("fin", "fi", "finnish_translation", "Wikidata"),
         ("eng", "en", "eng_translation", "Wikidata"),
         ("spa", "es", "spa_translation", "Wikidata"))
COPIED = ("gradation", "gd_cluster", "hd_cluster", "gradation_group", "gradation_row", "inflection_class")


def _words():
    """{sme: [rivit]}"""
    out = {}
    with open(FILE, encoding="utf-8") as f:
        for r in csv.DictReader((line for line in f if not line.startswith("#")), delimiter="\t", quoting=csv.QUOTE_NONE):
            out.setdefault(r["sme"], []).append(r)
    return out


def _join(rows, col):
    return list(dict.fromkeys(w for r in rows for w in r[col].split(", ") if w))


def add(entries, by_lemma, new_meaning):
    """Koko tuonti: vain sanat, joita ei vielä ole."""
    n = 0
    for sme, rows in _words().items():
        if by_lemma.get(sme):
            continue
        key = (sme, "N", "")
        data = {"sem_type": "", "translations": {}, "meanings": [], "freq": None, "notes": [], "new_from": "fin"}
        for lang, col, _, label in LANGS:
            if _join(rows, col):
                data["translations"][lang] = _join(rows, col)
            for r in rows:
                if r[col]:
                    m = new_meaning(lang, r[col].split(", "))
                    m["explanations"].append(r["laji"])
                    m["labels"].append(label)
                    data["meanings"].append(m)
        entries[key] = data
        by_lemma.setdefault(sme, []).append(key)
        n += 1
    print(f"  Uudet lajit: {n} sanaa")


def add_paradigms(cursor):
    """Muodot sanoille, joilla ei vielä ole taulukkoa: viimeisen osan taulukosta tai (*sana) generaattorista."""
    import import_full_dict as imp
    want, n = {}, 0
    for sme, rows in _words().items():
        w = cursor.execute("SELECT id FROM dictionary WHERE sme_lemma = ? AND pos = 'N'", (sme,)).fetchone()
        base = rows[0]["taipuu_kuin"]
        if not w or not base or cursor.execute("SELECT 1 FROM paradigms WHERE word_id = ? LIMIT 1", w).fetchone():
            continue
        prefix = sme[: -len(base.lstrip("*"))]
        if base[0] == "*":
            want[w[0]] = (prefix, base[1:])
            continue
        b = cursor.execute("SELECT id FROM dictionary d WHERE sme_lemma = ? AND pos = 'N' AND EXISTS (SELECT 1 FROM paradigms p "
                           "WHERE p.word_id = d.id) ORDER BY id", (base,)).fetchone()
        if not b:
            continue
        forms = cursor.execute("SELECT tag, surface, grade FROM paradigms WHERE word_id = ? ORDER BY rowid", b).fetchall()
        cursor.executemany("INSERT INTO paradigms (word_id, tag, surface, grade) VALUES (?, ?, ?, ?)", [(w[0], t, prefix + s, g) for t, s, g in forms])
        cursor.execute(f"UPDATE dictionary SET ({', '.join(COPIED)}) = (SELECT {', '.join(COPIED)} FROM dictionary WHERE id = ?) WHERE id = ?", (b[0], w[0]))
        n += 1
    tags = [t for t, in cursor.execute("SELECT DISTINCT tag FROM paradigms p JOIN dictionary d ON d.id = p.word_id WHERE d.pos = 'N' AND d.sme_lemma IN "
                                       "('oarri', 'guolli', 'beana')") if re.fullmatch(r"(Sg|Pl)\+\w+|Ess", t)]
    got = imp.run_hfst_lookup(imp.GENERATOR, sorted({f"{b}+N+{t}" for _, b in want.values() for t in tags})) if want else {}
    for i, (prefix, b) in want.items():
        rows = [(i, t, prefix + s) for t in tags for s in dict.fromkeys(got.get(f"{b}+N+{t}", []))]
        if any(t == "Sg+Nom" and s == prefix + b for _, t, s in rows):
            cursor.executemany("INSERT INTO paradigms (word_id, tag, surface) VALUES (?, ?, ?)", rows)
            n += 1
    print(f"  Uudet lajit: taivutustaulukko {n} sanalle")


def add_to_db(cursor):
    """Valmiiseen tietokantaan ilman koko tuontia: uudet tunnisteet listan lopusta, vanhat eivät siirry."""
    n = 0
    empty = ("subtype", "finnish_translation", "nob_translation", "eng_translation", "smn_translation", "smj_translation",
             "sma_translation", "spa_translation", "notes")
    for sme, rows in _words().items():
        if cursor.execute("SELECT 1 FROM dictionary WHERE sme_lemma = ? COLLATE NOCASE", (sme,)).fetchone():
            continue
        cursor.execute(f"INSERT INTO dictionary (sme_lemma, pos, fst_tags, {', '.join(empty)}) VALUES (?, 'N', ?" + ", ''" * len(empty) + ")",
                       (sme, f"{sme}+N"))
        i = cursor.lastrowid
        for lang, col, dbcol, label in LANGS:
            cursor.execute(f"UPDATE dictionary SET {dbcol} = ? WHERE id = ?", (", ".join(_join(rows, col)), i))
            for k, r in enumerate((r for r in rows if r[col]), 1):
                cursor.execute("INSERT INTO meanings (word_id, lang, nr, translations, explanations, restrictions, labels, geo) "
                               "VALUES (?, ?, ?, ?, ?, '', ?, '')", (i, lang, k, r[col], r["laji"], label))
        n += 1
    print(f"  Uudet lajit valmiiseen tietokantaan: {n} sanaa")


if __name__ == "__main__":
    import sqlite3
    c = sqlite3.connect(os.path.join(HERE, "satni.db"))
    add_to_db(c.cursor())
    add_paradigms(c.cursor())
    c.commit()
