"""Sijoissa taipumattomat sanat (taipumattomat.tsv): taivutustaulukosta pois muut kuin perusmuodon asut.

GiellaLT generoi sanalle ollu täyden adjektiivin taivutuksen (ollui, olluide, olluin, ...), mutta oikeassa kielessä
ollu ei taivu sijoissa: monikon 'monet' on oma sanansa ollugat (ollugiid, ollugiidda, ollugiin). Perusmuodon rivit
(Attr, Sg+Nom/Gen/Acc = ollu) jäävät, jotta haku, Lause ja sanaparit tunnistavat sanan kuten ennen.
"""
import os

HERE = os.path.dirname(os.path.abspath(__file__))
TSV = os.path.join(HERE, "taipumattomat.tsv")


def rows(path=TSV):
    out = []
    if not os.path.exists(path):
        return out
    with open(path, encoding="utf-8") as f:
        for line in f:
            if not line.strip() or line.startswith("#"):
                continue
            p = line.rstrip("\n").split("\t")
            out.append((p[0], p[1], p[2] if len(p) > 2 else ""))
    return out


def apply(cursor):
    cursor.execute("CREATE TABLE IF NOT EXISTS indecl_plural (word_id INTEGER, word TEXT)")
    n_del = 0
    rs = rows()
    # Kirjoitusasut ovat samassa kortissa (olu on sanan ollu asu): kaikkien listattujen perusmuotojen asut jäävät
    keep = {lemma.lower() for lemma, _, _ in rs}
    for lemma, pos, plural in rs:
        for (wid,) in cursor.execute("SELECT id FROM dictionary WHERE sme_lemma = ? AND pos = ?", (lemma, pos)).fetchall():
            gone = [(t, s) for t, s in cursor.execute("SELECT tag, surface FROM paradigms WHERE word_id = ?", (wid,))
                    if s.lower() not in keep]
            cursor.executemany("DELETE FROM paradigms WHERE word_id = ? AND tag = ? AND surface = ?", [(wid, t, s) for t, s in gone])
            n_del += len(gone)
            cursor.execute("DELETE FROM indecl_plural WHERE word_id = ?", (wid,))
            if plural:
                cursor.execute("INSERT INTO indecl_plural VALUES (?, ?)", (wid, plural))
    print(f"Taipumattomat (taipumattomat.tsv): {len(rows())} sanaa, {n_del} generoitua asua pois")


if __name__ == "__main__":
    import sqlite3
    con = sqlite3.connect(os.path.join(HERE, "satni.db"))
    apply(con.cursor())
    con.commit()
