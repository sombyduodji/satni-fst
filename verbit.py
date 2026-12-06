"""Verbit (käyttäjä 2026-12-05, 1.4.0): 60 yleistä verbiä (viežžat = hakea ja Voida ja osata -ryhmä lisätty käyttäjän pyynnöstä), puhuttu preesensharjoitus (verbit_prs).

Vain varmat sanat: suomi ja norja sanakirjasta (satni.db, molemmat tarkistettu), Divvunin oikoluku hyväksyy,
SIKOR-korpuksessa vähintään 30 kertaa (lists140/candidates.py, 05.12.). 60 sanaa.
"""

# Lista: (id, kuvake, otsikko fi/nb/en, osiot [(fi, nb, en, [(saame, sanaluokka, suomi, norja, englanti)])])
LISTS = [
 ('verbit', 'run', ('Verbit', 'Verb', 'Verbs'), [
   ('Liikkuminen', 'Bevegelse', 'Moving', [
     ('mannat', 'V', 'mennä', 'gå', 'go'), ('boahtit', 'V', 'tulla', 'komme', 'come'), ('vuolgit', 'V', 'lähteä', 'dra', 'leave'),
     ('vázzit', 'V', 'kävellä', 'spasere', 'walk'), ('viehkat', 'V', 'juosta', 'løpe', 'run'), ('vuodjit', 'V', 'ajaa', 'kjøre', 'drive'),
     ('čohkkát', 'V', 'istua', 'sitte', 'sit'), ('čuožžut', 'V', 'seistä', 'stå', 'stand'), ('veallát', 'V', 'maata', 'ligge', 'lie'),
     ('oađđit', 'V', 'nukkua', 'sove', 'sleep'), ('gohccát', 'V', 'herätä', 'våkne', 'wake up'),
   ]),
   ('Syöminen ja koti', 'Mat og hjem', 'Food and home', [
     ('borrat', 'V', 'syödä', 'spise', 'eat'), ('juhkat', 'V', 'juoda', 'drikke', 'drink'), ('vuoššat', 'V', 'keittää', 'koke', 'boil'),
     ('bassat', 'V', 'pestä', 'vaske', 'wash'), ('čorget', 'V', 'siivota', 'rydde', 'tidy'), ('oastit', 'V', 'ostaa', 'kjøpe', 'buy'),
     ('máksit', 'V', 'maksaa', 'betale', 'pay'),
   ]),
   ('Puhuminen', 'Å snakke', 'Talking', [
     ('hupmat', 'V', 'puhua', 'snakke', 'speak'), ('dadjat', 'V', 'sanoa', 'si', 'say'), ('jearrat', 'V', 'kysyä', 'spørre', 'ask'),
     ('vástidit', 'V', 'vastata', 'svare', 'answer'), ('muitalit', 'V', 'kertoa', 'fortelle', 'tell'), ('riŋget', 'V', 'soittaa puhelimella', 'ringe', 'call'),
     ('lávlut', 'V', 'laulaa', 'synge', 'sing'),
   ]),
   ('Aistit ja ajattelu', 'Sanser og tanker', 'Senses and thinking', [
     ('oaidnit', 'V', 'nähdä', 'se', 'see'), ('geahččat', 'V', 'katsoa', 'se på', 'look'), ('gullat', 'V', 'kuulla', 'høre', 'hear'),
     ('guldalit', 'V', 'kuunnella', 'lytte', 'listen'), ('diehtit', 'V', 'tietää', 'vite', 'know'), ('áddet', 'V', 'ymmärtää', 'forstå', 'understand'),
     ('jurddašit', 'V', 'ajatella', 'tenke', 'think'), ('muitit', 'V', 'muistaa', 'huske', 'remember'), ('vajálduhttit', 'V', 'unohtaa', 'glemme', 'forget'),
   ]),
   ('Tekeminen', 'Å gjøre', 'Doing', [
     ('dahkat', 'V', 'tehdä', 'gjøre', 'do'), ('bargat', 'V', 'työskennellä', 'arbeide', 'work'), ('lohkat', 'V', 'lukea', 'lese', 'read'),
     ('čállit', 'V', 'kirjoittaa', 'skrive', 'write'), ('oahppat', 'V', 'oppia', 'lære', 'learn'), ('oahpahit', 'V', 'opettaa', 'undervise', 'teach'),
     ('veahkehit', 'V', 'auttaa', 'hjelpe', 'help'), ('vuordit', 'V', 'odottaa', 'vente', 'wait'), ('ohcat', 'V', 'etsiä', 'leite', 'look for'),
     ('viežžat', 'V', 'hakea', 'hente', 'fetch'), ('gávdnat', 'V', 'löytää', 'finne', 'find'), ('addit', 'V', 'antaa', 'gi', 'give'),
     ('váldit', 'V', 'ottaa', 'ta', 'take'), ('rahpat', 'V', 'avata', 'åpne', 'open'), ('giddet', 'V', 'sulkea', 'lukke', 'close'),
     ('stoahkat', 'V', 'leikkiä', 'leke', 'play'),
   ]),
   ('Tahtominen', 'Å ville', 'Wanting', [
     ('háliidit', 'V', 'haluta', 'ville', 'want'), ('liikot', 'V', 'tykätä', 'like', 'like'), ('ráhkistit', 'V', 'rakastaa', 'elske', 'love'),
   ]),
   ('Voida ja osata', 'Kunne og måtte', 'Can and must', [
     ('sáhttit', 'V', 'voida', 'kunne', 'can'), ('fertet', 'V', 'täytyä', 'måtte', 'must'), ('oažžut', 'V', 'saada', 'få', 'get'),
     ('máhttit', 'V', 'osata', 'beherske', 'know how'), ('dárbbašit', 'V', 'tarvita', 'trenge', 'need'), ('geavahit', 'V', 'käyttää', 'bruke', 'use'),
     ('álgit', 'V', 'alkaa', 'begynne', 'begin'),
   ]),
 ]),
]

HINTS = {}

EX = {}


def words(lst):
    return [w for sec in lst[3] for w in sec[3]]
