"""Omistusliitedatan (satni-px.db) sanantunnisteet vanhan tuonnin tunnisteista uuden tuonnin tunnisteisiin.

Täysi tuonti numeroi sanat aakkosjärjestyksessä, joten yksikin uusi hakusana siirtää kaikkia sen jälkeisiä tunnisteita
(05.12.: dassá go siirsi 59 330 sanaa, ja mu namma -> nammaarkiivan, talossamme -> viestaristtámet). satni-px.db on sanan
tunnisteella, joten se numeroidaan uudelleen (lemma, sanaluokka, alaluokka, FST-tagit); sama tehtiin käsin 01.12.

Käyttö: python3 px_remap.py vanha.db uusi.db web/data/satni-px.db.gz   (tiedosto korvataan; varmuuskopio $SATNI_CACHE/satni-px.db.gz.ennen-remap)
Tarkistus: python3 px_remap.py --check uusi.db web/data/satni-px.db.gz  (otos: muodot alkavat sanan alulla)
"""
import collections, gzip, os, shutil, sqlite3, sys, tempfile


def keys(path):
    c = sqlite3.connect(f"file:{path}?mode=ro", uri=True)
    rows = c.execute("SELECT id, sme_lemma, pos, COALESCE(subtype, ''), COALESCE(fst_tags, '') FROM dictionary").fetchall()
    by = collections.defaultdict(list)
    for r in rows:
        by[r[1:]].append(r[0])
    return {r[0]: r[1:] for r in rows}, by


def fingerprint(path):
    """Sanakirjan tunnistenumeroinnin tiiviste (id, hakusana, sanaluokka): px-tiedoston meta.dict_ids."""
    import hashlib
    h = hashlib.sha1()
    for r in sqlite3.connect(f"file:{path}?mode=ro", uri=True).execute("SELECT id, sme_lemma, pos FROM dictionary ORDER BY id"):
        h.update(f"{r[0]}\t{r[1]}\t{r[2]}\n".encode())
    return h.hexdigest()


def stamp(new_db, db):
    c = sqlite3.connect(db)
    c.execute("DELETE FROM meta WHERE key = 'dict_ids'")
    c.execute("INSERT INTO meta (key, value) VALUES ('dict_ids', ?)", (fingerprint(new_db),))
    c.commit(); c.close()


def px_ids(gz):
    db = unpack(gz)
    try:
        r = sqlite3.connect(db).execute("SELECT value FROM meta WHERE key = 'dict_ids'").fetchone()
    finally:
        os.unlink(db)
    return r[0] if r else None


def unpack(gz):
    tmp = tempfile.NamedTemporaryFile(suffix=".db", delete=False).name
    with gzip.open(gz) as f, open(tmp, "wb") as o:
        shutil.copyfileobj(f, o)
    return tmp


def check(new_db, gz, n=400):
    """Otos: sanan omistusliitemuodoista suurin osa alkaa samalla kahdella kirjaimella kuin hakusana."""
    sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
    ids, _ = keys(new_db)
    db = unpack(gz)
    c = sqlite3.connect(db)
    rows = c.execute(f"SELECT word_id, forms FROM words ORDER BY random() LIMIT {n}").fetchall()
    bad = []
    for wid, forms in rows:
        lemma = ids.get(wid, ("?",))[0].lower()
        text = forms if isinstance(forms, str) else forms.decode("utf-8", "replace")
        if lemma[:2] not in text.lower():
            bad.append((wid, lemma, text[:40]))
    os.unlink(db)
    print(f"otos {len(rows)}: epäilyttäviä {len(bad)}", bad[:8])
    return len(bad) <= len(rows) * 0.02


def remap(old_db, new_db, gz):
    old, _ = keys(old_db)
    _, new_by = keys(new_db)
    m, amb, orphan = {}, 0, 0
    for oid, k in old.items():
        cand = new_by.get(k, [])
        if len(cand) == 1:
            m[oid] = cand[0]
        elif cand:
            amb += 1
        else:
            orphan += 1
    db = unpack(gz)
    c = sqlite3.connect(db)
    tables = [t for (t,) in c.execute("SELECT name FROM sqlite_master WHERE type = 'table'")
              if any(col[1] == "word_id" for col in c.execute(f"PRAGMA table_info({t})"))]
    c.execute("CREATE TEMP TABLE m(o INTEGER PRIMARY KEY, n INTEGER)")
    c.executemany("INSERT INTO m VALUES (?, ?)", m.items())
    for t in tables:
        before = c.execute(f"SELECT COUNT(*) FROM {t}").fetchone()[0]
        # Uusi taulu samalla rakenteella; rivit, joiden sanaa ei löydy yksiselitteisesti, jäävät pois
        sql = c.execute("SELECT sql FROM sqlite_master WHERE name = ?", (t,)).fetchone()[0]
        cols = [col[1] for col in c.execute(f"PRAGMA table_info({t})")]
        c.execute(f"ALTER TABLE {t} RENAME TO {t}_old")
        c.execute(sql)
        sel = ", ".join("m.n" if x == "word_id" else f"x.{x}" for x in cols)
        c.execute(f"INSERT INTO {t} ({', '.join(cols)}) SELECT {sel} FROM {t}_old x JOIN m ON m.o = x.word_id")
        c.execute(f"DROP TABLE {t}_old")
        after = c.execute(f"SELECT COUNT(*) FROM {t}").fetchone()[0]
        print(f"{t}: {before} -> {after} riviä")
    # Indeksit poistuivat vanhan taulun mukana: luodaan uudelleen
    for (sql,) in sqlite3.connect(unpack(gz)).execute("SELECT sql FROM sqlite_master WHERE type = 'index' AND sql IS NOT NULL"):
        c.execute(sql)
    c.commit()
    c.close()
    stamp(new_db, db)
    c = sqlite3.connect(db)
    c.execute("VACUUM")
    c.close()
    # Varmuuskopio pois web/data:sta (kaikki sen tiedostot menevät sovellukseen)
    shutil.copy(gz, os.path.join(os.environ.get("SATNI_CACHE", tempfile.gettempdir()), "satni-px.db.gz.ennen-remap"))
    with open(db, "rb") as f, gzip.open(gz, "wb", compresslevel=9) as o:
        shutil.copyfileobj(f, o)
    os.unlink(db)
    print(f"sanoja {len(old)}: yksiselitteisiä {len(m)}, monitulkintaisia {amb}, orpoja {orphan}; muuttuneita {sum(1 for o, n in m.items() if o != n)}")


if __name__ == "__main__":
    if sys.argv[1] == "--stamp":
        # Merkitse nykyinen px-tiedosto vastaamaan sanakirjaa (kun se on juuri koottu px_pack.py:llä samasta satni.db:stä)
        db = unpack(sys.argv[3]); stamp(sys.argv[2], db)
        with open(db, "rb") as f, gzip.open(sys.argv[3], "wb", compresslevel=9) as o:
            shutil.copyfileobj(f, o)
        os.unlink(db); sys.exit(0)
    if sys.argv[1] == "--check":
        sys.exit(0 if check(sys.argv[2], sys.argv[3]) else 1)
    remap(*sys.argv[1:4])
    sys.exit(0 if check(sys.argv[2], sys.argv[3]) else 1)
