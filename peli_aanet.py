"""Tarkistus (käyttäjä 2026-12-05): jokaisella aihepelin pohjoissaamen sanalla on sovelluksen mukana tuleva äänite
kolmella äänellä (web/audio/s/index.json), koska kaikki kolme pelitapaa (Vállje, Čále, Guldal) soittavat sanan.
Aloittelija ja Edistynyt eivät ole mukana (tuhansia sanoja; Guldalissa piilotettu). Kellopeleillä omat äänet.
Käyttö: python3 peli_aanet.py   (tulostaa puuttuvat; paluuarvo 1, jos jokin puuttuu)"""
import json, os, sys
D = os.path.join(os.path.dirname(os.path.abspath(__file__)), "web")
P = json.load(open(os.path.join(D, "data", "minipeli.json"), encoding="utf-8"))
idx = json.load(open(os.path.join(D, "audio", "s", "index.json"), encoding="utf-8"))
puuttuu = 0
for mode, ws in P["cats"].items():
    words = [w[0] if isinstance(w, list) else w for w in ws]
    m = [w for w in words if not all(w in idx[v] for v in ("biret", "mahtte", "sunna"))]
    puuttuu += len(m)
    print(f"{mode:12} {len(words) - len(m):4}/{len(words):<4} {' '.join(m)[:150]}")
print("puuttuu", puuttuu)
sys.exit(1 if puuttuu else 0)
