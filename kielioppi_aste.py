"""Kielioppi-näkymän astevaihtelutaulukko (web/kielioppi-aste.js): Oahpan sarjat (gradation.py) omassa ryhmittelyssä, vahvan ja heikon
asteen parit, sanojen määrät ja yleisin esimerkkisana muotoineen sanakirjasta.

Aja: python3 kielioppi_aste.py (satni.db:n tuonnin jälkeen)
"""
import collections
import json
import os
import sqlite3

import gradation

HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(HERE, "web", "kielioppi-aste.js")


GROUPS = [
    ("Kaksi samaa → yksi", "Heikoimmassa kirjain on vain kerran. Asteet III ja II kirjoitetaan usein samalla tavalla.", ["Duppalkonsonánttat 1"]),
    ("h + konsonantti", "Kolme astetta. Heikoimmassa h katoaa ja konsonantti muuttuu.", ["Joavku 3: h-čoahkit"]),
    ("b, d, g + m, n, nj tai ŋ", "Alku kovenee ja sitten katoaa: dn → tn → n.", ["Joavku 4: klusiila + nasála"]),
    ("bb, dd, gg … → pp, tt, kk …", "Pehmeä pari vaihtuu kovaan. Lisäksi ddj → dj → j.", ["Duppalkonsonánttat 2"]),
    ("r + konsonantti", "Heikossa jälkimmäinen kirjain on kahdesti.", ["Joavku 6: r-čoahkit"]),
    ("v + konsonantti", "Heikossa jälkimmäinen kirjain on kahdesti.", ["Joavku 6: v-čoahkit"]),
    ("i + konsonantti", "Heikossa jälkimmäinen kirjain on kahdesti.", ["Joavku 6: i-čoahkit"]),
    ("s, š tai t + konsonantti", "Heikossa jälkimmäinen kirjain on kahdesti.", ["Joavku 6: s-/š-/t-čoahkit"]),
    ("l + konsonantti", "Heikossa jälkimmäinen kirjain on kahdesti.", ["Joavku 6: l-čoahkit"]),
    ("m, n tai ŋ + konsonantti", "Heikossa jälkimmäinen kirjain on kahdesti.", ["Joavku 6: nasála čoahkit"]),
    ("đ + konsonantti", "Heikossa jälkimmäinen kirjain on kahdesti.", ["Joavku 6: đ-čoahkit"]),
    ("Kolme konsonanttia, lopussa m, n, nj tai ŋ", "r:n jälkeen keskimmäinen kovenee (rbm → rpm). Muiden jälkeen se katoaa ja viimeinen kahdentuu (ibm → imm).",
     ["Joavku 7", "Joavku 5"]),
    ("k + s, š, c, č tai t", "k vaihtuu v:ksi, ja viimeinen kirjain kahdentuu: kt → vtt.", ["Joavku 9: k-čoahkit"]),
    ("Pitkät yhtymät", "Harvinaiset. Viimeinen kirjain kahdentuu.", ["Joavku 8"]),
]

# Esimerkkisanojen norja ja englanti silloin, kun sanakirjassa ei ole sopivaa merkitystä sillä kielellä (käyttäjä 2026-12-03). Tehty
# sanakirjan suomennoksen ja norjannoksen mukaan; vain tähän taulukkoon, ei sanakirjaan. (sana, sanaluokka): (norja, englanti)
MERKITYS = {
    ("áŋgiruššat", "V"): ("", "to strive"), ("maŋŋu", "N"): ("", "disadvantage"), ("sámediggi", "N"): ("", "Sámi Parliament"),
    ("resursa", "N"): ("", "resource"), ("raporta", "N"): ("", "report"), ("dearpat", "V"): ("", "to hammer"), ("fierca", "N"): ("", "ram"),
    ("hárči", "N"): ("", "crotch"), ("joavku", "N"): ("", "group"), ("astronávta", "N"): ("astronaut", ""), ("válgabiire", "N"): ("", "constituency"),
    ("čáihmi", "N"): ("fregne", ""), ("ritma", "N"): ("", "rhythm"), ("dispa", "N"): ("", "exemption"), ("tealtá", "N"): ("", "tent"),
    ("oaiveskálžu", "N"): ("", "skull"), ("molsut", "V"): ("", "to change"), ("proseanta", "N"): ("", "per cent"), ("konfereansa", "N"): ("", "conference"),
    ("diŋga", "N"): ("", "thing"), ("skeaŋka", "N"): ("", "gift"), ("vanca", "N"): ("", "boat"), ("goanzi", "N"): ("klossete", "clumsy"),
    ("stánži", "N"): ("", "mud"), ("roamši", "N"): ("", "unevenness"), ("alitjeađjá", "N"): ("turt", "alpine sow-thistle"), ("bađvi", "N"): ("belg", "pod"),
    ("ruvdnu", "N"): ("", "crown"), ("tearbma", "N"): ("", "term"), ("rávdnji", "N"): ("", "current"), ("skurdnji", "N"): ("udugelig person", "good-for-nothing"),
    ("nákca", "N"): ("", "ability"), ("gáiski", "N"): ("", "fern"), ("rámškut", "V"): ("", "to flap"),
    # Sanakirjan ensimmäinen englanti on samannäköisen toisen sanan merkitys
    ("girji", "N"): ("", "book"), ("rumbu", "N"): ("", "drum"), ("skuolfi", "N"): ("", "owl"), ("ruonáčáihni", "N"): ("", "green woodpecker"),
}
# Ei esimerkiksi: kielten ensimmäiset merkitykset kuvaavat eri asioita (pisama / hakkespett)
OHITA = {("čáihni", "N")}
# Sanakirjan suomennoksista se, jota norja ja englantikin tarkoittavat (riifu: etana, harava / rake / rake)
SUOMI = {("riifu", "N"): "harava"}

# gradation.py:n omat rivit (maritiima, Áiná), joita Oahpan taulukossa ei ole, ja Oahpan rivit, joille sanakirjassa ei ole substantiivia tai verbiä
EI_OAHPASSA = {("im", "imm", ""), ("in", "inn", "")}
VAIN_OAHPASSA = {("rz", "rzz", ""): "Joavku 6: r-čoahkit", ("šv", "švv", ""): "Joavku 6: s-/š-/t-čoahkit"}


def main():
    db = sqlite3.connect(os.path.join(HERE, "satni.db"))
    forms = collections.defaultdict(dict)
    for w, s, t in db.execute("SELECT word_id, surface, tag FROM paradigms WHERE tag IN ('Sg+Acc', 'Sg+Nom', 'Inf', 'Ind+Prs+Sg1') ORDER BY word_id, rowid"):
        forms[w].setdefault(t, s)
    examples, count, seen = collections.defaultdict(list), collections.Counter(), set()
    for i, w, p, g, r, gd, hd, fi in db.execute(
            "SELECT id, sme_lemma, pos, gradation_group, gradation_row, gd_cluster, hd_cluster, finnish_translation FROM dictionary "
            "WHERE gradation_group <> '' AND pos IN ('N', 'V') ORDER BY COALESCE(freq, 0) DESC, sme_lemma, id"):
        k = (g, r, gd, hd)
        count[k] += 1
        base, weak = forms[i].get("Sg+Nom" if p == "N" else "Inf"), forms[i].get("Sg+Acc" if p == "N" else "Ind+Prs+Sg1")
        if (fi and (w, p) not in OHITA and base == w and weak and w[0].islower() and "-" not in w and len(w) < 12 and base != weak and gd in base and hd in weak
                and len(examples[k]) < 1 and (w, p) not in seen and not any(w.endswith(o[0]) or o[0].endswith(w) for o in examples[k])):
            examples[k].append([w, weak, SUOMI.get((w, p), fi.split(",")[0].strip()), p, *MERKITYS.get((w, p), ())])
            seen.add((w, p))
    table = collections.defaultdict(list)  # Oahpan ryhmä -> [[III, II, I], [[vahva, heikko, sanoja, esimerkki]]]
    names = {k[0] for k in count}
    for name, rows in gradation.GRADATION_TABLE:
        for n in sorted(x for x in names if x == name or name.startswith("Joavku 6") and x.startswith("Joavku 6")):
            for row in rows:
                if row in EI_OAHPASSA:
                    continue
                key = " · ".join(f"{v} ({grade})" for v, grade in zip(row, ("III", "II", "I")) if v)
                pairs = sorted(([k[2], k[3], count[k], examples[k][:1]] for k in count if k[:2] == (n, key)), key=lambda x: (-x[2], x[:2]))
                if pairs or VAIN_OAHPASSA.get(row) == n:
                    table[n].append([list(row), pairs])
    # Oma ryhmittely sen mukaan, mitä kirjaimille tapahtuu (käyttäjä 2026-12-03: ei Oahpan sivun kopiota); yleisin sarja ensin
    out = []
    for title, note, sources in GROUPS:
        rows = [r for x in sources for r in table.pop(x, [])]
        rows.sort(key=lambda r: (-sum(q[2] for q in r[1]), r[0]))
        if rows:
            out.append([title, note, rows])
    assert not table, sorted(table)
    with open(OUT, "w", encoding="utf-8") as f:
        f.write("// kielioppi_aste.py: astevaihtelun ryhmät (Oahpa, Giellatekno, UiT) ja esimerkkisanat sanakirjasta (GiellaLT)\n")
        f.write("window.KIELIOPPI_ASTE = " + json.dumps(out, ensure_ascii=False, separators=(",", ":")) + ";\n")
    print(len(out), "ryhmää,", sum(len(x[2]) for x in out), "riviä,", sum(count.values()), "sanaa,", os.path.getsize(OUT), "tavua")


if __name__ == "__main__":
    main()
