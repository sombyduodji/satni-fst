"""Paikannimien suomennokset osista (käyttäjä 2026-11-29): nimi, jolla ei ole suomennosta, mutta joka on nimi +
tavallinen substantiivi (Ohcejohnjálbmi = Ohcejohka + njálbmi, Deanuleahki = Deatnu + leahki). Suomennos: nimen
suomennoksen genetiivi + loppuosan suomennos yhdeksi sanaksi (Utsjoensuu, Tenonlaakso), vain maastonimissä (GEO).
Suomen virallinen nimi voi poiketa (Ivalojoki, ei Ivalonjoki), joten likimääräinen: sovellus näyttää ≈-merkillä. Ei käsin lisättäviä rivejä: uudet nimet saavat
suomennoksen automaattisesti, kun niiden osat ovat sanakirjassa.

Varmuus: loppuosa on sanakirjan tavallinen substantiivi (vähintään 4 kirjainta), jolla on suomennos; alkuosa on
täsmälleen yhden suomennetun nimen genetiivi tai perusmuoto, tai sen vartalo (vähintään 6 yhteistä kirjainta,
Ohcejoh|ka -> Ohcejohn-). Useampi sopiva nimi -> ei suomennosta. GiellaLT:n analysaattori ja generaattori eivät jaa
paikannimiä osiin, joten jako tehdään sanakirjan avulla.

Taulu name_fin (word_id, fin, prefix, last, parts): prefix = nimen genetiivi (Utsjoen), last = loppuosan perusmuoto
suomeksi (suu); sovellus taivuttaa loppuosan (Utsjoensuun, Tenonlaaksossa).
"""
import collections

# Maastonimen loppuosat suomeksi (yhteen: Utsjoensuu, Tornionjoki); muita loppuosia ei käännetä
GEO = {"joki", "järvi", "lahti", "salmi", "niemi", "vaara", "tunturi", "laakso", "silta", "vuono", "saari", "suu", "kaira",
       "lampi", "koski", "oja", "maa", "meri", "kylä", "kenttä", "harju", "selkä", "ranta", "kangas", "suo", "jänkä",
       "kota", "kirkko", "satama", "vuori", "kallio", "pää", "luoto", "virta", "kumpu", "kivi", "aapa", "rinne"}

# Osista muodostettu nimi poikkeaa oikeasta tai sitä ei voi varmistaa (29.12.2026): ei suomennosta. Njávdánjohka on Näätämöjoki,
# Leavdnjajohka Lemmijoki eikä "Lemminjoenjoki", Ubmi eatnu Uumajajoki.
SKIP = {"Leavdnjajohka", "Leavdnjavuotna", "Loabákvuotna", "Njávdánjohka", "Njávdánvuotna", "Ubmieatnu", "Áŋŋelvárri"}


def rows(src):
    props = src.execute("SELECT id, sme_lemma, COALESCE(finnish_translation, '') FROM dictionary WHERE subtype = 'Prop'").fetchall()
    named = [(i, l, f.split(",")[0].strip()) for i, l, f in props if f and " " not in f.split(",")[0].strip()]
    gen = collections.defaultdict(set)
    for wid, s in src.execute("""SELECT p.word_id, p.surface FROM paradigms p JOIN dictionary d ON d.id = p.word_id
                                 WHERE d.subtype = 'Prop' AND p.tag = 'Sg+Gen'"""):
        gen[wid].add(s.lower())
    nouns = {}
    for l, f in src.execute("""SELECT sme_lemma, finnish_translation FROM dictionary WHERE pos = 'N'
                               AND COALESCE(subtype, '') = '' AND COALESCE(finnish_translation, '') != ''"""):
        nouns.setdefault(l.lower(), f.split(",")[0].strip())
    fin_gen = {}
    for w, forms in src.execute("SELECT word, forms FROM fin_forms WHERE pos = 'N'"):
        for kv in forms.split(";"):
            k, _, v = kv.partition("=")
            if k == "Sg+Gen":
                fin_gen[w] = v.split("/")[0]

    def names_for(x):
        xl, hits = x.lower(), []
        for i, l, f in named:
            ll = l.lower()
            if xl in gen[i] or xl == ll or (len(ll) - 2 >= 6 and xl.startswith(ll[:-2]) and len(xl) <= len(ll)):
                hits.append((l, f))
        return list(dict.fromkeys(hits))

    out = []
    for wid, lemma, fi in props:
        if fi or lemma in SKIP:
            continue
        for k in range(3, len(lemma) - 3):
            last = lemma[k:].lower()
            if last not in nouns or len(last) < 4 or " " in nouns[last]:
                continue
            q = names_for(lemma[:k])
            if len(q) != 1:
                break  # ei nimeä tai useampi: ei arvata
            g = fin_gen.get(q[0][1])
            lf = nouns[last].lower()
            # Vain maastonimet (joki, järvi, lahti, suu …): muissa loppuosan ensimmäinen suomennos osui usein väärin
            # (Sápmi + kopiija = "Saamenmaan kopio", Ruošša + vuopmi = "Venäjän metsäinen"; tarkistus 2026-11-29)
            if g and lf in GEO:
                out.append((wid, g + lf, g, lf, f"{q[0][0]}+{last}"))
            break
    return out
