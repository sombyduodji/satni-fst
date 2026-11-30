"""Suomenkielisten käännösten omistusliitteelliset muodot (1.3.0, käyttäjä 2026-11-29): äiti -> äitini, äidillesi,
kodissaan, tehdessäni. Saamen omistusliitteellisten muotojen (satni-px.db, px_forms.py) suomennoksia varten.

LÄHTEET: GiellaLT lang-fin -generaattori (GPL-3.0) tekee muodot; Voikko (voikko-fi, GPL) vahvistaa jokaisen:
muoto hyväksytään vain, jos Voikko tunnistaa sen saman sanan oikeaksi sijaksi, luvuksi ja omistusliitteeksi
(äidini, äitillemme ja äiteissään hylätään, äitini, äidillemme ja äideissään kelpaavat). Sovelluksen sääntö
(web/app.js finPx) antoi astevaihtelullisille sanoille vääriä muotoja (äidin -> äidini, oikea äitini).

Sanat: fin_forms-taulun suomenkieliset substantiivit, adjektiivit ja verbit (sama sanavalinta kuin fin_forms.py).
Solut: Sg/Pl × Nom, Gen, Par, Ine, Ela, Ill, All, Ess, Ade, Abl, Tra × PxSg1..PxPl3 (suomessa ei duaalia; saamen
duaali = monikko); adjektiiveille myös vertailu- ja yliaste; verbeille 2. infinitiivin inessiivi (tehdessäni =
saamen gerundi + omistusliite).

Käyttö: python3 fin_px.py sanat.tsv ulos.tsv [rinnakkain]
  sanat.tsv: sana \t sanaluokka (N/A/V), esim. sqlite3 -separator $'\\t' satni.db "SELECT word, pos FROM fin_forms
  WHERE pos IN ('N','A','V')"
  ulos.tsv: sana \t sanaluokka \t solu=muoto/muoto;... (solu esim. Sg+Ill+PxSg2, Comp+Sg+Ine+PxPl1, InfE+Ine+PxSg1)
Muistia vievä (miljoonia generointeja ja Voikko-analyyseja): aja koneella, jossa on runsaasti muistia.
"""
import collections
import multiprocessing as mp
import os
import re
import subprocess
import sys

import fin_forms as ff

PX = ["PxSg1", "PxSg2", "PxSg3", "PxPl1", "PxPl2", "PxPl3"]
CASES = ["Nom", "Gen", "Par", "Ine", "Ela", "Ill", "All", "Ess", "Ade", "Abl", "Tra"]
VOIKKO_PX = {"PxSg1": "1s", "PxSg2": "2s", "PxSg3": "3", "PxPl1": "1p", "PxPl2": "2p", "PxPl3": "3"}
CHUNK = 20000  # hfst-optimized-lookup: kyselyt erissä, ettei yksi prosessi kasva suureksi


def cells(pos):
    """[(solu, generaattorin jatko vartalon perään)]"""
    nominal = [(f"{n}+{c}+{p}", f"+{n}+{c}+{p}") for n in ("Sg", "Pl") for c in CASES for p in PX]
    if pos == "N":
        return nominal
    if pos == "A":
        return nominal + [(f"{d}+{n}+{c}+{p}", f"+{d}+{n}+{c}+{p}") for d in ("Comp", "Superl") for n, c, p in
                          ((n, c, p) for n in ("Sg", "Pl") for c in CASES for p in PX)]
    if pos == "V":
        return [(f"InfE+Ine+{p}", f"+Act+InfE+Sg+Ine+{p}") for p in PX]
    return []


def plan_words(words):
    """{(sana, sanaluokka): (alkuosa, [vartalot])} kuten fin_forms.add_fin_forms; tuntemattomalle yhdyssanalle
    pisin tunnettu loppuosa (korkea + messu)."""
    analyses = ff.lookup(ff.ANALYSER, sorted({w for w, _ in words}))
    plan, missing = {}, []
    for word, pos in words:
        st = ff.stems(word, pos, analyses.get(word, []))
        if not st and pos == "N":
            st = ff.stems(word, "A", analyses.get(word, []))
        if st:
            plan[(word, pos)] = ("", st)
        elif "-" not in word and " " not in word:
            missing.append((word, pos))
    tails = {w[i:] for w, _ in missing for i in range(2, len(w) - 2)}
    tail_an = ff.lookup(ff.ANALYSER, sorted(tails))
    for word, pos in missing:
        for i in range(2, len(word) - 2):
            st = ff.stems(word[i:], pos, tail_an.get(word[i:], []))
            if not st and pos == "N":
                st = ff.stems(word[i:], "A", tail_an.get(word[i:], []))
            if st:
                plan[(word, pos)] = (word[:i], st)
                break
    # Vartalo kelpaa vain, jos se tuottaa käännöksen (loppuosan) perusmuodon
    cit = {}
    for (word, pos), (pre, st) in plan.items():
        for s in st:
            tag = ff.CITATION_TAGS["N" if pos == "A" and "+N" in s.split("#")[-1] else pos]
            cit[s + tag] = (word, pos, s)
    gen = ff.lookup(ff.GENERATOR, sorted(cit), generate=True)
    valid = collections.defaultdict(list)
    for q, (word, pos, s) in cit.items():
        if word[len(plan[(word, pos)][0]):] in gen.get(q, []):
            valid[(word, pos)].append(s)
    return {k: (plan[k][0], v) for k, v in valid.items()}


def gen_chunk(queries):
    return ff.lookup(ff.GENERATOR, queries, generate=True)


VOIKKO = None


def voikko_init():
    global VOIKKO
    import libvoikko
    VOIKKO = libvoikko.Voikko("fi")


def expected(cell):
    """Solu -> (hyväksytyt sijat, luku tai None, vertailuaste tai None, omistusliite, verbi?)"""
    parts = cell.split("+")
    px = VOIKKO_PX[parts[-1]]
    if parts[0] == "InfE":
        return None, None, None, px, True
    deg = {"Comp": "comparative", "Superl": "superlative"}.get(parts[0])
    if deg:
        parts = parts[1:]
    n, c = parts[0], parts[1]
    # Omistusliite yhdistää nominatiivin ja genetiivin (äitini = äiti / äidin), monikon nominatiivi on yksikön
    # näköinen (taloni = talot + liite): Voikko analysoi ne yksikön nominatiiviksi
    if c in ("Nom", "Gen") and not (n == "Pl" and c == "Gen"):
        return {"nimento", "omanto"}, None, deg, px, False
    return {ff.VOIKKO_CASES[c]}, "singular" if n == "Sg" else "plural", deg, px, False


def voikko_ok(item):
    """(sana, solu, muodot) -> hyväksytyt muodot järjestyksessä"""
    word, cell, forms = item
    cases, number, deg, px, verb = expected(cell)
    keep = []
    for f in forms:
        if not VOIKKO.spell(f):
            continue
        for a in VOIKKO.analyze(f):
            if a.get("POSSESSIVE") != px or a.get("BASEFORM", "").lower() != word.lower():
                continue
            if verb:
                if a.get("MOOD") == "E-infinitive" and a.get("SIJAMUOTO") in (None, "sisaolento"):
                    keep.append(f); break
                continue
            case_ok = a.get("SIJAMUOTO") in cases and (number is None or a.get("NUMBER") == number)
            deg_ok = a.get("COMPARISON") == deg if deg else a.get("COMPARISON") in (None, "positive")
            if case_ok and deg_ok:
                keep.append(f); break
    return word, cell, keep


def order(forms):
    """Vanhat rinnakkaismuodot pois. 3. persoonan -nsa/-nsä vokaalin jälkeen pois, kun vokaalinpidennys on (kodissansa -> kodissaan; molemmat
    yleiskieltä, pidennetty tavallisempi); muuten generaattorin järjestys."""
    long = lambda f: f[:-3] + f[-4] + "n" if re.search(r"[aeiouyäö]ns[aä]$", f) else None
    # Vanha monikon genetiivi -tten (Aasioittensa), kun -den on (Aasioidensa), kuten fin_forms.clean_variants
    return [f for f in forms if long(f) not in forms and not ("tten" in f and f.replace("tten", "den") in forms)] or forms


def main(src, dst, workers=8):
    workers = int(workers)
    words = [tuple(l.rstrip("\n").split("\t")[:2]) for l in open(src, encoding="utf-8") if l.strip()]
    words = [(w, p) for w, p in words if p in ("N", "A", "V")]
    plan = plan_words(words)
    print(f"  {len(words)} sanaa, {len(plan)} taivutettavissa", flush=True)
    reqs = []  # (sana, sanaluokka, solu, kysely, alkuosa)
    for (word, pos), (pre, st) in plan.items():
        for s in st:
            for cell, cont in cells(pos):
                reqs.append((word, pos, cell, s + cont, pre))
    queries = sorted({r[3] for r in reqs})
    print(f"  {len(queries)} generointikyselyä", flush=True)
    gen = {}
    with mp.Pool(workers) as pool:
        for part in pool.imap_unordered(gen_chunk, [queries[i:i + CHUNK] for i in range(0, len(queries), CHUNK)]):
            gen.update(part)
    # Analysaattorin murre- ja virhemerkinnät (Dial, Err/, Use/) pois, kun vaihtoehto on
    multi = sorted({f for fs in gen.values() if len(fs) > 1 for f in fs})
    an = {}
    with mp.Pool(workers) as pool:
        for part in pool.imap_unordered(analyse_chunk, [multi[i:i + CHUNK] for i in range(0, len(multi), CHUNK)]):
            an.update(part)
    found = collections.defaultdict(list)  # (sana, sanaluokka, solu) -> muodot
    for word, pos, cell, q, pre in reqs:
        fs = gen.get(q, [])
        std = [f for f in fs if not any(re.search(r"\+(Dial|Err/|Use/)", a) for a in an.get(f, []))] or fs
        for f in std:
            f = pre + f
            if f not in found[(word, pos, cell)]:
                found[(word, pos, cell)].append(f)
    print(f"  {sum(len(v) for v in found.values())} ehdokasta {len(found)} soluun, Voikko-tarkistus", flush=True)
    items = [(w, c, fs) for (w, p, c), fs in found.items()]
    pos_of = {(w, c): p for (w, p, c) in found}
    ok = collections.defaultdict(dict)
    rejected_cells = 0
    with mp.Pool(workers, initializer=voikko_init) as pool:
        for i, (w, c, keep) in enumerate(pool.imap_unordered(voikko_ok, items, chunksize=2000)):
            if keep:
                ok[(w, pos_of[(w, c)])][c] = order(keep)
            else:
                rejected_cells += 1
            if i and i % 500000 == 0:
                print(f"    {i}/{len(items)}", flush=True)
    with open(dst, "w", encoding="utf-8") as out:
        for (w, p), cs in sorted(ok.items()):
            out.write(f"{w}\t{p}\t" + ";".join(f"{c}={'/'.join(fs)}" for c, fs in sorted(cs.items())) + "\n")
    n_forms = sum(len(cs) for cs in ok.values())
    by_pos = collections.Counter(p for (_, p) in ok)
    print(f"VALMIS: {len(ok)} sanaa ({dict(by_pos)}), {n_forms} solua; Voikko hylkäsi kokonaan {rejected_cells} solua", flush=True)


def analyse_chunk(forms):
    return ff.lookup(ff.ANALYSER, forms)


if __name__ == "__main__":
    main(*sys.argv[1:4])
