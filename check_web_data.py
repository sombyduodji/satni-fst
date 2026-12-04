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
print(f"web/data: kaikki {len(NEEDED)} tiedostoa mukana")
