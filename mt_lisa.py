"""Lisää konekäännettyä saksaa, espanjaa, ruotsia ja viroa sanoille, joilta käännös puuttuu (30.12.2026) -> mt_lisat.tsv.

deu_mt.py, spa_mt.py ja ruotsi_viro_mt.py tekivät ensimmäiset listat; niiden rivit pysyvät ennallaan, ja konekaannos.py lisää nämä
perään. Raja on sama kuin ennen, vähintään kolme lähdettä samaa mieltä, ja lisäksi sanaan on päästävä ainakin kahdesta eri kielestä
(suomi, norja, englanti, saame), jotta yhden kielen monimerkityksinen sana ei riitä (ydin -> Kern, taulu -> Tabelle).
  mtf mtn mte  sanan suomennos, norjannos ja englanti -> Helsinki-NLP opus-mt (Apache-2.0; en-de CC BY 4.0). Verbin norjan ja
               englannin edessä on å / to, jotta malli tietää sanaluokan
  sme   saamen sana -> smi-mt (TartuNLP Smugri NLLB 1.3B, CC BY 4.0; pohjamalli NLLB-200 CC BY-NC 4.0)
  wikt  Wiktionary (CC BY-SA 4.0); kalibroinnissa ilman käännösryhmiä, joissa sana itse on
  wn    sanaverkot: FinnWordNet (CC BY 3.0), norjan ja ruotsin sanaverkko (Open Multilingual Wordnet; ruotsi WordNet-SALDO CC BY 3.0),
        MCR (espanja, CC BY 3.0), OdeNet (saksa, CC BY-SA 4.0). Viron sanaverkko (EstWN, CC BY-SA 4.0) vain sanan tarkistukseen
  dict  Lexin ruotsi-suomi (CC BY 4.0), Apertium swe-nor (GPL-3.0), GiellaLT dict-est-nob (CC BY 4.0)
  apt   Apertium sme-deu ja sme-est (GPL-3.0)
  yso   YSOn käsitteeseen linkitetyn Wikidata-kohteen nimi (CC0, yso_saksa_espanja.tsv)
Sanaluokan on täsmättävä kohdekielen sanakirjaan (verbi on verbi).

EI KONEKÄÄNNÖSTEN KETJUJA: syötteinä vain ihmisen tekemät käännökset (meanings-taulu). YSOn sanoja käytetään vain sanakirjana:
niillä ei saa opettaa eikä säätää mitään käännösmallia (lupaus Kansalliskirjastolle).

Välimuisti $SATNI_CACHE/mtlisa. Aja: python3 mt_lisa.py syotteet; (GPU) mt_lisa.py opus; mt_lisa.py smi; python3 mt_lisa.py
"""
import collections
import glob
import json
import os
import re
import sqlite3
import sys
import xml.etree.ElementTree as ET

import buildpaths

HERE = os.path.dirname(os.path.abspath(__file__))
C = buildpaths.CACHE + "/"
S = buildpaths.sources() + "/"
OMW = os.environ.get("SATNI_OMW") or os.path.join(os.path.dirname(buildpaths.CACHE), "omw")  # Open Multilingual Wordnet 2.0: nb, sv; EstWN 2.7
OPUS = os.environ.get("OPUS_MT_EN") or os.path.join(os.path.dirname(buildpaths.CACHE), "opus-mt-en")
D = collections.defaultdict
PRE = {("eng", "V"): "to ", ("nob", "V"): "å "}
P = {"N": "n", "V": "v", "A": "a", "Adv": "r"}
LANGS = {"deu": "de", "spa": "es", "swe": "sv", "est": "et"}


def J(f):
    return json.load(open(C + f, encoding="utf-8")) if os.path.exists(C + f) else {}


R, WK, WE = J("mtlisa/recs.json"), J("svet/wikt.json"), J("mtlisa/wikt_es.json")


def tx(el):
    t=el.text or ''
    for c in el: t+=(' ' if c.tag=='b' else tx(c) if c.tag=='g' else '')+(c.tail or '')
    return t.strip()
# PWN 3.0 -tunnisteet
def omw(l):
    m=D(set); r=ET.parse(os.path.join(OMW, l, f'omw-{l}', f'omw-{l}.xml')).getroot()
    for e in r.iter('LexicalEntry'):
        w=e.find('Lemma').get('writtenForm').replace('_',' ').lower()
        for s in e.iter('Sense'): m[w].add('-'.join(s.get('synset').split('-')[-2:]).replace('-s','-a'))
    return m
FIW,ENW=D(set),D(set)
for line in open(S+'english/fiwn/FinnWordNet-2.0/rels/fiwn-transls.tsv',encoding='utf-8'):
    p=line.rstrip('\n').split('\t'); m=re.match(r'en-3\.0:([nvar])(\d{8})',p[2]) if len(p)>=4 else None
    if m: o=f'{m[2]}-{m[1]}'; FIW[p[1].lower()].add(o); ENW[p[3].lower()].add(o)
NBW=omw('nb')
ART={'deu':r'^(der|die|das|ein|eine|sich|zu|um)\s+','spa':r'^(el|la|los|las|un|una|lo|a|al)\s+','swe':r'^(en|ett|att|den|det|de)\s+(?=\w)','est':r'^$'}
JK=re.compile(r'[{}|=\[\]<>\d&]|^\W+$')
class Kieli:
    def __init__(s,L):
        s.L=L; s.l={'deu':'de','spa':'es','swe':'sv','est':'et'}[L]; s.case={}; s.syn=D(set); s.pos=D(set); s.voc=set(); s.wn=D(set); s.dict={'fin':D(set),'nob':D(set)}; s.apt=D(set); s.yso=D(set)
        s.W=(WK if L in('swe','est') else WE)[s.l]
        for k in('fi','nb','en','se'):
            for v in s.W[k].values():
                for w in v: s.voc.add(w.lower()); s.case.setdefault(w.lower(),w)
        getattr(s,L)()
        s.nb={a:J(f'mtlisa/nb_{L}_{a}.json') for a in('fin','nob','eng')}
        sm={'deu':['decal/mt_sme_de.json'],'spa':['escal/mt_sme_es.json'],'swe':['svet/full/mt_sme_swe.json'],'est':['svet/full/mt_sme_est.json']}[L]+[f'mtlisa/smi_{L}.json']
        s.smi={}
        for f in sm: s.smi.update(J(f))
        for x in open(os.path.join(HERE, 'yso_saksa_espanja.tsv'),encoding='utf-8'):
            if x[0]!='#':
                a,b,c=x.rstrip('\n').split('\t')[:3]
                if a==s.l: s.yso[b].add(c)
    def deu(s):
        ili={}
        for x in open(S+'german/ili-map-pwn30.tab'):
            a,b=x.split(); ili[a]=b.replace('-s','-a')
        r=ET.parse(S+'german/deWordNet.xml').getroot(); sy={}
        for e in r.iter('Synset'): sy[e.get('id')]=ili.get(e.get('ili') or '')
        for e in r.iter('LexicalEntry'):
            l=e.find('Lemma'); w=l.get('writtenForm'); k=w.lower(); s.case.setdefault(k,w); s.voc.add(k); s.pos[k].add(l.get('partOfSpeech').replace('s','a'))
            for x in e.iter('Sense'):
                s.syn[k].add(x.get('synset'))
                if sy.get(x.get('synset')): s.wn[sy[x.get('synset')]].add(k)
        for e in ET.parse(S+'german/apertium-sme-deu/apertium-sme-deu.sme-deu.dix').getroot().iter('e'):
            p=e.find('p')
            if p is None or e.get('r')=='RL': continue
            a,b=tx(p.find('l')),tx(p.find('r'))
            if a and b: s.apt[a].add(b)
    def spa(s):
        for x in open(S+'spanish/mcr/wn-data-spa.tab',encoding='utf-8'):
            if x[0]=='#': continue
            o,_,w=x.rstrip('\n').split('\t')[:3]; w=w.replace('_',' ').lower(); o=o.replace('-s','-a'); s.wn[o].add(w); s.syn[w].add(o); s.voc.add(w); s.pos[w].add(o[-1])
        s.voc|={l.split()[0].lower() for l in open(S+'spanish/es_50k.txt',encoding='utf-8') if l.strip()}
    def swe(s):
        for w,o in omw('sv').items():
            s.syn[w]|=o; s.voc.add(w)
            for x in o: s.wn[x].add(w); s.pos[w].add(x[-1])
        for w in ET.parse(S+'swedish/lexin-swe-fin/swe_fin.xml').getroot().iter('Word'):
            v=(w.get('Value') or '').replace('|','').replace('~','').strip(); s.voc.add(v.lower())
            for t in w.iter('Translation'):
                for p in re.split(r'[,;]',re.sub(r'\([^)]*\)|"[^"]*"','',t.text or '')):
                    if p.strip(): s.dict['fin'][p.strip().lower()].add(v)
        for e in ET.parse(S+'swedish/apertium-swe-nor/apertium-swe-nor.swe-nor.dix').getroot().iter('e'):
            p=e.find('p')
            if p is None or e.get('r')=='LR' or (e.get('vr') or e.get('alt') or '') in('nno','nn'): continue
            a,b=tx(p.find('l')),tx(p.find('r'))
            if a and b: s.dict['nob'][b.lower()].add(a)
        pm={'noun':'n','verb':'v','adj':'a','adv':'r'}
        for x in open(S+'swedish/kaikki-Swedish.jsonl',encoding='utf-8'):
            e=json.loads(x)
            if all('form_of' in q for q in e.get('senses') or [{}]): continue
            w=e['word'].lower(); s.voc.add(w); s.case.setdefault(w,e['word'])
            if e.get('pos') in pm: s.pos[w].add(pm[e['pos']])
    def est(s):
        d=sqlite3.connect(glob.glob(os.path.join(OMW, 'et/wordnet/*/wordnet_entry.db'))[0])
        for w,p,i in d.execute('select literal,pos,estwn_id from wordnet_entry'):
            k=w.replace('_',' ').lower(); s.voc.add(k); s.syn[k].add(i); s.pos[k].add({'b':'r'}.get(p,p)); s.case.setdefault(k,w)
        for e in ET.parse(S+'estonian/dict-est-nob/src/estnob.xml').getroot().iter('e'):
            l=e.find('lg/l')
            if l is None or not l.text: continue
            s.voc.add(l.text.lower())
            for t in e.iter('t'):
                for p in re.split(r'[,;]',re.sub(r'\([^)]*\)','',t.text or '')):
                    if p.strip(): s.dict['nob'][re.sub(r'^(å|en|et|ei) ','',p.strip().lower())].add(l.text)
        for e in ET.parse(S+'estonian/apertium-sme-est/apertium-sme-est.sme-est.dix').getroot().iter('e'):
            p=e.find('p')
            if p is None or e.get('r')=='RL': continue
            a,b=tx(p.find('l')),tx(p.find('r'))
            if a and b: s.apt[a].add(b)
    def known(s,n): return n in s.voc or (s.L=='spa' and all(x in s.voc for x in n.split()))
    def norm(s,x):
        n=re.sub(r'\([^)]*\)|\[[^\]]*\]','',x or '').strip(' .!?¡¿:;"\'-').lower()
        for _ in(1,2): n=re.sub(ART[s.L],'',n)
        return re.sub(r'\s+',' ',n).strip()
    def cs(s,l,pos):
        o=[]
        for x in l:
            for p in re.split(r'[,;/]',x or ''):
                if JK.search(p): continue
                n=s.norm(p)
                if n and len(n.split())<=3 and n not in o and s.known(n) and s.okpos(n,pos): o.append(n)
        return o
    def okpos(s,n,pos):
        p=P.get(pos)
        if not p: return True
        if p=='v': 
            if s.L=='spa': return n.split()[0].endswith(('ar','er','ir','ír','arse','erse','irse'))
            if s.L=='est': return any(x.endswith('ma') for x in n.split())
            if s.L=='deu' and not n.split()[-1].endswith('n'): return False
        q=s.pos.get(n)
        return not q or p in q or ({p,*q}<={'a','r'} and s.L in('deu','swe'))
    def aanet(s,d,nb=4):
        """{sana: (lähteet, kielet, paras-1-lähteet)}: kieli = mistä sanakirjan kielestä käännös tuli (fin, nob, eng, sme)"""
        pos=d['pos']; g=d['lemma'].lower() in s.W['se']; x='_x' if g else ''; p=P.get(pos); v=D(lambda:(set(),set(),set()))
        def lis(ws,src,kieli,eka=True):
            for w in ws: v[w][0].add(src); v[w][1].add(kieli); eka and v[w][2].add(src)
        for k,m,wn in(('fin','fi',FIW),('nob','nb',NBW),('eng','en',ENW)):
            for t in d[k][:4]:
                y=s.nb[k].get(PRE.get((k,pos),'')+t,[])
                e=s.cs(y[:1],pos); lis(e,'mt'+k[0],k); lis([w for w in s.cs(y[1:nb],pos) if w not in e],'mt'+k[0],k,False)
                t=t.lower(); lis(s.cs(s.W[m+x].get(t,[]),pos),'wikt',k); lis(s.cs(s.dict[k].get(t,()) if k in s.dict else (),pos),'dict',k)
                lis(s.cs(sorted({w for q in wn.get(t,()) if not p or q[-1]==p for w in s.wn.get(q,())}),pos),'wn',k)
        lis(s.cs([s.smi.get(d['lemma'],'')],pos),'sme','sme'); lis(s.cs(s.apt.get(d['lemma'],()),pos),'apt','sme')
        if not g: lis(s.cs(s.W['se'].get(d['lemma'].lower(),[]),pos),'wikt','sme')
        if pos=='N': lis(s.cs(s.yso.get(d['lemma'],()),pos),'yso','sme')
        return v


def valitse(kieli, d):
    """(käännökset, taso, lähteet) tai None. Taso = ensimmäisissä ehdotuksissaan samaa mieltä olevat lähteet."""
    v = kieli.aanet(d)
    good = {w: x for w, x in v.items() if len(x[2]) >= 3 and len(x[1]) >= 2}
    if not good:
        return None

    def arvo(w):
        return len(v[w][2]) + len(v[w][1])
    order = sorted(good, key=lambda w: (-arvo(w), -len(v[w][0]), len(w), w))
    keep = [w for w in order if arvo(w) == arvo(order[0])][:2]
    return keep, len(v[keep[0]][2]), sorted(v[keep[0]][2])


def asu(kieli, w, pos):
    """Kirjoitusasu: saksan substantiivi isolla, muut pienellä (Wikidatan ja mallin iso alkukirjain ei jää)."""
    if kieli.L != "deu":
        return w
    c = kieli.case.get(w, w)
    if " " in w:
        return c
    if pos == "N":
        return c[:1].upper() + c[1:]
    return c[:1].lower() + c[1:] if pos in ("V", "A", "Adv") else c


def syotteet():
    """Sanat, ihmisen tekemät käännökset ja kielet, joilta käännös puuttuu -> mtlisa/recs.json"""
    import konekaannos
    import ruotsi_viro
    db = sqlite3.connect("file:" + os.path.join(HERE, "satni.db") + "?mode=ro", uri=True)
    words = {i: {"id": i, "lemma": l, "pos": p, "sub": s, "freq": f or 0, "fin": [], "nob": [], "eng": [], "spa": []}
             for i, l, p, s, f in db.execute("SELECT id, sme_lemma, pos, COALESCE(subtype, ''), freq FROM dictionary")}

    def items(text):
        out = []
        for x in re.split(r"[,;]", re.sub(r'\([^)]*\)|"[^"]*"', "", text or "")):
            x = re.sub(r"^(to|å|an?|the|en|ei|et) (?=\w)", "", re.sub(r"\s+", " ", x).strip(" .!?"))
            if x and len(x.split()) <= 4:
                out.append(x)
        return out
    for w, lang, text in db.execute("SELECT word_id, lang, translations FROM meanings WHERE lang IN ('fin', 'nob', 'eng', 'spa') "
                                    "ORDER BY word_id, lang, nr"):
        if w in words:
            words[w][lang] += [x for x in items(text) if x not in words[w][lang]]
    count = collections.Counter((d["lemma"], d["pos"]) for d in words.values())
    have = {L: {(r[0], r[1]) for r in konekaannos.rivit(L, lisat=False)} for L in ("deu", "spa", "swe", "est", "eng", "fin", "nob")}
    for L in ("swe", "est"):
        have[L] |= {(r["sme"], r["pos"]) for r in ruotsi_viro.rows(L)}
    for d in words.values():
        k = (d["lemma"], d["pos"])
        d["hom"] = count[k] > 1
        d["miss"] = [L for L in have if k not in have[L] and not d.get(L)]
    os.makedirs(C + "mtlisa", exist_ok=True)
    json.dump(list(words.values()), open(C + "mtlisa/recs.json", "w", encoding="utf-8"), ensure_ascii=False)
    print({L: sum(L in d["miss"] for d in words.values()) for L in have})


def opus():
    """Neljä parasta ehdotusta jokaiselle suomennokselle, norjannokselle ja englannille -> mtlisa/nb_KIELI_LÄHDE.json (GPU)"""
    import torch
    from transformers import MarianMTModel, MarianTokenizer
    code = {"fin": "fi", "nob": "no", "eng": "en"}
    texts = {a: {PRE.get((a, d["pos"]), "") + t for d in R if d["sub"] != "Prop" for t in d[a][:4]} for a in code}
    for L, l in LANGS.items():
        for a in code:
            path, out = os.path.join(OPUS, f"opus-mt-{code[a]}-{l}"), f"mtlisa/nb_{L}_{a}.json"
            done = J(out)
            todo = sorted(texts[a] - set(done), key=len)
            if not todo or not os.path.exists(path):
                continue
            tok = MarianTokenizer.from_pretrained(path)
            model = MarianMTModel.from_pretrained(path).eval().half().cuda()
            for i in range(0, len(todo), 128):
                enc = tok(todo[i:i + 128], return_tensors="pt", padding=True, truncation=True, max_length=48).to("cuda")
                with torch.no_grad():
                    res = tok.batch_decode(model.generate(**enc, num_beams=4, num_return_sequences=4, max_new_tokens=16),
                                           skip_special_tokens=True)
                done.update((t, res[4 * k:4 * k + 4]) for k, t in enumerate(todo[i:i + 128]))
            json.dump(done, open(C + out, "w", encoding="utf-8"), ensure_ascii=False)
            print(L, a, len(todo), flush=True)


def smi():
    """Puuttuvat saamen sanat smi-mt:llä -> mtlisa/smi_KIELI.json (GPU; aja smi-mt:n Pythonilla)"""
    import smi_mt
    for L in LANGS:
        done, old = J(f"mtlisa/smi_{L}.json"), set(Kieli(L).smi)
        todo = sorted({d["lemma"] for d in R if L in d["miss"] and d["sub"] != "Prop" and (d["fin"] or d["nob"] or d["eng"])}
                      - old, key=len)
        for i in range(0, len(todo), 4096):
            done.update(zip(todo[i:i + 4096], smi_mt.translate(todo[i:i + 4096], "sme", L, batch=64)))
            json.dump(done, open(C + f"mtlisa/smi_{L}.json", "w", encoding="utf-8"), ensure_ascii=False)
        print(L, len(todo), flush=True)


def tee():
    with open(os.path.join(HERE, "mt_lisat_pois.tsv"), encoding="utf-8") as f:
        fix = {tuple(p[:3]): p[3] for p in (x.rstrip("\n").split("\t") for x in f if x.strip() and x[0] != "#")}
    rows, n, used = [], collections.Counter(), set()
    for L in LANGS:
        kieli = Kieli(L)
        for d in R:
            if L not in d["miss"] or d["hom"] or d["sub"] == "Prop" or not d["lemma"][:1].islower():
                continue
            x = valitse(kieli, d)
            if not x:
                continue
            text, k = ", ".join(dict.fromkeys(asu(kieli, w, d["pos"]) for w in x[0])), (L, d["lemma"], d["pos"])
            if k in fix:
                used.add(k)
                if not fix[k]:
                    continue
                text = fix[k]
            rows.append((L, d["lemma"], d["pos"], text, str(x[1]), "+".join(x[2]) + ("+käsin" if k in used else "")))
            n[L, x[1]] += 1
    rows.sort()
    with open(os.path.join(HERE, "mt_lisat.tsv"), "w", encoding="utf-8") as f:
        f.write("# Konekäännetyt lisäykset sanoille, joilta käännös puuttui (mt_lisa.py). Sarakkeet: kieli, saame, sanaluokka, käännös, "
                "taso (samaa mieltä olevat lähteet), lähteet\n")
        for r in rows:
            f.write("\t".join(r) + "\n")
    print(len(rows), "riviä", dict(sorted(n.items())), "korjauksia", len(used), "ei osunut", sorted(set(fix) - used)[:20])


if __name__ == "__main__":
    {"syotteet": syotteet, "opus": opus, "smi": smi, "": tee}[sys.argv[1] if len(sys.argv) > 1 else ""]()
