"""Englannin yhdyssanareitti (kokeellinen, 2026-12-09): saamen yhdyssana osiin GiellaLT:n analysaattorilla, osien
englanti sanakirjan omista englanninnoksista (meanings, ihmisen tekemät) ja yhdistelmä valitaan englannin korpuksesta
(Leipzig eng_news_2023 + eng_wikipedia_2016, CC BY; web/data/satni-eng-ngram.db.gz) samalla tavalla kuin sovelluksen
haku (app.js: chooseCompoundEng): yhdyssanana (dog + house = doghouse) tai kahden sanan ilmauksena (opening time).

EI KONEKÄÄNNÖSTEN KETJUJA: syötteinä vain sanakirjan englanninnokset ja korpuksen frekvenssit. Tulos on yksi reitti
eng_mt.py:n äänestyksessä (reitti "cmp"), ei koskaan yksinään sanakirjaan.

  python3 eng_cmp.py            -> eng_cmp.tsv (saame, sanaluokka, englanti, pisteet, osat) kaikille kaksiosaisille
  python3 eng_cmp.py --kalibroi -> tarkkuus sanoilla, joilla englanti on (pisteluokittain)
"""
import collections
import gzip
import math
import os
import re
import shutil
import sqlite3
import subprocess
import sys
import tempfile

import buildpaths

SCRIPT_DIR = os.path.dirname(os.path.abspath(__file__))
DB_FILE = os.path.join(SCRIPT_DIR, "satni.db")
NGRAM_GZ = os.path.join(SCRIPT_DIR, "web", "data", "satni-eng-ngram.db.gz")
OUT = os.path.join(SCRIPT_DIR, "eng_cmp.tsv")
ANALYSER = os.path.join(buildpaths.FST, "analyser-gt-norm.hfstol")
STOP = re.compile(r"^(to|a|an|the|be)\s+", re.I)


def items(s, n=3):
    out = []
    for p in re.split(r"[,;]", re.sub(r"\([^)]*\)", "", s or "")):
        p = STOP.sub("", p.strip(" .").lower())
        if p and " " not in p and p not in out:
            out.append(p)
    return out[:n]


class Ngram:
    def __init__(self):
        self.tmp = tempfile.NamedTemporaryFile(suffix=".db", delete=False).name
        with gzip.open(NGRAM_GZ) as s, open(self.tmp, "wb") as d:
            shutil.copyfileobj(s, d)
        self.db = sqlite3.connect(self.tmp)
        self.ids = dict(self.db.execute("SELECT w, id FROM fin_vocab"))
        self.uni = dict(self.db.execute("SELECT id, n FROM fin_unigram"))

    def u(self, w):
        i = self.ids.get(w)
        return self.uni.get(i, 0) if i else 0

    def bi(self, a, b):
        i, j = self.ids.get(a), self.ids.get(b)
        if not i or not j:
            return 0
        r = self.db.execute("SELECT n FROM fin_bigram WHERE a = ? AND b = ?", (i, j)).fetchone()
        return r[0] if r else 0

    def close(self):
        self.db.close()
        os.unlink(self.tmp)


def choose(q, heads, lasts):
    """Sama pisteytys kuin app.js:n chooseCompoundEng."""
    best = None
    for hr, h in enumerate(heads[:3]):
        for lr, last in enumerate(lasts[:3]):
            rank = hr + lr
            nj, n2 = q.u(h + last), q.bi(h, last)
            if nj > 0:
                sc = math.log(nj) + 1 - 0.4 * rank
                if not best or sc > best[0]:
                    best = (sc, h + last)
            if n2 > 1:
                sc = math.log(n2) - 0.4 * rank
                if not best or sc > best[0]:
                    best = (sc, h + " " + last)
    return best


def splits(lemmas):
    """Kaksiosaiset jaot: vain analyysit, joissa molemmat osat ovat perussanoja (ei johdoksia) ja jako on yksiselitteinen."""
    out = subprocess.run(["hfst-lookup", "-q", ANALYSER], input="\n".join(lemmas) + "\n",
                         capture_output=True, text=True, check=True).stdout
    res = collections.defaultdict(set)
    for line in out.split("\n"):
        f = line.split("\t")
        if len(f) < 2 or f[1].count("#") != 1 or "Der/" in f[1]:
            continue
        a, b = f[1].split("#")
        m1, m2 = re.match(r"([^+]+)\+(N|A|V)\+", a), re.match(r"([^+]+)\+N\+Sg\+Nom$", b)
        if m1 and m2:
            res[f[0]].add((m1.group(1), m2.group(1)))
    return {w: next(iter(s)) for w, s in res.items() if len(s) == 1}


def main():
    db = sqlite3.connect(DB_FILE)
    eng, part = collections.defaultdict(list), collections.defaultdict(list)
    fin, nob = collections.defaultdict(list), collections.defaultdict(list)
    for lem, lang, tr in db.execute("SELECT d.sme_lemma, m.lang, m.translations FROM dictionary d JOIN meanings m ON m.word_id = d.id "
                                    "WHERE m.lang IN ('eng', 'fin', 'nob') ORDER BY d.id, m.nr"):
        dst = {"eng": eng, "fin": fin, "nob": nob}[lang]
        for x in items(tr, 6):
            if x not in dst[lem]:
                dst[lem].append(x)
    # Osan englanti: sanakirjan oma englanti; muuten osan suomennoksen tai norjannoksen englanti ihmisen tekemistä
    # sanakirjoista (FinnWordNet, Wiktionary; samat kuin eng_mt.py:n reiteissä 2 ja 3), ei konekäännöstä
    import eng_mt
    D = eng_mt.load_dicts() if "--vain-englanti" not in sys.argv else None

    def part_eng(lem):
        if lem in part:
            return part[lem]
        out = list(eng.get(lem, []))
        if D and len(out) < 3:
            for src, names in ((fin.get(lem, [])[:2], ("fi_wn", "fi_kaikki")), (nob.get(lem, [])[:2], ("nb_kaikki",))):
                for x in src:
                    for name in names:
                        for e in sorted(D[name].get(x, ())):
                            e = STOP.sub("", e)
                            if " " not in e and e.isalpha() and e not in out:
                                out.append(e)
        part[lem] = out[:3]
        return part[lem]
    words = [(w, p) for w, p in db.execute("SELECT DISTINCT sme_lemma, pos FROM dictionary WHERE pos = 'N'")
             if w and w.isalpha() and len(w) > 6 and not w[:1].isupper()]  # ei nimiä (Stuorasuolu ≠ Big island)
    sp = splits(sorted({w for w, _ in words}))
    q = Ngram()
    rows = []
    for w, p in words:
        if w not in sp:
            continue
        a, b = sp[w]
        ea, eb = part_eng(a), part_eng(b)
        if not ea or not eb:
            continue
        c = choose(q, ea, eb)
        if c:
            rows.append((w, p, c[1], round(c[0], 2), f"{a}+{b}"))
    q.close()
    if "--kalibroi" in sys.argv:
        bins = collections.defaultdict(lambda: [0, 0])
        ex = collections.defaultdict(list)
        for w, p, e, sc, parts in rows:
            gold = eng.get(w)
            if not gold:
                continue
            gold_all = {g.replace(" ", "").replace("-", "") for g in gold}
            ok = e.replace(" ", "").replace("-", "") in gold_all
            k = "≥6" if sc >= 6 else "4–6" if sc >= 4 else "2–4" if sc >= 2 else "<2"
            bins[k][0] += ok
            bins[k][1] += 1
            if not ok and len(ex[k]) < 8:
                ex[k].append(f"{w}={e} (sanakirja: {', '.join(gold[:3])})")
        for k in ("≥6", "4–6", "2–4", "<2"):
            o, n = bins[k]
            print(f"pisteet {k}: {o}/{n} = {100 * o / max(n, 1):.0f} % täsmälleen sanakirjan englanti")
            for x in ex[k]:
                print("   ", x)
        noeng = sum(1 for r in rows if not eng.get(r[0]))
        print(f"ehdotuksia sanoille, joilla ei ole englantia: {noeng}")
        return
    with open(OUT, "w", encoding="utf-8") as f:
        f.write("# eng_cmp.py: englannin yhdyssanareitti (osien sanakirjaenglanti + Leipzigin englanti). Sarakkeet: saame, sanaluokka, englanti, pisteet, osat\n")
        for r in sorted(rows):
            f.write("\t".join(map(str, r)) + "\n")
    print(f"{OUT}: {len(rows)} riviä")


if __name__ == "__main__":
    main()
