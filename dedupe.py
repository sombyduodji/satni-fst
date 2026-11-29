"""Kaksoiskappaleiden siivous tietokannasta (kieliajo 2026-11-28, dups.py):
  - sama käännös kahdesti saman sanan sarakkeessa (attistit: antaa, antaa; Boahjenásti: pohjantähti kahdesti)
  - sama merkitys kahdesti (sama kieli, käännökset, selitykset, rajoitukset ja merkinnät; paikannimissä yleistä:
    Guhkesjávri = Langvatnet kuusi kertaa). Esimerkit ja käänteishakemisto siirretään jäljelle jäävälle merkitykselle,
    ja merkitykset numeroidaan uudelleen 1, 2, 3 …
  - sama esimerkki kahdesti saman merkityksen alla (Jagit gollet.)
  - sama käänteishakemiston rivi kahdesti
Käyttö: python3 dedupe.py satni.db (import_full_dict.py kutsuu apply(cursor) lopuksi)."""
import sqlite3
import sys

TRANSLATION_COLUMNS = ("finnish_translation", "nob_translation", "eng_translation", "smn_translation",
                       "smj_translation", "sma_translation", "spa_translation")


def _dedupe_list(text):
    """"antaa, antaa, luovuttaa" -> "antaa, luovuttaa" (kirjainkoosta riippumatta, järjestys säilyy)."""
    parts, seen = [], set()
    for p in (text or "").split(", "):
        k = p.strip().lower()
        if k and k not in seen:
            seen.add(k)
            parts.append(p.strip())
    return ", ".join(parts)


# Espanjan varmat kirjoitusvirheet (dict-sme-spa; Hunspell es_ES, kieliajo 2026-11-28). Korjaus tehdään tässä, koska
# korjaukset.tsv:ssä ei ole espanjan saraketta; lähde dict-sme-spa (Ángel, UNED) saa listan erikseen.
SPA_FIXES = [("desequlibrado", "desequilibrado"), ("de agún lugar", "de algún lugar"), ("radiografia", "radiografía"),
             ("entrenerse", "entretenerse"), ("por tí mismo", "por ti mismo"), ("por tí misma", "por ti misma"),
             ("lapón, laponia", "lapón, Laponia"), ("clase de edad [, categoría de edad", "clase de edad, categoría de edad")]


# Englannin varmat kirjoitusvirheet (dict-sme-eng, Hunspell en_GB/en_US, kieliajo 2026-11-28); saksankielinen
# selitys englannin sarakkeessa pois (skierri: Zwergbirke)
ENG_FIXES = [("excrecence", "excrescence"), ("outstreched", "outstretched"), ("aimaing", "aiming"), ("begining", "beginning"),
             ("unplesantness", "unpleasantness"), ("collar on clothig", "collar on clothing"), ("indecenly", "indecently"),
             (", Zwergbirke (Betula nana)", "")]


def fix_spanish(cursor):
    n = 0
    cols = {r[1] for r in cursor.execute("PRAGMA table_info(dictionary)")}
    for lang, col, fixes in (("spa", "spa_translation", SPA_FIXES), ("eng", "eng_translation", ENG_FIXES)):
        for wrong, right in fixes:
            if col in cols:
                n += cursor.execute(f"UPDATE dictionary SET {col} = replace({col}, ?, ?) WHERE instr({col}, ?) > 0",
                                    (wrong, right, wrong)).rowcount
            n += cursor.execute("UPDATE meanings SET translations = replace(translations, ?, ?), "
                                "explanations = replace(coalesce(explanations, ''), ?, ?) WHERE lang = ? AND "
                                "(instr(translations, ?) > 0 OR instr(coalesce(explanations, ''), ?) > 0)",
                                (wrong, right, wrong, right, lang, wrong, wrong)).rowcount
    return n


def apply(cursor):
    print(f"  espanjan ja englannin kirjoitusvirheet: {fix_spanish(cursor)} kohtaa korjattu")
    cols = {r[1] for r in cursor.execute("PRAGMA table_info(dictionary)")}
    fixed_cols = 0
    for col in TRANSLATION_COLUMNS:
        if col not in cols:
            continue
        rows = cursor.execute(f"SELECT id, {col} FROM dictionary WHERE {col} LIKE '%, %'").fetchall()
        upd = [(_dedupe_list(t), i) for i, t in rows if _dedupe_list(t) != t]
        cursor.executemany(f"UPDATE dictionary SET {col} = ? WHERE id = ?", upd)
        fixed_cols += len(upd)
    upd = [(_dedupe_list(t), rid) for rid, t in cursor.execute("SELECT rowid, translations FROM meanings WHERE translations LIKE '%, %'")
           if _dedupe_list(t) != t]
    cursor.executemany("UPDATE meanings SET translations = ? WHERE rowid = ?", upd)
    fixed_cols += len(upd)

    # Merkitykset: sama sisältö -> pienin nr jää; esimerkit ja käänteishakemisto sille
    removed_meanings = 0
    groups = {}
    for rowid, wid, lang, nr, tr, ex, rs, lb in cursor.execute(
            "SELECT rowid, word_id, lang, nr, coalesce(translations,''), coalesce(explanations,''), coalesce(restrictions,''), "
            "coalesce(labels,'') FROM meanings ORDER BY word_id, lang, nr"):
        groups.setdefault((wid, lang), []).append((rowid, nr, (tr, ex, rs, lb)))
    for (wid, lang), ms in groups.items():
        keep, remap, drop = {}, {}, []
        for rowid, nr, content in ms:
            if content in keep and any(content):
                remap[nr] = keep[content]
                drop.append(rowid)
            else:
                keep.setdefault(content, nr)
        if not drop:
            continue
        for old, new in remap.items():
            cursor.execute("UPDATE examples SET meaning_nr = ? WHERE word_id = ? AND lang = ? AND meaning_nr = ?", (new, wid, lang, old))
            cursor.execute("UPDATE reverse_index SET nr = ? WHERE word_id = ? AND lang = ? AND nr = ?", (new, wid, lang, old))
        cursor.executemany("DELETE FROM meanings WHERE rowid = ?", [(r,) for r in drop])
        removed_meanings += len(drop)
        # Uudelleennumerointi 1..n
        left = [nr for _, nr, _ in ms if nr not in remap]
        renum = {old: i + 1 for i, old in enumerate(sorted(left))}
        for old, new in sorted(renum.items()):
            if old != new:
                cursor.execute("UPDATE meanings SET nr = ? WHERE word_id = ? AND lang = ? AND nr = ?", (new, wid, lang, old))
                cursor.execute("UPDATE examples SET meaning_nr = ? WHERE word_id = ? AND lang = ? AND meaning_nr = ?", (new, wid, lang, old))
                cursor.execute("UPDATE reverse_index SET nr = ? WHERE word_id = ? AND lang = ? AND nr = ?", (new, wid, lang, old))

    before = cursor.execute("SELECT count(*) FROM examples").fetchone()[0]
    cursor.execute("DELETE FROM examples WHERE rowid NOT IN (SELECT min(rowid) FROM examples "
                   "GROUP BY word_id, lang, meaning_nr, sme, coalesce(translation,''))")
    removed_examples = before - cursor.execute("SELECT count(*) FROM examples").fetchone()[0]
    before = cursor.execute("SELECT count(*) FROM reverse_index").fetchone()[0]
    cursor.execute("DELETE FROM reverse_index WHERE rowid NOT IN (SELECT min(rowid) FROM reverse_index "
                   "GROUP BY word_id, lang, headword, nr)")
    removed_rev = before - cursor.execute("SELECT count(*) FROM reverse_index").fetchone()[0]
    print(f"  kaksoiskappaleet: {fixed_cols} käännösluetteloa siistitty, {removed_meanings} toistuvaa merkitystä, "
          f"{removed_examples} toistuvaa esimerkkiä, {removed_rev} toistuvaa käänteishakemiston riviä poistettu")


if __name__ == "__main__":
    con = sqlite3.connect(sys.argv[1])
    apply(con.cursor())
    con.commit()
