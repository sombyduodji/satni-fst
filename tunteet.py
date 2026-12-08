"""Tunteet ja olo (käyttäjä 2026-12-05, 1.4.0): vain varmat sanat; čeavlái pois (ensisijaisesti ylimielinen).

Vain varmat sanat: suomi ja norja sanakirjasta (satni.db, molemmat tarkistettu), Divvunin oikoluku hyväksyy,
SIKOR-korpuksessa vähintään 30 kertaa (lists140/candidates.py, 05.12.). 9 sanaa.
"""

# Lista: (id, kuvake, otsikko fi/nb/en, osiot [(fi, nb, en, [(saame, sanaluokka, suomi, norja, englanti)])])
LISTS = [
 ('tunteet', 'smile', ('Tunteet ja olo', 'Følelser', 'Feelings'), [
   ('Tunteet', 'Følelser', 'Feelings', [
     ('ilolaš', 'A', 'iloinen', 'glad', 'glad'), ('surgat', 'A', 'surullinen', 'sørgelig', 'sad'), ('lihkolaš', 'A', 'onnellinen', 'lykkelig', 'happy'),
     ('árgi', 'A', 'pelokas', 'redd', 'afraid'), ('udju', 'A', 'ujo', 'sjenert', 'shy'), ('ráfálaš', 'A', 'rauhallinen', 'fredelig', 'calm'),
   ]),
   ('Olo', 'Hvordan man har det', 'How you feel', [
     ('váibbas', 'A', 'väsynyt', 'trøtt', 'tired'), ('buozas', 'A', 'sairas', 'syk', 'ill'), ('dearvvaš', 'A', 'terve', 'frisk', 'healthy'),
   ]),
 ]),
]

HINTS = {}

EX = {}


def words(lst):
    return [w for sec in lst[3] for w in sec[3]]
