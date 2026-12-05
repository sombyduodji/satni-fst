"""Rinnakkaismuodot yleisin ensin (käyttäjä 2026-12-03: bearraša ennen muotoa bearraha).

GiellaLT:n generaattori antaa rinnakkaismuodot aakkosjärjestyksessä, joten harvinainen asu oli usein ensin. Kirjoittaa
tiedoston muotojarjestys.tsv (sana, sanaluokka, tagi, ensimmäiseksi nostettava muoto) SIKOR-korpuksen (CC BY 3.0) muotojen
määristä; export_web_data.py nostaa muodon solun ensimmäiseksi. Mitään muotoa ei poisteta.

Sääntö (vain substantiivit): ratkaistaan sanoittain ja kirjoituseroittain, jotta sarjat eivät sekoitu (rupmaša, rupmašat).
Nostettavia muotoja on korpuksessa vähintään 5 juuri tällä sanalla ja tagilla, ja vähintään viisi kertaa niin paljon kuin
nykyisiä ensimmäisiä asuja missään sanassa tai muodossa. Lisäksi hakusanan oma kirjoitusasu ensin (dearvvašvuohta ennen asua
dearvvasvuohta), kun se on korpuksessa vähintään yhtä yleinen. Yksikön genetiivin -e/-i ja -o/-u järjestää jo app.js.

Aja: SIKOR_COUNTS=counts.tsv (muoto, perusmuoto, tagi, määrä) python3 muotojarjestys.py
"""
import collections
import os
import sqlite3
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(HERE, "muotojarjestys.tsv")
MIN, RATIO = 5, 5


def read():
    """{(sana, sanaluokka, tagi): ensimmäinen muoto}"""
    if not os.path.exists(OUT):
        return {}
    with open(OUT, encoding="utf-8") as f:
        rows = [line.rstrip("\n").split("\t") for line in f if line.strip() and not line.startswith("#")]
    return {(w, p, t): s for w, p, t, s in rows}


def diff(a, b):
    """Muotojen ero ilman yhteistä alkua ja loppua: bearraha, bearraša -> (h, š)"""
    i = 0
    while i < min(len(a), len(b)) and a[i] == b[i]:
        i += 1
    j = 0
    while j < min(len(a), len(b)) - i and a[-1 - j] == b[-1 - j]:
        j += 1
    return a[i:len(a) - j], b[i:len(b) - j]


def main():
    exact, total = collections.Counter(), collections.Counter()
    with open(os.environ["SIKOR_COUNTS"], encoding="utf-8") as f:
        for line in f:
            form, lemma, tag, n = line.rstrip("\n").split("\t")
            form = form.lower()
            exact[form, lemma.lower(), tag.replace("N.Prop.", "N.")] += int(n)
            total[form] += int(n)
    db = sqlite3.connect(os.path.join(HERE, "satni.db"))
    cells = collections.OrderedDict()
    for w, p, t, s in db.execute("SELECT d.sme_lemma, d.pos, p.tag, p.surface FROM paradigms p JOIN dictionary d ON d.id = p.word_id "
                                 "WHERE d.pos = 'N' AND p.tag NOT LIKE '%Px%' ORDER BY d.sme_lemma, p.rowid"):
        forms = cells.setdefault((w, p, t), [])
        if s not in forms:
            forms.append(s)
    # (sana, ero) -> solut, joissa ensimmäinen muoto muuttuisi tällä erolla toiseksi saman solun muodoksi
    groups = collections.OrderedDict()
    for (w, p, t), forms in cells.items():
        for alt in forms[1:]:
            d = diff(forms[0], alt)
            # Genetiivin päämuoto on sama kuin akkusatiivi (app.js), ja perusmuoto on hakusana
            if t == "Sg+Gen" and (d in (("e", "i"), ("o", "u")) or alt not in cells.get((w, p, "Sg+Acc"), [])):
                continue
            if t == "Sg+Nom" and forms[0] == w:
                continue
            groups.setdefault((w, p, d), []).append((t, forms[0], alt))
    best = {}
    for (w, p, d), items in groups.items():
        won = sum(exact[alt.lower(), w.lower(), "N." + t.replace("+", ".")] for t, _, alt in items)
        lost = sum(total[x] for x in {first.lower() for _, first, _ in items})
        head = any(t == "Sg+Nom" and alt == w for t, _, alt in items)
        if not (won >= MIN and won >= RATIO * lost or head and won >= max(lost, 1)):
            continue
        for t, _, alt in items:
            n = exact[alt.lower(), w.lower(), "N." + t.replace("+", ".")]
            if (w, p, t) not in best or (n, won) > best[w, p, t][0]:
                best[w, p, t] = ((n, won), alt)
    rows = [(w, p, t, best[w, p, t][1]) for w, p, t in cells if (w, p, t) in best]
    with open(OUT, "w", encoding="utf-8") as f:
        f.write("# Rinnakkaismuodoista ensimmäiseksi nostettava (muotojarjestys.py, SIKOR CC BY 3.0): sana, sanaluokka, tagi, muoto\n")
        f.writelines("\t".join(r) + "\n" for r in rows)
    print(len(rows), "muotoa,", len({r[0] for r in rows}), "sanaa", collections.Counter(r[2] for r in rows).most_common(), file=sys.stderr)


if __name__ == "__main__":
    main()
