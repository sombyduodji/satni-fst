"""Konekäännösten rivit (fin_mt.tsv, nob_mt.tsv, eng_mt.tsv ...) yhdestä paikasta: export_web_data.py ja minipeli.py.

Englannissa eng_mt.tsv:n päälle tulevat eng_synonyymit.tsv (karsitut synonyymit, korjaukset) ja eng_poro.tsv (sanat,
joilla ei ollut konekäännettyä englantia). Kumpikin on oma tiedostonsa, koska eng_mt.py kirjoittaa eng_mt.tsv:n uudelleen.
Muilla kielillä on omat korjauslistansa (spa_synonyymit.tsv, deu_synonyymit.tsv, swe_synonyymit.tsv)."""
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


def rivit(lang, lisat=True):
    """[[saame, sanaluokka, teksti, taso, reitit, ...]]; lisat = mt_lisat.tsv (mt_lisa.py) niille, joilta rivi puuttuu"""
    rows = _rivit(lang)
    have = {(r[0], r[1]) for r in rows}
    return rows + [r[1:] for r in _read("mt_lisat.tsv") if r[0] == lang and (r[1], r[2]) not in have] if lisat else rows


def _rivit(lang):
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


def lisaa_vanhoihin(path, rows):
    """Ajo lisää vain uusia sanoja: aiempi rivi säilyy, koska X_synonyymit.tsv:n korjaukset osuvat vanhaan tekstiin (30.12.2026)."""
    old = []
    if os.path.exists(path):
        for line in open(path, encoding="utf-8"):
            f = line.rstrip("\n").split("\t")
            if not line.startswith("#") and len(f) >= 5:
                old.append(tuple(f))
    have = {(r[0], r[1]) for r in old}
    fix = {(a, b): text[0] if text else "" for l, a, b, *text in _read("mt_lisat_pois.tsv") if os.path.basename(path) == f"{l}_mt.tsv"}
    new = [(r[0], r[1], fix.get((r[0], r[1]), r[2]), *r[3:]) for r in rows if (r[0], r[1]) not in have]
    new = [r for r in new if r[2]]  # tyhjä korjaus = rivi jää pois
    print(f"  {os.path.basename(path)}: vanhoja {len(old)}, uusia {len(new)}")
    return sorted(old + new, key=lambda r: (r[0], r[1]))
