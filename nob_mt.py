"""Norjannosehdotukset (kokeellinen) sanoille, joilla ei ole norjannosta; fin_mt.py:n peilikuva (käyttäjä 2026-11-30:
"käännä muiden kielten kautta, myös konekäännöksellä, ja tarkista, antavatko eri kielet saman tuloksen").

Reitit norjaan (toisistaan riippumattomat):
  sme  saamen sana -> norja: smi-mt (TartuNLP Smugri NLLB 1.3B, CC BY 4.0; pohjamalli NLLB-200 CC BY-NC 4.0)
  fin  sanakirjan suomennos -> norja: Helsinki-NLP opus-mt-fi-no (Apache-2.0; käyttäjä 09.12., kuten fin_mt.py:n
       opus-mt-no-fi), GiellaLT dict-fin-nob ja dict-nob-fin (CC BY 4.0); Lexin ruotsi–suomi
       (CC BY 4.0) käänteisenä ja ruotsi -> norja (dict-swe-nob, dict-nob-swe); sanakirjan muiden sanojen norjannos
       samalle suomennokselle
  eng  sanakirjan englanti -> norja: Wiktionaryn norjan sanojen englanninkieliset selitteet käänteisinä (CC BY-SA 4.0)
  sma, smj  sanakirjan etelä- ja luulajansaamen käännös -> norja: GiellaLT dict-nob-sma ja dict-nob-smj käänteisinä
Hyväksytään, kun vähintään kaksi reittiä antaa saman norjan sanan ja norjan oikoluku (hunspell nb_NO) hyväksyy sen.

EI KONEKÄÄNNÖSTEN KETJUJA: syötteinä vain satni.db:n ihmisen tekemät käännökset ja avoimet sanakirjat; konekäännös
(smi-mt) on vain yksi reitti, ei koskaan toisen reitin syöte. Vertailukohta on sanakirjan oma norjannos.

Käännösten välimuisti $SATNI_CACHE/nobcal/mt_sme_nob.jsonl (smi-mt -s sme -t nob --json, GPU).
Aja: python3 nob_mt.py [--calibrate]   -> nob_mt.tsv
"""
import collections
import glob
import json
import os
import pickle
import re
import sqlite3
import sys
import xml.etree.ElementTree as ET

import buildpaths
import konekaannos

SCRIPT_DIR = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(SCRIPT_DIR, "nob_mt.tsv")
CAL = buildpaths.cache("nobcal")
SRC = buildpaths.sources()
WEAK_PAIRS = {frozenset(p) for p in (("eng", "fin"), ("eng", "sme"), ("eng", "sma"), ("eng", "smj"), ("sma", "smj"), ("sme", "smj"),
                                         ("sma", "sme"), ("fin", "smj"))}  # kaksi viimeistä 67 % (30.12.2026): ei enää uusiin riveihin


def items(s):
    s = re.sub(r"\([^)]*\)|\[[^\]]*\]", "", s or "")
    return [p.strip(" .!?:;\"'").lower() for p in re.split(r"[,;/]", s) if p.strip(" .!?:;\"'")]


def norm(s):
    return re.sub(r"\s+", " ", re.sub(r"^(å|en|ei|et) ", "", (s or "").strip().lower()))


def giella_pairs(paths, reverse=False):
    d = collections.defaultdict(set)
    for path in paths:
        try:
            root = ET.parse(path).getroot()
        except ET.ParseError:
            continue
        for e in root.iter("e"):
            lemma = e.find("lg/l")
            if lemma is None or not (lemma.text or "").strip():
                continue
            for t in e.iter("t"):
                if (t.text or "").strip():
                    a, b = lemma.text.strip().lower(), t.text.strip().lower()
                    (d[b].add(a) if reverse else d[a].add(b))
    return d


def load_sources(db):
    gl = os.path.join(SRC, "giellalt")
    fin_nob = giella_pairs(glob.glob(os.path.join(gl, "dict-fin-nob/src/*.xml")))
    for k, v in giella_pairs(glob.glob(os.path.join(gl, "dict-nob-fin/src/*.xml")), reverse=True).items():
        fin_nob[k] |= v
    sma_nob = giella_pairs(glob.glob(os.path.join(gl, "dict-nob-sma/src/*.xml")), reverse=True)
    smj_nob = giella_pairs(glob.glob(os.path.join(gl, "dict-nob-smj/src/*.xml")), reverse=True)
    # Lexin ruotsi -> suomi käänteisenä: suomi -> ruotsi; ruotsi -> norja (Apertiumin parit ja ordpar)
    fin_swe = collections.defaultdict(set)
    lex = os.path.join(SRC, "swedish/lexin-swe-fin/swe_fin.xml")
    if os.path.exists(lex):
        for w in ET.parse(lex).getroot().iter("Word"):
            sv = (w.get("Value") or "").strip().lower()
            for t in w.iter("Translation"):
                for f in items(t.text):
                    if sv and f:
                        fin_swe[f].add(sv)
    swe_nob = collections.defaultdict(set)
    for path in glob.glob(os.path.join(SRC, "swedish/dict-swe-nob/inc/*.csv")):
        for line in open(path, encoding="utf-8", errors="replace"):
            p = line.rstrip("\n").split("\t")
            if len(p) >= 3 and "<" not in line and "_" not in p[0] + p[2]:  # ei Apertiumin merkintöjä (adj_sint)
                swe_nob[p[0].strip().lower()].add(p[2].strip().lower())
    # Wiktionaryn norjan sanat: englanninkielinen selite -> norjan sana (käänteinen)
    eng_nob = collections.defaultdict(set)
    dp = buildpaths.cache("engcal", "dicts.pkl")
    if os.path.exists(dp):
        D = pickle.load(open(dp, "rb"))
        for nb, ens in D.get("nb_kaikki", {}).items():
            for en in ens:
                eng_nob[en].add(nb)
    # Sanakirjan muiden sanojen norjannos samalle suomennokselle
    fin_other = collections.defaultdict(collections.Counter)
    for fi, nb in db.execute("SELECT finnish_translation, nob_translation FROM dictionary WHERE finnish_translation <> '' AND nob_translation <> ''"):
        for f in items(fi)[:2]:
            for n in items(nb)[:2]:
                fin_other[f][n] += 1
    return fin_nob, sma_nob, smj_nob, fin_swe, swe_nob, eng_nob, fin_other


OPUS = {}  # sanakirjan suomennos -> norja, opus-mt-fi-no ($SATNI_CACHE/nobcal/mt_opus_nob.json, mt_opus_nob.py)


def routes_for(w, src, smi):
    fin_nob, sma_nob, smj_nob, fin_swe, swe_nob, eng_nob, fin_other = src
    fis, ens = items(w["fin"]), items(w["eng"])
    r = {"sme": {norm(x) for x in items(smi.get(w["lemma"], ""))[:2]}}
    fin = set()
    for f in fis[:3]:
        fin |= fin_nob.get(f, set())
        if OPUS.get(f) and len(OPUS[f].split()) <= 3:
            fin.add(OPUS[f].strip(" .!?").lower())
        fin |= {n for sv in fin_swe.get(f, ()) for n in swe_nob.get(sv, ())}
        top = fin_other.get(f)
        if top:
            fin |= {n for n, k in top.most_common(2) if k >= 2}
    r["fin"] = {norm(x) for x in fin}
    r["eng"] = {norm(x) for e in ens[:3] for x in eng_nob.get(e, ())}
    r["sma"] = {norm(x) for s in items(w["sma"])[:2] for x in sma_nob.get(s, ())}
    r["smj"] = {norm(x) for s in items(w["smj"])[:2] for x in smj_nob.get(s, ())}
    return r


def candidates(w, src, smi, spell):
    support = collections.defaultdict(set)
    for route, cands in routes_for(w, src, smi).items():
        for c in cands:
            if c and len(c.split()) <= 3 and "_" not in c:
                support[c].add(route)
    # Kalibrointi 2026-11-30 (3 000 sanaa, joilla norjannos on): 3+ reittiä 93 %, fin+sma 88 %, fin+sme 82 %, fin+smj 75 %,
    # sma+sme 71 %; englantiin perustuvat parit ja sma+smj 33–62 % -> eivät yksin riitä
    good = {c: rs for c, rs in support.items() if (len(rs) >= 3 or (len(rs) == 2 and frozenset(rs) not in WEAK_PAIRS))
            and all(spell(p) for p in c.split())}
    return good, support


def main():
    import hunspell
    hs = hunspell.HunSpell("/usr/share/hunspell/nb_NO.dic", "/usr/share/hunspell/nb_NO.aff")

    def spell(x):
        try:
            return hs.spell(x)
        except UnicodeEncodeError:
            return False
    db = sqlite3.connect(os.path.join(SCRIPT_DIR, "satni.db"))
    smi = {}
    for line in open(os.path.join(CAL, "mt_sme_nob.jsonl"), encoding="utf-8"):
        try:
            j = json.loads(line)
            smi[j.get("source") or j.get("src")] = j.get("translation") or j.get("tgt") or ""
        except Exception:
            pass
    src = load_sources(db)
    op = os.path.join(CAL, "mt_opus_nob.json")
    if os.path.exists(op) and "--no-opus" not in sys.argv:
        OPUS.update(json.load(open(op, encoding="utf-8")))
    words = []
    for i, l, p, fi, nb, en, sma, smj, sub in db.execute("""SELECT id, sme_lemma, pos, COALESCE(finnish_translation,''),
            COALESCE(nob_translation,''), COALESCE(eng_translation,''), COALESCE(sma_translation,''), COALESCE(smj_translation,''),
            COALESCE(subtype,'') FROM dictionary"""):
        if sub == "Prop" or l[:1].isupper():
            continue
        words.append({"id": i, "lemma": l, "pos": p, "fin": fi, "nob": nb, "eng": en, "sma": sma, "smj": smj})
    if "--calibrate" in sys.argv:
        ctrl = {l for _, _, l, _ in pickle.load(open(os.path.join(CAL, "ctrl.pkl"), "rb"))}
        stat = collections.defaultdict(lambda: [0, 0])
        for w in words:
            if w["lemma"] not in ctrl or not w["nob"] or w["lemma"] not in smi:
                continue
            gold = {norm(x) for x in items(w["nob"])}
            good, _ = candidates(w, src, smi, spell)
            if not good:
                stat["none"][0] += 1
                continue
            top = max(len(rs) for rs in good.values())
            best = sorted((c for c, rs in good.items() if len(rs) == top), key=len)[0]
            key = f"{min(top, 3)} routes" + (f" ({'+'.join(sorted(good[best]))})" if top == 2 else "")
            stat[key][0] += 1
            stat[key][1] += best in gold
        for k, (n, okn) in sorted(stat.items(), key=lambda x: -x[1][0]):
            print(f"{k:28} {n:5}" + (f"  right {okn:5} = {100*okn/n:.0f} %" if k != "none" else ""))
        return
    rows = []
    for w in words:
        if w["nob"] or w["lemma"] not in smi:
            continue
        good, _ = candidates(w, src, smi, spell)
        if not good:
            continue
        top = max(len(rs) for rs in good.values())
        best = sorted((c for c, rs in good.items() if len(rs) == top), key=len)[:2]
        rows.append((w["lemma"], w["pos"], ", ".join(best), min(top, 3), "+".join(sorted(good[best[0]]))))
    rows = konekaannos.lisaa_vanhoihin(OUT, sorted(rows))
    with open(OUT, "w", encoding="utf-8") as f:
        f.write("# Konekäännetyt ja sanakirjojen kautta tehdyt norjannosehdotukset (kokeellinen), nob_mt.py. Sarakkeet: saame, "
                "sanaluokka, norja, taso (3 = kolme tai useampi reitti samaa mieltä, 2 = kaksi), reitit\n")
        for r in rows:
            f.write("\t".join(map(str, r)) + "\n")
    print(f"nob_mt.tsv: {len(rows)} sanaa (taso 3: {sum(1 for r in rows if r[3] == 3)}, taso 2: {sum(1 for r in rows if r[3] == 2)})")


if __name__ == "__main__":
    main()
