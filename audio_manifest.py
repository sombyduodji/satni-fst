"""Äänitiedostojen luettelo (web/audio/manifest.json): polku -> sisällön lyhyt tiiviste.

Service worker (web/sw.js) pitää äänet omassa välimuistissaan (satni-audio), joka säilyy sovelluspäivitysten yli.
Päivityksessä se vertaa tätä luetteloa edellisellä kerralla tallennettuun: uudet ja muuttuneet tiedostot ladataan,
poistetut ja muuttuneet poistetaan välimuistista (käyttäjä 2026-12-09: ennen jokainen päivitys latasi ~17 000 ääntä
uudelleen). Aja aina, kun ääniä lisätään tai vaihdetaan: python3 audio_manifest.py
"""
import hashlib
import json
import os

WEB = os.path.join(os.path.dirname(os.path.abspath(__file__)), "web")
out = {}
for root, _, files in os.walk(os.path.join(WEB, "audio")):
    for f in files:
        if not f.endswith((".ogg", ".mp3")):
            continue
        p = os.path.join(root, f)
        with open(p, "rb") as fh:
            out[os.path.relpath(p, WEB).replace(os.sep, "/")] = hashlib.sha1(fh.read()).hexdigest()[:10]
json.dump(dict(sorted(out.items())), open(os.path.join(WEB, "audio", "manifest.json"), "w"), separators=(",", ":"))
print("audio/manifest.json:", len(out), "tiedostoa")
