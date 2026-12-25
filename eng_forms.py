"""Englanninkielisten käännösten taivutusmuodot Wiktionarystä: taulu eng_forms tietokantaan satni.db.

LÄHDE (ks. CREDITS.md): English Wiktionary (kaikki.org), CC BY-SA 4.0. Tiedosto kaikki-English.jsonl (iso, ei gitissä);
siitä poimitaan tarvittavat sanat välitiedostoon eng_forms.tsv (gitissä), joten tietokannan voi tehdä ilman sitä.

Taulu: eng_forms(word, pos, forms), pos = saamen sanaluokka N/V/A ja forms esim.
  V "Inf=write;Prs=writes;Prt=wrote;PrfPrc=written;Ing=writing"
  N "Sg=house;Pl=houses;Art=a"  (Art: a, an, - = aineenomainen, ei artikkelia; puuttuu, jos käyttö vaihtelee)
  A "Pos=big;Comp=bigger;Superl=biggest"
Kuten norjassa (nob_forms.py): sovellus muodostaa näistä taivutusmuotojen käännökset (app.js: engPhrase).
Monisanaisen käännöksen (get tired, piece of wood) taipuva sana on taulussa yksinään.

Välitiedosto uusiksi:  python3 eng_forms.py --wiktionary TIEDOSTO.jsonl
Tietokantaan:          python3 eng_forms.py   (import_full_dict.py ajaa tämän myös)
"""
import json
import os
import re
import sqlite3
import sys

SCRIPT_DIR = os.path.dirname(os.path.abspath(__file__))
DB_FILE = os.path.join(SCRIPT_DIR, "satni.db")
TSV_FILE = os.path.join(SCRIPT_DIR, "eng_forms.tsv")
WORD_RE = re.compile(r"[a-z][a-z\-]*")
WIKT_POS = {"N": "noun", "V": "verb", "A": "adj"}
# Muodot, joita ei käytetä yleiskielessä
BAD_TAGS = {"obsolete", "archaic", "dialectal", "nonstandard", "alternative", "rare", "humorous", "dated", "proscribed",
            "colloquial", "slang", "informal", "misspelling", "uncommon", "historical", "Early", "Middle", "poetic"}
# Kieliopin sanat eivät ole pääverbejä, vaikka Wiktionaryssä olisi harvinainen verbi (in, up, one, several)
NOT_VERBS = set("in on out up down off to the a an one two several of for with at by from that which who whom whose where when "
                "very too not no any some every each other more most big small old young good bad proper upright male female "
                "name man person people place thing if as so all both many much few little own same such than then under over "
                "able bright just length may moist rather really red something strength material invisible glutton reindeer animal "
                "kind level great tall soft usual".split())
# Kieliopin sanat ja adjektiivit eivät ole pääsanoina käytettyjä substantiiveja
NOT_NOUNS = set("with them there yet made hidden tall similar efficient ripe bad little somewhere somebody something someone in on out "
                "up down off to at by for from about after it which that who one ones two three other etc often very too annoying woven".split())
# Taipumattomat tai vertailuasteeltaan oudot adjektiivit: vain perusmuoto
NO_DEGREE = set("dead whole left right little many several".split())
# Käsin: be taipuu persoonassa (app.js), can ja must ovat vaillinaisia apuverbejä (Mod: preesens ja imperfekti ilman -s:ää)
FIXED = {
    ("be", "V"): "Inf=be;Prs=is;Prt=was;PrfPrc=been;Ing=being",
    ("have", "V"): "Inf=have;Prs=has;Prt=had;PrfPrc=had;Ing=having",
    ("do", "V"): "Inf=do;Prs=does;Prt=did;PrfPrc=done;Ing=doing",
    ("speak", "V"): "Inf=speak;Prs=speaks;Prt=spoke;PrfPrc=spoken;Ing=speaking",
    ("strike", "V"): "Inf=strike;Prs=strikes;Prt=struck;PrfPrc=struck;Ing=striking",
    # Homografit: Wiktionaryn ensimmäinen verbi on toinen sana (wind = haistaa/hengästyttää, bear = keinotella, lie = valehdella)
    ("wind", "V"): "Inf=wind;Prs=winds;Prt=wound;PrfPrc=wound;Ing=winding",
    ("bear", "V"): "Inf=bear;Prs=bears;Prt=bore;PrfPrc=borne;Ing=bearing",
    ("stick", "V"): "Inf=stick;Prs=sticks;Prt=stuck;PrfPrc=stuck;Ing=sticking",
    ("lead", "V"): "Inf=lead;Prs=leads;Prt=led;PrfPrc=led;Ing=leading",
    ("ring", "V"): "Inf=ring;Prs=rings;Prt=rang;PrfPrc=rung;Ing=ringing",
    ("spit", "V"): "Inf=spit;Prs=spits;Prt=spat;PrfPrc=spat;Ing=spitting",
    ("bless", "V"): "Inf=bless;Prs=blesses;Prt=blessed;PrfPrc=blessed;Ing=blessing",
    ("fix", "V"): "Inf=fix;Prs=fixes;Prt=fixed;PrfPrc=fixed;Ing=fixing",
    ("ill", "A"): "Pos=ill;Comp=worse;Superl=worst",
    ("shy", "A"): "Pos=shy;Comp=shyer;Superl=shyest",
    ("hare", "N"): "Sg=hare;Pl=hares;Art=a",
    ("can", "V"): "Inf=be able to;Prs=can;Prt=could;PrfPrc=been able to;Ing=being able to;Mod=1",
    ("must", "V"): "Inf=have to;Prs=must;Prt=had to;PrfPrc=had to;Ing=having to;Mod=1",
}


def wanted(cursor):
    """Taivutettavat sanat: {(sana, pos)} sanakirjan ja merkitysten englannista."""
    out = set()

    def add(text, pos):
        for g in re.split(r"[,;]", re.sub(r"\([^()]*\)", "", text or "")):
            g = re.sub(r"^(to|a|an|the) ", "", g.strip())
            ws = g.split()
            if not ws or len(ws) > 6:
                continue
            if pos == "V":
                head = ws[1] if len(ws) > 1 and ws[0].endswith("ly") else ws[0]
                cand = [ws[0], head]
            elif pos == "N":
                cand = [ws[-1]] + ([ws[ws.index("of") - 1]] if "of" in ws[1:] else [])
            else:
                cand = [g] if len(ws) == 1 else []
            for w in cand:
                # Yhdysviivasana, jota Wiktionaryssä ei ole (reindeer-calf): loppuosan muodot (app.js)
                if pos == "N" and "-" in w and w.split("-")[-1]:
                    out.add((w.split("-")[-1], pos))
                if WORD_RE.fullmatch(w) and w not in {"V": NOT_VERBS, "N": NOT_NOUNS}.get(pos, ()):
                    out.add((w, pos))
    for pos, text in cursor.execute("SELECT pos, eng_translation FROM dictionary WHERE pos IN ('N','V','A')").fetchall():
        add(text, pos)
    for pos, text in cursor.execute("SELECT d.pos, m.translations FROM meanings m JOIN dictionary d ON d.id = m.word_id "
                                    "WHERE m.lang = 'eng' AND d.pos IN ('N','V','A')").fetchall():
        add(text, pos)
    return out


def pick(entry, *tags):
    """Ensimmäinen yleiskielen muoto, jolla on täsmälleen halutut tagit (ei taivutuskaaviosta)."""
    for extra in (set(), {"UK"}, {"US"}):
        for f in entry.get("forms", []):
            if set(f.get("tags", [])) == set(tags) | extra and not f.get("source") and re.fullmatch(r"[a-z][a-z' \-]*", f.get("form", "")):
                return f["form"]
    return None


def cells(word, pos, e):
    args = next((h.get("args", {}) for h in e.get("head_templates", []) if h.get("name", "").startswith("en-")), {})
    if pos == "V":
        prs, prt, pp = pick(e, "present", "singular", "third-person"), pick(e, "past"), pick(e, "participle", "past")
        ing = pick(e, "participle", "present")
        return prs and prt and pp and ing and {"Inf": word, "Prs": prs, "Prt": prt, "PrfPrc": pp, "Ing": ing}
    if pos == "A":
        comp, sup = pick(e, "comparative"), pick(e, "superlative")
        out = {"Pos": word}
        if comp and sup and word not in NO_DEGREE:
            # Vähintään kaksitavuinen (loppu-e ei ole tavu) saa more-muodon, paitsi -y, -ow, -le, -er (happier, narrower, simpler):
            # Wiktionaryssä myös moderner, terribler, unpleasanter
            syl = len(re.findall(r"[aeiouy]+", re.sub(r"e$", "", word)))
            long = "-" in word or word == "real" or syl > 1 and not (syl == 2 and re.search(r"(y|ow|er)$|[^aeiou]le$", word)) and word != "quiet"
            out.update({"Comp": "more " + word, "Superl": "most " + word} if long or comp.startswith("more ") else {"Comp": comp, "Superl": sup})
        return out
    pl = pick(e, "plural")
    mass = args.get("1", "")
    out = {"Sg": word}
    if pl and mass != "-":
        out["Pl"] = pl
    if mass == "-":
        out["Art"] = "-"
    elif mass != "~" and pl:
        ipa = next((s["ipa"] for s in e.get("sounds", []) if s.get("ipa")), "")
        first = re.sub(r"^[/\[(ˈˌ]+", "", ipa)[:1]
        vowel = first in "aeiouæɑɒɔəɛɜɪʊʌɐɚɝ" if first else word[0] in "aeiou"
        out["Art"] = "an" if vowel else "a"
    return out


def from_wiktionary(path, words):
    # Oikoluku karsii muodot, joita ei käytetä (reallied, uraniums): brittiläinen tai amerikkalainen hunspell-sanasto
    import hunspell
    dics = [hunspell.HunSpell(f"/usr/share/hunspell/{x}.dic", f"/usr/share/hunspell/{x}.aff") for x in ("en_GB", "en_US")]

    def known(form):
        return all(any(d.spell(x) for d in dics) for x in form.split())
    table = {}
    names = {w for w, _ in words}
    back = {v: k for k, v in WIKT_POS.items()}
    with open(path, encoding="utf-8") as f:
        for line in f:
            m = re.search(r'"word": "([^"]+)"', line)
            e = json.loads(line)
            w, pos = e.get("word"), back.get(e.get("pos"))
            if w not in names or (w, pos) not in words or (w, pos) in table:
                continue
            if any("form-of" in s.get("tags", []) and "noun-from-verb" not in s.get("tags", []) for s in e.get("senses", [])[:1]):
                continue
            c = cells(w, pos, e)
            if c and pos == "V" and not (known(c["Prt"]) and known(c["Ing"])):
                continue
            if c and pos == "N" and "Pl" in c and not known(c["Pl"]) and known(w):
                del c["Pl"]
            if c:
                table[(w, pos)] = ";".join(f"{k}={v}" for k, v in c.items())
    return table


def add_eng_forms(cursor):
    print("Taivutetaan englanninkieliset käännökset (Wiktionary)...")
    cursor.execute("DROP TABLE IF EXISTS eng_forms")
    cursor.execute("CREATE TABLE eng_forms (word TEXT, pos TEXT, forms TEXT)")
    words = wanted(cursor)
    with open(TSV_FILE, encoding="utf-8") as f:
        rows = [line.rstrip("\n").split("\t") for line in f if line.strip() and not line.startswith("#")]
    rows = [r for r in rows if (r[0], r[1]) in words or (r[0], r[1]) in FIXED]
    cursor.executemany("INSERT INTO eng_forms VALUES (?, ?, ?)", rows)
    cursor.execute("CREATE INDEX idx_eng_forms_word ON eng_forms(word)")
    print(f"  {len(rows)}/{len(words)} englanninkieliselle sanalle löytyi taivutus")


if __name__ == "__main__":
    conn = sqlite3.connect(DB_FILE)
    if "--wiktionary" in sys.argv:
        words = wanted(conn.cursor())
        table = {**from_wiktionary(sys.argv[sys.argv.index("--wiktionary") + 1], words), **FIXED}
        with open(TSV_FILE, "w", encoding="utf-8") as f:
            f.write("# Englannin taivutusmuodot: English Wiktionary (kaikki.org), CC BY-SA 4.0; eng_forms.py --wiktionary\n")
            for (w, p), forms in sorted(table.items()):
                f.write(f"{w}\t{p}\t{forms}\n")
        print(f"{len(table)}/{len(words)} sanaa")
    else:
        add_eng_forms(conn.cursor())
        conn.commit()
