"""Yhdysmerkillisten yhdyssanojen omistusliitemuodot loppuosan mukaan (1.3.0, käyttäjä 2026-11-29): ABC-girji ->
ABC-girján (= kirjani), A-vitamiidna -> A-vitamiidnan. GiellaLT:n generaattori ei anna niille omistusliitteitä (kuten UiT).

Varmuus: alkuosa + loppuosan muoto hyväksytään vain, jos sanan omat tavalliset muodot (paradigms, vähintään 5 tagia)
ovat täsmälleen alkuosa + loppuosan vastaavat muodot. Loppuosaksi kokeillaan pisintä sanakirjan sanaa, jolla on
omistusliitemuodot (AGM-bargo|joavku); jos sopivia on useampi, sana jätetään pois. Sanat, joilla ei ole taulukkoa
lainkaan, jäävät pois (ei varmaa taivutusta).

Lisäksi jokainen muoto tarkistetaan analysaattorilla (analyser.hfstol, ks. px_check.py): vain muodot, jotka se
tunnistaa samaksi tagiksi, kelpaavat (29.11: 9 210 / 10 432; AGM-ovddideapmán ym. jäävät pois).

Käyttö: python3 px_hyphen.py satni.db satni-px.db analyser.hfstol ulos.tsv
  (ulos: word_id \\t tagi \\t muoto; px_pack.py lisää ne)
"""
import collections
import sqlite3
import subprocess
import sys


def main(satni, px, analyser, dst):
    d = sqlite3.connect(satni)
    d.execute(f"ATTACH '{px}' AS px")
    have = {r[0] for r in d.execute("SELECT DISTINCT word_id FROM px.forms")}
    tags = dict(d.execute("SELECT id, tag FROM px.tags"))
    by_lemma = collections.defaultdict(list)
    for i, lemma, pos in d.execute("SELECT id, sme_lemma, pos FROM dictionary WHERE COALESCE(subtype, '') != 'Prop'"):
        by_lemma[(lemma.lower(), pos)].append(i)

    def plain(i):
        m = collections.defaultdict(set)
        for t, s in d.execute("SELECT tag, surface FROM paradigms WHERE word_id = ?", (i,)):
            m[t].add(s.lower())
        return m

    rows, words = [], 0
    for i, lemma, pos in d.execute("""SELECT id, sme_lemma, pos FROM dictionary WHERE pos IN ('N', 'A')
                                      AND sme_lemma LIKE '%-%' AND COALESCE(subtype, '') != 'Prop'""").fetchall():
        if i in have:
            continue
        mine = plain(i)
        if not mine:
            continue
        start = len(lemma) - len(lemma.rsplit("-", 1)[1])
        found = None
        for k in range(start, len(lemma) - 2):
            pre, suf = lemma[:k], lemma[k:]
            good = []
            for c in dict.fromkeys(by_lemma.get((suf.lower(), pos), [])):
                if c not in have:
                    continue
                theirs = plain(c)
                common = [t for t in mine if t in theirs]
                if len(common) >= 5 and all(mine[t] == {(pre + x).lower() for x in theirs[t]} for t in common):
                    good.append(c)
            if len(good) == 1:
                found = (pre, good[0])
            if good:
                break
        if not found:
            continue
        pre, c = found
        words += 1
        for tid, surf in d.execute("SELECT tag_id, surface FROM px.forms WHERE word_id = ? ORDER BY tag_id, rowid", (c,)):
            rows.append((i, tags[tid], pre + surf))
    forms = sorted({r[2] for r in rows})
    o = subprocess.run(["hfst-optimized-lookup", "-q", analyser], input="\n".join(forms) + "\n",
                       capture_output=True, text=True, check=True).stdout
    an = collections.defaultdict(list)
    for line in o.splitlines():
        p = line.split("\t")
        if len(p) >= 2 and not p[1].endswith("+?") and p[1] != p[0]:
            an[p[0]].append(p[1])
    tail = lambda tag: "+" + tag.replace("Comp+", "Der/Comp+A+").replace("Superl+", "Der/Superl+A+")
    kept = [r for r in rows if any(a.endswith(tail(r[1])) for a in an.get(r[2], []))]
    with open(dst, "w", encoding="utf-8") as out:
        for r in kept:
            out.write("\t".join(map(str, r)) + "\n")
    print(f"VALMIS: {words} yhdysmerkillistä sanaa, {len(rows)} muotoa, analysaattori vahvisti {len(kept)} -> {dst}")


if __name__ == "__main__":
    main(*sys.argv[1:5])
