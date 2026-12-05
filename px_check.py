# Omistusliitemuotojen tarkistus (1.3.0 vaihe 2, px_forms.py -> px_check.py -> px_pack.py): Divvunin oikoluku
# (libvoikko "se") ja analysaattorin edestakainen tarkistus (muoto -> sama perusmuoto ja sama sija+omistusliite).
# Käyttö: python3 px_check.py px.tsv analyser.hfstol N
# analyser.hfstol: hfst-fst2fst -O -i src/fst/analyser-gt-norm.hfst -o analyser.hfstol (optimoitu: ~120x nopeampi)
# Tulokset: spell-rejected.txt ja analysis-mismatch.tsv; hylättävät rivit (ei analyysia tai eri tagi) px-drop.tsv:ksi
# (px_pack.py jättää ne pois). Muistia vievä: aja koneella, jossa on runsaasti muistia.
# px.tsv: pinta \t perusmuoto \t odotettu tagiloppu (esim. +Sg+Nom+PxSg1, +Der/Comp+A+Sg+Ill+PxSg1, +Ger+PxSg1)
import sys, subprocess, multiprocessing as mp
SPELL = None
def init():
    global SPELL
    import libvoikko; SPELL = libvoikko.Voikko("se")
def work(args):
    chunk, analyser = args
    rej_spell = [s for s in dict.fromkeys(r[0] for r in chunk) if not SPELL.spell(s)]
    surf = list(dict.fromkeys(r[0] for r in chunk))
    o = subprocess.run(["hfst-optimized-lookup", "-q", analyser], input="\n".join(surf) + "\n", capture_output=True, text=True).stdout
    ana = {}
    for line in o.splitlines():
        p = line.split("\t")
        if len(p) >= 2 and not p[1].endswith("+?"):
            ana.setdefault(p[0], []).append(p[1])
    bad = []
    for s, lemma, tail in chunk:
        ok = any(a.startswith(lemma + "+") and a.endswith(tail) for a in ana.get(s, []))
        if not ok:
            bad.append((s, lemma, tail, " | ".join(ana.get(s, [])[:3])))
    return rej_spell, bad
if __name__ == "__main__":
    rows = [l.rstrip("\n").split("\t") for l in open(sys.argv[1], encoding="utf-8") if l.strip()]
    chunks = [(rows[i:i + 5000], sys.argv[2]) for i in range(0, len(rows), 5000)]
    spell, bad, done = [], [], 0
    with mp.Pool(int(sys.argv[3]), initializer=init) as p:
        for rs, b in p.imap(work, chunks):
            spell += rs; bad += b; done += 1
            if done % 50 == 0: print(f"{done}/{len(chunks)} erää, oikoluku hylkää {len(spell)}, analyysi poikkeaa {len(bad)}", flush=True)
    open("spell-rejected.txt", "w", encoding="utf-8").write("\n".join(spell) + "\n")
    open("analysis-mismatch.tsv", "w", encoding="utf-8").write("\n".join("\t".join(x) for x in bad) + "\n")
    print(f"VALMIS: {len(rows)} muotoa, oikoluku hylkää {len(set(spell))} eri muotoa, analyysi poikkeaa {len(bad)}")
