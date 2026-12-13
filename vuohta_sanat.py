"""Korpuksessa käytetyt -vuohta-johdokset hakusanoiksi (käyttäjä 12.12.: ehtalašvuođas jäi lauseessa tunnistamatta).

Saamen -vuohta-johdos (ehtalaš "eettinen" -> ehtalašvuohta) on usein korpuksessa, vaikka sanakirjoissa ei ole sitä
omana hakusananaan. Mukaan otetaan SIKORin lemmafrekvenssilistan (CC BY 3.0, ks. sikor_freq.py) substantiivit, jotka
  - päättyvät -vuohta ja ovat pienellä kirjoitettuja,
  - eivät ole jo sanakirjassa,
  - GiellaLT:n normatiivinen analysaattori jäsentää pohjasana+Der/vuota+N+Sg+Nom ilman yhdyssana- tai virhemerkintää,
  - ja joiden jonkin pohjasanan suomennos on sanakirjassa.
Sanoilla ei ole omaa käännöstä: der_fin.py johtaa suomennoksen pohjasanasta (eettinen -> eettisyys, merkitty johdetuksi),
taivutustaulukko tulee generaattorista kuten muillekin sanoille. 12.12.: 656 sanaa.
"""
import collections
import os
import subprocess
import zipfile

import buildpaths
import sikor_freq

ANALYSERS = [os.path.join(buildpaths.FST, "analyser-gt-norm.hfstol")]


def candidates(have_lemma, has_fin):
    """{sana: n} SIKORista; tyhjä, jos lista tai analysaattori puuttuu."""
    ana = next((a for a in ANALYSERS if os.path.exists(a)), None)
    if not ana or not os.path.exists(sikor_freq.ZIP):
        return {}
    counts = collections.Counter()
    with zipfile.ZipFile(sikor_freq.ZIP) as z:
        for line in z.read(z.namelist()[0]).decode("utf-8").splitlines():
            p = line.split()
            if len(p) == 3 and p[2] == "N" and p[1].endswith("vuohta") and p[1].isalpha() and p[1].islower() and p[1] not in have_lemma:
                counts[p[1]] += int(p[0])
    if not counts:
        return {}
    try:
        out = subprocess.run(["hfst-lookup", "-q", ana], input="\n".join(sorted(counts)) + "\n",
                             capture_output=True, text=True, check=True).stdout
    except (OSError, subprocess.CalledProcessError):
        return {}
    bases = collections.defaultdict(set)
    for line in out.splitlines():
        p = line.split("\t")
        if len(p) >= 2 and "+Der/vuota+N+Sg+Nom" in p[1] and "Cmp" not in p[1] and "Err" not in p[1]:
            bases[p[0]].add(p[1].split("+")[0])
    return {w: counts[w] for w, b in bases.items() if any(has_fin(x) for x in b)}


def add(entries, by_lemma, new_meaning):
    have = set(by_lemma)
    fin = {k[0] for k, d in entries.items() if d.get("translations", {}).get("fin")}
    words = candidates(have, lambda x: x in fin)
    n = 0
    for w in sorted(words):
        key = (w, "N", "")
        if key in entries:
            continue
        entries[key] = {"sem_type": "", "translations": {}, "meanings": [], "freq": None, "notes": [], "new_from": "fin"}
        by_lemma.setdefault(w, []).append(key)
        n += 1
    print(f"  -vuohta-johdokset korpuksesta: {n} uutta sanaa")
