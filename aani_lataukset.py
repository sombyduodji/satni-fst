"""Äänet, joita sovelluspaketit eivät sisällä vaan käyttäjä lataa (web/aani-lataukset.json).

aani-lataukset.json: "pois" = kansiot web/:n alla, "osoite" = mistä sovellus lataa ne ja "koot" = latauksen koko kielittäin.
Ne koskevat BETAa ja DEViä. Vakaalla versiolla on omansa: "vakaa": { "osoite", "koot" } (web/listaaanet.js valitsee
version mukaan). Koonti keskeytyy, jos paketin kanavalta puuttuu osoite tai se on toisen kanavan osoite.
DEV-APK lataa äänet testipalvelimelta (--dev). Versio on version.py:n, ellei sitä anneta (--versio).

  python3 aani_lataukset.py pois [--dev] [--versio V]         tulostaa pois jätettävät kansiot
  python3 aani_lataukset.py karsi WEB [--dev] [--versio V]    poistaa ne kopioidusta web-kansiosta (ei koskaan lähdekansiosta)
  python3 aani_lataukset.py tarkista LUETTELO [--dev] [--versio V]   LUETTELO = paketin tiedostot riveittäin (- = vakiosyöte):
                                                 ladattavia ei ole mukana, ja saamen ja pelien äänet ovat
  python3 aani_lataukset.py koot VARASTO [vakaa]              kirjoittaa koot varaston luetteloista (<kieli>-listat/index.json)
"""
import json
import os
import re
import shutil
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
WEB = os.path.join(HERE, "web")


ASETUKSET = os.path.join(WEB, "aani-lataukset.json")
KIELET = ("fi", "nb", "en")


def paketin_versio():
    m = None
    try:
        with open(os.path.join(HERE, "version.py"), encoding="utf-8") as f:
            m = re.search(r'^VERSION = "([^"]+)"', f.read(), re.M)
    except OSError:
        pass
    return m.group(1) if m else sys.exit("aani_lataukset.py: version.py puuttuu (python3 bump_version.py) eikä --versio ole annettu")


def lataus(x, versio):
    """Kanavan { osoite, koot }. Sama sääntö kuin web/listaaanet.js:ssä (channelTag)."""
    testi = re.search(r"-(dev|beta)(\.\d+)?(?=\s|$)", versio, re.I)
    oma, muu = (x, x.get("vakaa") or {}) if testi else (x.get("vakaa") or {}, x)
    nimi = "BETAn" if testi else "vakaan version"
    osoite = oma.get("osoite") or ""
    if not osoite:
        sys.exit(f"aani_lataukset.py: {nimi} ({versio}) äänten latausosoite puuttuu tiedostosta web/aani-lataukset.json")
    if osoite == muu.get("osoite") or ("-beta/" in osoite) != bool(testi):
        sys.exit(f"aani_lataukset.py: {nimi} ({versio}) äänten latausosoite on väärän kanavan: {osoite}")
    if not all(oma.get("koot", {}).get(k, 0) > 0 for k in KIELET):
        sys.exit(f"aani_lataukset.py: {nimi} ({versio}) äänten koot puuttuvat tiedostosta web/aani-lataukset.json")
    return oma


def pois(dev=False, versio=None):
    with open(ASETUKSET, encoding="utf-8") as f:
        x = json.load(f)
    if dev:
        return x["pois"]
    osoite = lataus(x, versio or paketin_versio())["osoite"]
    # Sivun tietoturvaotsake (myös työpöydällä) estäisi latauksen osoitteesta, jota connect-src ei salli
    with open(os.path.join(WEB, "index.html"), encoding="utf-8") as f:
        sallitut = re.search(r"connect-src([^;]*)", f.read()).group(1).split()
    if not any(osoite.startswith(a) for a in sallitut if a.startswith("https://") and a.endswith("/")):
        sys.exit(f"aani_lataukset.py: web/index.html:n connect-src ei salli osoitetta {osoite}")
    return x["pois"]


def koot(varasto, vakaa=False):
    """Latausten koot varaston omista luetteloista, ei käsin."""
    with open(ASETUKSET, encoding="utf-8") as f:
        x = json.load(f)
    uudet = {}
    for k in KIELET:
        with open(os.path.join(varasto, f"{k}-listat", "index.json"), encoding="utf-8") as f:
            uudet[k] = sum(t[1] for t in json.load(f)["files"])
    (x.setdefault("vakaa", {"osoite": ""}) if vakaa else x)["koot"] = uudet
    with open(ASETUKSET, "w", encoding="utf-8") as f:
        f.write(json.dumps(x, ensure_ascii=False, indent=1) + "\n")
    print("koot", "vakaa" if vakaa else "BETA", uudet)


def karsi(web, dev=False, versio=None):
    if os.path.realpath(web) == os.path.realpath(WEB):
        sys.exit("aani_lataukset.py karsi: anna kopio, ei lähdekansiota")
    for d in pois(dev, versio):
        shutil.rmtree(os.path.join(web, d))
        print("pois paketista:", d)


def tarkista(rivit, dev=False, versio=None):
    tiedostot = {r.strip().replace("\\", "/") for r in rivit if ".ogg" in r or "mukana.txt" in r}
    on = {t[t.index("audio/"):] for t in tiedostot if "audio/" in t}
    with open(os.path.join(WEB, "audio", "manifest.json"), encoding="utf-8") as f:
        kaikki = set(json.load(f))
    ulos = tuple(d + "/" for d in pois(dev, versio))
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
    versio = None
    if "--versio" in a:
        i = a.index("--versio")
        versio = a[i + 1] if len(a) > i + 1 else sys.exit(__doc__)
        del a[i:i + 2]
    if a[:1] == ["pois"]:
        print("\n".join(pois(dev, versio)))
    elif a[:1] == ["karsi"] and len(a) == 2:
        karsi(a[1], dev, versio)
    elif a[:1] == ["tarkista"] and len(a) == 2:
        sys.exit(0 if tarkista(sys.stdin if a[1] == "-" else open(a[1], encoding="utf-8"), dev, versio) else 1)
    elif a[:1] == ["koot"] and len(a) in (2, 3) and a[2:] in ([], ["vakaa"]):
        koot(a[1], len(a) == 3)
    else:
        sys.exit(__doc__)
