"""Saamen verbi + objekti -parit GiellaLT:n vapaan korpuksen jäsennetyistä teksteistä (corpus-sme/analysed, riippuvuusjäsennys
@OBJ -> pääverbi). Lausekääntäjä (suomi -> saame) valitsee näillä verbin objektin mukaan: sulkea ovi = giddet uksa (ei gokčat),
kun suomen verbillä on monta saamen vastinetta (2026-12-10). Ajo: python3 verbiobjekti.py -> verbiobjekti.tsv (verbi, objekti, n)."""
import collections, glob, os, re, sys
import buildpaths

TOK = re.compile(r'^"<(.*)>"$')
READ = re.compile(r'^\t"([^"]+)" (.*?) #(\d+)->(\d+)')
cnt = collections.Counter()
files = glob.glob(buildpaths.ext("corpus-sme", "analysed", "**", "*.xml"), recursive=True)
for k, fn in enumerate(files):
    sent = {}
    def flush():
        for i, (lem, tags, h) in sent.items():
            if "@" in tags and "OBJ" in tags.split("@")[-1] and " N " in f" {tags} " and h in sent:
                hl, ht, _ = sent[h]
                if re.search(r"(^| )V( |$)", ht) and not re.search(r"(^| )(Aux|Neg)( |$)", ht):
                    cnt[(hl, lem)] += 1
        sent.clear()
    cur = None
    for line in open(fn, encoding="utf-8", errors="ignore"):
        if line.startswith('"<'):
            cur = True
            continue
        m = READ.match(line)
        if m and cur:
            lem, tags, i, h = m.group(1), m.group(2), int(m.group(3)), int(m.group(4))
            if i == 1 and sent:
                flush()
            sent[i] = (lem, tags, h)
            cur = False  # vain ensimmäinen tulkinta
    flush()
    if k % 2000 == 0:
        print(k, len(files), len(cnt), file=sys.stderr)
with open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "verbiobjekti.tsv"), "w", encoding="utf-8") as f:
    f.write("# Saamen verbi + objekti (GiellaLT corpus-sme, jäsennetty; verbiobjekti.py): verbi, objekti, esiintymät (>= 2)\n")
    for (v, o), n in sorted(cnt.items()):
        if n >= 2:
            f.write(f"{v}\t{o}\t{n}\n")
print("pareja", sum(1 for n in cnt.values() if n >= 2))
