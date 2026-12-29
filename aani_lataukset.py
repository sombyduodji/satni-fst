"""Äänet, joita sovelluspaketit eivät sisällä vaan käyttäjä lataa (web/aani-lataukset.json).

aani-lataukset.json: "pois" = kansiot web/:n alla, "osoite" = mistä sovellus lataa ne (tyhjä: ei vielä julkaistu),
"koot" = latauksen koko kielittäin. Kansiot jätetään paketista vain, kun sovellus tietää latausosoitteen: muuten äänet
pysyvät paketissa ja kaikki toimii kuten ennen. DEV-APK lataa ne testipalvelimelta (--dev).

  python3 aani_lataukset.py pois [--dev]         tulostaa pois jätettävät kansiot (tyhjä = kaikki mukana)
  python3 aani_lataukset.py karsi WEB [--dev]    poistaa ne kopioidusta web-kansiosta (ei koskaan lähdekansiosta)
  python3 aani_lataukset.py tarkista LUETTELO [--dev]   LUETTELO = paketin tiedostot riveittäin (- = vakiosyöte):
                                                 ladattavia ei ole mukana, ja saamen ja pelien äänet ovat
"""
import json
import os
import re
import shutil
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
WEB = os.path.join(HERE, "web")


def pois(dev=False):
    with open(os.path.join(WEB, "aani-lataukset.json"), encoding="utf-8") as f:
        x = json.load(f)
    # Sivun tietoturvaotsake (myös työpöydällä) estäisi latauksen osoitteesta, jota connect-src ei salli
    with open(os.path.join(WEB, "index.html"), encoding="utf-8") as f:
        sallitut = re.search(r"connect-src([^;]*)", f.read()).group(1).split()
    if x["osoite"] and not any(x["osoite"].startswith(a) for a in sallitut if a.startswith("https://") and a.endswith("/")):
        sys.exit(f"aani_lataukset.py: web/index.html:n connect-src ei salli osoitetta {x['osoite']}")
    return x["pois"] if x["osoite"] or dev else []


def karsi(web, dev=False):
    if os.path.realpath(web) == os.path.realpath(WEB):
        sys.exit("aani_lataukset.py karsi: anna kopio, ei lähdekansiota")
    for d in pois(dev):
        shutil.rmtree(os.path.join(web, d))
        print("pois paketista:", d)


def tarkista(rivit, dev=False):
    tiedostot = {r.strip().replace("\\", "/") for r in rivit if ".ogg" in r or "mukana.txt" in r}
    on = {t[t.index("audio/"):] for t in tiedostot if "audio/" in t}
    with open(os.path.join(WEB, "audio", "manifest.json"), encoding="utf-8") as f:
        kaikki = set(json.load(f))
    ulos = tuple(d + "/" for d in pois(dev))
    liikaa = sorted(t for t in on if ulos and t.startswith(ulos))
    puuttuu = sorted(t for t in kaikki if not (ulos and t.startswith(ulos)) and t not in on)
    for t in liikaa[:5]:
        print("VIRHE ladattava ääni on paketissa:", t)
    for t in puuttuu[:5]:
        print("VIRHE ääni puuttuu paketista:", t)
    print(f"paketin äänet: {len(on)}, liikaa {len(liikaa)}, puuttuu {len(puuttuu)}")
    return not liikaa and not puuttuu


if __name__ == "__main__":
    a = [x for x in sys.argv[1:] if x != "--dev"]
    dev = "--dev" in sys.argv
    if a[:1] == ["pois"]:
        print("\n".join(pois(dev)))
    elif a[:1] == ["karsi"] and len(a) == 2:
        karsi(a[1], dev)
    elif a[:1] == ["tarkista"] and len(a) == 2:
        sys.exit(0 if tarkista(sys.stdin if a[1] == "-" else open(a[1], encoding="utf-8"), dev) else 1)
    else:
        sys.exit(__doc__)
