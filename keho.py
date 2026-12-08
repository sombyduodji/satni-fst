"""Keho ja Vaatteet (käyttäjä 2026-12-05, 1.4.0): vain varmat sanat; epävarmat vaatteet ystävälle.

Vain varmat sanat: suomi ja norja sanakirjasta (satni.db, molemmat tarkistettu), Divvunin oikoluku hyväksyy,
SIKOR-korpuksessa vähintään 30 kertaa (lists140/candidates.py, 05.12.). 39 sanaa.
"""

# Lista: (id, kuvake, otsikko fi/nb/en, osiot [(fi, nb, en, [(saame, sanaluokka, suomi, norja, englanti)])])
LISTS = [
 ('keho', 'hand', ('Keho', 'Kroppen', 'The body'), [
   ('Pää', 'Hodet', 'The head', [
     ('oaivi', 'N', 'pää', 'hode', 'head'), ('vuokta', 'N', 'tukka', 'hår', 'hair'), ('ámadadju', 'N', 'kasvot', 'ansikt', 'face'),
     ('gállu', 'N', 'otsa', 'panne', 'forehead'), ('čalbmi', 'N', 'silmä', 'øye', 'eye'), ('beallji', 'N', 'korva', 'øre', 'ear'),
     ('njunni', 'N', 'nenä', 'nese', 'nose'), ('njálbmi', 'N', 'suu', 'munn', 'mouth'), ('bavssa', 'N', 'huuli', 'leppe', 'lip'),
     ('bátni', 'N', 'hammas', 'tann', 'tooth'), ('njuovčča', 'N', 'kieli', 'tunge', 'tongue'), ('muohtu', 'N', 'poski', 'kinn', 'cheek'),
     ('gáibi', 'N', 'leuka', 'hake', 'chin'), ('skávžá', 'N', 'parta', 'skjegg', 'beard'), ('čeabet', 'N', 'kaula', 'hals', 'neck'),
   ]),
   ('Vartalo', 'Kroppen', 'The body', [
     ('oalgi', 'N', 'olkapää', 'skulder', 'shoulder'), ('giehta', 'N', 'käsi', 'hand', 'hand'), ('suorbma', 'N', 'sormi', 'finger', 'finger'),
     ('gazza', 'N', 'kynsi', 'negl', 'nail'), ('raddi', 'N', 'rinta', 'bryst', 'chest'), ('čoavji', 'N', 'vatsa', 'mage', 'stomach'),
     ('sealgi', 'N', 'selkä', 'rygg', 'back'), ('juolgi', 'N', 'jalka', 'fot', 'foot'), ('čibbi', 'N', 'polvi', 'kne', 'knee'),
     ('juolgesuorbma', 'N', 'varvas', 'tå', 'toe'),
   ]),
   ('Sisällä', 'Inni kroppen', 'Inside', [
     ('váibmu', 'N', 'sydän', 'hjerte', 'heart'), ('varra', 'N', 'veri', 'blod', 'blood'), ('dákti', 'N', 'luu', 'bein', 'bone'),
     ('liiki', 'N', 'iho', 'hud', 'skin'),
   ]),
 ]),
 ('vaatteet', 'shirt', ('Vaatteet', 'Klær', 'Clothes'), [
   ('Vaatteet', 'Klær', 'Clothes', [
     ('jáhkka', 'N', 'takki', 'jakke', 'jacket'), ('báidi', 'N', 'paita', 'skjorte', 'shirt'), ('ullobáidi', 'N', 'villapaita', 'ullgenser', 'wool sweater'),
     ('buvssat', 'N', 'housut', 'bukse', 'trousers'),
   ]),
   ('Jalassa, kädessä ja päässä', 'På føttene, hendene og hodet', 'Feet, hands and head', [
     ('skuovva', 'N', 'kenkä', 'sko', 'shoe'), ('fáhcca', 'N', 'tumppu', 'vott', 'mitten'), ('gahpir', 'N', 'lakki', 'lue', 'cap'),
     ('háhtta', 'N', 'hattu', 'hatt', 'hat'), ('čeabetliidni', 'N', 'kaulahuivi', 'skjerf', 'scarf'),
   ]),
   ('Saamelaiset vaatteet', 'Samiske klær', 'Sámi clothing', [
     ('gákti', 'N', 'saamenpuku', 'kofte', 'gákti (Sámi dress)'),
   ]),
 ]),
]

HINTS = {}

EX = {}


def words(lst):
    return [w for sec in lst[3] for w in sec[3]]
