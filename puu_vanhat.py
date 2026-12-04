#!/usr/bin/env python3
"""Vanhat sananumerot Auta käännöksissä -vastausten korjaukseen (web/data/puu-vanhat.tsv.gz).

1.3.0-beta.3 ja -beta.4 (1.12.2026) tallensivat vastaukset sanan numerolla, ja numerot vaihtuivat beta.5:n datassa. beta.7
muunsi vanhat numerot sanoiksi uuden datan numeroilla, joten osa vastauksista siirtyi väärille sanoille (käyttäjän ystävä
4.12.: julev = luulaja näkyi muodossa juhkat = luulaja). Tiedosto kertoo vanhan numeron sanan niille numeroille, joiden sana
on nyt toinen ja jolta puuttui käännös (1 suomi, 2 norja, 4 englanti): id, sana, sanaluokka, puuttuvat kielet.

Lähde: 1.3.0-beta.2:n sanakirja-aineisto (GitHub-julkaisun satni-fst-web-data-1.3.0-beta.2.tar; samat numerot kuin
beta.3:ssa ja beta.4:ssä). Käyttö: python3 puu_vanhat.py VANHA.db [UUSI.db]
"""
import gzip
import os
import sqlite3
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
old = sqlite3.connect(sys.argv[1])
new_path = sys.argv[2] if len(sys.argv) > 2 else None
if not new_path:
    import tempfile
    tmp = tempfile.NamedTemporaryFile(suffix=".db", delete=False)
    with gzip.open(os.path.join(HERE, "web", "data", "satni-web.db.gz")) as f:
        tmp.write(f.read())
    tmp.close()
    new_path = tmp.name
cur = {i: (l, p) for i, l, p in sqlite3.connect(new_path).execute("SELECT id, sme_lemma, pos FROM dictionary")}
rows = []
for i, l, p, fi, nb, en in old.execute("SELECT id, sme_lemma, pos, COALESCE(finnish_translation, ''), "
                                       "COALESCE(nob_translation, ''), COALESCE(eng_translation, '') FROM dictionary ORDER BY id"):
    if cur.get(i) == (l, p):
        continue
    flags = (1 if not fi.strip() else 0) | (2 if not nb.strip() else 0) | (4 if not en.strip() else 0)
    if flags:
        rows.append(f"{i}\t{l}\t{p}\t{flags}")
out = os.path.join(HERE, "web", "data", "puu-vanhat.tsv.gz")
with gzip.open(out, "wt", encoding="utf-8", compresslevel=9) as f:
    f.write("\n".join(rows) + "\n")
print(f"{out}: {len(rows)} numeroa, {os.path.getsize(out) / 1e3:.0f} kt")
