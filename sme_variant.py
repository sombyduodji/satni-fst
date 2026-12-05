"""Tekstin kirjoitusasut, joita taulukoissa ei ole: taulu sme_variant(surface, word_id, tag, n) tietokantaan satni.db.

Käyttäjä 2026-11-30 (SIKOR-vertailu: haku löysi 95,0 % todellisen tekstin sanoista). Kolme ryhmää:
- vanhat ja epänormatiiviset kirjoitusasut: našunála = nationála, artihkkal = artihkal, riikaráji = riikkarádji (Sg+Gen),
  eavttuhusa = evttohus (Sg+Acc), hálida = háliidit (Ind+Prs+Sg3);
- allegromuodot: finnmárkkulága = finnmárkkuláhka (Sg+Gen), guovludepartemeantta;
- yhdysmerkkiin päättyvät yhdyssanan alkuosat: dearvvašvuođa- = dearvvašvuohta, plána- = plána (tag Cmp).

LÄHDE: SIKOR free (UiT ja Norsk Sametinget, CLARINO 11509/100, CC BY 3.0): korpuksen oma, GiellaLT:n analysaattorilla
ja disambiguaattorilla tehty perusmuoto ja analyysi jokaiselle sanalle. Korpuksesta otetaan vain sanamuoto, perusmuoto,
analyysi ja esiintymien määrä, ei tekstiä.

Varmuus: perusmuoto ja sanaluokka ovat sanakirjassa; muotoa ei löydy sovelluksen hausta muuten (taulukot, hakusanat,
sme_extra, sme_passive, omistusliitemuodot, liitepartikkelit, tarkkeeton asu); vähintään MIN_N esiintymää (ei kirjoitus-
virheitä); ei erisnimiä, lyhenteitä, johdoksia eikä numeroita. Taulukoihin näitä ei lisätä (vain haku ja kortin selitys).

Aja yksinään olemassa olevaan tietokantaan: python3 sme_variant.py   (SIKORin lasku välimuistiin SATNI_CACHE/sikor_counts.pkl)
"""
import collections
import os
import pickle
import re
import sqlite3
import unicodedata
import zipfile

import buildpaths

SCRIPT_DIR = os.path.dirname(os.path.abspath(__file__))
DB_FILE = os.path.join(SCRIPT_DIR, "satni.db")
SIKOR = os.environ.get("SIKOR_ZIP") or buildpaths.sources("sikor", "SIKOR_sme_20151010.zip")
SIKOR_XML = "SIKOR_sme_20151010/SIKOR_free_sme_20151010.xml"
COUNTS = buildpaths.cache("sikor_counts.pkl")
MIN_N = 3
FOLD = str.maketrans("áčđŋšŧž", "acdnstz")
CLITICS = ["gen", "ges", "gis", "nai", "son", "han", "hal", "bai", "bat", "go", "ge", "ba", "be"]
POS = {"N", "V", "A", "Adv", "Pron", "Num", "Po", "Pr", "CC", "CS", "Pcle", "Interj"}
# Taivutuksen merkinnät (alaluokat kuten TV, Indef ja Allegro jäävät pois)
INFL = {"Sg", "Pl", "Du", "Nom", "Gen", "Acc", "Ill", "Loc", "Com", "Ess", "Attr", "Ind", "Prs", "Prt", "Imprt", "Cond",
        "Pot", "ConNeg", "ConNegII", "Inf", "PrfPrc", "PrsPrc", "Ger", "Actio", "VGen", "VAbess", "Comp", "Superl", "Neg",
        "Sg1", "Sg2", "Sg3", "Du1", "Du2", "Du3", "Pl1", "Pl2", "Pl3", "PxSg1", "PxSg2", "PxSg3", "PxDu1", "PxDu2",
        "PxDu3", "PxPl1", "PxPl2", "PxPl3"}


def sikor_counts():
    """{(muoto pienellä, perusmuoto, analyysi): esiintymät} SIKORista (välimuisti)."""
    if os.path.exists(COUNTS):
        return pickle.load(open(COUNTS, "rb"))
    pat = re.compile(r'<w word="([^"]*)" lemma="([^"]*)" msd="([^"]*)"')
    c, buf = collections.Counter(), ""
    with zipfile.ZipFile(SIKOR) as z, z.open(SIKOR_XML) as f:
        for raw in f:
            line = raw.decode("utf-8", "replace")
            if "<w " in line:
                buf = line
            elif buf:
                buf += line
            if buf and "/>" in line:
                m = pat.search(" ".join(buf.split()))
                if m:
                    c[(m.group(1).lower(), m.group(2), m.group(3))] += 1
                buf = ""
    pickle.dump(c, open(COUNTS, "wb"))
    return c


def tag_of(msd):
    parts = msd.split(".")
    if "RCmpnd" in parts:
        return "Cmp"
    return "+".join(p for p in parts[1:] if p in INFL)


def apply(cursor):
    print("Tekstin kirjoitusasut (SIKOR)...")
    cursor.execute("DROP TABLE IF EXISTS sme_variant")
    cursor.execute("CREATE TABLE sme_variant (surface TEXT, word_id INTEGER, tag TEXT, n INTEGER)")
    if not os.path.exists(SIKOR) and not os.path.exists(COUNTS):
        print(f"  SIKOR puuttuu ({SIKOR}): sme_variant jää tyhjäksi")
        return
    known = set()
    for q in ("SELECT lower(surface) FROM paradigms", "SELECT lower(sme_lemma) FROM dictionary", "SELECT lower(surface) FROM sme_extra",
              "SELECT lower(surface) FROM sme_passive"):
        try:
            known.update(r[0] for r in cursor.execute(q))
        except sqlite3.OperationalError:
            pass
    px = buildpaths.cache("px-check", "px.tsv")  # omistusliitemuodot (px_forms.py)
    if os.path.exists(px):
        with open(px, encoding="utf-8") as f:
            for line in f:
                known.add(line.split("\t", 1)[0].lower())
    kf = {w.translate(FOLD) for w in known}

    def found(w):
        if w in known or w.translate(FOLD) in kf:
            return True
        return any(w.endswith(c) and len(w) > len(c) + 1 and w[:-len(c)] in known for c in CLITICS)

    ids = collections.defaultdict(list)
    for i, lemma, pos, freq in cursor.execute("SELECT id, sme_lemma, pos, COALESCE(freq, 0) FROM dictionary WHERE COALESCE(subtype, '') <> 'Prop'"):
        ids[(lemma, pos)].append((freq, i))
    tags = {r[0] for r in cursor.execute("SELECT DISTINCT tag FROM paradigms")} | {"Cmp"}
    # Norjan sanat korpuksen lainauksissa (det, mellom, telefon, museum) eivät ole saamen kirjoitusasuja
    try:
        import hunspell
        nob = hunspell.HunSpell("/usr/share/hunspell/nb_NO.dic", "/usr/share/hunspell/nb_NO.aff")
    except Exception:
        nob = None
    def is_nob(w):
        try:
            return nob.spell(w)
        except UnicodeEncodeError:  # saamen kirjain (š, č …): ei norjan sana
            return False
    counts = collections.Counter()
    for (w, lemma, msd), n in sikor_counts().items():  # sama sana eri Unicode-muodoissa (NFD) yhteen
        counts[(unicodedata.normalize("NFC", w), unicodedata.normalize("NFC", lemma), msd)] += n
    best = {}
    for (w, lemma, msd), n in counts.items():
        pos = msd.split(".")[0]
        if (n < MIN_N or pos not in POS or msd == "__UNDEF__" or any(x in msd for x in (".Prop", "ABBR", "ACR", "Der", "Err", "Arab"))
                or re.search(r"\d", w) or not re.search(r"[a-záčđŋšŧž]", w) or found(w)
                or (nob and not w.endswith("-") and is_nob(w))):
            continue
        cand = ids.get((lemma, pos)) or ids.get((lemma.lower(), pos))
        if not cand:
            continue
        tag = tag_of(msd)
        key = (w, max(cand)[1])
        cur = best.get(key)
        if not cur or n > cur[1]:
            best[key] = (tag if tag in tags else "", n)
    rows = [(w, i, tag, n) for (w, i), (tag, n) in best.items()]
    cursor.executemany("INSERT INTO sme_variant VALUES (?, ?, ?, ?)", rows)
    cursor.execute("CREATE INDEX idx_sme_variant_surface ON sme_variant(surface)")
    kinds = collections.Counter("Cmp" if t == "Cmp" else "muoto" for _, _, t, _ in rows)
    print(f"  {len(rows)} kirjoitusasua ({dict(kinds)}), {sum(n for *_, n in rows)} esiintymää")


if __name__ == "__main__":
    conn = sqlite3.connect(DB_FILE)
    apply(conn.cursor())
    conn.commit()
    conn.close()
