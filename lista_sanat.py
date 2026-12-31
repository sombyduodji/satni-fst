"""Sanastojen käännökset, jotka puuttuivat sanakirjasta (lista_sanat.tsv; käyttäjä 26.12.2026). Mukana vain sanat, joille ihmisten
tekemä lähde antaa saman: Wiktionaryn pohjoissaamen selitys, GiellaLT:n suomi ja norja yhdessä Wiktionaryn tai FinnWordNetin
englannin kanssa, Google SMOL ja toinen lähde, tai Wikidatan pohjoissaamenkielinen paikannimi (CC0). Listojen oma käännös ei
yksin riitä. Uusi merkitys tulee ensimmäiseksi, koska se on sanan tavallinen merkitys (kálla = cabbage ennen "thick rope").
lajinimet.tsv on samaa muotoa. Rivi, jonka tapa on "loppuun", menee viimeiseksi (lássa = lock, vasta sitten glass), ja "korvaa" vaihtaa koko käännöksen
(golggotmánnu = October). "tyhjä" täyttää vain tyhjän kentän (yso_sanat.tsv: YSO, Lapponica ja LAJISTO, CC BY 4.0). Uusia sanoja ei lisätä.
"""
import csv
import os

from smol_sanat import _pick, _split

HERE = os.path.dirname(os.path.abspath(__file__))
FILES = ("lista_sanat.tsv", "lajinimet.tsv", "lajinimet_wikidata.tsv", "hyvaksytyt_sanat.tsv", "yso_sanat.tsv", "paikat_suomi.tsv")  # lajinimet: Artsdatabanken (CC BY 4.0), Wikidata (CC0)
COLUMN = {"eng": "eng_translation", "fin": "finnish_translation", "nob": "nob_translation", "spa": "spa_translation",
          "smn": "smn_translation", "smj": "smj_translation", "sma": "sma_translation"}


def _rows():
    rows = []
    for name in FILES:
        with open(os.path.join(HERE, name), encoding="utf-8") as f:
            rows += csv.DictReader((line for line in f if not line.startswith("#")), delimiter="\t", quoting=csv.QUOTE_NONE)
    return [r for r in rows if r["kieli"] in COLUMN]  # saksa: northeuralex.py


def _new(row, old):
    """(lisättävät sanat, uusi koko lista) tai (None, None), jos muutettavaa ei ole."""
    words = _split(row["sanat"])
    if row["tapa"] == "tyhjä" and old:
        return None, None
    if row["tapa"] == "korvaa":
        return (words, words) if words != old else (None, None)
    bare = {x.lower().removeprefix("to ") for x in old}
    words = [x for x in words if x.lower().removeprefix("to ") not in bare]
    if not words:
        return None, None
    return words, old + words if row["tapa"] == "loppuun" else words + old


def add(entries, by_lemma, new_meaning):
    """Koko tuonti: smol_sanat.add:n jälkeen."""
    n, skipped = 0, []
    for r in _rows():
        tr = lambda k, lang: _split(", ".join(entries[k]["translations"].get(lang, [])))
        key = _pick(r, [(k, tr(k, "fin"), tr(k, "nob")) for k in by_lemma.get(r["sme"], []) if k in entries and k[1] == r["pos"]])
        if key is None:
            skipped.append(r["sme"])
            continue
        lang = r["kieli"]
        words, whole = _new(r, tr(key, lang))
        if not words:
            continue
        entries[key]["translations"][lang] = whole
        meanings = entries[key]["meanings"]
        if r["tapa"] == "korvaa":
            meanings[:] = [m for m in meanings if m["lang"] != lang]
        m = new_meaning(lang, words)
        if r["merkintä"]:
            m["labels"].append(r["merkintä"])
        first = next((i for i, x in enumerate(meanings) if x["lang"] == lang), len(meanings))
        meanings.insert(len(meanings) if r["tapa"] == "loppuun" else first, m)
        n += 1
    print(f"  Sanastojen käännökset: {n} riviä" + (f", ei löytynyt: {', '.join(skipped)}" if skipped else ""))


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
        lang, col = r["kieli"], COLUMN[r["kieli"]]
        old = _split(cursor.execute(f"SELECT COALESCE({col}, '') FROM dictionary WHERE id = ?", (i,)).fetchone()[0])
        words, whole = _new(r, old)
        if not words:
            continue
        cursor.execute(f"UPDATE dictionary SET {col} = ? WHERE id = ?", (", ".join(whole), i))
        # Rivien järjestys (rowid) ratkaisee sanakortin järjestyksen, joten uusi rivi kirjoitetaan omalle paikalleen
        rows = cursor.execute("SELECT rowid, translations, explanations, restrictions, labels, geo FROM meanings "
                              "WHERE word_id = ? AND lang = ? ORDER BY nr, rowid", (i, lang)).fetchall()
        ids, texts, new = sorted(x[0] for x in rows), [x[1:] for x in rows], (", ".join(words), "", "", r["merkintä"], "")
        texts = [new] if r["tapa"] == "korvaa" else texts + [new] if r["tapa"] == "loppuun" else [new] + texts
        for k, text in enumerate(texts):
            if k < len(ids):
                cursor.execute("UPDATE meanings SET nr = ?, translations = ?, explanations = ?, restrictions = ?, labels = ?, geo = ? "
                               "WHERE rowid = ?", (k + 1, *text, ids[k]))
            else:
                cursor.execute("INSERT INTO meanings (word_id, lang, nr, translations, explanations, restrictions, labels, geo) "
                               "VALUES (?, ?, ?, ?, ?, ?, ?, ?)", (i, lang, k + 1, *text))
        for extra in ids[len(texts):]:
            cursor.execute("DELETE FROM meanings WHERE rowid = ?", (extra,))
        n += 1
    print(f"  Sanastojen käännökset valmiiseen tietokantaan: {n} riviä" + (f", ei löytynyt: {', '.join(skipped)}" if skipped else ""))


if __name__ == "__main__":
    # Valmiiseen satni.db:hen ilman koko tuontia: python3 lista_sanat.py
    import sqlite3
    c = sqlite3.connect(os.path.join(os.path.dirname(os.path.abspath(__file__)), "satni.db"))
    add_to_db(c.cursor())
    c.commit()
