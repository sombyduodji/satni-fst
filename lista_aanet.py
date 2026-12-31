"""Sanastojen ja harjoitusten suomen, norjan ja englannin äänet tekstin mukaan (web/audio/lista/).

Tiedosto = <kieli>-<äänen nimen MD5:n 10 ensimmäistä merkkiä>.ogg, ja äänen nimi = rivin teksti täsmälleen samassa muodossa
kuin harjoitus.json:ssa tai kello.json:ssa. Kun sama kirjoitusasu luetaan kahdella tavalla, rivillä on oma äänen nimi:
"an": {"en": "I read|past"}. Sama nimi on ladattavissa paketeissa (index.json "words").

  python3 lista_aanet.py                 tarkistus: jokaisella tekstillä on ääni, ei ylimääräisiä, omat nimet paikoillaan
  python3 lista_aanet.py pura KANSIO     äänet yhdistetyistä paketeista (KANSIO/<kieli>-listat/) ja kestot riveille
"""
import hashlib
import json
import os
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
WEB = os.path.join(HERE, "web")
LISTA = os.path.join(WEB, "audio", "lista")
KIELET = {"fi": "d", "nb": "dn", "en": "de"}  # kieli -> rivin keston kenttä
# Sama kirjoitusasu, eri ääni: (lista, saame, englanti) -> äänen nimi
OMAT_NIMET = {
    ("verbit_prt", "mun lohken", "I read"): "I read|past",
    ("verbit_prt", "don lohket", "you read"): "you read|past",
    ("verbit", "giddet", "close"): "close|verb",
    ("verbit", "geavahit", "use"): "use|verb",
}
# Rivin teksti ilman ääntä (tiedossa, soitetaan laitteen omalla puheella tai näytetään tekstinä)
ILMAN = set()
# Uudet aiheet (aiheet.py, 30.12.2026): englannin leikkeet puuttuvat vielä. Rivillä on src ilman kieltä, kunnes ääni on koottu (pura täyttää sen)
ODOTTAA_LISTAT = {"kulkuneuvot", "rakennukset", "kirjatjalehdet", "soittimet"}


def tunnus(kieli, nimi):
    return f"{kieli}-{hashlib.md5(nimi.encode()).hexdigest()[:10]}"


def lue(polku):
    with open(polku, encoding="utf-8") as f:
        return json.load(f)


def listat():
    h = lue(os.path.join(WEB, "audio", "w", "harjoitus.json"))
    k = lue(os.path.join(HERE, "kello.json"))
    return h, h["lists"] + [{"id": "kello", "rows": k["rows"]}]


def tarkista():
    _, ll = listat()
    on = {f for f in os.listdir(LISTA) if f.endswith(".ogg")}
    tarvitaan, viat, omat, odottaa = set(), [], set(), set()
    for li in ll:
        for i, r in enumerate(li["rows"]):
            for kieli in KIELET:
                if not r.get(kieli):
                    continue
                oma = OMAT_NIMET.get((li["id"], r["sme"], r[kieli])) if kieli == "en" else None
                if (r.get("an") or {}).get(kieli) != oma:
                    viat.append(f"{li['id']} {i} {kieli}: äänen oma nimi {(r.get('an') or {}).get(kieli)!r}, pitäisi olla {oma!r}")
                if oma:
                    omat.add(oma)
                nimi = oma or r[kieli]
                t = tunnus(kieli, nimi) + ".ogg"
                if t in on:
                    tarvitaan.add(t)
                elif li["id"] in ODOTTAA_LISTAT and kieli not in r.get("src", {}):
                    odottaa.add((kieli, nimi))
                elif (kieli, nimi) not in ILMAN:
                    viat.append(f"{li['id']} {i} {kieli}: ei ääntä: {nimi!r}")
    viat += [f"oma nimi ei ole millään rivillä: {x}" for x in set(OMAT_NIMET.values()) - omat]
    viat += [f"ylimääräinen tiedosto: {x}" for x in sorted(on - tarvitaan)]
    vanhat = [f for f in os.listdir(os.path.join(WEB, "audio", "w")) if f.endswith(("-fi.ogg", "-nb.ogg", "-en.ogg")) or f.startswith("luonto-")]
    viat += [f"vanha rivinumeroinen ääni: {x}" for x in vanhat]
    if not os.path.exists(os.path.join(LISTA, "mukana.txt")):
        viat.append("audio/lista/mukana.txt puuttuu (sovellus päättelee siitä, onko äänet paketissa)")
    for v in viat[:40]:
        print("VIRHE", v)
    print(f"audio/lista: {len(on)} ääntä, vikoja {len(viat)}" + (f"; tilattuja odottaa {len(odottaa)}" if odottaa else ""))
    return not viat


def pura(kansio):
    os.makedirs(LISTA, exist_ok=True)
    h, ll = listat()
    kesto, pidettavat = {}, set()
    # Paketissa voi olla vanhan tekstin ääni, jota mikään rivi ei enää käytä: sitä ei oteta
    kaytossa = {tunnus(kieli, (OMAT_NIMET.get((li["id"], r["sme"], r[kieli])) if kieli == "en" else None) or r[kieli])
                for li in ll for r in li["rows"] for kieli in KIELET if r.get(kieli)}
    for kieli in KIELET:
        d = os.path.join(kansio, kieli + "-listat")
        x = lue(os.path.join(d, "index.json"))
        for nimi, tavut, eka, n in x["files"]:
            b = open(os.path.join(d, nimi), "rb").read()
            assert len(b) == tavut
            o = 0
            for t, versio, pituus in x["clips"][eka:eka + n]:
                c = b[o:o + pituus]
                o += pituus
                if t in kaytossa:
                    assert hashlib.md5(c).hexdigest()[:6] == versio and c[:4] == b"OggS"
                    open(os.path.join(LISTA, t + ".ogg"), "wb").write(c)
                    pidettavat.add(t + ".ogg")
        for nimi, e in x["words"].items():
            assert x["clips"][e[0]][0] == tunnus(kieli, nimi), nimi
            kesto[kieli, nimi] = e[1]
    for f in os.listdir(LISTA):
        if f.endswith(".ogg") and f not in pidettavat:
            os.remove(os.path.join(LISTA, f))
    for li in h["lists"]:
        for r in li["rows"]:
            for kieli, kentta in KIELET.items():
                if not r.get(kieli):
                    continue
                oma = OMAT_NIMET.get((li["id"], r["sme"], r[kieli])) if kieli == "en" else None
                if oma:
                    r["an"] = {kieli: oma}
                s = kesto.get((kieli, oma or r[kieli]))
                src = r.get("src")
                if s and src is not None:  # luontosanastot: tiedosto rivillä
                    src[kieli] = [f"audio/lista/{tunnus(kieli, oma or r[kieli])}.ogg", s]
                elif s and kieli == "fi":
                    r["d"][0] = s
                elif s:
                    r[kentta] = s
    json.dump(h, open(os.path.join(WEB, "audio", "w", "harjoitus.json"), "w", encoding="utf-8"), ensure_ascii=False, separators=(",", ":"))
    print(len(pidettavat), "ääntä")


if __name__ == "__main__":
    if sys.argv[1:2] == ["pura"]:
        pura(sys.argv[2])
    sys.exit(0 if tarkista() else 1)
