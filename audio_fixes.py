"""Sovelluksen omien äänten korjauslista (web/aanikorjaukset.js): korjatut leikkeet ilman sovelluspäivitystä.

python3 audio_fixes.py KORJAUKSET.tsv ULOS/fix [WEB]
TSV: polku (audio/s/biret/159.ogg) tai vanhan sisällön tiiviste <sarkain> uusi .ogg-tiedosto. ULOS/fix saa tiedostot
<tiiviste>.ogg ja fix.json; olemassa oleva fix.json täydennetään. Saamen korjaukset saamen äänipalvelimelle, muut toiselle.
Uudelleen korjattu ääni: myös aiemmat vanhat tiivisteet osoittavat uusimpaan leikkeeseen.
"""
import hashlib
import json
import os
import re
import shutil
import subprocess
import sys

tsv, out = sys.argv[1:3]
web = sys.argv[3] if len(sys.argv) > 3 else os.path.join(os.path.dirname(os.path.abspath(__file__)), "web")
man = json.load(open(os.path.join(web, "audio", "manifest.json")))
os.makedirs(out, exist_ok=True)
lista = os.path.join(out, "fix.json")
f = json.load(open(lista))["f"] if os.path.exists(lista) else {}
uusia = 0
for n, rivi in enumerate(open(tsv, encoding="utf-8"), 1):
    rivi = rivi.rstrip("\n")
    if not rivi or rivi.startswith("#"):
        continue
    vanha, uusi = rivi.split("\t")[:2]
    if not re.fullmatch(r"[0-9a-f]{10}", vanha):
        if vanha not in man:
            sys.exit(f"rivi {n}: {vanha} ei ole luettelossa audio/manifest.json")
        vanha = man[vanha]
    h = hashlib.sha1(open(uusi, "rb").read()).hexdigest()[:10]
    if h == vanha:
        continue
    kesto = float(subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", uusi],
                                 capture_output=True, text=True, check=True).stdout)
    shutil.copyfile(uusi, os.path.join(out, h + ".ogg"))
    for v in f.values():
        if v[0] == vanha:
            v[:] = [h, round(kesto, 2)]
    f[vanha] = [h, round(kesto, 2)]
    uusia += 1
f = {k: v for k, v in f.items() if k != v[0]}
kaytossa = {v[0] for v in f.values()}
for t in os.listdir(out):
    if t.endswith(".ogg") and t[:-4] not in kaytossa:
        os.remove(os.path.join(out, t))
for v in f.values():  # tavut: sovellus näyttää koon ennen latausta
    v[2:] = [os.path.getsize(os.path.join(out, v[0] + ".ogg"))]
json.dump({"v": 1, "f": dict(sorted(f.items()))}, open(lista, "w"), separators=(",", ":"))
print(f"{uusia} korjausta, listalla {len(f)}, leikkeitä {len(kaytossa)}")
