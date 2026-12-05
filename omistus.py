"""Omistusliitteet (käyttäjä 2026-11-30): perhesanat omistusliitteellä, sanastona, kuunteluharjoituksena ja pelinä.

eadni (äiti) kaikissa yhdeksässä persoonassa (eadnán = äitini ... eadniset = heidän äitinsä), muut perhesanat
minun / sinun / hänen -muodoissa (áhččán = isäni, áhččát = isäsi, áhččis = hänen isänsä). Muodot GiellaLT lang-sme
-generaattorilla (eadni+N+Sg+Nom+PxSg1), samat kuin sovelluksen omistusliitetaulukossa (satni-px.db: analysaattori ja
Divvunin oikoluku hyväksyneet); suomi Voikolla tarkistettu. Rakenne kuten leat.py: rivi (saame, sanaluokka, suomi,
norja, englanti) ja perusmuoto, jonka sanakortti napautuksesta avautuu.
"""

KIN = [  # perusmuoto, suomi (minun, sinun, hänen), norja, englanti
    ("áhčči", ("isäni", "isäsi", "hänen isänsä"), "far", "father"),
    ("oabbá", ("siskoni", "siskosi", "hänen siskonsa"), "søster", "sister"),
    ("viellja", ("veljeni", "veljesi", "hänen veljensä"), "bror", "brother"),
    ("nieida", ("tyttäreni", "tyttäresi", "hänen tyttärensä"), "datter", "daughter"),
    ("bárdni", ("poikani", "poikasi", "hänen poikansa"), "sønn", "son"),
    ("mánná", ("lapseni", "lapsesi", "hänen lapsensa"), "barn", "child"),
    ("áhkku", ("isoäitini", "isoäitisi", "hänen isoäitinsä"), "bestemor", "grandmother"),
    ("áddjá", ("isoisäni", "isoisäsi", "hänen isoisänsä"), "bestefar", "grandfather"),
]
FORMS = {  # generaattorin muodot (tarkistus alla): Sg1, Sg2, Sg3
    "áhčči": ("áhččán", "áhččát", "áhččis"), "oabbá": ("oabbán", "oabbát", "oabbás"),
    "viellja": ("vielljan", "vielljat", "vielljas"), "nieida": ("nieidan", "nieidat", "nieidas"),
    "bárdni": ("bárdnán", "bárdnát", "bárdnis"), "mánná": ("mánnán", "mánnát", "mánnás"),
    "áhkku": ("áhkkon", "áhkkot", "áhkkus"), "áddjá": ("áddján", "áddját", "áddjás"),
}
NB_NEUTER = {"barn"}  # mitt barn, ditt barn
PERSONS = ["Sg1", "Sg2", "Sg3", "Du1", "Du2", "Du3", "Pl1", "Pl2", "Pl3"]
MOTHER = [  # eadni kaikissa persoonissa (järjestys kuten Pronominit-sanastossa)
    ("eadnán", "äitini", "min mor", "my mother"),
    ("eadnát", "äitisi", "din mor", "your mother"),
    ("eadnis", "hänen äitinsä", "hans/hennes mor", "his/her mother"),
    ("eadnáme", "meidän kahden äitimme", "vår (vi to) mor", "our mother (us two)"),
    ("eadnáde", "teidän kahden äitinne", "deres (dere to) mor", "your mother (you two)"),
    ("eadniska", "heidän kahden äitinsä", "deres (de to) mor", "their mother (those two)"),
    ("eadnámet", "meidän äitimme", "vår mor", "our mother"),
    ("eadnádet", "teidän äitinne", "deres (dere) mor", "your mother (plural)"),
    ("eadniset", "heidän äitinsä", "deres (de) mor", "their mother"),
]


def _person(k, nb, en):
    if k == 0:
        return ("mitt " if nb in NB_NEUTER else "min ") + nb, "my " + en
    if k == 1:
        return ("ditt " if nb in NB_NEUTER else "din ") + nb, "your " + en
    return "hans/hennes " + nb, "his/her " + en


# Rivi: (saame, sanaluokka, suomi, norja, englanti); BASE[saame] = perusmuoto (sanakortti)
BASE = {s: "eadni" for s, *_ in MOTHER}
_secs = []
for k, (fi_t, nb_t, en_t) in enumerate([("Minun: -n", "Min: -n", "My: -n"), ("Sinun: -t", "Din: -t", "Your: -t"),
                                        ("Hänen: -s", "Hans/hennes: -s", "His/her: -s")]):
    rows = []
    for lemma, fis, nb, en in KIN:
        s = FORMS[lemma][k]
        BASE[s] = lemma
        rows.append((s, "N", fis[k], *_person(k, nb, en)))
    _secs.append((fi_t, nb_t, en_t, rows))

LISTS = [
    ("omistus", "family", ("Omistusliitteet: eadnán", "Eiendomssuffiks: eadnán", "Possessive suffixes: eadnán"), [
        ("Äiti kaikissa persoonissa", "Mor i alle personer", "Mother in all persons",
         [(s, "N", fi, nb, en) for s, fi, nb, en in MOTHER]),
        *_secs,
    ]),
]

HINTS = {"omistus": ("pääte kertoo, kenen: eadni = äiti · eadnán = äitini (= mu eadni) · eadnát = äitisi · eadnis = hänen äitinsä",
                     "endelsen viser hvem sin: eadni = mor · eadnán = min mor (= mu eadni) · eadnát = din mor · eadnis = hans/hennes mor",
                     "the ending shows whose: eadni = mother · eadnán = my mother (= mu eadni) · eadnát = your mother · eadnis = his/her mother")}

EX = {}


def words(lst):
    return [w for sec in lst[3] for w in sec[3]]


if __name__ == "__main__":
    # Tarkistus: muodot generaattorilla (sama tagi), saame Divvunin oikoluvulla, suomi Voikolla
    import os, subprocess, libvoikko
    G = os.path.join(os.path.dirname(os.path.abspath(__file__)), "src", "fst", "generator-gt-norm.hfst")
    q, want = [], []
    for k, p in enumerate(PERSONS):
        q.append(f"eadni+N+Sg+Nom+Px{p}"); want.append(MOTHER[k][0])
    for lemma, *_ in KIN:
        for k in range(3):
            q.append(f"{lemma}+N+Sg+Nom+Px{PERSONS[k]}"); want.append(FORMS[lemma][k])
    out = subprocess.run(["hfst-lookup", "-q", G], input="\n".join(q) + "\n", capture_output=True, text=True).stdout
    gen = {}
    for line in out.splitlines():
        p = line.split("\t")
        if len(p) >= 2 and "+?" not in p[1]:
            gen.setdefault(p[0], []).append(p[1])
    se, fi = libvoikko.Voikko("se"), libvoikko.Voikko("fi")
    bad = 0
    for tag, w in zip(q, want):
        ok = w in gen.get(tag, []) and se.spell(w)
        bad += not ok
        print("OK " if ok else "VIRHE", tag, w, "| generaattori:", gen.get(tag))
    for s, _pos, f, nb, en in words(LISTS[0]):
        for x in f.split():
            if not fi.spell(x):
                bad += 1
                print("VIRHE suomi", x)
    print("rivejä", len(words(LISTS[0])), "virheitä", bad)
