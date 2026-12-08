"""Verbit (käyttäjä 2026-12-05, 1.4.0): 109 yleistä verbiä (42 + 7 lepo- ja liikeverbiä lisätty 07.12. käyttäjän kanssa, ipmirdit jätetty pois áddet-synonyymina; viežžat = hakea ja Voida ja osata -ryhmä lisätty käyttäjän pyynnöstä), puhuttu preesensharjoitus (verbit_prs).

Vain varmat sanat: suomi ja norja sanakirjasta (satni.db, molemmat tarkistettu), Divvunin oikoluku hyväksyy,
SIKOR-korpuksessa vähintään 30 kertaa (lists140/candidates.py, 05.12.). 60 + 42 + 7 = 109 sanaa.
"""

# Lista: (id, kuvake, otsikko fi/nb/en, osiot [(fi, nb, en, [(saame, sanaluokka, suomi, norja, englanti)])])
LISTS = [
 ('verbit', 'run', ('Verbit', 'Verb', 'Verbs'), [
   ('Liikkuminen ja lepo', 'Bevegelse og hvile', 'Moving and resting', [  # nimi 07.12. (käyttäjä): mukana istua, seistä, maata, nukkua, herätä
     ('mannat', 'V', 'mennä', 'gå', 'go'), ('boahtit', 'V', 'tulla', 'komme', 'come'), ('vuolgit', 'V', 'lähteä', 'dra', 'leave'),
     ('vázzit', 'V', 'kävellä', 'spasere', 'walk'), ('viehkat', 'V', 'juosta', 'løpe', 'run'), ('vuodjit', 'V', 'ajaa', 'kjøre', 'drive'),
     ('čohkkát', 'V', 'istua', 'sitte', 'sit'), ('čuožžut', 'V', 'seistä', 'stå', 'stand'), ('veallát', 'V', 'maata', 'ligge', 'lie'),
     ('oađđit', 'V', 'nukkua', 'sove', 'sleep'), ('gohccát', 'V', 'herätä', 'våkne', 'wake up'),
     ('vuoiŋŋastit', 'V', 'levätä', 'hvile', 'rest'), ('nohkkat', 'V', 'nukahtaa', 'sovne', 'fall asleep'), ('čohkkedit', 'V', 'istuutua', 'sette seg', 'sit down'),
     ('čuožžilit', 'V', 'nousta seisomaan', 'reise seg opp', 'stand up'), ('boktit', 'V', 'herättää', 'vekke', 'wake (someone) up'),
     ('njuiket', 'V', 'hypätä', 'hoppe', 'jump'), ('gakcut', 'V', 'kiivetä', 'klatre', 'climb'),
     ('fitnat', 'V', 'käydä', 'ta en tur', 'visit'), ('máhccat', 'V', 'palata', 'vende tilbake', 'return'), ('bisánit', 'V', 'pysähtyä', 'stoppe', 'stop'),
     ('beassat', 'V', 'päästä', 'komme til', 'get to'), ('doalvut', 'V', 'viedä', 'bringe bort', 'take away'), ('buktit', 'V', 'tuoda', 'bringe', 'bring'),
     ('vuodjat', 'V', 'uida', 'svømme', 'swim'), ('čuoigat', 'V', 'hiihtää', 'gå på ski', 'ski'), ('dánsut', 'V', 'tanssia', 'danse', 'dance'),
   ]),
   ('Syöminen ja koti', 'Mat og hjem', 'Food and home', [
     ('borrat', 'V', 'syödä', 'spise', 'eat'), ('juhkat', 'V', 'juoda', 'drikke', 'drink'), ('vuoššat', 'V', 'keittää', 'koke', 'boil'),
     ('bassat', 'V', 'pestä', 'vaske', 'wash'), ('čorget', 'V', 'siivota', 'rydde', 'tidy'), ('oastit', 'V', 'ostaa', 'kjøpe', 'buy'),
     ('máksit', 'V', 'maksaa', 'betale', 'pay'),
     ('ássat', 'V', 'asua', 'bo', 'live'), ('basadit', 'V', 'peseytyä', 'vaske seg', 'wash oneself'), ('gárvodit', 'V', 'pukeutua', 'kle på seg', 'get dressed'),
     ('láibut', 'V', 'leipoa', 'bake brød', 'bake'), ('bidjat', 'V', 'laittaa, panna', 'sette, legge', 'put'),
   ]),
   ('Puhuminen', 'Å snakke', 'Talking', [
     ('hupmat', 'V', 'puhua', 'snakke', 'speak'), ('dadjat', 'V', 'sanoa', 'si', 'say'), ('jearrat', 'V', 'kysyä', 'spørre', 'ask'),
     ('vástidit', 'V', 'vastata', 'svare', 'answer'), ('muitalit', 'V', 'kertoa', 'fortelle', 'tell'), ('riŋget', 'V', 'soittaa puhelimella', 'ringe', 'call'),
     ('lávlut', 'V', 'laulaa', 'synge', 'sing'),
     ('fállat', 'V', 'tarjota', 'tilby', 'offer'), ('čilget', 'V', 'selittää', 'forklare', 'explain'), ('sávvat', 'V', 'toivoa, toivottaa', 'ønske, håpe', 'wish, hope'),
     ('deaivvadit', 'V', 'tavata', 'møtes', 'meet'),
   ]),
   ('Aistit ja ajattelu', 'Sanser og tanker', 'Senses and thinking', [
     ('oaidnit', 'V', 'nähdä', 'se', 'see'), ('geahččat', 'V', 'katsoa', 'se på', 'look'), ('gullat', 'V', 'kuulla', 'høre', 'hear'),
     ('guldalit', 'V', 'kuunnella', 'lytte', 'listen'), ('diehtit', 'V', 'tietää', 'vite', 'know'), ('áddet', 'V', 'ymmärtää', 'forstå', 'understand'),
     ('jurddašit', 'V', 'ajatella', 'tenke', 'think'), ('muitit', 'V', 'muistaa', 'huske', 'remember'), ('vajálduhttit', 'V', 'unohtaa', 'glemme', 'forget'),
     ('dovdat', 'V', 'tuntea', 'kjenne, føle', 'know, feel'), ('ballat', 'V', 'pelätä', 'være redd', 'be afraid'), ('čierrut', 'V', 'itkeä', 'gråte', 'cry'),
     ('boagustit', 'V', 'nauraa', 'le', 'laugh'), ('váibat', 'V', 'väsyä', 'bli trøtt', 'get tired'), ('eallit', 'V', 'elää', 'leve', 'live'),
   ]),
   ('Tekeminen', 'Å gjøre', 'Doing', [
     ('dahkat', 'V', 'tehdä', 'gjøre', 'do'), ('bargat', 'V', 'työskennellä', 'arbeide', 'work'), ('lohkat', 'V', 'lukea', 'lese', 'read'),
     ('čállit', 'V', 'kirjoittaa', 'skrive', 'write'), ('oahppat', 'V', 'oppia', 'lære', 'learn'), ('oahpahit', 'V', 'opettaa', 'undervise', 'teach'),
     ('veahkehit', 'V', 'auttaa', 'hjelpe', 'help'), ('vuordit', 'V', 'odottaa', 'vente', 'wait'), ('ohcat', 'V', 'etsiä', 'leite', 'look for'),
     ('viežžat', 'V', 'hakea', 'hente', 'fetch'), ('gávdnat', 'V', 'löytää', 'finne', 'find'), ('addit', 'V', 'antaa', 'gi', 'give'),
     ('váldit', 'V', 'ottaa', 'ta', 'take'), ('rahpat', 'V', 'avata', 'åpne', 'open'), ('giddet', 'V', 'sulkea', 'lukke', 'close'),
     ('stoahkat', 'V', 'leikkiä', 'leke', 'play'),
     ('ráhkadit', 'V', 'valmistaa', 'lage', 'make'), ('hukset', 'V', 'rakentaa', 'bygge', 'build'), ('duddjot', 'V', 'tehdä käsitöitä', 'gjøre håndarbeid', 'do handicraft'),
     ('goarrut', 'V', 'ommella', 'sy', 'sew'), ('govvet', 'V', 'valokuvata', 'fotografere', 'take photos'), ('čuojahit', 'V', 'soittaa soitinta', 'spille (instrument)', 'play (an instrument)'),
     ('sáddet', 'V', 'lähettää', 'sende', 'send'), ('vuovdit', 'V', 'myydä', 'selge', 'sell'), ('juohkit', 'V', 'jakaa', 'dele', 'share'),
     ('geahččalit', 'V', 'kokeilla', 'prøve', 'try'), ('joatkit', 'V', 'jatkaa', 'fortsette', 'continue'), ('álggahit', 'V', 'aloittaa', 'få i gang', 'start'),
     ('válljet', 'V', 'valita', 'velge', 'choose'), ('vuoitit', 'V', 'voittaa', 'vinne', 'win'), ('massit', 'V', 'menettää', 'miste, tape', 'lose'),
     ('speallat', 'V', 'pelata', 'spille (spill)', 'play (a game)'),
   ]),
   ('Tahtominen', 'Å ville', 'Wanting', [
     ('háliidit', 'V', 'haluta', 'ville', 'want'), ('liikot', 'V', 'tykätä', 'like', 'like'), ('ráhkistit', 'V', 'rakastaa', 'elske', 'love'),
     ('áigut', 'V', 'aikoa', 'skulle', 'intend'), ('lávet', 'V', 'olla tapana', 'pleie', 'usually do'),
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
