"""Puuttuvat käännökset -näkymän sanalista (käyttäjä 2026-12-01: "Osallistu ja tue" -> oma näkymä, sanat sen mukaan, kuinka
usein niitä käytetään oikeissa teksteissä, 50 sanan ryhmät, yksi esimerkkilause).

Lähde: SIKOR North Saami free corpus 2015-10-10 (UiT Giellatekno & Divvun, CC BY 3.0), sama kuin sikor_freq.py.
Sanat: sanakirjan sanat, joilta puuttuu suomen-, norjan- tai englanninkielinen käännös (ei nimiä).
Luku: SIKORin esiintymät, joiden perusmuoto ja sanaluokka ovat samat, ilman
  - lyhenteitä (msd ABBR: ee., jna., tel.) ja nimiä,
  - sanamuotoja, jotka ovat myös toisen, käännöksellisen sanan muotoja (giela on giellat-verbin muoto, mutta yleensä
    giella "kieli"): korpuksen jäsennin ei aina valitse oikein, ja moniselitteinen muoto paisuttaisi lukua.
Esimerkkilause: korpuksen lause, jossa sanan (yksiselitteinen) muoto esiintyy; 5-16 sanaa, iso alkukirjain, loppupiste,
ei numeroita eikä tuntemattomia sanoja; lyhin hyvä ensin.
Aja: python3 puuttuvat.py  (noin 15 min, lukee 1,5 Gt:n XML:n)  -> puuttuvat.tsv
"""
import collections
import os
import pickle
import re
import sqlite3
import zipfile

import buildpaths

SCRIPT_DIR = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(SCRIPT_DIR, "puuttuvat.tsv")
ZIP = buildpaths.sources("sikor", "SIKOR_sme_20151010.zip")
XML = "SIKOR_sme_20151010/SIKOR_free_sme_20151010.xml"
COUNTS = buildpaths.cache("sikor_counts.pkl")
MIN_N = 5
W_RE = re.compile(r'<w word="([^"]*)"\s+lemma="([^"]*)"\s+msd="([^"]*)"')


def pos_of(msd):
    return msd.split(".")[0]


def main():
    db = sqlite3.connect(os.path.join(SCRIPT_DIR, "satni.db"))
    cand = {}
    for wid, l, p, fi, nb, en in db.execute("""SELECT id, sme_lemma, pos, COALESCE(finnish_translation,''),
            COALESCE(nob_translation,''), COALESCE(eng_translation,'') FROM dictionary
            WHERE COALESCE(subtype,'') <> 'Prop' AND pos <> 'MWE'"""):
        if (fi and nb and en) or not l or l[:1].isupper() or " " in l:
            continue
        cand.setdefault((l, p), wid)
    print("ehdokkaita", len(cand), flush=True)
    counts = pickle.load(open(COUNTS, "rb"))  # {(muoto pienellä, perusmuoto, msd): n}
    # Muodot, jotka kuuluvat toiselle sanalle, jolla on käännös (sama asu): moniselitteisiä
    have = {r[0] for r in db.execute("SELECT id FROM dictionary WHERE finnish_translation <> '' OR nob_translation <> ''")}
    by_lower = collections.defaultdict(set)
    for i, l in db.execute("SELECT id, sme_lemma FROM dictionary"):
        by_lower[l.lower()].add(i)
    forms = collections.defaultdict(collections.Counter)
    for (form, lemma, msd), n in counts.items():
        if "ABBR" in msd or "Prop" in msd or (lemma, pos_of(msd)) not in cand:
            continue
        forms[(lemma, pos_of(msd))][form.rstrip(".")] += n
    keep = {}
    for key, fc in forms.items():
        wid = cand[key]
        ok = collections.Counter()
        for form, n in fc.items():
            ids = {r[0] for r in db.execute("SELECT word_id FROM paradigms WHERE surface = ? COLLATE NOCASE AND word_id <> ?", (form, wid))}
            ids |= by_lower.get(form, set()) - {wid}
            if ids & have:
                continue
            ok[form] = n
        if sum(ok.values()) >= MIN_N:
            keep[key] = ok
    print("sanoja, joilla vähintään", MIN_N, "yksiselitteistä esiintymää:", len(keep), flush=True)
    by_form = collections.defaultdict(set)
    for key, ok in keep.items():
        for form in ok:
            by_form[form].add(key)
    best = {}

    def score(toks):
        return abs(len(toks) - 9)

    with zipfile.ZipFile(ZIP) as z, z.open(XML) as f:
        sent, buf = [], ""
        for raw in f:
            line = raw.decode("utf-8", "replace")
            if "<sentence" in line:
                sent = []
                continue
            if "</sentence>" in line:
                if 5 <= len(sent) <= 18:
                    words = [w for w, _, _ in sent]
                    text = " ".join(words)
                    text = re.sub(r" ([.,:;!?)»”])", r"\1", text).replace("( ", "(").replace("« ", "«")
                    nwords = sum(1 for w in words if re.search(r"\w", w))
                    good = (5 <= nwords <= 16 and re.match(r"^[A-ZÁČĐŊŠŦŽ]", text) and re.search(r"[.!?]$", text)
                            and not re.search(r"\d|__UNDEF__|https?:|@|\s-\s", text)
                            and all(m != "__UNDEF__" for _, _, m in sent))
                    if good:
                        seen = set()
                        for w, l, m in sent:
                            for key in by_form.get(w.lower().rstrip("."), ()):
                                if key in seen or key[0] != l:
                                    continue
                                seen.add(key)
                                s = score([x for x in words if re.search(r"\w", x)])
                                if key not in best or s < best[key][0]:
                                    best[key] = (s, text)
                sent = []
                continue
            if "<w " in line:
                buf = line
            elif buf:
                buf += line
            if buf and "/>" in line:
                m = W_RE.search(" ".join(buf.split()))
                if m:
                    sent.append((m.group(1), m.group(2), m.group(3)))
                buf = ""
    rows = sorted(((l, p, sum(keep[(l, p)].values()), best.get((l, p), (0, ""))[1]) for l, p in keep), key=lambda r: (-r[2], r[0]))
    with open(OUT, "w", encoding="utf-8") as f:
        f.write("# Puuttuvat käännökset (puuttuvat.py): sana, sanaluokka, esiintymät SIKOR-korpuksessa (CC BY 3.0), esimerkkilause\n")
        for r in rows:
            f.write("\t".join(map(str, r)) + "\n")
    print(f"puuttuvat.tsv: {len(rows)} sanaa, lause {sum(1 for r in rows if r[3])}")


if __name__ == "__main__":
    main()
