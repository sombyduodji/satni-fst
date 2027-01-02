# Credits and licences

Sátni FST is built almost entirely on the open work of others. **The dictionaries, the morphology
and the pronunciation all come from the Sámi language technology community** — above all
[GiellaLT](https://giellalt.github.io/), [Divvun](https://divvun.no/) and
[Giellatekno](https://giellatekno.uit.no/) at UiT The Arctic University of Norway. Sátni FST only
combines their work into one offline app.

## Dictionaries — GiellaLT, CC BY 4.0

| Dictionary | Used for | Source |
|---|---|---|
| North Sámi → Finnish | Finnish translations, meanings and examples | [giellalt/dict-sme-fin](https://github.com/giellalt/dict-sme-fin) |
| North Sámi → Norwegian | Norwegian translations, meanings and examples | [giellalt/dict-sme-nob](https://github.com/giellalt/dict-sme-nob) |
| North Sámi → English | English translations (partly based on Konrad Nielsen's *Lappisk ordbok*) | [giellalt/dict-sme-eng](https://github.com/giellalt/dict-sme-eng) |
| North Sámi → Inari Sámi | Inari Sámi translations | [giellalt/dict-sme-smn](https://github.com/giellalt/dict-sme-smn) |
| North Sámi → Lule Sámi | Lule Sámi translations | [giellalt/dict-sme-smj](https://github.com/giellalt/dict-sme-smj) |
| North Sámi → Southern Sámi | Southern Sámi translations | [giellalt/dict-sme-sma](https://github.com/giellalt/dict-sme-sma) |
| Finnish → North Sámi | Searching with Finnish words | [giellalt/dict-fin-sme](https://github.com/giellalt/dict-fin-sme) |
| Norwegian → North Sámi | Searching with Norwegian words | [giellalt/dict-nob-sme](https://github.com/giellalt/dict-nob-sme) |
| Inari Sámi → North Sámi | Missing Inari Sámi translations; Finnish suggestions (experimental) | [giellalt/dict-smn-sme](https://github.com/giellalt/dict-smn-sme) |
| Lule Sámi → North Sámi | Missing Lule Sámi translations | [giellalt/dict-smj-sme](https://github.com/giellalt/dict-smj-sme) |
| Southern Sámi → North Sámi | Missing Southern Sámi translations | [giellalt/dict-sma-sme](https://github.com/giellalt/dict-sma-sme) |
| Inari Sámi → Finnish | Finnish suggestions (experimental); Inari Sámi mini game words, checked against dict-sme-smn (experimental) | [giellalt/dict-smn-fin](https://github.com/giellalt/dict-smn-fin) |
| Finnish → Inari Sámi | Finnish suggestions (experimental); Inari Sámi mini game words (experimental) | [giellalt/dict-fin-smn](https://github.com/giellalt/dict-fin-smn) |
| North Sámi → Spanish | Spanish translations, meanings and examples (by Ángel Díaz de Rada and Kjell Kemi) | [giellalt/dict-sme-spa](https://github.com/giellalt/dict-sme-spa) |
| Spanish → North Sámi | Missing Spanish translations (by Ángel Díaz de Rada and Kjell Kemi) | [giellalt/dict-spa-sme](https://github.com/giellalt/dict-spa-sme) |
| Skolt Sámi → Finnish, Norwegian … | Skolt Sámi words (experimental) | [giellalt/dict-sms-mul](https://github.com/giellalt/dict-sms-mul) |
| Finnish → Skolt Sámi | Skolt Sámi words (experimental) | [giellalt/dict-fin-sms](https://github.com/giellalt/dict-fin-sms) (CC BY 3.0) |
| Norwegian → Skolt Sámi | Skolt Sámi words (experimental) | [giellalt/dict-nob-sms](https://github.com/giellalt/dict-nob-sms) |

All are © GiellaLT / Divvun / Giellatekno and their contributors, licensed under
[Creative Commons Attribution 4.0 International (CC BY 4.0)](https://creativecommons.org/licenses/by/4.0/), except
`dict-fin-sms`, which is under [CC BY 3.0 Unported](https://creativecommons.org/licenses/by/3.0/).
As the dictionaries' own attribution texts specify, they are also the work of **Nils Jernsletten** (North Sámi ↔
Norwegian, and part of North Sámi → Finnish), **Kotus – Institute for the Languages of Finland** (Finnish ↔ North Sámi),
**Marja-Liisa Olthuis and Taarna Valtonen** (Finnish ↔ Inari Sámi), **AKU and the Kone Foundation** (Finnish and
Norwegian → Skolt Sámi), and of members of the language communities.

**Skolt Sámi word frequencies** (`sms_frekvenssit.tsv`): counts of dictionary words in the texts marked free in GiellaLT's [corpus-sms](https://github.com/giellalt/corpus-sms), used only to order words. No corpus text is included.

**Finnish suggestions (experimental):** for words with no Finnish translation, [`pivot_fin.py`](pivot_fin.py) suggests
one through Inari Sámi (the word's Inari Sámi translation and its Finnish translation in `dict-smn-fin` or
`dict-fin-smn`) or, failing that, the Finnish translation other words have for the same Norwegian word. Finnish words
are checked with the GiellaLT lang-fin analyser. The suggestions are marked as unchecked in the app.

**Norwegian suggestions (experimental):** shown only when at least three independent routes give the same Norwegian word: GiellaLT dict-fin-nob, dict-nob-fin, dict-swe-nob, dict-nob-sma and dict-nob-smj (CC BY 4.0), Lexin Swedish–Finnish (Institutet för språk och folkminnen, CC BY 4.0), Wiktionary via kaikki.org (CC BY-SA 4.0) and the smi-mt translation model. Marked as machine translation on the word card.

**Apertium Norwegian translations (experimental):** the bilingual dictionary of [apertium/apertium-sme-nob](https://github.com/apertium/apertium-sme-nob) (GPL-2.0-or-later, © Francis M. Tyers, Kevin Brubeck Unhammer, Trond Trosterud and the Apertium contributors; most of the bilingual dictionary comes from Giellatekno), used for words with no Norwegian translation in GiellaLT and marked as unchecked (`apertium_data.py`).

**English from Wiktionary:** for words with no English in GiellaLT's dictionary, [`wiktionary_eng.py`](wiktionary_eng.py)
uses English Wiktionary (© Wiktionary contributors, [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/)),
read from the machine-readable extract at [kaikki.org](https://kaikki.org) (wiktextract by Tatu Ylönen). Only two
direct sources become translations: Wiktionary's own North Sámi entries, and English entries whose translation table
lists the North Sámi word. When the Wiktionary explanations of a word's first Finnish and first Norwegian translation
give the same English, it is shown as an unchecked suggestion. The English word forms (went, books, better) in the
inflection table and photo labels also come from English Wiktionary ([`eng_forms.py`](eng_forms.py), `eng_forms.tsv`). The adapted data is licensed under GPL-3.0 with the rest of
the app, which CC BY-SA 4.0 allows as a compatible licence.

**English from Google SMOL:** [`smol_sanat.tsv`](smol_sanat.tsv) gives English to 474 words from 500 English–North Sámi pairs in
[Google SMOL](https://huggingface.co/datasets/google/smol) (Caswell et al. 2025, *SMOL: Professionally translated parallel
data for 115 under-represented languages*, [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)). Only pairs confirmed
by other sources are used ([`smol_sanat.py`](smol_sanat.py)): Wiktionary's own North Sámi entry (CC BY-SA 4.0), or both
GiellaLT dict-sme-fin and dict-sme-nob (CC BY 4.0) with Wiktionary's English for their Finnish and Norwegian words.
Changes: *to* was added before verbs, and existing English was kept. No Sámi speaker has checked these words.

**Word list translations:** [`lista_sanat.tsv`](lista_sanat.tsv) adds translations that the app's word lists had but the dictionary lacked
([`lista_sanat.py`](lista_sanat.py)). A word is included only when human-made sources agree: Wiktionary's own North Sámi entry
(CC BY-SA 4.0); or both GiellaLT dict-sme-fin and dict-sme-nob (CC BY 4.0) with the English of their words in Wiktionary or
[FinnWordNet](https://www.kielipankki.fi/corpora/finnwordnet/) (CC BY 3.0); or Google SMOL (CC BY 4.0) with one of these. Place names were
compared with their North Sámi names in [Wikidata](https://www.wikidata.org/) (CC0). For 52 plain words, one other source besides the
app's own list was enough. No Sámi speaker has checked these words.

**Norwegian species names:** [`lajinimet.tsv`](lajinimet.tsv) gives Norwegian names of animals and plants to 520 North Sámi words
that had none, from [Artsnavnebasen](https://www.artsdatabanken.no/) by Artsdatabanken (Norwegian Biodiversity Information Centre),
[CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Changes: selected names only, one per word. A name is included only when the
Finnish name of the same species in [Wikidata](https://www.wikidata.org/) (CC0) matches the dictionary's Finnish.

**Names of Nordic species:** [`uudet_lajit.tsv`](uudet_lajit.tsv) adds 966 North Sámi names of animals, plants and fungi that the
dictionary lacked, with their Norwegian names, from [Artsnavnebasen](https://www.artsdatabanken.no/) by Artsdatabanken (Norwegian
Biodiversity Information Centre), [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Changes: only recommended Sámi names of
species found in Norway, at most three Norwegian names for each. Finnish, English, German and Spanish come from [Wikidata](https://www.wikidata.org/)
(CC0) by the scientific name. No Sámi speaker has checked these words for the app.

**Everyday words, place names and nature lists:** [`hyvaksytyt_sanat.tsv`](hyvaksytyt_sanat.tsv) adds 89 meanings approved by the app's
maker without a second source, and the everyday names of the nature word lists ([`luontolistat.py`](luontolistat.py)).
[`kysyttavat.tsv`](kysyttavat.tsv) lists the words users are asked about under *Help with translations*; alternative Sámi names come from
[Wikidata](https://www.wikidata.org/) (CC0).

**English, Spanish and German species names:** [`lajinimet_wikidata.tsv`](lajinimet_wikidata.tsv) and `uudet_lajit.tsv`, from
[Wikidata](https://www.wikidata.org/) (CC0) by the scientific name in Artsnavnebasen (CC BY 4.0). For words that were already in the
dictionary, only when all of the word's Finnish translations are names of the same species in Wikidata.

**German and Spanish from NorthEuraLex:** [`northeuralex.tsv`](northeuralex.tsv) gives German to 752 and Spanish to 125 words, from
Dellert, J. et al. (2020), *NorthEuraLex* (Version 0.9), https://doi.org/10.1007/s10579-019-09480-6,
[CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/). Selected and changed: only concepts whose Finnish word matches the
dictionary's Finnish ([`northeuralex.py`](northeuralex.py)). The selected list is shared under the same licence, CC BY-SA 4.0.

**Words from YSO, Lapponica and LAJISTO:** [`yso_sanat.tsv`](yso_sanat.tsv) gives Finnish to 1,424 and English to 3,906 words that had
none, [`yso_ruotsi.tsv`](yso_ruotsi.tsv) gives Swedish (experimental) to 3,416 words, and [`uudet_sanat.tsv`](uudet_sanat.tsv) adds 880 new North
Sámi words with Finnish, English and Swedish. Sources, all [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/):
[YSO – General Finnish Ontology](https://finto.fi/yso/) (National Library of Finland, Finto), [Lapponica](https://finto.fi/lapponica/)
(Finto) and the species list LAJISTO (Finnish Biodiversity Information Facility, FinBIF). Changes: selected and changed; singular forms,
no scientific names or explanations, some spelling corrected, uncertain words left out. Only empty fields are filled. New words are included
only when they occur in texts and GiellaLT's analyser knows them. No Sámi speaker has checked these words for the app.

**Estonian and Norwegian words from Wikidata:** [`yso_ruotsi.tsv`](yso_ruotsi.tsv) also gives Estonian (experimental) to 1,313 words and
[`yso_sanat.tsv`](yso_sanat.tsv) Norwegian to 625 words that had none, from [Wikidata](https://www.wikidata.org/) (CC0). Selected and changed.
No Sámi speaker has checked these words for the app.

**Inari, Lule and South Sámi words from Wikidata:** [`yso_sanat.tsv`](yso_sanat.tsv) also gives Inari Sámi to 276 words, Lule Sámi to 41 and
South Sámi to 82 that had none, from [Wikidata](https://www.wikidata.org/) (CC0). Kept only when GiellaLT's dictionaries (CC BY 4.0) give
the same word for the same Finnish or Norwegian meaning.

**Finnish place names:** [`paikat_suomi.tsv`](paikat_suomi.tsv) gives Finnish to 328 place names that had none, from Paikannimet (Place
Names), © Maanmittauslaitos (National Land Survey of Finland), 9/2026, [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Selected: only
names with exactly one Finnish name in the data. [`uudet_paikat.tsv`](uudet_paikat.tsv) adds 36 new place names from the same data: only
official or checked Sámi names.

**English machine translations (experimental):** for words with no English in the dictionaries, [`eng_mt.py`](eng_mt.py)
translates each word by three routes (from Sámi with smi-mt, the TartuNLP Smugri model, CC BY 4.0, base model NLLB-200
CC BY-NC 4.0; from the word's Finnish and Norwegian translations with Helsinki-NLP opus-mt-fi-en and opus-mt-gmq-en,
Apache-2.0, FinnWordNet 2.0, CC BY 3.0 with Princeton WordNet 3.0, Wiktionary, CC BY-SA 4.0, and Apertium
apertium-fin-eng, GPL-3.0). A word is kept only when at least two routes agree ([`eng_mt.tsv`](eng_mt.tsv)); the app
shows it only when the setting is on, marked as a machine translation. Doubles and wrong forms are corrected in
[`eng_synonyymit.tsv`](eng_synonyymit.tsv). The corrections and added words were made with an AI model (Claude)
from the word's Finnish and Norwegian; no native speaker has checked them. Entries with an added word are shown only as
"machine translation", without a number of sources. For 902 common words that still had no English, [`eng_poro.tsv`](eng_poro.tsv) has a
translation made with Poro 3 35B-A3B (Apache-2.0) from the dictionaries' Finnish and Norwegian, kept only when smi-mt or opus-mt
gave the same word or a synonym.

**Finnish machine-translated suggestions (experimental):** [`fin_mt.py`](fin_mt.py) uses the same rule for words with no
Finnish: at least two independent routes must agree, and Voikko must confirm a Finnish base form. Routes: smi-mt from
Sámi; from the word's Norwegian with Helsinki-NLP opus-mt-no-fi (Apache-2.0), Wiktionary (CC BY-SA 4.0) and GiellaLT
dict-nob-fin and dict-fin-nob (Trond Trosterud and Kirsti Kuosa, UiT, CC BY); via Inari Sámi and South Sámi with
GiellaLT's dictionaries (dict-smn-fin, dict-sma-fin, CC BY 4.0); from English with opus-mt-en-fi (Apache-2.0) and
FinnWordNet (CC BY 3.0). Result: [`fin_mt.tsv`](fin_mt.tsv).

**Spanish machine translations (experimental):** [`spa_mt.py`](spa_mt.py) adds Spanish for words without it in Ángel Díaz de
Rada and Kjell Kemi's dictionary, only when at least three of seven sources agree: Helsinki-NLP opus-mt-fi-es, opus-mt-no-es
and opus-mt-en-es (Apache-2.0) from the word's Finnish, Norwegian and English translations; smi-mt from Sámi; Wiktionary and
WikDict (CC BY-SA, one source); and the Spanish wordnet of the Multilingual Central Repository 3.0 (CC BY 3.0) through
FinnWordNet; and names linked to the YSO concepts in Wikidata (CC0, [`yso_saksa_espanja.tsv`](yso_saksa_espanja.tsv)). The dictionary
itself is not changed. Result: [`spa_mt.tsv`](spa_mt.tsv);
doubles and wrong words are corrected in [`spa_synonyymit.tsv`](spa_synonyymit.tsv). The corrections and added words were made with an AI model (Claude)
from the word's Finnish and Norwegian; no native speaker has checked them. Entries with an added word are shown only as
"machine translation", without a number of sources.

**German machine translations (experimental):** there is no North Sámi–German dictionary, so [`deu_mt.py`](deu_mt.py) keeps a
German word only when at least three of seven independent sources agree: smi-mt from Sámi; Helsinki-NLP opus-mt-fi-de and
opus-mt-no-de (Apache-2.0) from the word's Finnish and Norwegian translations; opus-mt-en-de (CC BY 4.0) from the
dictionary's own English; FinnWordNet (CC BY 3.0) and Princeton WordNet 3.0 linked to OdeNet (CC BY-SA 4.0) through the
Collaborative Interlingual Index (CC BY 4.0); Wiktionary (CC BY-SA 4.0) counted as one source; and the bilingual dictionary
of [apertium/apertium-sme-deu](https://github.com/apertium/apertium-sme-deu) (GPL-3.0, © Flammie A Pirinen, Francis
Tyers, lynnda-hill and the Apertium contributors; about 2,400 word pairs, a German word counts only if OdeNet or
Wiktionary knows it); and names linked to the YSO concepts in Wikidata (CC0,
[`yso_saksa_espanja.tsv`](yso_saksa_espanja.tsv)). Álgu's German was
used only to check the result, not in the app. Result: [`deu_mt.tsv`](deu_mt.tsv);
doubles and wrong words are corrected in [`deu_synonyymit.tsv`](deu_synonyymit.tsv). The corrections and added words were made with an AI model (Claude)
from the word's Finnish and Norwegian; no native speaker has checked them. Entries with an added word are shown only as
"machine translation", without a number of sources.

**More German, Spanish, Swedish and Estonian machine translations (experimental):** [`mt_lisa.py`](mt_lisa.py) adds words that the scripts
above and below left out. A word is kept only when at least three sources agree and they start from at least two languages (Finnish,
Norwegian, English, Sámi). Sources: those named for each language here, for Swedish also WordNet-SALDO (Språkbanken, CC BY 3.0) and as a link
the Norwegian Wordnet (Språkbanken, the National Library of Norway, Norwegian Wordnet licence), both from the
[Open Multilingual Wordnet](https://omwn.org/). Estonian was checked with [Estonian WordNet](https://www.cl.ut.ee/ressursid/teksaurus/)
(CC BY-SA 4.0). Common words were read through and mistakes corrected or left out ([`mt_lisat_pois.tsv`](mt_lisat_pois.tsv)) with an AI model
(Claude); no native speaker has checked them. Result: [`mt_lisat.tsv`](mt_lisat.tsv).

**Swedish and Estonian (experimental):** there is no North Sámi–Swedish or North Sámi–Estonian dictionary in the app.
[`ruotsi_viro.tsv`](ruotsi_viro.tsv) gives human-made words: 752 in each language from Dellert, J. et al. (2020), *NorthEuraLex*
(Version 0.9), https://doi.org/10.1007/s10579-019-09480-6, [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/), and
names of animals and plants from [Wikidata](https://www.wikidata.org/) (CC0) by the scientific name. Selected and changed
([`ruotsi_viro.py`](ruotsi_viro.py)); the list is shared under CC BY-SA 4.0. For other words,
[`ruotsi_viro_mt.py`](ruotsi_viro_mt.py) keeps a word only when at least three independent sources agree: smi-mt from Sámi;
Helsinki-NLP opus-mt-fi-sv, opus-mt-en-sv, opus-mt-no-sv, opus-mt-fi-et and opus-mt-en-et (Apache-2.0) from the word's Finnish,
Norwegian and English translations; Wiktionary (CC BY-SA 4.0); for Swedish also Lexin Swedish–Finnish (CC BY 4.0) and
[apertium/apertium-swe-nor](https://github.com/apertium/apertium-swe-nor) (GPL-3.0); for Estonian also GiellaLT dict-est-nob
(CC BY 4.0) and [apertium/apertium-sme-est](https://github.com/apertium/apertium-sme-est) (GPL-3.0). Some words were corrected
by hand. No native speaker has checked them. Results: [`swe_mt.tsv`](swe_mt.tsv), [`est_mt.tsv`](est_mt.tsv).

`dict-sme-fin` is included in this repository as an unmodified copy ([dict-sme-fin/SOURCE.md](dict-sme-fin/SOURCE.md));
the others are downloaded from GiellaLT by [`hae_sanakirjat.sh`](hae_sanakirjat.sh) and are not part
of this repository.

### Changes made to the dictionary data

CC BY 4.0 requires saying what was changed. When building the app's database,
[`import_full_dict.py`](import_full_dict.py):

- merges all the dictionaries above into one database, joining translations of the same word;
- adds words that appear only in the other-language dictionaries, if the North Sámi FST recognises them;
- adds inflection tables and consonant gradation generated with the lang-sme FST (below);
- fills missing Inari, Lule and Southern Sámi translations from the Inari, Lule and Southern Sámi → North Sámi
  dictionaries, only for words that already exist and only when the word and word class point to one word;
- reads the Spanish dictionaries from their Excel source files ([`spa_data.py`](spa_data.py)), merges rows that are
  only synonyms into one meaning, keeps grammar notes (such as *IV* or *Dem, Nom, Sg*) and cross-references apart from
  the translations, and adds Spanish only to words that already exist;
- applies hand-made corrections from [`korjaukset.tsv`](korjaukset.tsv);
- replaces Norwegian letters in Finnish translations (æ → ä, ø → ö) and drops empty placeholders such as `_FIN_`.

The Skolt Sámi dictionaries are not merged into the North Sámi data. [`skolt_data.py`](skolt_data.py) keeps, for
each Finnish and Norwegian word, at most three Skolt Sámi words that the dictionaries give most strongly (same word
class, main meaning, both sources agreeing). There is no North Sámi–Skolt Sámi dictionary: the app shows Skolt Sámi
words for a Finnish or Norwegian search word, or for a North Sámi word through its Finnish translation, marked
"via Finnish". This is an experimental feature.

## Morphology — GiellaLT lang-sme, GPL-3.0

The inflection tables are generated with the North Sámi analyser and generator from
[giellalt/lang-sme](https://github.com/giellalt/lang-sme), licensed under the
[GNU General Public License v3.0](LICENSE). Authors: Linda Wiechetek, Katri Hiovain-Asikainen,
Inga Lill Sigga Mikkelsen, Sjur N. Moshagen, Flammie A Pirinen, Trond Trosterud, Børre Gaup and the
lang-sme contributors. The compiled models are in [`src/fst/`](src/fst/SOURCE.md).

The possessive forms (*eadnán*, *ruovttustis*, *mánáidasaset*; about 4.9 million forms in `data/satni-px.db`) and the
comparative and superlative forms in all cases come from the same generator ([`px_forms.py`](px_forms.py)). Every form is
checked with the North Sámi analyser (the form must analyse back to the same word and the same tags) and with the Divvun
speller ([`px_check.py`](px_check.py)); forms that fail are left out. Hyphenated compounds (*ABC-girji*) take the forms of
their last part only when their own forms match it and the analyser confirms them ([`px_hyphen.py`](px_hyphen.py)).

## Inari Sámi in photos — GiellaLT lang-smn, GPL-3.0 (experimental)

Inari Sámi words in photos (Inari Sámi → Finnish, North Sámi or Norwegian, and North Sámi → Inari Sámi) use the
Inari Sámi dictionaries above (`dict-smn-fin`, `dict-fin-smn`, `dict-smn-sme`; Marja-Liisa Olthuis, Taarna Valtonen and
Giellatekno, CC BY) and inflected forms generated with the Inari Sámi analyser and generator from
[giellalt/lang-smn](https://github.com/giellalt/lang-smn) (GiellaLT / Giellatekno, UiT; Debian package `giella-smn`),
licensed under the [GNU General Public License v3.0](LICENSE). Compound-word start forms are checked with the Inari Sámi
speller (`giella-smn-speller`, through Voikko). [`smn_data.py`](smn_data.py) builds the tables; the analyser,
generator and speller are build tools only. Norwegian is reached through the North Sámi translation and is approximate.

Skolt Sámi in photos (Skolt Sámi → Finnish, Norwegian or North Sámi) works the same way: the Skolt dictionaries above
(`dict-sms-mul`, `dict-fin-sms`, `dict-nob-sms`) and inflected forms and compound start forms from the Skolt Sámi
analyser and generator of [giellalt/lang-sms](https://github.com/giellalt/lang-sms) (Debian package `giella-sms`, GPL-3.0),
see [`sms_data.py`](sms_data.py). North Sámi is direct for about 400 words and otherwise goes through the Finnish
translation (approximate).

North Sámi compound start forms (*geaidno-* for *geaidnu*) are checked in the same way with the North Sámi speller
(`giella-sme-speller`), see [`sme_compound.py`](sme_compound.py). Finnish compound start forms (*viranomais-*) are
checked with Voikko, see [`fin_compound.py`](fin_compound.py).

## Finnish inflection — GiellaLT lang-fin, GPL-3.0

The inflected forms of the Finnish translations (*talo – talossa – taloon*, *tehdä – teen – tekisin*)
are generated with the Finnish analyser and generator from [giellalt/lang-fin](https://github.com/giellalt/lang-fin)
(GiellaLT / Giellatekno, UiT The Arctic University of Norway; based on the Omorfi lexicon by Tommi A. Pirinen,
Inari Listenmaa, Ryan Johnson, Francis M. Tyers and others), licensed under the
[GNU General Public License v3.0](LICENSE). The compiled models come from GiellaLT's nightly
package `giella-fin` (currently `0.2.20120821+g2929~0e76a788-1~sid1`, lang-fin commit `0e76a788`) and are downloaded by
[`hae_sanakirjat.sh`](hae_sanakirjat.sh); they are not part of this repository. [`fin_forms.py`](fin_forms.py) keeps only the forms of words used as translations and drops
archaic and dialectal variants (*vaattehien*, *taloin*, *kirkko-laissa*).

The forms are checked when the database is built with [Voikko](https://voikko.puimula.org/) (libvoikko and voikko-fi,
GPL-2.0-or-later; Harri Pitkänen and the Voikko contributors, based on the Kotus word list). It runs offline. It drops
spoken and dialect variants (*haluun*, *kauns*) and corrects forms that lang-fin gets wrong (*pelastusliiveilta* →
*pelastusliiveiltä*). A change is made only when Voikko analyses the new form as the same word and the same grammatical form.
The Finnish possessive forms of the translations (*äitini*, *kodissaan*, *työskennellessäni*) are generated with lang-fin
in the same way ([`fin_px.py`](fin_px.py)) and kept only when Voikko analyses them as the same word, case, number and
possessive suffix.
Voikko is a build tool only. None of its data is distributed with the app.

## Finnish, Norwegian and English word pairs — Leipzig Corpora Collection, CC BY

In the photo search's sentence view (experimental), the order of the Finnish translation options uses counts of Finnish word
pairs (*ennen joulua* rather than *ennen jouluja*). The counts come from the Finnish text corpora of the
[Leipzig Corpora Collection](https://wortschatz.uni-leipzig.de/en/download/fin) (news 2020 and 2022, Wikipedia 2021,
1 million sentences each), its Norwegian corpora (bokmål newscrawl 2019, Norwegian Wikipedia 2021) and English corpora
(news 2023, Wikipedia 2016; used for English compound translations), Wortschatz Leipzig,
Universität Leipzig. Downloadable text corpora are licensed under
[CC BY](https://wortschatz.uni-leipzig.de/en/usage) (checked 2026-11-18). Changes: [`fin_ngrams.py`](fin_ngrams.py) keeps
only counts of word pairs that occur at least three times and whose words the app can produce as translations, and how
often single words occur (at least five times; used to choose compound translations). No sentences are included. The corpora are not part of this repository.
Goldhahn, D., Eckart, T. & Quasthoff, U. (2012): Building Large Monolingual Dictionaries at the Leipzig Corpora Collection:
From 100 to 200 Languages. LREC 2012.

## Open sources added 2026-11-21

Downloaded by [`hae_lahteet.sh`](hae_lahteet.sh) from the publishers' own addresses; not part of this repository.

- **Corpus frequencies:** [SIKOR North Saami lemma frequency list 2015-10-10](http://hdl.handle.net/11509/106),
  © UiT The Arctic University of Norway (Giellatekno and Divvun), [CC BY 3.0](https://creativecommons.org/licenses/by/3.0/).
  [`sikor_freq.py`](sikor_freq.py) fills the frequency only for words that have none; letters and abbreviations are left out.
- **Order of parallel forms:** [SIKOR North Saami free corpus 2015-10-10](http://hdl.handle.net/11509/100),
  © UiT The Arctic University of Norway (Giellatekno and Divvun) and the Norwegian Sámi Parliament, [CC BY 3.0](https://creativecommons.org/licenses/by/3.0/).
  [`muotojarjestys.py`](muotojarjestys.py) uses only how often each word form occurs, to list the more common of two accepted forms first.
- **Possessive word forms:** [SIKOR North Saami free corpus 2015-10-10](http://hdl.handle.net/11509/100),
  © UiT The Arctic University of Norway (Giellatekno and Divvun) and the Norwegian Sámi Parliament, [CC BY 3.0](https://creativecommons.org/licenses/by/3.0/).
  [`sme_extra.py`](sme_extra.py) takes only the list of word forms that occur in the corpus (no text) and keeps possessive
  forms and comparative essives that the GiellaLT analyser confirms and the Divvun speller accepts (barggustis, álkibun).
  [`sme_dominant.py`](sme_dominant.py) uses the corpus's own part-of-speech counts to choose the usual reading of 353
  common word forms in photo sentences (garra = garas "hard", not garra "crust").
  [`sme_variant.py`](sme_variant.py) uses the corpus's own lemma and analysis to let search find older or non-standard
  spellings, short (allegro) forms and hyphenated compound first parts of dictionary words (našunála = nationála,
  riikaráji = riikkarádji, plána- = plána); only forms seen at least three times, no text.
- **Compound translations from parallel texts (group D in `cmp_fin_hyvaksytyt.tsv`):** the free part of GiellaLT's
  [corpus-fin](https://github.com/giellalt/corpus-fin) and [corpus-nob](https://github.com/giellalt/corpus-nob)
  (North Sámi texts with their human Finnish/Norwegian translations, sentence-aligned TMX; texts GiellaLT can redistribute,
  used for statistics only as agreed with Divvun). Words were aligned offline with [eflomal](https://github.com/robertostling/eflomal)
  (Robert Östling, GPL-3.0) after GiellaLT lang-sme disambiguation. Only a compound whose usual translation is exactly the
  dictionary translations of its parts is kept (čoakkán + mearrádus = kokous + päätös = kokouspäätös); no corpus text is included.
  The same method adds 327 compounds as new headwords with a Finnish or Norwegian translation and 39 Norwegian translations
  to existing words ([`rinnakkais_sanat.tsv`](rinnakkais_sanat.tsv); a random sample of 13 was checked against the source pages).
- **Compound suggestions (unchecked):** [`yhdyssanat/cmp_auto.py`](yhdyssanat/cmp_auto.py) builds a Finnish suggestion
  for 2,941 North Sámi compounds without a translation from the dictionary meanings of their parts
  ([`cmp_auto.tsv`](cmp_auto.tsv)); the app marks them as unchecked. A suggestion is kept only if the Finnish compound
  occurs in Finnish texts, counted in the National Library of Finland's newspaper n-grams
  ([Kansalliskirjaston lehtikokoelman suomenkieliset n-grammit 1820–2000](http://urn.fi/urn:nbn:fi:lb-2014073038), FNC1,
  Kansalliskirjasto / Kielipankki, CC BY; 1950s–2000s), the Leipzig Finnish news corpus (see above) and GiellaLT's
  corpus-fin. Only word counts are used; no text is included.
- **Verb + object pairs:** [`verbiobjekti.py`](verbiobjekti.py) counts which nouns are objects of which verbs in the
  parsed free texts of GiellaLT's [corpus-sme](https://github.com/giellalt/corpus-sme) ([`verbiobjekti.tsv`](verbiobjekti.tsv),
  pairs seen at least twice). Lause uses the counts to choose between translations of a verb and its object
  (*sulkea ovi* = *giddet uksa*). Only counts are used; no text is included.
- **Sentence analysis model (Lause):** `web/lauseet-tagi.json` holds counts of word forms and grammatical classes from
  North Sámi web texts ([ltg/saami-web](https://huggingface.co/datasets/ltg/saami-web), Language Technology Group,
  University of Oslo, CC0 1.0), analysed with GiellaLT lang-sme. The Finnish verb and case lists in `web/lauseet-muoto.js`
  use counts from the FNC1 newspaper word pairs (see above). No sentences are included.
- **Added words:** [`omat_sanat.tsv`](omat_sanat.tsv) adds words confirmed by the author, a native North Sámi speaker
  (guovtteolbmobeavdi = kahden hengen pöytä, bord for to). The groups dated 2026-12-24 also give English for about 230
  words. A speaker has not checked these: they were added with an AI assistant from the dictionary's Finnish and Norwegian
  meanings, and nearly all are also in Wiktionary or FinnWordNet.
- **Related words in other Sámi languages:** [Álgu](https://kaino.kotus.fi/algu), the Etymological Database of the Saami
  Languages (XML 16.3.2023), © Kotimaisten kielten keskus, [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/).
  [`algu_related.py`](algu_related.py) uses only the links between related words and shows a word only when it is in the
  current Inari, Skolt, Lule or South Sámi dictionary. Álgu's Finnish and German meanings are not used.
- **Sámi place names in Norway:** [Stedsnavn](https://kartkatalog.geonorge.no/metadata/30caed2f-454e-44be-b5cc-26bb5c0110ca),
  © Kartverket, [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). [`kartverket_names.py`](kartverket_names.py) keeps
  places with both a North Sámi and a Norwegian name (main and side names), with Lule and South Sámi names.
- **Map of Sámi place names** (`web/kartta.json`, made by [`kartta_data.py`](kartta_data.py)):
  - Norway: Stedsnavn, © Kartverket (as above; extract of 13.11.2026), [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/).
  - Finland: Paikannimet (Place Names), © Maanmittauslaitos (National Land Survey of Finland), 9/2026,
    [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/).
  - Changes to both: only places with a Sámi name, without streets, buildings and private cabins; types are grouped and the same
    place in several records is joined. Proposed Norwegian names are used only when the dictionary has the same name.
  - Sweden and Russia: names from this app's dictionary, positions from [Wikidata](https://www.wikidata.org/) (CC0).
  - Seven North Sámi names around Inari and two names of protected areas ([`kartta_nimet.tsv`](kartta_nimet.tsv)): [Wikidata](https://www.wikidata.org/) (CC0), checked against North Sámi texts.
  - Sights ([`kartta_nahtavyydet.tsv`](kartta_nahtavyydet.tsv)): names and positions selected from [Wikidata](https://www.wikidata.org/) (CC0) and checked. The links go to each place's own page.
  - Traditional places ([`kartta_merkit.tsv`](kartta_merkit.tsv)), a selection matched to places on the map: Finland: [RKY, nationally significant built cultural environments](https://www.rky.fi/), © Museovirasto / Finnish Heritage Agency, [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Norway: Kulturmiljøer, © [Riksantikvaren](https://www.riksantikvaren.no/), [NLOD 2.0](https://data.norge.no/nlod/no/2.0).
  - Base map (`web/kartta-pohja.json`), simplified and combined: Norway: [N250 Kartdata](https://kartkatalog.geonorge.no/metadata/442cae64-b447-478d-b384-545bc1d9ab48), © Kartverket, CC BY 4.0. Northern Finland: Yleiskartta 1:250 000 (2025), © Maanmittauslaitos / National Land Survey of Finland, CC BY 4.0. Elsewhere: [Natural Earth](https://www.naturalearthdata.com/) 1:10m (public domain).
- **Place stories on the map** (`web/kartta-tarinat.json`): written for this app. The facts come from *Suomalainen paikannimikirja* and
  *Kielikello* (Institute for the Languages of Finland), *Store norske leksikon*, *Lokalhistoriewiki*, *Wikipedia*, *Explore Utsjoki*,
  the municipality of Utsjoki, *Jokkmokks marknad*, *Sametinget*, *Länsstyrelsen Norrbotten*, UNESCO's Memory of the World programme and
  *Barents Observer*. Events come from the organisers' own pages, which the cards link to. Each story names its own sources. No text is copied from them.

## Norwegian inflection — Norsk ordbank, CC BY

The inflected forms of the Norwegian translations (*hus – huset – husene*, *gjøre – gjorde – gjort*)
come from [Norsk ordbank – bokmål 2005](https://www.nb.no/sprakbanken/ressurskatalog/oai-nb-no-sbr-5/)
(dump of 2022-02-01), © Språkbanken / Nasjonalbiblioteket, licensed under
[CC BY](https://creativecommons.org/licenses/by/4.0/). It is downloaded by
[`hae_sanakirjat.sh`](hae_sanakirjat.sh) and is not part of this repository.
Changes: [`nob_forms.py`](nob_forms.py) keeps only the forms of words used as translations, and
inflects compounds missing from the word bank by their last part (*arealgrense* like *grense*). An adjective or
participle used as a noun is inflected as an adjective (*en voksen, den voksne*). For nouns spelled alike but with
different genders (*tall* 'number' / *tall* 'pine'), the gender is chosen by how often each definite form occurs in the
Norwegian side of GiellaLT's corpus-nob (statistics only); otherwise all forms are kept.

## Consonant gradation table — Oahpa

The gradation groups and series shown in the app (`gradation.py`) follow the
[consonant gradation table of Oahpa](https://oahpa.no/sme/gramm/tabell_stadieveksling.html)
(Giellatekno, UiT).

## Pronunciation — Divvun speech synthesis

Pronunciation uses the speech synthesis of Divvun and Giellatekno (UiT The Arctic University of
Norway), voices **Biret, Máhtte and Sunná**, through the service `api-giellalt.uit.no`, in the same
way as [sátni.org](https://satni.org). The synthesis runs as a network service; the voices themselves are not included in the app.
Divvun has confirmed (2026-10-29) that the app may use the API this way.
The voice menu's sample sentence (*Bures boahtin Sápmái*, one per voice) is included in the app as small
audio files ([`web/voices/`](web/voices/), made with [`hae_aaninaytteet.sh`](hae_aaninaytteet.sh) from the
same service) so that it plays without a network connection. Divvun (UiT The Arctic University of Norway)
has given permission (2026-10-30) to keep generated samples in the app.

## English practice audio — Chatterbox

The English listening-practice clips (`web/audio/w/*-en.ogg`) were synthesised offline with Resemble AI's
[Chatterbox](https://github.com/resemble-ai/chatterbox) (MIT), its built-in default voice; each clip was checked with
Whisper large-v3 before it was used. English verb forms are generated from the verb list's English meanings.

## Spoken word lists — Chatterbox Finnish and Divvun

The word lists' audio ([`web/audio/`](web/audio/)) says the Finnish word and then the North Sámi word (the Norwegian
interface plays the North Sámi only). The Finnish was synthesised offline with
[Chatterbox Finnish](https://huggingface.co/Finnish-NLP/Chatterbox-Finnish) (Finnish-NLP, MIT; fine-tuned from Resemble
AI's Chatterbox, MIT; its training data and attribution are listed in the model card). The voice is modelled on a
[LibriVox recording](https://archive.org/details/salmelan_heinatalkoot_1509_librivox) read by **Harri Tapani Ylilammi**
(public domain). The generated audio carries Resemble AI's inaudible Perth watermark. The North Sámi is Divvun's and
Giellatekno's speech synthesis, voices Biret, Máhtte and Sunná, with Divvun's permission (see Pronunciation).
The single-word clips (`web/audio/s/`, every tappable North Sámi word in the word lists and every word of the topic
games, in all three voices) and the listening-practice clips (`web/audio/w/`: Finnish by Chatterbox Finnish, Harri;
North Sámi by Divvun) are made the same way and included in the app, so they play without a network connection.

## Newer Finnish and English speech — VoxCPM2

The newest Finnish clips (part of the downloadable word audio) and the recorded Finnish and English names in the nature
practice lists (`web/audio/w/luonto-fi-*.ogg`, `luonto-en-*.ogg`) were synthesised offline with
[VoxCPM2](https://huggingface.co/openbmb/VoxCPM2) (OpenBMB, Apache-2.0). The app doesn't include the model. The Finnish
voice is modelled on the same reading by Harri Tapani Ylilammi as above, the English voice on **David Clarke**'s
[LibriVox recording](https://librivox.org/the-adventures-of-sherlock-holmes-version-4-by-sir-arthur-conan-doyle/)
(public domain). Older clips are still by Chatterbox.

## Norwegian practice audio — Piper

The Norwegian listening-practice clips (`web/audio/w/*-nb.ogg`) were synthesised offline with
[Piper](https://github.com/rhasspy/piper) using the voice `no_NO-talesyntese-medium` (rhasspy/piper-voices, MIT; trained
on Språkbanken's talesyntese data, CC0). Each clip was checked with NB-Whisper large speech recognition (National Library
of Norway, Apache-2.0) before it was used. Verb forms come from Norsk ordbank (see Norwegian inflection).

## Downloadable word audio and voice packs

Spoken Finnish, Norwegian and English words for your own lists, the North Sámi word pronunciations (most common words first,
in the Biret, Máhtte and Sunná voices) and the Máhtte and Sunná voice packs are not part of the app: they are downloaded on request,
the Finnish, Norwegian and English words from [satni-audio](https://github.com/sombyduodji/satni-audio)
(`https://sombyduodji.github.io/satni-audio/`) and the North Sámi audio from [satni-audio-sme](https://github.com/sombyduodji/satni-audio-sme)
(`https://sombyduodji.github.io/satni-audio-sme/`). In the apps, the Finnish, Norwegian and English sounds for the word lists
and practice are also a download (`https://sombyduodji.github.io/satni-audio-beta/` in the BETA). The Finnish, Norwegian and English clips are licensed under
CC BY 4.0 (Sátni FST word audio); Finnish: Chatterbox Finnish and, for the newest clips, VoxCPM2, Harri (as above); Norwegian: Piper `no_NO-talesyntese-medium`
(as above); English: Chatterbox (as above). The words are the first meanings of the most frequent North Sámi dictionary
entries (GiellaLT dictionaries, CC BY 4.0), and every clip was checked with Whisper. The North Sámi word pronunciations and the Máhtte and Sunná clips are output
of Divvun's and Giellatekno's speech synthesis, shared with their permission (see Pronunciation).

## Greetings word list

The greetings, replies and wishes in the Greetings list ([`sanastot.py`](sanastot.py), `tervehdykset_data`) were checked
against the GiellaLT dictionaries and their examples (for example *Buorre iđit · Ipmel atti*), a North Sámi textbook,
[Oahpa](https://oahpa.no/) and public Sámi greeting lists: Roavvenjárgga sámesearvi (Rovaniemi Sámi association), the
*juovllat* greetings blog, Kárášjoga gielda, the Norwegian government's and the Sámi Parliaments' greetings (*Lihkku sámi
álbmotbeivviin*; Saamelaiskäräjät's *Tervehdyksiä saamen kielillä*, Sámás muinna campaign: *Buori sámi
álbmotbeaivvi*, *Buori ustibabeaivvi*, *Buori iehčanasvuođabeaivvi*). The dual and plural goodbyes (*Manni / Mannet dearvan*, *Báhcci / Báhccet dearvan*) are from GiellaLT's
lang-sme and the Divvun speller. Short set phrases like these are not copyrighted; the sources are named as thanks.

## Mini game

The mini game's everyday word list ([`minipeli_sanat.tsv`](minipeli_sanat.tsv), [`minipeli.py`](minipeli.py)) was
chosen from the dictionary by ranking words that are common both in the North Sámi corpus and in Finnish film and TV
subtitles. The ranking used [FrequencyWords](https://github.com/hermitdave/FrequencyWords) (Hermit Dave,
OpenSubtitles 2018 frequency lists, content CC BY-SA 4.0); the lists themselves are not included. The animal words
are the same as in the Máhtte learning game. The spoken feedback for weekdays, seasons, months and question words is
Divvun's speech synthesis, voices Biret, Máhtte and Sunná (the game plays the voice chosen in the settings), with Divvun's permission. The topic games also play the North Sámi word itself from the bundled
single-word clips (see Spoken word lists).

The 137 pictures (animals, food, home and clothes) of the picture games (`web/kuvat/peli/`) and the 225 topic and heading pictures of the menus
(`web/kuvat/osiot/`) were made for the app with the image model
[Z-Image-Turbo](https://huggingface.co/Tongyi-MAI/Z-Image-Turbo) (Tongyi-MAI, Apache-2.0). The app doesn't include the model.
The picture of *Missing word* was put together and partly recoloured by a script from parts drawn with the same model.
The Sámi flag in two of them (*Sámi National Day*, *The day and the flag*) is not made with a model: it is drawn from the
Sámi Parliament's official measurements and colours. The flag was designed by Astrid Båhl.

The clock game and the clock times in listening practice ([`kello.py`](kello.py), `web/data/kello.json`) use the North
Sámi time expressions of GiellaLT's clock transducer in lang-sme (`transcriptor-clock-digit2text`, GPL-3.0): *beal
njeallje*, *kvárta váile njeallje*, *logi váile beal njeallje*. The question *Ollugo diibmu lea?* is from GiellaLT's
dict-spa-sme. The Finnish times are made by rules in `kello.py` and checked with Voikko. The North Sámi audio is Divvun's
speech synthesis, voices Biret, Máhtte and Sunná, and the Finnish is Chatterbox Finnish (Harri), as above; each clip was checked with
speech recognition (Aalto wav2vec2 XLS-R North Sámi, Apache-2.0; Whisper large v3 Finnish, Apache-2.0).

## Other links

The "Neahttadigisánit" button opens the word in Giellatekno's online dictionary
[Neahttadigisánit](https://sanit.oahpa.no/) (link only): translations, analyses, word history and a search in texts
(Korp).

## Software

The apps include all copyright and licence notices and the full licence texts in
[`web/licenses/`](web/licenses/NOTICES.txt) (About → Licences). The desktop builds add Python's licence and, in the
Linux app, the Debian copyright files of the bundled system libraries.

| Component | Where | Licence |
|---|---|---|
| [jsQR](https://github.com/cozmo/jsQR) 1.4.0 (reads a QR code from a picture: Open link) | `web/vendor/jsQR.js` (modified: one wrong alignment position corrected, QR version 23) | Apache-2.0 |
| [sql.js](https://github.com/sql-js/sql.js) 1.10.3 (SQLite compiled to WebAssembly) | `web/vendor/` | MIT ([LICENSE-sql.js.txt](web/vendor/LICENSE-sql.js.txt)); SQLite itself is public domain |
| [Qt for Python / PySide6](https://doc.qt.io/qtforpython/) 6.9.3 (incl. Qt WebEngine) | desktop builds only, not in this repository | LGPL-3.0 |
| [PyInstaller](https://pyinstaller.org/) | builds the desktop apps | GPL-2.0 with bootloader exception |
| [Python](https://www.python.org/) 3.12 | desktop builds only (bundled runtime) | PSF License Agreement |
| [certifi](https://github.com/certifi/python-certifi) | desktop builds only | MPL-2.0 |
| [ICU](https://icu.unicode.org/) (inside Qt) | desktop builds only | Unicode License |
| [HFST](https://hfst.github.io/) (`hfst-lookup`) | used when building the database, not distributed | see HFST |
| [Google ML Kit Text Recognition v2](https://developers.google.com/ml-kit/vision/text-recognition/v2) 16.0.1 (bundled model) | Android app only (photo search), downloaded by Gradle, not in this repository | [ML Kit Terms of Service](https://developers.google.com/ml-kit/terms); closed source, free to use. Runs on the phone: photos are not sent anywhere. ML Kit's upload of usage statistics to Google (its datatransport CCT backend) is removed from the app's manifest, so no statistics are sent |
| [AndroidX Core](https://developer.android.com/jetpack/androidx/releases/core) 1.13.1 (FileProvider) | Android app only, downloaded by Gradle | Apache-2.0 |
| [Tesseract4Android](https://github.com/adaptech-cz/Tesseract4Android) 4.9.0 with [Tesseract OCR](https://github.com/tesseract-ocr/tesseract) 5.5.1, [Leptonica](https://github.com/DanBloomberg/leptonica) 1.85.0, libpng 1.6.48, libjpeg 9f | Android app only (photo search: second reading of Sámi words not found in the dictionary), downloaded by Gradle from JitPack (only this group), not in this repository | Tesseract4Android and Tesseract: Apache-2.0; Leptonica: BSD-2-Clause style; libpng: PNG Reference Library License v2; libjpeg: IJG licence. Full notices in `web/licenses/NOTICES.txt` |
| Sámi Tesseract model `synth_base` ([National Library of Norway](https://www.nb.no/sbfil/samisk_ocr/), Språkbanken), converted to integer format | `android/app/src/main/tessassets/tessdata/smi.traineddata` (1.7 MB), Android app only | CC BY 4.0. Cite: Enstad T, Trosterud T, Røsok MI, Beyer Y, Roald M. *Comparative analysis of optical character recognition methods for Sámi texts from the National Library of Norway.* NoDaLiDa 2025. [arXiv:2501.07300](https://arxiv.org/abs/2501.07300) |
| [PaddleOCR](https://github.com/PaddlePaddle/PaddleOCR) PP-OCRv6 small text detection and recognition models (official ONNX exports, [det](https://huggingface.co/PaddlePaddle/PP-OCRv6_small_det_onnx), [rec](https://huggingface.co/PaddlePaddle/PP-OCRv6_small_rec_onnx)) | `android/app/src/main/tessassets/paddle/` (31 MB), Android app only (photo search: main reader for Sámi text, merged with ML Kit) | Apache-2.0 (PaddlePaddle Authors). Changed: converted from ONNX to ONNX Runtime's ORT format (`packaging/onnxruntime-slim/convert_models.sh`), weights unchanged |
| [ONNX Runtime](https://github.com/microsoft/onnxruntime) 1.32.0 for Android, slim build from source (only the operators the PaddleOCR models use, no telemetry) | `android/app/libs/onnxruntime-slim-1.32.0.aar` (3.9 MB), built with `packaging/onnxruntime-slim/build.sh`; Android app only | MIT (Microsoft); bundled third-party notices (Eigen MPL-2.0, used unchanged; abseil, flatbuffers, KleidiAI Apache-2.0; ONNX, SafeInt, GSL, date, nlohmann/json MIT; cpuinfo BSD-2-Clause; Boost.Mp11 BSL-1.0) in `web/licenses/ONNXRuntime-ThirdPartyNotices.txt`. Built with `--no_telemetry`: the library contains no usage statistics sender |
| Libraries that ML Kit depends on (AndroidX, Kotlin standard library, Google Play services base libraries) | Android app only, downloaded by Gradle | AndroidX and Kotlin: Apache-2.0; Google Play services libraries: [Android Software Development Kit License](https://developer.android.com/studio/terms) |

## Logo

The logo is the [Sámi flag](https://en.wikipedia.org/wiki/Sámi_flag) (designed by Astrid Båhl, 1986)
drawn as a drop ([`packaging/icon/satni-icon.svg`](packaging/icon/satni-icon.svg)).

## Sátni FST

© 2026 Juha Somby. Licensed under the [GNU General Public License v3.0](LICENSE), with the additional
permission below.

### Additional permission under GNU GPL version 3 section 7

If you modify this Program, or any covered work, by linking or combining it with Google ML Kit
(including ML Kit Text Recognition and the libraries it depends on, or a modified version of them),
containing parts covered by the terms of the ML Kit Terms of Service, the licensor of this Program
grants you additional permission to convey the resulting work. Corresponding Source for a non-source
form of such a combination shall include the source code of the covered work, but need not include
the source code for the parts of Google ML Kit used.

This permission is given by Juha Somby for the parts of Sátni FST he holds the copyright to. It does
not change the licences of the third-party parts listed above. The Android app uses ML Kit only for
photo search; the desktop apps and the web version do not contain it.
