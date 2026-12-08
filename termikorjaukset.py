"""Vanhentuneet ja loukkaavat termit käännöksissä (termikorjaukset.tsv): Lapp -> Sámi, sing in the Lapp style -> joik.
Käyttäjätesti 2026-11-30. Ajetaan tuonnin lopussa (import_full_dict.py) ja yksinään olemassa olevaan tietokantaan:
python3 termikorjaukset.py"""
import os
import re
import sqlite3

SCRIPT_DIR = os.path.dirname(os.path.abspath(__file__))
TSV = os.path.join(SCRIPT_DIR, "termikorjaukset.tsv")
COLS = {"eng": "eng_translation", "fin": "finnish_translation", "nob": "nob_translation"}


def rules():
    out = []
    for line in open(TSV, encoding="utf-8"):
        c = line.rstrip("\n").split("\t")
        if line.startswith("#") or len(c) != 3:
            continue
        out.append((c[0], re.compile(c[1]), c[2]))
    return out


def fix(lang, text, R):
    if not text:
        return text
    for l, rx, rep in R:
        if l == lang:
            text = rx.sub(rep, text)
    return text


# Korpusfrekvenssi, joka kuuluu toiselle hakusanalle (käyttäjätesti 2026-11-30: leahkit sai leat-sanan luvun, ja
# aakkosjärjestys nosti sen ensin: lehket, leamaš, leažžá avasivat leahkit-kortin)
FREQ_FIX = {("leahkit", "V"): 0}


# Väärät eteläsaamen käännökset (käyttäjätesti 2026-11-30: dict-sma-sme yhdisti eri sanaluokan sanan). Vain varmat; sanaluokan
# ero ei yksin riitä (politihkalaš = politihken, substantiivin genetiivi adjektiivina, on eteläsaamessa oikein).
SMA_DROP = {("leat", "V"): {"mejtie", "lea"}, ("beroštit", "V"): {"saaht"}, ("vejolaš", "A"): {"gåaradidh", "buektiehtidh"},
            ("árvu", "N"): {"feejjen"}, ("čuovvovaš", "A"): {"daate"}, ("dihto", "A"): {"såemies"}, ("gosa", "Adv"): {"sæjjan"},
            ("favorihtta", "N"): {"eeremes"}}


# Luulajansaamen kentässä pohjoissaamen kirjaimia (č đ š; GiellaLT-tarkistus 2026-12-02): ei luulajansaamea. Riddu Riđđu on nimi, pysyy.
SMJ_DROP = {"Iešjotjoavku": "Iešjotjuogos", "Ođđa Selánda": "Ođđa Selánnda", "Sálašjoavku": "Sálašjuogos",
            "Pedagogalaš-psykologalaš bálvalus": "Pedagogalaš-psykologalaš dievnastus", "Spábbačiekčanlihttu": "Spábbačiekčanlihtto",
            "Sámevuoigatvuođalávdegoddi": "Sámevuoigatvuođanammadus", "Sámi vuoigatvuođalávdegoddi": "Sámi vuoigatvuođanammadus"}


def drop_smj(cursor):
    n = 0
    for lemma, bad in SMJ_DROP.items():
        n += cursor.execute("DELETE FROM meanings WHERE lang = 'smj' AND translations = ? AND word_id IN (SELECT id FROM dictionary WHERE sme_lemma = ?)", (bad, lemma)).rowcount
        cursor.execute("UPDATE dictionary SET smj_translation = '' WHERE sme_lemma = ? AND smj_translation = ?", (lemma, bad))
    print(f"Luulajansaamen pohjoissaamenkieliset pois: {n}")


def drop_sma(cursor):
    import re as _re
    n = 0
    for (lemma, pos), bad in SMA_DROP.items():
        for i, v in cursor.execute("SELECT id, sma_translation FROM dictionary WHERE sme_lemma = ? AND pos = ?", (lemma, pos)).fetchall():
            keep = [x.strip() for x in _re.split(r"[,;]", v or "") if x.strip() and x.strip() not in bad]
            if ", ".join(keep) != (v or ""):
                cursor.execute("UPDATE dictionary SET sma_translation = ? WHERE id = ?", (", ".join(keep), i)); n += 1
            for rid, t in cursor.execute("SELECT rowid, translations FROM meanings WHERE word_id = ? AND lang = 'sma'", (i,)).fetchall():
                k = [x.strip() for x in _re.split(r"[,;]", t or "") if x.strip() and x.strip() not in bad]
                if not k:
                    cursor.execute("DELETE FROM meanings WHERE rowid = ?", (rid,))
                elif ", ".join(k) != t:
                    cursor.execute("UPDATE meanings SET translations = ? WHERE rowid = ?", (", ".join(k), rid))
    print(f"Eteläsaamen väärät parit pois: {n} sanaa")


def drop_pron_abbr(cursor):
    """du ja min ovat persoonapronominin genetiivejä (du = sinun, min = meidän), mutta generaattori antoi niille lyhenteen
    muodot (du:t, min:id). Ei omaa taulukkoa; genetiivit löytyvät pronomineista don ja mii (käyttäjä 2026-12-02)."""
    cursor.execute("""DELETE FROM paradigms WHERE word_id IN (SELECT DISTINCT p.word_id FROM paradigms p JOIN dictionary d ON d.id = p.word_id
        WHERE d.pos = 'Pron' AND d.subtype = 'Pers' AND p.surface LIKE '%:%')""")
    print(f"  pronominien lyhennemuotoja pois: {cursor.rowcount}")


# Puuttuva tavallinen käännös hakusanan eteen (käyttäjä 05.12.: viessu = talo = house; englanniksi vain "dwelling house",
# joten house-haku ei löytänyt sanaa). Lisätään sarakkeeseen, ensimmäiseen merkitykseen ja käänteishakuun; ei kahdesti.
EXTRA_TRANS = {("viessu", "N", "eng"): ["house"],
               # Auta käännöksissä, Tarkista epäilyttävä (äidinkielinen puhuja 05.12.): ehdotus "nousta ylös, liikkua" oikein
               ("lihkkat", "V", "fin"): ["nousta ylös", "liikkua"]}
# Selitys merkitykseen (Tarkista epäilyttävä 05.12.: čearru ei ole paljakka vaan laaja, tasainen, karu vaara)
EXTRA_EXPL = {("čearru", "N", "fin"): "laaja, tasainen, karu"}
COLS_ALL = {"eng": "eng_translation", "fin": "finnish_translation", "nob": "nob_translation"}


def add_extra(cursor):
    n = 0
    for (lemma, pos, lang), terms in EXTRA_TRANS.items():
        col = COLS_ALL[lang]
        for wid, v in cursor.execute(f"SELECT id, {col} FROM dictionary WHERE sme_lemma = ? AND pos = ?", (lemma, pos)).fetchall():
            have = [x.strip() for x in (v or "").split(",") if x.strip()]
            new = [t for t in terms if t not in have]
            if not new:
                continue
            cursor.execute(f"UPDATE dictionary SET {col} = ? WHERE id = ?", (", ".join(new + have), wid))
            m = cursor.execute("SELECT rowid, translations FROM meanings WHERE word_id = ? AND lang = ? ORDER BY nr LIMIT 1", (wid, lang)).fetchone()
            if m:
                cursor.execute("UPDATE meanings SET translations = ? WHERE rowid = ?", (", ".join(new + [m[1]] if m[1] else new), m[0]))
            else:
                cursor.execute("INSERT INTO meanings (word_id, lang, nr, translations, explanations, restrictions, labels, geo) VALUES (?, ?, 1, ?, '', '', '', '')", (wid, lang, ", ".join(new)))
            cursor.executemany("INSERT INTO reverse_index (word_id, lang, headword, nr) VALUES (?, ?, ?, 0)", [(wid, lang, t) for t in new])
            n += 1
    for (lemma, pos, lang), ex in EXTRA_EXPL.items():
        for (rid, e) in cursor.execute("SELECT m.rowid, m.explanations FROM meanings m JOIN dictionary d ON d.id = m.word_id WHERE d.sme_lemma = ? AND d.pos = ? AND m.lang = ? ORDER BY m.nr LIMIT 1", (lemma, pos, lang)).fetchall():
            if ex not in (e or ""):
                cursor.execute("UPDATE meanings SET explanations = ? WHERE rowid = ?", ("; ".join(x for x in (e, ex) if x), rid)); n += 1
    print(f"  lisäkäännökset ja selitykset: {n}")


def apply(cursor):
    add_extra(cursor)
    drop_pron_abbr(cursor)
    drop_sma(cursor)
    drop_smj(cursor)
    for (lemma, pos), f in FREQ_FIX.items():
        cursor.execute("UPDATE dictionary SET freq = ? WHERE sme_lemma = ? AND pos = ?", (f, lemma, pos))
    if not os.path.exists(TSV):
        return
    R = rules()
    n = 0
    for lang, col in COLS.items():
        if not any(l == lang for l, _, _ in R):
            continue
        for i, v in cursor.execute(f"SELECT id, {col} FROM dictionary WHERE {col} <> ''").fetchall():
            nv = fix(lang, v, R)
            if nv != v:
                cursor.execute(f"UPDATE dictionary SET {col} = ? WHERE id = ?", (nv, i)); n += 1
        for rid, t, e in cursor.execute("SELECT rowid, translations, explanations FROM meanings WHERE lang = ?", (lang,)).fetchall():
            nt, ne = fix(lang, t, R), fix(lang, e, R)
            if (nt, ne) != (t, e):
                cursor.execute("UPDATE meanings SET translations = ?, explanations = ? WHERE rowid = ?", (nt, ne, rid)); n += 1
        for rid, t in cursor.execute("SELECT rowid, translation FROM examples WHERE lang = ? AND translation <> ''", (lang,)).fetchall():
            nt = fix(lang, t, R)
            if nt != t:
                cursor.execute("UPDATE examples SET translation = ? WHERE rowid = ?", (nt, rid)); n += 1
        # Käänteishaku: korjattu hakusana lisätään, vanha jää (lapinpuku löytää yhä gákti-sanan, saamenpuku myös)
        have = set(cursor.execute("SELECT word_id, headword FROM reverse_index WHERE lang = ?", (lang,)).fetchall())
        for wid, h, nr in cursor.execute("SELECT word_id, headword, nr FROM reverse_index WHERE lang = ?", (lang,)).fetchall():
            nh = fix(lang, h, R)
            if nh != h and (wid, nh) not in have:
                cursor.execute("INSERT INTO reverse_index (word_id, lang, headword, nr) VALUES (?, ?, ?, ?)", (wid, lang, nh, nr))
                have.add((wid, nh)); n += 1
    print(f"Termikorjaukset: {n} riviä")


if __name__ == "__main__":
    conn = sqlite3.connect(os.path.join(SCRIPT_DIR, "satni.db"))
    apply(conn.cursor())
    conn.commit()
    conn.close()
