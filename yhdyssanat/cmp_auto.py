"""Yhdyssanojen suomennosehdotukset osista (cmp_auto.tsv; käyttäjä 2026-12-10: "tunnista sanat, joilta puuttuu suomennos,
koska ne ovat kahden tunnetun sanan yhdistelmä").

Menetelmä (kaikki lähteet ihmisten kirjoittamia, ei konekäännöstä):
1. Osien suomennokset opitaan sanakirjan omista suomennetuista yhdyssanoista: kun yhdyssana jaetaan sovelluksen omalla
   jakajalla (split.js: splitCompound) ja sen suomennos on suomen yhdyssana, nähdään, miten kumpikin osa suomennetaan
   yhdyssanassa (váldo- = pää-, -guovlu = -alue, ahke- = vanhuus-, nuoraid- = nuoriso-). Kova valinta kolmella kierroksella.
2. Sanalle ilman suomennosta ehdokkaat: opitut alku- ja loppuosat ja osien sanakirjasuomennokset (myös suomen
   yhdyssanojen alkumuodot, fin_cmp).
3. Ehdokas kelpaa vain, jos se esiintyy suomen korpuksissa (perusmuoto tai taivutusmuoto, yhteensä vähintään 10 kertaa):
   Kansalliskirjaston sanomalehtien unigrammit 1950-2000 (FNC1, CC BY), Leipzig fin_news (satni-fin-ngram) ja GiellaLT:n
   corpus-fin. Kumpikin osa on tuettu (opittu vähintään kahdesta yhdyssanasta tai osan oma suomennos), ja paras ehdokas
   erottuu seuraavasta.

Kalibrointi 2026-12-10: sanakirjan omat yhdyssanat jätä-yksi-pois -kokeena 4 873 ehdotusta, 84,9 % täsmälleen sanakirjan
suomennos (käsin otos: noin puolet muista on oikeita synonyymejä); äidinkielisen puhujan 96 vastausta: 47/50 oikein.
Siksi ehdotukset näytetään merkittyinä (≈ osista, tarkistamaton) ja tarjotaan Auta käännöksissä -näkymässä vahvistettaviksi.

Aja (data/satni-web.db.gz valmiina):
  node yhdyssanat/split.js web sanat.txt > jaot.json   (sanat.txt: pitkät substantiivit, ks. main)
  python3 yhdyssanat/cmp_auto.py                       -> cmp_auto.tsv (sana, sanaluokka, suomennos, osat, esiintymät)
Ympäristö: FNC1_UNIGRAMS = klk_fi_unigrams_182x_200x.zip (local-paths.env), SATNI_EXT/corpus-fin.
"""
import collections as C
import glob
import gzip
import json
import math
import os
import re
import shutil
import sqlite3
import subprocess
import sys
import tempfile
import zipfile

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)
sys.path.insert(0, ROOT)
import buildpaths  # noqa: E402

KEEP = ("Sg+Nom", "Sg+Gen", "Sg+Par", "Sg+Ine", "Sg+Ela", "Sg+Ill", "Sg+Ade", "Sg+All", "Sg+Ess", "Pl+Nom", "Pl+Gen", "Pl+Par", "Pl+Ine")
MIN_COUNT, MIN_MARGIN = 10, 1.0


def glue(a, b):
    return a + ("-" if a and a[-1] == b[0] and a[-1] in "aeiouyäö" else "") + b


def terms(f):
    out = []
    for x in re.split(r",\s*|;\s*", f or ""):
        x = re.sub(r"\s*\([^)]*\)", "", x).strip().lower()
        if x and x not in out:
            out.append(x)
    return out


def main():
    # --extra SANAT ULOS: ehdotukset myös sanakirjasta puuttuville sanoille (korpuksen uudet yhdyssanat tarkistettaviksi);
    # tulos vain niistä tiedostoon ULOS, cmp_auto.tsv ei muutu
    extra, extra_out = set(), None
    if len(sys.argv) == 4 and sys.argv[1] == "--extra":
        extra = {w.strip() for w in open(sys.argv[2], encoding="utf-8") if w.strip()}
        extra_out = sys.argv[3]
    tmp = tempfile.mkdtemp()
    dbp = os.path.join(tmp, "web.db")
    with gzip.open(os.path.join(ROOT, "web", "data", "satni-web.db.gz")) as f, open(dbp, "wb") as g:
        shutil.copyfileobj(f, g)
    db = sqlite3.connect(dbp)
    nouns = [w for (w,) in db.execute("SELECT DISTINCT sme_lemma FROM dictionary WHERE pos = 'N' AND length(sme_lemma) >= 8 "
                                      "AND sme_lemma NOT LIKE '% %'") if w == w.lower()]  # SQLiten lower() ei pienennä Á:ta (paikannimet pois)
    nouns = sorted(set(nouns) | extra)
    wl = os.path.join(tmp, "sanat.txt")
    open(wl, "w").write("\n".join(nouns))
    splits = {w: r for w, r in json.loads(subprocess.check_output(["node", os.path.join(HERE, "split.js"), os.path.join(ROOT, "web"), wl]))
              if r and len(r) == 2}
    print("jaettu kahteen osaan", len(splits), "/", len(nouns))

    fin = C.defaultdict(list)       # yhdyssanan omat suomennokset (opetus)
    lem_fin = C.defaultdict(list)   # osan suomennokset (N, A)
    for w, pos, f in db.execute("SELECT sme_lemma, pos, finnish_translation FROM dictionary WHERE finnish_translation <> '' "
                                "AND pos IN ('N', 'A') ORDER BY freq DESC"):
        for t in terms(f):
            if pos == "N" and t not in fin[w]:
                fin[w].append(t)
            if " " not in t and t not in lem_fin[w]:
                lem_fin[w].append(t)
    cmpst = C.defaultdict(list)
    for st, w in db.execute("SELECT stem, word FROM fin_cmp"):
        cmpst[w].append(st)
    forms = {}
    for w, fs in db.execute("SELECT word, forms FROM fin_forms"):
        forms[w] = [x.split("=")[1].split("/")[0] for x in fs.split(";") if "=" in x and x.split("=")[0] in KEEP]
    vocab = {t for ts in fin.values() for t in ts if " " not in t} | {t for ts in lem_fin.values() for t in ts}

    # 1. osien suomennokset sanakirjan yhdyssanoista
    train = {w: [t for t in fin[w] if " " not in t] for w in splits if fin.get(w)}
    cand = {}
    head, last = C.defaultdict(C.Counter), C.defaultdict(C.Counter)
    for w, F in train.items():
        (p1, _), (p2, _) = splits[w]
        s = [(f[:k].rstrip("-"), f[k:]) for f in F for k in range(2, len(f) - 2) if f[k:] in vocab and len(f[:k].rstrip("-")) >= 2]
        cand[w] = s
        for a, b in s:
            head[p1][a] += 1 / len(s)
            last[p2][b] += 1 / len(s)
    choice = {}
    for _ in range(3):
        nh, nl = C.defaultdict(C.Counter), C.defaultdict(C.Counter)
        for w, s in cand.items():
            if not s:
                continue
            (p1, _), (p2, _) = splits[w]
            choice[w] = max(s, key=lambda ab: (head[p1][ab[0]] + 0.01) * (last[p2][ab[1]] + 0.01))
            nh[p1][choice[w][0]] += 1
            nl[p2][choice[w][1]] += 1
        head, last = nh, nl
    print("opittu", len(choice), "yhdyssanasta:", len(head), "alkuosaa,", len(last), "loppuosaa")

    # 2. ehdokkaat sanoille ilman suomennosta
    missing = {w for (w,) in db.execute("SELECT sme_lemma FROM dictionary WHERE pos = 'N' AND COALESCE(finnish_translation, '') = '' "
                                        "AND id NOT IN (SELECT word_id FROM cmp_fin) AND id NOT IN (SELECT word_id FROM meanings WHERE lang = 'fin')")}
    if extra_out:
        missing = extra
    cands, want = {}, set()
    for w in missing & splits.keys():
        (p1, l1), (p2, _) = splits[w]
        H = [a for a, _ in head.get(p1, C.Counter()).most_common(4)]
        dh = set()
        for t in lem_fin.get(l1 or p1, [])[:3]:
            for s in [t] + cmpst.get(t, []):
                dh.add(s)
                if s not in H:
                    H.append(s)
        L = [b for b, _ in last.get(p2, C.Counter()).most_common(4)]
        for t in lem_fin.get(p2, [])[:3]:
            if t not in L:
                L.append(t)
        cs = []
        for a in H[:8]:
            for b in L[:6]:
                fs = {glue(a, f) for f in forms.get(b, [])} | {glue(a, b)}
                cs.append((glue(a, b), a, b, fs))
                want |= fs
        cands[w] = (cs, dh)

    # 3. esiintymät korpuksissa
    cnt = C.Counter()
    with zipfile.ZipFile(buildpaths._get("FNC1_UNIGRAMS")) as z:
        for dec in ("195x", "196x", "197x", "198x", "200x"):
            with z.open(f"FNC1/klk_fi_1grams_{dec}") as f:
                for line in f:
                    p = line.decode("utf-8", "ignore").split()
                    if len(p) == 2 and p[1].lower() in want:
                        cnt[p[1].lower()] += int(p[0])
    ngp = os.path.join(tmp, "ng.db")
    with gzip.open(os.path.join(ROOT, "web", "data", "satni-fin-ngram.db.gz")) as f, open(ngp, "wb") as g:
        shutil.copyfileobj(f, g)
    for w, n in sqlite3.connect(ngp).execute("SELECT v.w, u.n FROM fin_vocab v JOIN fin_unigram u ON u.id = v.id"):
        if w in want:
            cnt[w] += n
    tok = re.compile(r"[a-zåäöšž-]+")
    for fn in glob.glob(buildpaths.ext("corpus-fin", "converted", "**", "*.xml"), recursive=True):
        for w in tok.findall(re.sub(r"<[^>]+>", " ", open(fn, encoding="utf-8", errors="ignore").read()).lower()):
            if w in want:
                cnt[w] += 1

    out = []
    for w, (cs, dh) in sorted(cands.items()):
        (p1, l1), (p2, _) = splits[w]
        res = []
        for c, a, b, fs in cs:
            n = sum(cnt[x] for x in fs)
            if n:
                ha, lb = head.get(p1, {}).get(a, 0), last.get(p2, {}).get(b, 0)
                res.append((math.log1p(n) + 0.7 * math.log1p(ha) + 0.7 * math.log1p(lb), c, n, ha >= 2 or a in dh, lb >= 2 or b in lem_fin.get(p2, ())))
        if not res:
            continue
        res.sort(reverse=True)
        sc, c, n, okh, okl = res[0]
        if n >= MIN_COUNT and okh and okl and (len(res) == 1 or sc - res[1][0] >= MIN_MARGIN):
            out.append(f"{w}\tN\t{c}\t{l1 or p1} + {p2}\t{n}\n")  # alkuosa perusmuodossa, kun jakaja tuntee sen
    with open(extra_out or os.path.join(ROOT, "cmp_auto.tsv"), "w", encoding="utf-8") as f:
        f.write("# Yhdyssanojen suomennosehdotukset osista (yhdyssanat/cmp_auto.py), tarkistamattomia: sana, sanaluokka, suomennos, osat, esiintymät\n")
        f.writelines(out)
    print("ehdotuksia", len(out), "/", len(cands), "jaetulle sanalle ilman suomennosta")
    shutil.rmtree(tmp)


if __name__ == "__main__":
    main()
