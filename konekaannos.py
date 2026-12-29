"""Konekäännösten rivit (fin_mt.tsv, nob_mt.tsv, eng_mt.tsv ...) yhdestä paikasta: export_web_data.py ja minipeli.py.

Englannissa eng_mt.tsv:n päälle tulevat eng_synonyymit.tsv (karsitut synonyymit, korjaukset) ja eng_poro.tsv (sanat,
joilla ei ollut konekäännettyä englantia). Kumpikin on oma tiedostonsa, koska eng_mt.py kirjoittaa eng_mt.tsv:n uudelleen.
Espanjalla ja saksalla on omat korjauslistansa (spa_synonyymit.tsv, deu_synonyymit.tsv)."""
import os

SCRIPT_DIR = os.path.dirname(os.path.abspath(__file__))
# Kortilta poistetut sanat löytyvät yhä haulla, paitsi nämä: ne eivät ole sanan merkityksiä (sápmelaš = same, su = hi)
VAARAT = {("sápmelaš", "same"), ("su", "hi"), ("láidet", "led"), ("streaŋggis", "string"), ("stroaŋggis", "string"),
          ("reseptiiva", "prescription"), ("čalbmálagaid", "eyelash"), ("čalbmálagaid", "eyelashes"), ("Amasonas", "amazona"),
          ("Evenášši", "even"), ("bustu", "bang"), ("ávvu", "jubilee"), ("vuodjin", "run")}


def _read(name):
    path = os.path.join(SCRIPT_DIR, name)
    if not os.path.exists(path):
        return []
    with open(path, encoding="utf-8") as f:
        return [line.rstrip("\n").split("\t") for line in f if line.strip() and not line.startswith("#")]


def taso(x):
    """Lähteiden määrä; ,5 = listassa on lukijan (tekoälymallin) lisäämä sana, jota lähteet eivät antaneet."""
    return float(x) if "." in x else int(x)


def rivit(lang):
    """[[saame, sanaluokka, teksti, taso, reitit, ...]]"""
    rows = _read(f"{lang}_mt.tsv")
    fix = {(a, b): (old, new) for a, b, old, new, *_ in _read(f"{lang}_synonyymit.tsv")}
    if not fix:
        return rows
    out = []
    for r in rows:
        old, new = fix.get((r[0], r[1]), (None, None))
        if old == r[2]:
            if not new:
                continue
            # Lukijan lisäämä sana ei ole lähteiden yhteinen: taso + 0,5, ja sovellus jättää lähteiden määrän pois (i18n engMtNote)
            olds = {x.lower().replace("sami", "sámi") for x in old.split(", ")}
            own = any(x.lower().replace("sami", "sámi") not in olds for x in new.split(", "))
            r = [r[0], r[1], new, f"{r[3]}.5" if own else r[3], *r[4:]]
        out.append(r)
    if lang != "eng":
        return out
    have = {(r[0], r[1]) for r in rows}
    return out + [r for r in _read("eng_poro.tsv") if (r[0], r[1]) not in have]


def piilohaku(lang="eng"):
    """{(saame, sanaluokka): vanha lista hakua varten}, kun listasta on poistettu tai siinä on muutettu sanoja.
    Espanja ja saksa: väärät sanat ovat taulukon viidennessä sarakkeessa."""
    out = {}
    if lang != "eng":
        for a, b, old, new, *bad in _read(f"{lang}_synonyymit.tsv"):
            drop = {x for x in (bad[0] if bad else "").split(", ") if x} | set(new.split(", "))
            keep = [x for x in old.split(", ") if x not in drop]
            if keep:
                out[(a, b)] = ", ".join(keep)
        return out
    for a, b, old, new in _read("eng_synonyymit.tsv"):
        keep = [x for x in old.split(", ") if (a, x.lower()) not in VAARAT]
        # Sami -> Sámi hoituu export_web_data.py:ssä kaikille sanoille
        if new and keep and {x.lower().replace("sami", "sámi") for x in keep} - {x.lower() for x in new.split(", ")}:
            out[(a, b)] = ", ".join(keep)
    return out


def homonyymit(lang):
    """{(saame, sanaluokka, suomennoksen ensimmäinen sana): käännös} (mt_homonyymit.tsv)"""
    return {(a, b, fin): text for l, a, b, fin, text in _read("mt_homonyymit.tsv") if l == lang}
