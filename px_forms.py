"""Omistusliitteelliset ja muut täydet taivutusmuodot omaan tiedostoonsa satni-px.db (1.3.0, käyttäjä 2026-11-29).

Sama muotojoukko kuin UiT:n paradigmasivulla (gtweb.uit.no smi.cgi mode=full), sama GiellaLT-generaattori kuin
sovelluksen taulukoissa (src/fst/generator-gt-norm.hfst):
  - substantiivit: Sg Nom/Gen/Acc/Ill/Loc/Com, Pl Gen/Acc/Ill/Loc/Com ja Ess × 9 omistusliitettä, Pl Nom vain
    PxSg1/PxDu1/PxPl1 (111 muotoa)
  - adjektiivit: perusmuodon omistusliitteet kuten substantiiveilla, ja vertailu- ja yliaste kaikissa sijoissa
    omistusliitteineen (vertailuasteen essiivillä ei omistusliitettä, kuten UiT:llä)
  - verbit: gerundi omistusliitteellä (manadettiinan)
Generaattorin reitti on sanan dictionary.fst_tags (johdokset: bissehit+V+TV+Der/NomAct+N), kuten taulukoissa.
Erisnimet jätetään pois. Sanat, joille generaattori ei anna muotoja (media, čáppat), jäävät ilman, kuten UiT:llä.

Käyttö: python3 px_forms.py [satni.db] [ulos.db] [rinnakkain]   (oletus satni.db -> satni-px.db, 4)
Muistia vievä: aja koneella, jossa on runsaasti muistia; erät 5 000 kyselyä.
"""
import os
import sqlite3
import subprocess
import sys
from concurrent.futures import ThreadPoolExecutor

SCRIPT_DIR = os.path.dirname(os.path.abspath(__file__))
GENERATOR = os.path.join(SCRIPT_DIR, "src", "fst", "generator-gt-norm.hfst")
PX = ["PxSg1", "PxSg2", "PxSg3", "PxDu1", "PxDu2", "PxDu3", "PxPl1", "PxPl2", "PxPl3"]
CASES_PX = ["Sg+Nom", "Sg+Gen", "Sg+Acc", "Sg+Ill", "Sg+Loc", "Sg+Com", "Pl+Gen", "Pl+Acc", "Pl+Ill", "Pl+Loc", "Pl+Com", "Ess"]
PL_NOM_PX = ["PxSg1", "PxDu1", "PxPl1"]
CASES_PLAIN = ["Attr", "Sg+Nom", "Sg+Gen", "Sg+Acc", "Sg+Ill", "Sg+Loc", "Sg+Com",
               "Pl+Nom", "Pl+Gen", "Pl+Acc", "Pl+Ill", "Pl+Loc", "Pl+Com", "Ess"]


def nominal_px(no_ess_px=False):
    """Omistusliitteelliset tagit (ilman reittiä): 111, vertailuasteella 102."""
    tags = [f"{c}+{p}" for c in CASES_PX if not (no_ess_px and c == "Ess") for p in PX]
    return tags + [f"Pl+Nom+{p}" for p in PL_NOM_PX]


def word_tags(pos):
    """[(näytettävä tagi, generaattorin jatko)] sanaluokalle."""
    if pos == "N":
        return [(t, "+" + t) for t in nominal_px()]
    if pos == "A":
        out = [(t, "+" + t) for t in nominal_px()]
        for deg, no_ess in (("Comp", True), ("Superl", False)):
            # Vertailu- ja yliasteen tavalliset sijamuodot (sovelluksessa nyt vain Attr ja Sg Nom) ja omistusliitteet
            out += [(f"{deg}+{t}", f"+Der/{deg}+A+{t}") for t in CASES_PLAIN]
            out += [(f"{deg}+{t}", f"+Der/{deg}+A+{t}") for t in nominal_px(no_ess)]
        return out
    if pos == "V":
        return [(f"Ger+{p}", f"+Ger+{p}") for p in PX]
    return []


def lookup(chunk):
    o = subprocess.run(["hfst-lookup", "-q", GENERATOR], input="\n".join(chunk) + "\n",
                       capture_output=True, text=True, check=True).stdout
    res = {}
    for line in o.splitlines():
        p = line.split("\t")
        if len(p) >= 2 and not p[1].endswith("+?"):
            res.setdefault(p[0], []).append(p[1])
    return res


BATCH = 5000  # hfst-lookup kasvaa ~36 kt/kysely: 5 000 kyselyä ~300 Mt/prosessi (2,35 milj. kyselyä yhdelle prosessille vei koneen muistin)


def batches(words):
    """Kyselyerät sanoittain (enintään BATCH kyselyä): [(kyselyt, [(kysely, sana, tagi)])]."""
    qs, meta = [], []
    for wid, pos, routes in words:
        # Useampi reitti " | "-erottimella (A-vitamiidna+N | a-vitamiidna+N); nimet ja lyhenteet (+Prop, +ACR) pois
        for route in dict.fromkeys(r.strip() for r in routes.split("|")):
            if not route or "+Prop" in route or "+ACR" in route:
                continue
            for tag, cont in word_tags(pos):
                q = route + cont
                qs.append(q)
                meta.append((q, wid, tag))
        if len(qs) >= BATCH:
            yield qs, meta
            qs, meta = [], []
    if qs:
        yield qs, meta


def main(src="satni.db", dst="satni-px.db", workers=4):
    db = sqlite3.connect(os.path.join(SCRIPT_DIR, src))
    words = db.execute("""SELECT id, pos, fst_tags FROM dictionary
                          WHERE pos IN ('N', 'A', 'V') AND fst_tags IS NOT NULL AND COALESCE(subtype, '') != 'Prop'
                          AND EXISTS (SELECT 1 FROM paradigms p WHERE p.word_id = dictionary.id)
                          ORDER BY id""").fetchall()
    if os.environ.get("PX_LIMIT"):  # koeajo: vain N ensimmäistä sanaa
        words = words[:int(os.environ["PX_LIMIT"])]
    total = sum(len(word_tags(p)) * len([r for r in t.split('|') if r.strip() and '+Prop' not in r and '+ACR' not in r]) for _, p, t in words)
    print(f"  {len(words)} sanaa, {total} generointikyselyä, erissä {BATCH}, {workers} rinnakkain", flush=True)
    path = os.path.join(SCRIPT_DIR, dst)
    if os.path.exists(path):
        os.remove(path)
    out = sqlite3.connect(path)
    out.execute("PRAGMA page_size = 4096")
    out.executescript("""CREATE TABLE tags (id INTEGER PRIMARY KEY, tag TEXT UNIQUE);
                         CREATE TABLE forms (word_id INTEGER, tag_id INTEGER, surface TEXT);""")
    tag_id, words_with, n_rows, done = {}, set(), 0, 0

    def run(batch):
        qs, meta = batch
        return lookup(qs), meta

    def bounded(ex, it, limit):
        # Vain muutama erä kerrallaan muistissa (Executor.map lähettäisi kaikki 7 milj. kyselyä heti)
        from collections import deque
        pend = deque()
        for b in it:
            pend.append(ex.submit(run, b))
            if len(pend) >= limit:
                yield pend.popleft().result()
        while pend:
            yield pend.popleft().result()

    with ThreadPoolExecutor(int(workers)) as ex:
        for gen, meta in bounded(ex, batches(words), int(workers) * 2):
            rows, seen = [], set()
            for q, wid, tag in meta:
                for s in gen.get(q, []):
                    if (wid, tag, s) in seen:  # sama muoto kahdesta reitistä
                        continue
                    seen.add((wid, tag, s))
                    if tag not in tag_id:
                        tag_id[tag] = len(tag_id) + 1
                    rows.append((wid, tag_id[tag], s))
                    words_with.add(wid)
            out.executemany("INSERT INTO forms VALUES (?, ?, ?)", rows)
            n_rows += len(rows); done += len(meta)
            if done % 500000 < BATCH:
                out.commit()
                print(f"  {done}/{total} kyselyä, {n_rows} muotoa", flush=True)
    out.executemany("INSERT INTO tags VALUES (?, ?)", [(i, t) for t, i in tag_id.items()])
    out.execute("CREATE INDEX idx_forms_word ON forms(word_id)")
    out.execute("CREATE INDEX idx_forms_surface ON forms(surface)")
    out.commit()
    out.execute("VACUUM")
    out.close()
    by_pos = {}
    for wid, pos, _ in words:
        by_pos.setdefault(pos, [0, 0])[0] += 1
        by_pos[pos][1] += wid in words_with
    print(f"  {n_rows} muotoa, {len(tag_id)} tagia; sanoja muodoilla: "
          + ", ".join(f"{p} {b}/{a}" for p, (a, b) in sorted(by_pos.items())), flush=True)


if __name__ == "__main__":
    main(*sys.argv[1:4])
