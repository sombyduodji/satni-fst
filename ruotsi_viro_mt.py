"""Konekäännetty ruotsi ja viro (kokeelliset kielet, oletuksena pois; käyttäjä 26.12.2026). Samat säännöt kuin saksalla (deu_mt.py):
kummallekaan ei ole pohjoissaamen sanakirjaa, joten sana hyväksytään vain, kun vähintään kolme riippumatonta lähdettä antaa saman:
  sme  saamen sana -> smi-mt (TartuNLP Smugri NLLB 1.3B, CC BY 4.0; pohjamalli NLLB-200 CC BY-NC 4.0)
  fin  suomennos -> Helsinki-NLP opus-mt-fi-sv / fi-et (Apache-2.0); ruotsi myös Lexin ruotsi–suomi (CC BY 4.0)
  nob  norjannos -> opus-mt-no-sv (Apache-2.0) ja Apertium swe-nor (GPL-3.0); viro GiellaLT dict-est-nob (CC BY 4.0)
  eng  sanakirjan oma englanti -> opus-mt-en-sv / en-et (Apache-2.0)
  wikt Wiktionary (CC BY-SA 4.0) yhtenä lähteenä, ilman käännösryhmiä, joissa sana itse on
  apt  vain viro: Apertium apertium-sme-est (GPL-3.0)
Ihmisten tekemä lista (ruotsi_viro.tsv) menee konekäännöksen edelle (export_web_data.py).

Testi 26.12.2026: ensimmäinen ehdotus täsmälleen sama kuin NorthEuraLexissa / Wiktionaryssa, ruotsi 65 / 80 % (3 lähdettä) ja
79 / 88 % (4), viro 67 / 78 % ja 80 / 88 %; synonyymit laskettiin virheiksi. Yleiset sanat, muut sanaluokat kuin substantiivit
ja sanaluokaltaan väärät ehdotukset luettiin läpi ja korjattiin tai poistettiin alla (FIX, DROP).

EI KONEKÄÄNNÖSTEN KETJUJA: syötteinä vain sanakirjan käännökset. Hyväksytyt ehdotukset ovat välimuistissa
$SATNI_CACHE/svet/full/lists. Aja: python3 ruotsi_viro_mt.py -> swe_mt.tsv, est_mt.tsv
"""
import collections
import csv
import os
import re
import sqlite3
import sys

import buildpaths

HERE = os.path.dirname(os.path.abspath(__file__))


def table(text):
    """'sana/Luokka=käännös; ...' -> {(sana, luokka): käännös}"""
    out = {}
    for x in text.replace("\n", " ").split(";"):
        if x.strip():
            k, v = x.strip().split("=")
            for w in k.split("|"):
                out[tuple(w.strip().rsplit("/", 1))] = v.strip()
    return out


FIX = {"swe": table("""
 suddudit/V=synda; borgit/V=ryka; seahtit/V|berret/V=böra; buozastit/V=vara sjuk; bokset/V=boxa; láhkkodit/V=klappa; arvit/V=regna;
 borgguhit/V=röka; doarjalit/V|doarjut/V=stödja, stötta; duvdit/V=stödja, stötta; dánset/V|dánsut/V=dansa; gahččat/V=falla;
 jaskkodit/V=tystna; leikošit/V=skämta; rasttidit/V=korsa; soahtat/V=kriga; veardidit/V=jämföra; ánssášit/V=förtjäna;
 čolgat/V=spotta; čuorpmastit/V=hagla; máistot/V=smaka; giitit/V=tacka; leat/V=vara; lásset/V=låsa; prentet/V=trycka;
 sahát/V=såga; sáltet/V=salta; váidalit/V=klaga; mearkut/V=märka; ballat/V=vara rädd; eallit/V=leva; viehkat/V=springa, löpa;
 máinnašit/V=nämna; lievllistit/V=ånga; eaba/V=inte; hoahpus/Adv=snabbt, snart;
 allin/Adv=högt; doai/Pron=ni; dat/Pron=den, det; galle/Pron=hur många; bures/Interj=hej; geahčen/Po=hos;
 gonne/Adv|gos/Adv=var, där; goit/Pcle=åtminstone; njuolga/Adv=direkt, rakt; okte/Adv|oktii/Adv|geardde/Adv=en gång;
 aktii/Adv=tillsammans, en gång; olggul/Adv=utanför; vuoi/Interj=å, ack; dánskkagillii/Adv=på danska; láseráigge/Adv=genom fönstret;
 eambu/Adv=mer; beare/Adv=bara, alltför; iežá/Pron=annan, andra; jo/Adv=redan; ná/Adv=så; rájes/Po=sedan, från; son/Pron=han, hon;
 su/Pron=hans, hennes; visot/Adv|visot/A|gait/Adv=allt, alla; árrat/Adv=tidigt; seavdnjadin/Adv=mörkt; ruoŧa/A=svensk;
 njuiken/N=hopp; kiinnálaš/A=kinesisk; japánalaš/A=japansk; kongreassa/N=kongress; resolušuvdna/N=resolution; olmmošgoddi/N=mänsklighet;
 čoahkki/N=samling; čiekŋalit/A=djupt; evttolaš/A=villkorlig; viidna/N=sprit; davvi/N=norr; ánssášit/V=förtjäna;
 beaivválaš/A=daglig; diehttelas/A=självklar; heittot/A=svag, dålig; jáhkehahtti/A=trolig; neavri/A=dålig; siskkoš/N=insida;
 vuorddekeahtes/A|vuordemeahttun/A=oväntad; čurti/N=rumpa, bak; nolla/N|nulla/N=nolla; njielastat/N=sväljning; binná/N=bit, lite;
 buoidi/N=fett; guvtteš/N=tvåa; preassa/N=press; seagus/N=blandning; seavdnjadas/N=mörker; skruva/N=skruv; ruonas/N=grönsak;
 ovcceš/N=nia; ovccádas/N=niondel; sávaldat/N=önskan, önskemål; vuoras/N=gammal; ollis/A|oppa/A=hel, hela; de/Adv=då, sedan;
 maŋŋit/A=sen; earálágán/A=olika; suvrra/N=syre; oahpahalli/N=lärling;
 dearvvuohta/N=hälsning; ovdaráksáboras/N=prostatacancer; representatiiva/A=representativ; olus/Adv=knappt
"""), "est": table("""
 biinnidit/V=piinama; boaluhit/V=nööpima; gossat/V=köhima; jaskkodahttit/V=vaigistama; oljet/V=õlitama; speallat/V=mängima;
 váidalit/V=kaebama; muohttit/V=lund sadama; kviteret/V=kviteerima; sahát/V=saagima; veagalváldit/V=vägistama; vurderet/V=hindama;
 dutkat/V=uurima; gilvalit/V=võistlema; koloniseret/V=koloniseerima; viiddidit/V=laiendama; čoavdit/V=lahendama; suoládit/V=varastama;
 lasihit/V=lisama; oažžut/V=saama; vuovdit/V=müüma; allin/Adv=kõrgel; várálaččat/Adv=ohtlikult; báljo/Adv=peaaegu;
 fáhkka/Adv|heahkka/Adv|heahkkat/Adv=äkki, äkitselt; guhká/Adv=kaua; hirbmat/Adv=tohutult; njuolga/Adv=otse; oidnosis/Adv=nähtaval;
 riekta/Adv=õigesti; vuoiga/Adv=otse, õigesti; árrat/Adv=vara; iešdáhtos/Adv=vabatahtlikult; maid/Interj=mis, mida;
 gitta/Adv=kinni; buorebut/Adv=paremini; buoremusat/Adv=kõige paremini; earálágan/Adv=teistsugune; ereliiggán/Adv=eriti; gosa/Adv=kuhu;
 issoras/Adv=kohutavalt; jaska/Adv|jávohaga/Adv=vaikselt; juo/Interj=jah; maŋemus/Adv|maŋimuš/Adv=viimasena; menddo/Adv=liiga;
 muhto/CC=aga, kuid; máŋga/Pron=mitu, palju; máŋga/Num=mitu, palju; oktii/Adv=üks kord, kokku; uhcán/Adv|uhcánaš/Adv=vähe;
 várrogasat/Adv=ettevaatlikult; álkit/Adv=lihtsalt, kergesti; vuoi/Interj=oh; vuos/Adv=kõigepealt, veel; mana dearvan/Interj=hüvasti;
 de/Adv=siis; davvi/N=põhi; meahcci/N=mets; čoarvi/N=sarv; ollásit/Adv=täielikult; čiekŋalit/A=sügavalt; áŋgirit/Adv=innukalt;
 dearvvuohta/N=tervitus; ovddidanbargu/N=arendustöö; representatiiva/A=esinduslik;
 vejolaččat/Adv=võib-olla; aktivitehta/N=tegevus, aktiivsus; akšuvdna/N=aktsioon; čállu/N=kirjutis; buorideapmi/N=parandamine;
 rehketdoallodárkkisteaddji/N=audiitor; evttolaš/A=tingimuslik; viehkat/V=jooksma
""")}
# Väärä tai liian epävarma ehdotus: ei mitään
DROP = {"swe": "hádjosit doŋas gal arvat bealde báljo bálljo dasgo dus mas mihá dánsu sulla dán njuolggus barfe- beaiveláhtta indialaš soaitit "
               "snihkkáruššat ađa látta- durde-",
        "est": "váidut njuolgat soaitit gal dán jogo dánsu ađa divišuvdna dárkilit indialaš internáhta olus"}
COLUMN = {"swe": "swedish", "est": "estonian"}


def accepted(lang):
    for part in ("1-check-first", "2-other-accepted"):
        with open(buildpaths.cache("svet", "full", "lists", f"{COLUMN[lang]}-{part}.tsv"), encoding="utf-8-sig") as f:
            for r in csv.DictReader(f, delimiter="\t"):
                yield r["Sámi"], r["class"], r[COLUMN[lang].capitalize()], int(r["sources agreeing"]), r["sources"], r["Finnish"]


def build(lang, db):
    homonym = {k for k, in db.execute("SELECT sme_lemma || '/' || coalesce(pos, '') FROM dictionary GROUP BY sme_lemma, pos HAVING count(*) > 1")}
    drop, used, out, n = set(DROP[lang].split()), set(), {}, collections.Counter()
    for sme, pos, text, level, src, fi in accepted(lang):
        if sme in drop:
            n["pois"] += 1
            continue
        if (sme, pos) in FIX[lang] and f"{sme}/{pos}" not in homonym:
            used.add((sme, pos))
            if text != FIX[lang][sme, pos]:
                text, src = FIX[lang][sme, pos], src + "+käsin"
        if lang == "est" and pos == "V":  # verbistä vain perusmuoto (-ma), ei teonnimeä
            text = ", ".join([x for x in text.split(", ") if x.split()[-1].endswith("ma")] or [text])
        first = ""
        if f"{sme}/{pos}" in homonym:  # sama sana ja sanaluokka, eri merkitys: ensimmäinen suomennos kertoo, kumpi
            first = re.split(r"[,;(]", fi)[0].strip()
            if not first:
                continue
        out[sme, pos, first] = (sme, pos, text, str(level), src, first)
        n[level] += 1
    with open(os.path.join(HERE, f"{lang}_mt.tsv"), "w", encoding="utf-8") as f:
        f.write(f"# Konekäännetty {'ruotsi' if lang == 'swe' else 'viro'} (kokeellinen), tehty ruotsi_viro_mt.py:llä. Sarakkeet: saame, "
                "sanaluokka, käännös, taso (lähteiden määrä 3–6), lähteet, suomennos (vain homonyymeillä)\n")
        for k in sorted(out):
            f.write("\t".join(out[k]) + "\n")
    print(f"{lang}_mt.tsv: {len(out)} sanaa {dict(n)}; käsin {len(used)}, FIX ei osunut: {sorted(set(FIX[lang]) - used)}")


if __name__ == "__main__":
    con = sqlite3.connect(f"file:{sys.argv[1] if len(sys.argv) > 1 else os.path.join(HERE, 'satni.db')}?mode=ro", uri=True)
    for code in FIX:
        build(code, con)
