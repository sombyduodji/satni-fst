"""Juhlat (1.7.0): Saamelaisten kansallispäivä, Vuoden juhlat ja Perhejuhlat Sanastot-ryhmään Juhlat joulun viereen.
Käyttäjä hyväksyi sanat 28.12.2026. Sana: (saame, sanaluokka, suomi, norja, englanti), kuten joulu.py:ssä.
"""

LISTS = [
 ("kansallispaiva", "star", ('Saamelaisten kansallispäivä', 'Samenes nasjonaldag', 'Sámi National Day'), [
   ('Päivä ja lippu', 'Dagen og flagget', 'The day and the flag', [
     ("sámi álbmotbeaivi", "Phr", "saamelaisten kansallispäivä", "samenes nasjonaldag", "Sámi National Day"),
     ("guovvamánnu", "N", "helmikuu", "februar", "February"),
     ("sámi leavga", "Phr", "Saamen lippu", "det samiske flagget", "Sámi flag"),
     ("leavgabeaivi", "N", "liputuspäivä", "flaggdag", "flag day"),
     ("leavgastággu", "N", "lipputanko", "flaggstang", "flagpole"),
     ("Lihkku beivviin!", "Phr", "Hyvää juhlapäivää!", "Gratulerer med dagen!", "Happy celebration day!")]),
   ('Juhlan vietto', 'Feiringen', 'Celebrating', [
     ("ávvudit", "V", "juhlia", "feire", "celebrate"),
     ("lávlut", "V", "laulaa", "synge", "sing"),
     ("Sámi soga lávlla", "Phr", "Saamen suvun laulu, saamelaisten kansallislaulu", "Samefolkets sang", "Song of the Sámi People, the national anthem"),
     ("luohti", "N", "joiku", "joik", "yoik"),
     ("sárdni", "N", "puhe", "tale", "speech"),
     ("gákti", "N", "saamenpuku", "kofte", "Sámi dress"),
     ("risku", "N", "risku", "sølje", "Sámi brooch"),
     ("boagán", "N", "vyö, saamenpuvun vyö", "belte, koftebelte", "belt, belt of the Sámi dress")])]),
 ("vuodenjuhlat", "star", ('Vuoden juhlat', 'Årets høytider', 'Celebrations of the year'), [
   ('Talvi ja kevät', 'Vinter og vår', 'Winter and spring', [
     ("ođđajagiruohtta", "N", "uudenvuodenaatto", "nyttårsaften", "New Year's Eve"),
     ("ođđajahki", "N", "uusivuosi", "nyttår", "New Year"),
     ("Márjjábeaivi", "N", "Marianpäivä", "Marias budskapsdag", "St Mary's Day"),
     ("fástoláskkáš", "N", "laskiainen", "fastelavn", "Shrovetide"),
     ("beassážat", "N", "pääsiäinen", "påske", "Easter"),
     ("válborbeaivi", "N", "vappupäivä", "1. mai", "May Day"),
     ("etniidbeaivi", "N", "äitienpäivä", "morsdag", "Mother's Day"),
     ("hellodagat", "N", "helluntai", "pinse", "Pentecost")]),
   ('Juhannus', 'Sankthans', 'Midsummer', [
     ("mihcamárruohtta", "N", "juhannusaatto", "sankthansaften", "Midsummer Eve"),
     ("mihcamárat", "N", "juhannus", "sankthans", "midsummer"),
     ("gaskaijabeaivváš", "N", "keskiyön aurinko", "midnattssol", "midnight sun")]),
   ('Syksy', 'Høst', 'Autumn', [
     ("hállemas", "N", "pyhäinpäivä", "allehelgensdag", "All Saints' Day"),
     ("áhčiidbeaivi", "N", "isänpäivä", "farsdag", "Father's Day"),
     ("iehčanasvuođabeaivi", "N", "itsenäisyyspäivä", "selvstendighetsdag", "Independence Day")])]),
 ("perhejuhlat", "star", ('Perhejuhlat', 'Familiefester', 'Family celebrations'), [
   ('Syntymäpäivä', 'Fødselsdag', 'Birthday', [
     ("riegádanbeaivi", "N", "syntymäpäivä", "fødselsdag", "birthday"),
     ("riegádanbeaiskeaŋka", "N", "syntymäpäivälahja", "fødselsdagsgave", "birthday present"),
     ("nammabeaivi", "N", "nimipäivä", "navnedag", "name day"),
     ("gáhkku", "N", "kakku", "kake", "cake"),
     ("guossi", "N", "vieras", "gjest", "guest"),
     ("Ollu lihkku!", "Phr", "Paljon onnea!", "Gratulerer!", "Congratulations!")]),
   ('Kaste ja rippijuhla', 'Dåp og konfirmasjon', 'Christening and confirmation', [
     ("gásta", "N", "kaste", "dåp", "christening"),
     ("rihppaskuvla", "N", "rippikoulu", "konfirmasjonsskole", "confirmation classes"),
     ("konfirmašuvdna", "N", "konfirmaatio, rippijuhla", "konfirmasjon", "confirmation")]),
   ('Häät', 'Bryllup', 'Wedding', [
     ("heajat", "N", "häät", "bryllup", "wedding"),
     ("moarsi", "N", "morsian", "brud", "bride"),
     ("irgi", "N", "sulhanen", "brudgom", "bridegroom"),
     ("náittosbárra", "N", "hääpari, aviopari", "brudepar, ektepar", "married couple, bridal couple"),
     ("náitalit", "V", "mennä naimisiin", "gifte seg", "get married"),
     ("headjabeaivi", "N", "hääpäivä", "bryllupsdag", "wedding day"),
     ("vihaheapmi", "N", "vihkiminen", "vielse", "marriage ceremony"),
     ("suorpmas", "N", "sormus", "ring", "ring"),
     ("headjaguossi", "N", "häävieras", "bryllupsgjest", "wedding guest")])]),
]


def words(lst):
    return [w for sec in lst[3] for w in sec[3]]
