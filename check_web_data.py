#!/usr/bin/env python3
"""Tarkistaa ennen koontia, että web/data sisältää kaikki sovelluksen tiedostot (4.12.2026: DEV 1.3.0-dev.176 koottiin
ilman satni-sms.db.gz:ää, jolloin koltansaame puuttui kuvahausta; export_web_data.py ei luo sitä, jos sms_data.py:tä ei
ole ajettu, eikä koonti huomannut puutetta). Puuttuva tai tyhjä tiedosto keskeyttää koonnin."""
import os
import sys

DIR = os.path.join(os.path.dirname(os.path.abspath(__file__)), "web", "data")
NEEDED = ["satni-web.db.gz", "satni-px.db.gz", "satni-smn.db.gz", "satni-sms.db.gz", "satni-fin-ngram.db.gz",
          "satni-nob-ngram.db.gz", "sanastot.json", "minipeli.json", "kello.json", "puu-vanhat.tsv.gz"]
bad = [f for f in NEEDED if not os.path.isfile(os.path.join(DIR, f)) or os.path.getsize(os.path.join(DIR, f)) < 1000]
if bad:
    print("web/data: puuttuu tai tyhjä: " + ", ".join(bad), file=sys.stderr)
    print("Aja export_web_data.py (smn_data.py ja sms_data.py ensin, jos satni.db:stä puuttuvat smn_forms/sms_forms)", file=sys.stderr)
    sys.exit(1)
# Omistusliitedata on sanan tunnisteella: sen numeroinnin pitää olla sama kuin sanakirjan (05.12.: uusi hakusana siirsi
# 59 330 tunnistetta, ja mu namma näytti sanan nammaarkiiva muodot). Korjaus: px_remap.py edellinen.db satni.db web/data/satni-px.db.gz
SATNI = os.path.join(os.path.dirname(DIR), "..", "satni.db")
if os.path.isfile(SATNI):
    sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
    import px_remap
    want, have = px_remap.fingerprint(SATNI), px_remap.px_ids(os.path.join(DIR, "satni-px.db.gz"))
    if want != have:
        print(f"satni-px.db.gz: sanojen tunnisteet eivät vastaa satni.db:tä ({(have or 'ei merkintää')[:8]} ≠ {want[:8]}).", file=sys.stderr)
        print("Aja: python3 px_remap.py satni.db.edellinen satni.db web/data/satni-px.db.gz", file=sys.stderr)
        sys.exit(1)
    print("satni-px.db.gz: tunnisteet vastaavat satni.db:tä")
# Samannimisten sanojen siirretyt käännökset: tuonnin jälkeen rivi ei ehkä enää täsmää (samannimiset.tsv)
if os.path.isfile(SATNI):
    import sqlite3
    import samannimiset
    import suomikorjaukset
    with sqlite3.connect(f"file:{SATNI}?mode=ro", uri=True) as c:
        errors = samannimiset.check(c.cursor())
        wrong_fin = suomikorjaukset.check(c.cursor())  # väärien suomennosten korjaukset (suomikorjaukset.tsv)
    if errors:
        print("samannimiset.tsv ei täsmää satni.db:hen:\n  " + "\n  ".join(errors) + "\nKorjaa rivit ja aja: python3 samannimiset.py", file=sys.stderr)
        sys.exit(1)
    print("samannimiset.tsv: kaikki rivit täsmäävät")
    if wrong_fin:
        print("suomikorjaukset.tsv ei ole voimassa satni.db:ssä:\n  " + "\n  ".join(wrong_fin) + "\nKorjaa rivit ja aja: python3 suomikorjaukset.py && python3 fin_forms.py", file=sys.stderr)
        sys.exit(1)
    print("suomikorjaukset.tsv: kaikki rivit voimassa")
# app.js:n TS_VALIT (hakurivien välit kielittäin) = tietokannan välit; muuten hitaan puhelimen ensimmäinen haku pysähtyy
import gzip
import re
import shutil
import sqlite3
import tempfile
with tempfile.NamedTemporaryFile(suffix=".db") as tmp:
    with gzip.open(os.path.join(DIR, "satni-web.db.gz")) as f:
        shutil.copyfileobj(f, tmp)
    tmp.flush()
    with sqlite3.connect(f"file:{tmp.name}?mode=ro", uri=True) as c:
        rows = c.execute("SELECT lang, min(rowid), max(rowid) FROM trans_search GROUP BY lang ORDER BY 2, 1").fetchall()
line = "const TS_VALIT = { __proto__: null, " + ", ".join(f"{lang}: [{a}, {b}]" for lang, a, b in rows) + " };"
with open(os.path.join(os.path.dirname(DIR), "app.js"), encoding="utf-8") as f:
    now = re.search(r"^const TS_VALIT = .*$", f.read(), re.M)
if not now or now.group(0) != line:
    print("web/app.js: TS_VALIT ei vastaa sanakirjaa. Vaihda rivi:\n" + line, file=sys.stderr)
    sys.exit(1)
print("app.js: hakurivien välit vastaavat sanakirjaa")
# Jokaisella pelin, kuvapelin ja sanaston sanalla on äänite
import peli_aanet
n, viat, _ = peli_aanet.tarkista()
if viat:
    print("Sanalta puuttuu ääni:\n  " + "\n  ".join(viat[:40]), file=sys.stderr)
    sys.exit(1)
print(f"Pelien ja sanastojen äänet: {n} sanaa, kaikilla on ääni")
print(f"web/data: kaikki {len(NEEDED)} tiedostoa mukana")
