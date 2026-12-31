"""Uusia hakusanoja, joita sanakirjassa ei ollut (uudet_sanat.tsv; käyttäjä 30.12.2026): YSO ja Lapponica (Finto, CC BY 4.0).
Suomi, englanti ja kokeellinen ruotsi samasta lähteestä; norjaa lähteessä ei ole. Muodot GiellaLT:n generaattorista kuten muillakin sanoilla.
"""
import csv
import os

HERE = os.path.dirname(os.path.abspath(__file__))
FILE = os.path.join(HERE, "uudet_sanat.tsv")
PLACES = os.path.join(HERE, "uudet_paikat.tsv")
LANGS = (("fin", "fi"), ("eng", "en"))


def rows():
    with open(FILE, encoding="utf-8") as f:
        return list(csv.DictReader((line for line in f if not line.startswith("#")), delimiter="\t", quoting=csv.QUOTE_NONE))


def places():
    """Paikannimet (uudet_paikat.tsv, Maanmittauslaitos, CC BY 4.0): nimi sama kaikilla kielillä, selite kertoo lajin ja kunnan."""
    with open(PLACES, encoding="utf-8") as f:
        return list(csv.DictReader((line for line in f if not line.startswith("#")), delimiter="\t", quoting=csv.QUOTE_NONE))


PLACE_KINDS = (("fin", "laji_fi"), ("nob", "laji_nb"), ("eng", "laji_en"))
PLACE_LABEL = "Maanmittauslaitos"


def add(entries, by_lemma, new_meaning):
    """Koko tuonti: vain sanat, joita ei vielä ole. Taivutus tulee tuonnin omasta vaiheesta."""
    n = 0
    for r in rows():
        if by_lemma.get(r["sme"]):
            continue
        key = (r["sme"], "N", "")
        data = {"sem_type": "", "translations": {}, "meanings": [], "freq": None, "notes": [], "new_from": "fin"}
        for lang, col in LANGS:
            if r[col]:
                data["translations"][lang] = [r[col]]
                m = new_meaning(lang, [r[col]])
                m["labels"].append(r["lähde"])
                data["meanings"].append(m)
        entries[key] = data
        by_lemma.setdefault(r["sme"], []).append(key)
        n += 1
    for r in places():
        if by_lemma.get(r["sme"]):
            continue
        key = (r["sme"], "N", "Prop")
        data = {"sem_type": "", "translations": {}, "meanings": [], "freq": None, "notes": [], "new_from": "fin"}
        for lang, col in PLACE_KINDS:
            data["translations"][lang] = [r["fi"]]
            m = new_meaning(lang, [r["fi"]])
            m["explanations"].append(r[col])
            m["labels"].append(PLACE_LABEL)
            data["meanings"].append(m)
        entries[key] = data
        by_lemma.setdefault(r["sme"], []).append(key)
        n += 1
    print(f"  Uudet sanat: {n}")


def add_to_db(cursor):
    """Valmiiseen tietokantaan ilman koko tuontia: uudet tunnisteet listan lopusta, vanhat eivät siirry."""
    import gradation
    import import_full_dict as imp
    import inflection_class
    import semantics
    first = cursor.execute("SELECT max(id) + 1 FROM dictionary").fetchone()[0]
    new = [r for r in rows() if not cursor.execute("SELECT 1 FROM dictionary WHERE sme_lemma = ? COLLATE NOCASE", (r["sme"],)).fetchone()]
    analyses = imp.run_hfst_lookup(imp.ANALYSER, [r["sme"] for r in new])
    prefixes = imp.find_fst_prefixes([(r["sme"], "N", "", "", {}) for r in new], analyses)
    forms = lambda pf: imp.forms_for("N", pf)
    generated = imp.run_hfst_lookup(imp.GENERATOR, sorted({pf + sx for p in prefixes.values() for pf in p for _, sx in forms(pf) + imp.numberless_forms("N", pf)}))
    empty = ("nob_translation", "smn_translation", "smj_translation", "sma_translation", "spa_translation", "notes")
    without = []
    for r in new:
        w, own = r["sme"], prefixes.get((r["sme"], "N", ""), [])
        cursor.execute(f"INSERT INTO dictionary (sme_lemma, pos, subtype, fst_tags, finnish_translation, eng_translation, {', '.join(empty)}) "
                       "VALUES (?, 'N', '', ?, ?, ?" + ", ''" * len(empty) + ")", (w, " | ".join(own), r["fi"], r["en"]))
        i = cursor.lastrowid
        for lang, col in LANGS:
            if r[col]:
                cursor.execute("INSERT INTO meanings (word_id, lang, nr, translations, explanations, restrictions, labels, geo) "
                               "VALUES (?, ?, 1, ?, '', '', ?, '')", (i, lang, r[col], r["lähde"]))
        table = imp.paradigm_rows(w, "N", own, generated)
        for other in {f for t, f in table if t == "Sg+Nom" and f != w}:
            # Yhdyssanan alkuosan toinen asu (gávpogaluvvan) ei kuulu hakusanan gávpotluvvan taulukkoon
            k = len(os.path.commonprefix([w, other])) + 1
            table = [(t, f) for t, f in table if f[:k] == w[:k]]
        if not table:
            without.append(w)
            continue
        info, grades = gradation.analyse(w, table)
        cursor.executemany("INSERT INTO paradigms (word_id, tag, surface, grade) VALUES (?, ?, ?, ?)",
                           [(i, t, s, (grades.get((t, s)) or [None])[0]) for t, s in table])
        g = info or {}
        cursor.execute("UPDATE dictionary SET gradation = ?, gd_cluster = ?, hd_cluster = ?, gradation_group = ?, gradation_row = ? WHERE id = ?",
                       (g.get("summary"), g.get("strong"), g.get("weak"), g.get("group"), g.get("row"), i))
    add_places(cursor, imp)
    # Taivutusluokka ja merkitysluokka vain uusille: vanhoilla on myös viimeisen osan mukaan kopioituja luokkia
    keep = cursor.execute("SELECT inflection_class, human, sem, id FROM dictionary WHERE id < ?", (first,)).fetchall()
    inflection_class.apply(cursor)
    semantics.apply(cursor)
    cursor.executemany("UPDATE dictionary SET inflection_class = ?, human = ?, sem = ? WHERE id = ?", keep)
    print(f"  Uudet sanat valmiiseen tietokantaan: {len(new)}" + (f", ilman taulukkoa {len(without)}: {', '.join(without)}" if without else ""))


def add_places(cursor, imp):
    """Taulukko vain nimille, jotka jäsennin tuntee paikannimenä sellaisenaan; muut ilman taulukkoa."""
    new = [r for r in places() if not cursor.execute("SELECT 1 FROM dictionary WHERE sme_lemma = ? COLLATE NOCASE", (r["sme"],)).fetchone()]
    prefix = {r["sme"]: f'{r["sme"]}+N+Prop+Sem/Plc' for r in new}
    generated = imp.run_hfst_lookup(imp.GENERATOR, sorted({p + sx for p in prefix.values() for _, sx in imp.forms_for("N", p)}))
    tables = 0
    for r in new:
        w = r["sme"]
        table = [(t, f) for t, f in imp.paradigm_rows(w, "N", [prefix[w]], generated)]
        cursor.execute("INSERT INTO dictionary (sme_lemma, pos, subtype, fst_tags, finnish_translation, nob_translation, eng_translation, "
                       "smn_translation, smj_translation, sma_translation, spa_translation, notes) VALUES (?, 'N', 'Prop', ?, ?, ?, ?, '', '', '', '', '')",
                       (w, prefix[w] if table else "", r["fi"], r["fi"], r["fi"]))
        i = cursor.lastrowid
        cursor.executemany("INSERT INTO meanings (word_id, lang, nr, translations, explanations, restrictions, labels, geo) VALUES (?, ?, 1, ?, ?, '', ?, '')",
                           [(i, lang, r["fi"], r[col], PLACE_LABEL) for lang, col in PLACE_KINDS])
        cursor.executemany("INSERT INTO paradigms (word_id, tag, surface, grade) VALUES (?, ?, ?, NULL)", [(i, t, f) for t, f in table])
        tables += bool(table)
    print(f"  Uudet paikannimet: {len(new)}, taulukko {tables}")


if __name__ == "__main__":
    import sqlite3
    c = sqlite3.connect(os.path.join(HERE, "satni.db"))
    add_to_db(c.cursor())
    c.commit()
