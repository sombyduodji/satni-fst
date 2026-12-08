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
print(f"web/data: kaikki {len(NEEDED)} tiedostoa mukana")
