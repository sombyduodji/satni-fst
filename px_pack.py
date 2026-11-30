"""Omistusliitemuodot sovelluksen tiiviiseen tiedostoon satni-px.db (1.3.0 vaihe 4, käyttäjä 2026-11-29).

Lähde: px_forms.py:n tulos (forms: word_id, tag_id, surface; tags) ja tarkistuksen hylkäämät rivit (px-drop.tsv:
pinta \\t perusmuoto \\t tagin loppu, px_check: Divvunin oikoluku ja analysaattori eivät vahvista), sekä suomennosten
omistusliitemuodot (fin_px.py: sana \\t sanaluokka \\t solu=muoto/muoto;...).

Tiedosto (sovellus lukee natiivilla SQLitellä tai sql.js:llä):
  tags(id, tag)                       saamen tagit (Sg+Ill+PxSg1, Comp+Pl+Loc+PxDu2, Ger+PxSg1, Comp+Sg+Ine)
  words(word_id PRIMARY KEY, forms)   sanan kaikki muodot etuliitekoodattuna tekstinä (encode_row): sovellus purkaa
                                      synkronisesti ilman zlibiä (natiivi SQLite ei välitä BLOBeja)
  search(h, word_id)                  32-bittinen FNV-1a-tiiviste pienaakkosisesta muodosta (UTF-8) -> sanat; sovellus
                                      varmistaa osuman sanan rivistä (purku on synkroninen)
  fin(key PRIMARY KEY, forms)         suomennoksen omistusliitemuodot "sana|N" -> encode_row (solut numeroina)
  fincells(id, cell)                  suomen solut (Sg+Ill+PxSg2, Comp+Sg+Ine+PxPl1, InfE+Ine+PxSg1)
  meta(key, value)                    versio ja lukumäärät

Käyttö: python3 px_pack.py lähde.db px-drop.tsv fin-px.tsv[.gz] satni.db|sanat.tsv (id, hakusana, fst_tags) ulos.db [px-hyphen.tsv]
Muistia vievä (4,9 milj. muotoa): aja koneella, jossa on runsaasti muistia.
"""
import collections
import gzip
import os
import re
import sqlite3
import sys


def fnv1a(s):
    """FNV-1a 32 pienaakkosisen muodon UTF-8-tavuista etumerkillisenä (SQLite tallentaa 4 tavuun). Sovellus laskee
    saman (Math.imul) ja varmistaa osuman sanan omista muodoista (törmäykset noin 1/1 000 haulla)."""
    h = 0x811C9DC5
    for b in s.lower().encode("utf-8"):
        h = ((h ^ b) * 0x01000193) & 0xFFFFFFFF
    return h - (1 << 32) if h >= 1 << 31 else h


def tail_to_tag(tail):
    """px_check-tagin loppu (+Der/Comp+A+Sg+Ill+PxSg1) -> taulun tagi (Comp+Sg+Ill+PxSg1)"""
    t = tail.lstrip("+")
    for d in ("Comp", "Superl"):
        t = t.replace(f"Der/{d}+A+", f"{d}+")
    return t


PREFIX = "0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ"


# Suomen solut, joita sovellus ei tarvitse: omistusliite yhdistää yksikön nominatiivin, genetiivin ja monikon
# nominatiivin (taloni), joten vain Sg+Gen tallennetaan (web/app.js pxFin); translatiivia ja monikon essiiviä
# saamen omistusliitemuodot eivät käytä
FIN_SKIP = re.compile(r"(^|\+)(Sg\+Nom|Pl\+Nom|Sg\+Tra|Pl\+Tra|Pl\+Ess)\+Px")


def order(forms):
    """fin_px.order ilman fin_forms-riippuvuutta (sama sääntö): -nsa pidennetyn rinnalla ja -tten -den:n rinnalla pois"""
    long = lambda f: f[:-3] + f[-4] + "n" if re.search(r"[aeiouyäö]ns[aä]$", f) else None
    return [f for f in forms if long(f) not in forms and not ("tten" in f and f.replace("tten", "den") in forms)] or forms


def encode_row(cells):
    """[(avain, [muoto, ...])] -> teksti. Kukin muoto: yksi merkki = yhteisen alun pituus edellisen muodon kanssa
    (PREFIX, enintään 61) + loppu; muodot "/"-merkillä, solut ";"-merkillä muodossa "avain=muodot". Numeroavain
    tallennetaan erotuksena edellisestä (tyhjä = +1). Purku: web/app.js pxDecodeRow."""
    prev, out, last = "", [], 0
    for key, forms in cells:
        enc = []
        for f in forms:
            n = min(len(os.path.commonprefix([prev, f])), 61)
            enc.append(PREFIX[n] + f[n:])
            prev = f
        if isinstance(key, int):
            k = "" if key - last == 1 else str(key - last)
            last = key
        else:
            k = key
        out.append(f"{k}={'/'.join(enc)}")
    return ";".join(out)


def main(src, drop_file, fin_file, satni, dst, extra_file=None):
    s = sqlite3.connect(src)
    # Sanan tunnistavat perusmuodot: hakusana ja generaattorireittien alut (px-drop.tsv:n perusmuoto on reitin alku:
    # akrobáhtalažžat -> akrobáhta, sanan akrobáhtalaš reitti akrobáhta+N+Der/laš+A). satni.db tai sen lista
    # (id \t hakusana \t fst_tags), jottei koko sanakirjaa tarvitse siirtää.
    if satni.endswith(".tsv"):
        rows = (l.rstrip("\n").split("\t") for l in open(satni, encoding="utf-8") if "\t" in l)
        rows = ((int(r[0]), r[1], r[2] if len(r) > 2 else "") for r in rows)
    else:
        rows = sqlite3.connect(satni).execute("SELECT id, sme_lemma, COALESCE(fst_tags, '') FROM dictionary")
    lemma = {i: {l} | {r.strip().split("+")[0] for r in tags_.split("|") if r.strip()} for i, l, tags_ in rows}
    tags = dict(s.execute("SELECT id, tag FROM tags"))
    tag_id = {t: i for i, t in tags.items()}
    drop = set()
    for line in open(drop_file, encoding="utf-8"):
        p = line.rstrip("\n").split("\t")
        if len(p) >= 3:
            drop.add((p[0], p[1], tail_to_tag(p[2])))
    if os.path.exists(dst):
        os.remove(dst)
    o = sqlite3.connect(dst)
    o.execute("PRAGMA page_size = 4096")
    o.executescript("""CREATE TABLE tags (id INTEGER PRIMARY KEY, tag TEXT);
        CREATE TABLE words (word_id INTEGER PRIMARY KEY, forms TEXT);
        CREATE TABLE search (h INTEGER, word_id INTEGER, PRIMARY KEY (h, word_id)) WITHOUT ROWID;
        CREATE TABLE fin (key TEXT PRIMARY KEY, forms TEXT) WITHOUT ROWID;
        CREATE TABLE fincells (id INTEGER PRIMARY KEY, cell TEXT);
        CREATE TABLE meta (key TEXT PRIMARY KEY, value TEXT);""")
    o.executemany("INSERT INTO tags VALUES (?, ?)", sorted(tags.items()))
    n_forms = n_drop = n_words = 0
    pairs = set()
    cur, cells = None, {}

    def flush():
        nonlocal n_words
        if cur is None or not cells:
            return
        o.execute("INSERT INTO words VALUES (?, ?)", (cur, encode_row(sorted(cells.items()))))
        n_words += 1

    for wid, tid, surf in s.execute("SELECT word_id, tag_id, surface FROM forms ORDER BY word_id, tag_id, rowid"):
        if wid != cur:
            flush()
            cur, cells = wid, {}
        if any((surf, l, tags[tid]) in drop for l in lemma.get(wid, ())):
            n_drop += 1
            continue
        lst = cells.setdefault(tid, [])
        if surf not in lst:
            lst.append(surf)
            n_forms += 1
            pairs.add((fnv1a(surf), wid))
    flush()
    # Lisärivit (px_hyphen.py: yhdysmerkilliset yhdyssanat loppuosan mukaan, analysaattorin vahvistamat)
    extra = collections.defaultdict(lambda: collections.defaultdict(list))
    for line in open(extra_file, encoding="utf-8") if extra_file else ():
        p = line.rstrip("\n").split("\t")
        if len(p) == 3 and p[1] in tag_id:
            extra[int(p[0])][tag_id[p[1]]].append(p[2])
    have_rows = {r[0] for r in o.execute("SELECT word_id FROM words")}
    for wid, cs in sorted(extra.items()):
        if wid in have_rows:
            continue
        cells = {t: list(dict.fromkeys(fs)) for t, fs in cs.items()}
        o.execute("INSERT INTO words VALUES (?, ?)", (wid, encode_row(sorted(cells.items()))))
        n_words += 1
        for fs in cells.values():
            n_forms += len(fs)
            pairs.update((fnv1a(f), wid) for f in fs)
    o.executemany("INSERT INTO search VALUES (?, ?)", sorted(pairs))
    n_fin = 0
    opener = gzip.open if fin_file.endswith(".gz") else open
    fin_rows = []
    for line in opener(fin_file, "rt", encoding="utf-8"):
        p = line.rstrip("\n").split("\t")
        if len(p) == 3 and p[2]:
            fin_rows.append((f"{p[0]}|{p[1]}", [(c, order(fs.split("/"))) for c, fs in (x.split("=", 1) for x in p[2].split(";"))
                                                if not FIN_SKIP.search(c)]))
    # Solujen nimet numeroiksi (fincells): avain toistuisi muuten 3 miljoonaa kertaa
    cell_id = {c: i for i, c in enumerate(sorted({c for _, cs in fin_rows for c, _ in cs}), 1)}
    o.executemany("INSERT INTO fincells VALUES (?, ?)", [(i, c) for c, i in cell_id.items()])
    for key, cs in fin_rows:
        o.execute("INSERT OR REPLACE INTO fin VALUES (?, ?)", (key, encode_row(sorted((cell_id[c], fs) for c, fs in cs))))
        n_fin += 1
    meta = {"version": "1", "forms": n_forms, "words": n_words, "dropped": n_drop, "fin_words": n_fin}
    o.executemany("INSERT INTO meta VALUES (?, ?)", [(k, str(v)) for k, v in meta.items()])
    o.commit()
    o.execute("VACUUM")
    try:
        for name, size in o.execute("SELECT name, SUM(pgsize) FROM dbstat GROUP BY name ORDER BY 2 DESC"):
            print(f"  {name}: {size / 1e6:.1f} Mt")
    except sqlite3.Error:
        pass
    o.close()
    print(f"VALMIS: {n_words} sanaa, {n_forms} muotoa, {len(pairs)} hakuparia, {n_drop} hylättyä pois, "
          f"{n_fin} suomennosta; {os.path.getsize(dst) / 1e6:.1f} Mt", flush=True)


if __name__ == "__main__":
    main(*sys.argv[1:7])
