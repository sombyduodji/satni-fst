"""Kellonajat kellopeliin ja kuunteluharjoitukseen (käyttäjä 2026-11-22): kello.json (-> web/data/kello.json) ja äänet.

144 aikaa (12 tuntia x 5 minuuttia), tasot 0 tasatunnit, 1 puolet, 2 vartit, 3 muut viiden minuutin ajat.
  - Saame: GiellaLT lang-sme transcriptor-clock-digit2text (GPL-3.0): 3.30 -> beal njeallje, 3.20 -> logi váile beal
    njeallje. Lause "Diibmu lea …" (sanakirjojen esimerkit: Diibmu lea beal golbma). Kysymys "Ollugo diibmu lea?"
    (dict-spa-sme: ¿qué hora es?). Kirjoituspeli hyväksyy myös vartin sanalla njealjádas.
  - Suomi: minuutit 20, 25, 35 ja 40 puolesta tunnista kuten saamessa (kymmentä vaille puoli viisi); muuten säännöillä (yli: viisi, kymmenen, varttia, kaksikymmentä, kaksikymmentäviisi; vaille partitiivilla:
    kahtakymmentäviittä, kahtakymmentä, varttia, kymmentä, viittä), Voikko tarkistaa jokaisen sanan.
  - Äänet: Biret (Divvunin puhesynteesi, lupa koota valmiiksi) ja Harri (fi-tts). Raaka-äänet
    $SATNI_CACHE/clock/{biret,harri}; tämä skripti tekee niistä Ogg Opus -tiedostot:
      web/audio/lista/ (suomi, tekstin mukaan), web/audio/w/kello-<i>-sme.ogg   (kuunteluharjoitus; myös pelin kuuntelukysymys)
      web/audio/peli/kello-<i>-ok.ogg, kello-<i>-no.ogg (pelin palaute: Riekta! / Boastut. + oikea aika)
      web/audio/peli/kello-q.ogg                         (Ollugo diibmu lea?)
Aja: python3 kello.py [--texts-only]
"""
import json
import buildpaths
import os
import re
import subprocess
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
B = buildpaths.cache("clock") + "/"
T = os.path.join(buildpaths.FST, "transcriptions", "transcriptor-clock-digit2text.filtered.lookup.hfstol")
FI = ["", "yksi", "kaksi", "kolme", "neljä", "viisi", "kuusi", "seitsemän", "kahdeksan", "yhdeksän", "kymmenen", "yksitoista", "kaksitoista"]
YLI = {5: "viisi", 10: "kymmenen", 15: "varttia", 20: "kaksikymmentä", 25: "kaksikymmentäviisi"}
VAILLE = {35: "kahtakymmentäviittä", 40: "kahtakymmentä", 45: "varttia", 50: "kymmentä", 55: "viittä"}
# Minuutit 20-40 saamen tapaan puolesta tunnista (käyttäjä 2026-11-23: kuuntelussa "kahtakymmentä vaille viisi" vs.
# "logi badjel beal vihtta" hämäsi). Luontevaa puhuttua suomea: kymmentä vaille puoli viisi = 4.20.
PUOLI = {20: "kymmentä vaille", 25: "viittä vaille", 35: "viisi yli", 40: "kymmenen yli"}
# Norja (08.12., norjankielinen harjoitus): sama puolen tunnin logiikka (ti på halv tre = 2.20); äänet nb-harj-koonnista (dn)
NB = ["", "ett", "to", "tre", "fire", "fem", "seks", "sju", "åtte", "ni", "ti", "elleve", "tolv"]
NBM = {0: "{h}", 5: "fem over {h}", 10: "ti over {h}", 15: "kvart over {h}", 20: "ti på halv {n}", 25: "fem på halv {n}", 30: "halv {n}",
       35: "fem over halv {n}", 40: "ti over halv {n}", 45: "kvart på {n}", 50: "ti på {n}", 55: "fem på {n}"}
# Englanti (25.12.: sama harjoitus kaikilla kielillä); äänet clock/en-koonnista (de)
EN = ["", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten", "eleven", "twelve"]
ENM = {0: "{h} o'clock", 5: "five past {h}", 10: "ten past {h}", 15: "quarter past {h}", 20: "twenty past {h}", 25: "twenty-five past {h}",
       30: "half past {h}", 35: "twenty-five to {n}", 40: "twenty to {n}", 45: "quarter to {n}", 50: "ten to {n}", 55: "five to {n}"}


def texts():
    times = [(h, m) for h in range(1, 13) for m in range(0, 60, 5)]
    out = subprocess.run(["hfst-lookup", "-q", T], input="".join(f"{h}.{m:02d}\n" for h, m in times),
                         capture_output=True, text=True, check=True).stdout
    sme = {}
    for line in out.splitlines():
        p = line.split("\t")
        if len(p) >= 2 and "+?" not in p[1]:
            sme.setdefault(p[0], p[1])
    import libvoikko
    v = libvoikko.Voikko("fi")
    rows = []
    for h, m in times:
        n = h % 12 + 1
        fi = FI[h] if m == 0 else f"puoli {FI[n]}" if m == 30 else f"{PUOLI[m]} puoli {FI[n]}" if m in PUOLI else f"{YLI[m]} yli {FI[h]}" if m < 30 else f"{VAILLE[m]} vaille {FI[n]}"
        bad = [w for w in fi.split() if not v.spell(w)]
        assert not bad, (h, m, bad)
        s = sme[f"{h}.{m:02d}"]
        rows.append({"h": h, "m": m, "level": 0 if m == 0 else 1 if m == 30 else 2 if m in (15, 45) else 3,
                     "sme": s, "smeFull": f"Diibmu lea {s}.", "fiShort": fi, "fi": f"Kello on {fi}.",
                     "nb": f"Klokka er {NBM[m].format(h=NB[h], n=NB[n])}.",
                     "en": f"It's {ENM[m].format(h=EN[h], n=EN[n])}."})
    return rows


def audio(rows):
    sys.path.insert(0, buildpaths.cache("drill-audio"))
    import numpy as np
    import soundfile as sf
    # build.py:n apufunktiot (lataus, reunojen siistiminen, tasoitus); ei ajeta build.py:tä itseään
    src = open(buildpaths.cache("drill-audio", "build.py")).read()
    ns = {}
    exec(src.split("def first(")[0].replace(re.search(r'OUT = os\.path\.expanduser\([^)]*\)', src).group(0), "OUT = ''"), ns)
    load, trim, norm, SR, LEVEL = ns["load"], ns["trim"], ns["norm"], ns["SR"], ns["LEVEL"]
    trim_fi = ns.get("trim_fi", trim)  # Harrin loppu siihen, kun ääni on hiipunut (ei loppupursketta)

    def write(parts, out, fi=False):
        seq = [np.zeros(int(SR * .05))]
        for k, p in enumerate(parts):
            seq += ([np.zeros(int(SR * .35))] if k else []) + [norm((trim_fi if fi else trim)(load(p)))]
        x = np.concatenate(seq + [np.zeros(int(SR * .1))]).clip(-1, 1)
        sf.write(out, x, SR, format="OGG", subtype="OPUS", compression_level=LEVEL)
        return round(len(x) / SR, 2)

    from lista_aanet import LISTA, tunnus  # suomen ääni tekstin mukaan (web/audio/lista/)
    W, P = os.path.join(HERE, "web/audio/w/"), os.path.join(HERE, "web/audio/peli/")
    write([B + "biret/q.wav"], P + "kello-q.ogg")
    for i, r in enumerate(rows):
        key = f'{r["h"]}-{r["m"]:02d}'
        fi_wav = harri_file(r["fi"].rstrip("."))
        r["d"] = [write([fi_wav], f"{LISTA}/{tunnus('fi', r['fi'])}.ogg", fi=True), write([B + f"biret/{key}.wav"], f"{W}kello-{i}-sme.ogg")]
        write([B + "biret/ok.wav", B + f"biret/{key}.wav"], f"{P}kello-{i}-ok.ogg")
        write([B + "biret/no.wav", B + f"biret/{key}.wav"], f"{P}kello-{i}-no.ogg")


def harri_file(text):
    for ext in (".wav", ".mp3"):
        p = B + "harri/" + text + ext
        if os.path.exists(p):
            return p
    raise FileNotFoundError(text)


if __name__ == "__main__":
    rows = texts()
    try:  # norjan äänten kestot säilyvät (äänet tehdään erikseen)
        old = {(r["h"], r["m"]): r for r in json.load(open(os.path.join(HERE, "kello.json")))["rows"]}
        for r in rows:
            o = old.get((r["h"], r["m"]), {})
            if o.get("dn") and o.get("nb") == r["nb"]: r["dn"] = o["dn"]
            if o.get("de") and o.get("en") == r["en"]: r["de"] = o["de"]  # englannin äänten kestot samoin
            if o.get("v"): r["v"] = o["v"]  # Máhtte ja Sunná
            if "d" not in r and "d" in o: r["d"] = o["d"]
    except (OSError, ValueError, KeyError): pass
    if "--texts-only" not in sys.argv:
        audio(rows)
    json.dump({"source": "GiellaLT lang-sme transcriptor-clock-digit2text (GPL-3.0); suomi: kello.py; äänet Biret (Divvun) ja Harri (fi-tts)",
               "rows": rows}, open(os.path.join(HERE, "kello.json"), "w"), ensure_ascii=False, separators=(",", ":"))
    # Sovellukseen export_web_data.py:n kautta (web/data on gitignoressa); kopio heti myös suoraan
    import shutil
    shutil.copyfile(os.path.join(HERE, "kello.json"), os.path.join(HERE, "web/data/kello.json"))
    print(len(rows), "kellonaikaa")
