/* Service worker: sovellus ja sanakirja toimivat ilman verkkoyhteyttä ensimmäisen käynnin jälkeen.
   Kun tiedostoja päivitetään, kasvata VERSION, jolloin selaimet hakevat uudet tiedostot. */
const VERSION = "satni-v1504-b2dc6afb4857";  // v1504: palautus, joka ei mahdu, jättää kaiken ennalleen (B170-401); väärä sanakirjatiedosto ei jää talteen (B170-409); v1503: herätä = boktit, Did he leave me? = -go, save/trust menneessä ilman sulkuja, hit/leave kaikissa muodoissa (B170-393–412); v1500: 1.6.7: 1.7.0:n lausekääntäjä (B170-362, -365, -368 ja muut), Tarkista, Árvit keskiyön yli, äänten palautus; v1499: omien tietojen kopio: numero ja summa, uudempi voittaa (B170-168, -169); v1498: bor = orru; v1497: telling stories; v1495: 1.6.6: omat tiedot turvassa täydellä tallennustilalla, lausekorjaukset, haku, suuri teksti; v1494: omistusliite vahvaan vartaloon ilman px-tiedostoa: äitini, kattoni (B170-098); v1490: kuvan sanat ja lause käännöskielen muodoissa, vaikka sovellus on toisella kielellä (B170-097); v1482: 1.6.5: kaksi välilehteä, iežan, kuvan lause muulle kielelle, lataus odottaa rajoitusta, pelien vaihtoehdot, B170-079–088 ja 095; v1472: haku nb: ilman saamen kirjaimia kirjoitettu saamen sana ennen norjan päätteen poistoa (manna = mánná, B170-078); v1470: 1.6.4: haun ensimmäinen osuma, nopea Enter, englannin pronominit, haku ilman saamen kirjaimia, kääntäjä saameen, "constructor", ei äänihakuja ilman verkkoa. v1417: testipalvelimen nimi pois koodista (SATNI_LOCAL_AUDIO, käyttäjä 25.12.); v1412: oman kielen harjoitusäänet tallentaa vain sw.js (päivityksen jälkeinen jumi, 25.12.); v1409: vahvistamattomat englannin- ja suomennokset pois sanakirjasta, merkityt ehdotukset takaisin (käyttäjä 25.12.); v1408: käskyt lauseen keskellä (Kom hit, men ikke løp = ale viega; go to sleep = mana), og snakker ikke = ja eai hála, eivätkä/äläkä, Be careful; v1405: Lause: If you are tired, do not drive = ale vuoje; så vi ikke så noe = eat oaidnán (25.12.); v1404: englannin käsky Do not go out! = Ale mana olggos! (ennen "Ale jáddat!"); v1403: 1.6.3: 1.6.2:n jälkeen löydetyt virheet korjattu (lauseiden kielto, verkkokatko, haku, kuva, englannin puutteet) (25.12.)
// v1362: 1.6.2: Kuva ei jumita suomenkielisellä kuvalla (B170-004), Árvitin pysäytetty lomake ei kaada (24.12.)
// v1354: Tietoja-sivun tietosuojaosaan Safe Browsing -kappale ja linkki tietosuojasivulle (käyttäjä 23.12.)
// v1353: swBlob odottaa avainlistan, kun tarkka osoite ei löydä ladatun tason sanaa (vanhalla osoitteella ladatut leikkeet)
// v1352: swBlob hakee ladatun saamen sanaäänen tarkalla osoitteella odottamatta koko välimuistin avainlistaa (käyttäjä 22.12.)
// v1351: ladattujen sanaäänien avaimet luetaan taustalla käynnistyksen jälkeen
// v1350: Divvunin puhepalvelulle 15 s aikakatkaisu ja oma viesti (käyttäjä 21.12.)
// v1349: asetusalasivun pitkä yksisanainen otsikko pienennetään myös leveyden mukaan
// v1348: saamen sanaäänten 35 000 -tason kokoarvio
// v1347: asetusalasivun otsikko sovitetaan Takaisin-painikkeen näyttämisen jälkeen
// v1346: asetusalasivun otsikko mitataan ilman line-clampia (suuri fonttikoko)
// v1345: pienet korjaukset (yksikkö 1 äänite, suuri fonttikoko, lukuvirheen viesti, Top-tason kokoarvio)
// v1344: äänipakettien päivitystarkistus palaa heti, kun selain on offline-tilassa
// v1343: lisenssit: AndroidX WebKit (Android-sovelluksen verkkorajaus)
// v1342: tyhjä äänitiedosto: viesti heti ilman palautusikkunaa
// v1341: Máhtte/Sunná Tarkista päivitykset ilman verkkoa kertoo sen, vaikka luettelo olisi jo muistissa
// v1340: "Laitteella ei ole ladattuja ääniä" taas oikein äänten tallennuksessa (d2e9dda4 käytti samaa avainta)
// v1339: viestit: liian suuri tai lukukelvoton avattu tiedosto (työpöytä, Android), tyhjä äänitiedosto, äänten palautuksen tallennusvirhe käännettynä; saamen tason koko-arvio ilman luetteloa
// v1338: suurin fonttikoko Androidissa: äänten nimet eivät katkea (--tz), peliasetusten kielipainike rivittyy
// v1337: varmuuskopion Korvaa-palautus pitää omat listat 200 listan ja 500 sanan rajoissa
// v1336: saamen sanaäänten luetteloa ei haeta Asetukset → Ääni -sivun avaamisesta (ei verkkokutsuja ilman pyyntöä)
// v1335: varmuuskopion yhdistäminen pysyy 200 listassa ja 500 sanassa listaa kohden; ilmoitus, jos jotain jäi pois
// v1334: saamen Tarkista päivitykset ilman verkkoa kertoo sen (ei "Ajan tasalla"); varmuuskopion palautus perutaan kokonaan, jos tila loppuu (käännetty viesti); työpöytä: rikkinäinen .satnibackup ja liian suuri tiedosto saavat viestin
// v1333: omat listat haetaan sanakirjasta 400 sanan erinä (200 × 500 sanaa jäädytti Android-käynnistyksen minuuteiksi); suurin fonttikoko: äänten nimet ja kielivalitsin
// v1332: saamen sanaäänten Top 30 000 näkyy heti (luettelo haetaan taustalla) ja koko-arvio luettelon todellisista koista (168 -> 197 Mt)
// v1331: sovelluksen oma suurin varmuuskopio (200 listaa × 500 sanaa, ~8 milj. merkkiä) palautuu: rajat 16 milj. / 8 milj. (web), 20 Mt (Android, työpöytä)
// v1330: isot sanaäänivälimuistit 16 osaan (Chromen Cache.keys() "Operation too large" yli ~19 000 leikkeellä: ladatut äänet eivät soineet, saame Divvunilta, offline ei toiminut); offline-haku ensin sovelluksen välimuisteista
// v1329: puhelimen näppäimistö sulkeutuu taas haun Enterin jälkeen (beta.8-puhelintesti, regressio 1.5.2:sta)
// v1328: saamen sanaäänten tasot s/words.json:sta kaikissa versioissa (Top 30 000 sovelluksiin, käyttäjä 19.12.); oman listan uusintapainikkeen määrä
// v1327: oman listan saamen äänten lataus lopettaa offline-tilassa tai 3 peräkkäisen virheen jälkeen (sovellustesti dev.125, B1)
// v1326: NOTICES.txt: pelien ja kellon saamenkieliset äänet Biret, Máhtte ja Sunná (Windows-testi dev.125, 3e)
// v1325: Lause alkaa uudella käynnistyksellä tyhjänä, "Palauta edellinen lause" fi/nb/en; ×-tyhjennyksen voi palauttaa (käyttäjä 19.12.)
// v1324: kirjoitusvirhelista esiladataan kielen vaihdon jälkeen, ilmoitus-elementti luodaan uudelleen jos se katosi ikkunan mukana, DEV-äänien isäntä tarkka nimi (yötestin kovennukset 19.12.)
// v1323: keydown ilman key-arvoa (Chromen automaattinen täyttö, synteettiset tapahtumat) ei kaada hakusivun kirjoitusohjausta (yötesti 19.12.)
// v1322: sanaäänten lataus lopettaa ilman verkkoa (24 peräkkäistä virhettä tai offline) kuten äänipaketit (yötesti 19.12.)
// v1321: pelivalikon laatat osion omassa järjestyksessä kuten Sanastoissa (Marjat Ruoan jälkeen; Luonto alkaa Säästä kuten Sanastoissa)
// v1320: kirjoituspeli ei anna pisteitä väärän yrityksen jälkeen (sama sääntö kuin valintapelissä), ajastetun pelin sääntöteksti fi/nb/en
// v1319: käyttäjän päätökset 18.12. (Motorola/OnePlus): kesken jääneen pelin uudelleenaloitus nimeää ja aloittaa pelin, kellonajat eivät ole sanoja, Marjat ruoan luona, boadatgo ja norjan mana, perusmuodon selite, harjoitus pysyy tauolla Seuraavalla, Lause piilottaa väärän suunnan käännöksen, ei pistettä väärän yrityksen jälkeen
// v1318: Motorola/OnePlus 18.12.: Lauseen kielivihje pois tyhjennettäessä, listan yhdistäminen kertoo mitä mahtuu, vieraan linkin jako kertoo, äänipaketin koko sama tekstissä ja napissa, nb Øving
// v1317: työpöytätesti dev.113 (G8): Esc pelin "Katso sanasto" -listasta palaa pelin tulokseen eikä etusivulle
// v1316: puhelintesti dev.113: harjoitus Máhtten/Sunnán äänellä soittaa valitun äänen (CSP connect-src blob:), pelivalikon äänikytkin koskee valittua pelitapaa
// v1315: kellon ja pelien palauteäänet myös Máhtten ja Sunnán äänellä (kello-*-sme-<ääni>, kello-q-<ääni>, kello/aika/kysy-*-ok|no-<ääni>), esilatauslistassa
// v1314: pelikohtainen mykistys, kello ja palaute valitulla äänellä (Biret varalla), jaetun listan yhdistämistarjous, näppäinkohdistus ei putoa sivulle, englanninkielinen haku suomen näkymässä, äänten tallennuksen peruutus ja poiston edistyminen, harjoitus Máhtte/Sunná natiivisoittimella
// v1313: alapalkin napautus ei katoa haun jälkeen (Firefox), Enter siirtää kohdistuksen muodon kuplaan, lataamaton ääni avaa vain latausikkunan, Sanastojen kuuntelu ilman verkkoa
// v1312: puhelinten äänitesti 18.12.: näkymän vaihto pysäyttää äänen, kuuntelupeli toisella äänellä ilman verkkoa, äänipaketin lataus lopettaa heti verkon kadottua
// v1311: äänitesti 18.12.: äänet eivät soi päällekkäin eivätkä jatku näkymästä poistuttua; saamen sanaäänten latausvirhe näkyy
// v1310: Windows-testi 18.12.: sanaäänten latausvirhe näkyy, kohdistus Kerrattaviin, pelin ruudunlukija
// v1309: AppImage-testi 18.12.: Esc listan pelistä listaan, Čálen toistuva Enter, muodon kuplan Tab
// v1308: puhelintesti 18.12.: Kerrattavien sanojen tuplanapautus soittaa kerran; harjoituslinkin selitys
// v1307: käyttäjä 18.12.: linkin viesti ei peity, pelilinkin otsikko ja Peruuta, yksi ikkuna ensimmäiseen listaan
// v1306: puhelintesti 18.12.: Muitte ei jää jumiin palatessa, Kerrattavien sanakortin Takaisin palaa listaan
// v1305: käyttäjä 18.12.: muodon kupla näppäimistöllä, haku ilman osumia valitsee tekstin, kerrattavat sanat kuunneltavissa ja harjoiteltavissa, Muitte pienempi ruudukko, pitkät muodot rivittyvät kapealla; täyteen listaan ei tarjota lisäystä
// v1304: pelin ja harjoituksen linkki: puuttuvat sanat samannimiseen omaan listaan tai suoraan peliin omalla listalla, ei toista kopiota (käyttäjä 18.12.)
// v1303: Windows-testi 18.12.: Harjoitus kohdistaa itseensä eikä piilossa olevaan hakukenttään; ladatut sanaäänet näkyvät ennen luettelon hakua; Tarkista päivitykset kertoo, jos verkkoa ei ole
// v1302: AppImage-uusintatesti 18.12.: Lataa siirtää kohdistuksen Peruuta-painikkeeseen, Peruuta ei pudota kohdistusta, Asetusten alasivut kohdistavat Takaisin-painikkeeseen ja paluu sivun painikkeeseen
// v1301: AppImage-testi 18.12.: Tab pysyy Harjoituksessa; tuplaklikkaus ei sulje juuri avattua ikkunaa; kohdistus säilyy ääniasetuksissa, jakoikkunassa ja Kieliopin sulkiessa; "1 elämä jäljellä"; Sanastojen sanat eivät valitu missään asettelussa
// v1300: taulukon käännökset, ääntämykset ja sijojen nimet eivät valitu pitkällä painalluksella; näkymän vaihto poistaa tekstivalinnan (puhelintesti 18.12.)
// v1299: puhelintesti 18.12.: taulukon muodon pitkä painallus ei valitse tekstiä, kosketuksella ei jää hover-korostusta (alapalkki, muodot), Lisää listaan ei ole kytkin ruudunlukijalle (tila nimessä); APK: englannin sanaparit natiivisti
// v1298: QoL: Harjoituksen kirjanmerkki oletuksena päällä (käyttäjä 18.12.), Muitte ja Vállje/Guldal pysyvät näppäimistöllä pelattavina, pelit kertovat ruudunlukijalle oikein/väärin, Sanastojen sanat näppäimistöllä, Lauseen valittu saamen sana korostettu, ohjeen painikenimet, englannin "to review"; kirjoitus hakusivulla vie hakukenttään, osumaton haku jättää kohdistuksen kenttään; Lisää listaan näyttää, onko sana jo listalla; taulukon muodot näppäimistöllä; ikkunoilla nimi ruudunlukijalle; ✕ ei osu otsikkoon; v1297: kirjoitusvirhe-ehdotusten sanalistat ladataan taustalla (ensimmäinen osumaton haku ei jumita); Android 7–9 -ilmoitus neuvoo päivittämään Chromen tai WebViewn; v1296: varmuuskopion palautus latautuu aina uudelleen; työpöydän toinen saman päivän tallennus näyttää ilmoituksen; v1295: työpöytäversiossa Jaa tulos kopioi, Liitä-painike pois (Ctrl+V), tallennuksen peruminen ei näytä ”tallennettu”; valikon näppäimistökohdistus; Árvit-ohjeteksti; v1294: Harjoittelun Jatka ei ala alusta kertausajon jälkeen; v1293: v1293: osumaton suomen/norjan haku ei jumita (kirjainmuunnelmat yhdellä esikyselyllä); jaettu sana enintään 100 merkkiä; v1292: v1292: jaettu harjoituslinkki jo auki olevassa välilehdessä ei sulkeudu heti; v1291: v1291: Merkitykset-välilehden nimi vaihtuu kielen mukana; palautuksen ”myöhemmin”-ilmoitus oikealla asetussivun nimellä; v1290: v1290: käyttöohje 1.6.0:aan (Lause englanniksi, uudet toiminnot, äänet varmuuskopiossa) fi/nb/en; v1289: vielä 20 harjoituskorttia sai englannin (käyttäjän kuuntelu 17.12.); v1288: verkkoversion Takaisin sulkee pinotuista ikkunoista vain päällimmäisen; v1287: 110 harjoituskorttia sai englannin (käyttäjän kuuntelemat otot 17.12.); v1286: verkkoversion Takaisin kesken harjoituksen palaa ensin harjoitusvalintaan
// Sanastojen äänet: sanat ja lauseet kolmella äänellä hakemistosta (audio/s/index.json); tervehdysten keskustelu poistettu 07.12.
const AUDIO = [];
// Minipelin palauteäänet (Biret): viikonpäivät, vuodenajat ja kuukaudet, oikein ja väärin
for (let i = 0; i < 27; i++) AUDIO.push(`audio/peli/aika-${i}-ok.ogg`, `audio/peli/aika-${i}-no.ogg`);
for (let i = 0; i < 11; i++) AUDIO.push(`audio/peli/kysy-${i}-ok.ogg`, `audio/peli/kysy-${i}-no.ogg`);
// Kello (kello.py): 144 aikaa, pelin palaute ja kuunteluharjoitus (Biret ja Harri), Biretin kysymys
AUDIO.push("audio/peli/kello-q.ogg");
for (let i = 0; i < 144; i++) AUDIO.push(`audio/peli/kello-${i}-ok.ogg`, `audio/peli/kello-${i}-no.ogg`, `audio/w/kello-${i}-sme.ogg`);  // -fi|nb|en: audioList
for (const v of ["mahtte", "sunna"]) {  // Máhtten ja Sunnán versiot (Biret varalla, jos tiedosto puuttuu)
  AUDIO.push(`audio/peli/kello-q-${v}.ogg`);
  for (let i = 0; i < 27; i++) AUDIO.push(`audio/peli/aika-${i}-ok-${v}.ogg`, `audio/peli/aika-${i}-no-${v}.ogg`);
  for (let i = 0; i < 11; i++) AUDIO.push(`audio/peli/kysy-${i}-ok-${v}.ogg`, `audio/peli/kysy-${i}-no-${v}.ogg`);
  for (let i = 0; i < 144; i++) AUDIO.push(`audio/peli/kello-${i}-ok-${v}.ogg`, `audio/peli/kello-${i}-no-${v}.ogg`, `audio/w/kello-${i}-sme-${v}.ogg`);
}
const APP_SHELL = [
  "./", "index.html", "boot.js", "styles.css", "i18n.js", "app.js", "lauseet.js", "lauseet-nb.js", "lauseet-nb-forms.json", "lauseet-en.js", "lauseet-tagi.js", "lauseet-tagi.json", "lauseet-muoto.js", "lauseet-nob.js", "lauseet-se.js", "sanastot.js", "harjoitus.js", "audio/w/harjoitus.json", "audio/s/index.json", "data/sanastot.json", "minipeli.js", "peli2.js", "arvadus.json", "arvit-smn.json", "tarkistettavat.js", "puuttuvat.js", "kielioppi-aste.js", "kielioppi-i18n.js", "kielioppi.js", "aloitus.js", "qr.js", "omat.js", "varmuuskopio.js", "ohje-data.js", "ohje.js", "aanipaketit.js", "data/minipeli.json", "data/kello.json", "manifest.webmanifest",
  "vendor/sql-wasm.js", "vendor/sql-wasm.wasm", "vendor/jsQR.js",
  "icons/icon-192.png", "icons/icon-512.png", "icons/maskable-512.png", "icons/coffee.svg", "icons/logo-hattu.svg", "icons/play/fi.png", "icons/play/no.png", "icons/play/en.png",
  "voices/biret.wav", "voices/mahtte.wav", "voices/sunna.wav",  // äänivalinnan näytteet
  "licenses/NOTICES.txt", "licenses/GPL-3.0.txt", "licenses/LGPL-3.0.txt", "licenses/LGPL-2.1.txt", "licenses/CC-BY-4.0.txt", "licenses/CC-BY-3.0.txt",  // Lisenssit
  "licenses/MPL-2.0.txt", "licenses/Apache-2.0.txt", "licenses/CC-BY-SA-4.0.txt", "vendor/LICENSE-sql.js.txt",
];
const DATA = "data/satni-web.db.gz";
// Sanakirjalla on oma välimuistinsa, jottei noin 55 Mt ladata uudelleen joka sovelluspäivityksessä.
// Kasvata numeroa, kun tietokannan sisältö tai rakenne muuttuu (v2: käännökset kielittäin, v3: käänteiset sanakirjat,
// v5: astevaihtelun korjaus, dilli ll ~ l, v6: taivutusluokat,
// v7: muiden saamenkielten käännöksiä lisää ja suomennosehdotukset, v8: espanja, v9: haku ilman sulkeissa olevia tarkenteita,
// v10: Tarkoititko-hakusanat muille kielille, v11: englantia Wiktionarysta)
const DATA_CACHE = "satni-data-v120-0e9dff068c09";  // v120: v119:n vahvistamattomat käännökset (omat_sanat 25.12.) pois; v119: omat_sanat, njoazebut/johtileappot, eng_forms; v118: eng_forms (englannin taivutusmuodot, Wiktionary), noin 250 yleistä sanaa englanniksi (omat_sanat, korjaukset), 13 ilmausta norjaksi, norjan järjestysluvut yli 20; v117: ráidu = raito, rivi; sarja, mánáidráidu = lastensarja, prográmmaráidu = ohjelmasarja, báhtaranlatnja = pakohuone (käyttäjä 24.12., myös norjaksi ja englanniksi; tunnisteet ennallaan); v116: norjan paikannimikorjaukset (korjaukset.tsv 12.12., 13.12.); v115: -vuohta-johdokset, norjan muodot, podcast pois (12.12.; DEV/BETA-julkaisu lisää nyt sisällön tiivisteen); v114: espanjan tyylimerkinnät (20 sanaa, käyttäjä 11.12.); v113: girji englanniksi book ensin (korjaukset.tsv, käyttäjä 11.12.); v112: joulusanat (79 omaa sanaa: rosolla, rušpelođá, juovlaliegga …), täysi tuonti 09.12. (tunnisteet vaihtuivat); v111: norjannosehdotuksiin opus-mt-fi-no (283 sanaa);  v110: norjannosehdotukset myös kahden reitin (219 sanaa, kokeellisella kytkimellä kuten suomessa);  v109: 1.4.0-tuonnin uudet tunnisteet (dassá go siirsi 59 330 sanaa): omistusliitedata numeroitu uudelleen (px_remap.py); Koti- ja Ruoka-sanat ja friend-vastaukset; v108: oahpahusdepartemeanta = opetusministeriö, láttegiella = suomen kieli, suomi; v107: viessu = house (termikorjaukset EXTRA_TRANS); v106: 124 suomennosta Auta käännöksissä -vastauksista (auta_vastaukset.tsv); v105: lapinpuku ja lapintakki -> saamenpuku (gákti, gávttehas ja 8 lapintakki-sanaa, esimerkit, haku säilyy vanhoilla sanoilla); v104: lyhyet puhekieliset rinnakkaismuodot (allegro: girjje, beaivve); v103: pronominien muotohakusanat (form_of), maid-huudahduksen merkitys; v102: mii: akkusatiivi myös man (+Known); v101: koltan epävarmat sanat (???) ja xxx-ehdotukset pois; v100: missing_minor (inarin- ja koltansaamesta puuttuvat); v99: čáihni = tikka, pisama; v98: rinnakkaismuodoista yleisin ensin (muotojarjestys.py); v97: viiden käyttäjän suomennoksen rinnakkaismuodot; v96: 23 käyttäjän suomennosta; v95: 16 käyttäjän suomennosta; v94: luulajansaamen 7 pohjoissaamenkielistä pois; v93: tervehdysten suomennokset; v92: fin_forms +223 verbiä, vaihtuneet esimerkit oikein päin, sme_cmp kiinteä järjestys; v91: koltansaamen johdostunnisteet (Der/NomAct ym.) pois sanoista ja kuvista; v90: missing_tr + missing_hint (puuttuvat.py, puuttuvat_vihjeet.py: SIKOR-yleisyys, esimerkkilauseet, tarkistamattomat ehdotukset); v89: monisanaiset ilmaukset (SIKOR 45, äidinkielinen tarkistaja: 34 korjattu, 12 uutta); v88: käyttäjän ilmoitukset: vuođđobuvttadeapmi = alkutuotanto, biebmobuvttadeapmi = ruoantuotanto, skábmadeaivvadeapmi = kaamostapaaminen, goatnil + akanvirta; v87: lulli = etelä, etelä-, eteläinen; v86: englannin tavallinen nimi ennen latinaa (fox (Canis vulpes)), álbmot N = people, liisen ≈ leasing; v85: leahkit freq 0, eteläsaamen väärät parit pois (leat = årrodh), saksan perussanat käsin (don = du); v84: termikorjaukset (Lapp -> Sámi, 152 riviä), sápmelaš A = saamelainen, viikonpäivä + eahket/eahkes/iđit/iđđes/idja (omat_sanat); v83: ovddit beaivi = toissapäivänä, ruhta = money, vuoi = oh, alas, fertet-selitteen kirjoitusvirhe; v82: norjannosehdotukset (nob_mt, 3+ reittiä, 28 sanaa); v81: tekstin kirjoitusasut (sme_variant); v78: paikannimien suomennokset osista (name_fin: Ohcejohnjálbmi ≈ Utsjoensuu, 53 maastonimeä); v77: omistusliitemuodot satni-px.db.gz (1.3.0; 4,9 milj. muotoa, suomennokset, yhdysmerkilliset yhdyssanat loppuosan mukaan); v76: saman sanan kirjoitusasut yhdeksi kortiksi (kirjoitusasut.tsv: tomáhta / tomáhtta, addes / addeš, čáhppesvielgat); v75: avoimet sulkeet (dulbestit, ahkejoavku); v74: alkuosasta kopioidut yhdyssanojen suomennokset korjattu (mielamielbargu, váimmoguovdobiebmu …); v73: saamen esimerkkien kirjoitusvirheet (olmmoš, prošeakta, čuohti …); v72: espanjan ja englannin kirjoitusvirheet; v71: suomen taivutuksen Voikko-korjaukset (veljien, täydenkuun, hyväksyntöjen, seisova); v70: kieliajo 28.11: kaksoiskappaleet (merkitykset, käännökset, kirjoitusvirheelliset sanat), yhdyssanojen väärät alkuosamuodot pois, seistä = seisoo, norjan ubøy-substantiivit, englannin ja esimerkkien korjaukset; v69: nob_forms: AdjN-merkintä (den voksne), ei vok+sen-jakoja; v68: 327 yhdyssanaa ja 39 norjannosta rinnakkaisteksteistä, guovtteolbmobeavdi (omat_sanat), Olla: leat -sanasto; v67: fin_forms +1 353 sanaa (eri sanaluokka, yhdyssanan loppuosa, Voikko vahvistaa), sme_extra Geahtes + intransitiivipassiivi, cmp_fin ryhmä D (98, rinnakkaistekstit); v66: sme_dominant pronominit (mis = mii "meillä", sis, su, sutnje, dan, dása; 359 sanaa); v65: sikor_freq, sme_dominant (korpuksen lukutapa, 353 sanaa: garra = kova, buorit = hyvät), giella = kieli ensin; v64: vertailuasteet sijoittain (kauneimpia), -minen ja 2. infinitiivi, sme_extra (omistusliitteet, passiivi, teonnimi, -goahtit); v63: alkumuodot: perusmuoto vain toisen sanan muotona pois (sreaŋga), saman sanan pidetään (loahppa); v61: saamen yhdyssanojen alkumuodot analysaattorilla tarkistettuina (29 239 -> 71 645); v58: saksan ja koltan haun indeksit, suomennosehdotusten tasapelit aakkosjärjestyksessä; v57: englannin, suomen, espanjan ja saksan konekäännökset (eng_mt, fin_mt, spa_mt, deu_mt); v56: ryhmä A tarkistettu, 24 pois; v55: yhdyssanojen suomennokset + ryhmä B; v54: yhdyssanojen suomennokset + ryhmä C; v53: yhdyssanojen tarkistetut suomennokset (cmp_fin); v52: suomen sanojen yleisyys vain Voikon hyväksymille; v51: johdokset (der_base, der_fin: váralašvuohta ≈ vaarallisuus); v50: suomen yleiset sanat yhdyssanojen käännökseen; v49: norjan sanaparit (satni-nob-ngram.db.gz); v48: suomen sanojen yleisyys (fin_unigram); v47: suomen sanaparit (satni-fin-ngram.db.gz, Leipzig CC BY); v46: inari ja koltta omiin tiedostoihinsa; v45: koltansaame kuviin (sms_words, sms_forms, sms_cmp); v44: inarin partitiivi, passiivi, vertailumuodot, teonnimi; v43: inarinsaame kuviin (smn_words, smn_forms, smn_cmp); v42: sme_cmp (saamen yhdysmuodot); v41: fin_cmp (suomen yhdyssanojen alkuosat); v40: fin_also

// Onko vastaus oikea tietokanta (gzip tai SQLite): kirjautumis- tai virhesivu jäi muuten välimuistiin ja sovellus jumiin
// joka käynnistyksessä (B170-409). Ensimmäinen pala riittää; sivu tarkistaa puretun sisällön (app.js, dbBytesOk)
async function isData(response) {
  if (!response.ok) return false;
  const peek = response.clone().body?.getReader(), v = (await peek?.read())?.value;
  peek?.cancel().catch(() => {});
  return !!v && (v[0] === 0x1f && v[1] === 0x8b || v[0] === 0x53 && v[1] === 0x51);
}

self.addEventListener("install", (event) => {
  // cache: "reload": sovelluksen tiedostot verkosta eikä selaimen HTTP-välimuistista (muuten vanha app.js voisi jäädä);
  // äänilistat saavat tulla HTTP-välimuistista, ne muuttuvat harvoin ja ovat isoja
  const fresh = (f) => new Request(f, { cache: "reload" });
  // Äänet eivät enää asennuksessa (09.12.: ensiasennus latasi ~17 800 ääntä ennen kuin service worker alkoi palvella sivua,
  // ja sanakirjan omat tiedostot jonottivat): sivu pyytää ne viestillä "sync-audio", kun sanakirja on auki (app.js)
  // DEVin ja BETAn versiotiedosto (satni-channel.js; deploy.sh ja julkaise_beta_web.sh lisäävät sen, vakaassa sitä ei ole):
  // mukaan, jos on (verkkotesti 17.12.: ensikäynnin jälkeen ilman verkkoa DEV/BETA-merkki puuttui ja konsoliin tuli virhe)
  event.waitUntil(caches.open(VERSION).then((cache) => cache.addAll(APP_SHELL.map(fresh))
    .then(() => cache.add(fresh("satni-channel.js")).catch(() => {}))));
  self.skipWaiting();
});

// Äänet omassa välimuistissaan, joka säilyy päivitysten yli (käyttäjä 2026-12-09; ennen jokainen päivitys latasi ~17 000
// ääntä uudelleen ja hidas puhelin jonotti muita latauksia). audio/manifest.json (audio_manifest.py) kertoo jokaisen
// tiedoston tiivisteen: muuttuneet ja poistetut pois välimuistista, uudet ja muuttuneet ladataan (muuttuneet ohi selaimen
// HTTP-välimuistin). Luettelo tallennetaan välimuistiin vasta, kun kaikki on käyty läpi.
const AUDIO_CACHE = "satni-audio";
// Äänilista: sovelluksen omat äänet (AUDIO), kuunteluharjoituksen sanat ja Sanastojen lauseäänet hakemistoista
// lang = käyttöliittymän kieli: harjoituksen oman kielen puoli vain sillä (25.12.: nb ja en jäivät offline-tilassa ilman ääntä)
async function audioList(lang = "fi") {
  const kello = Array.from({ length: 144 }, (_, i) => `audio/w/kello-${i}-${lang}.ogg`);
  const w = await caches.match("audio/w/harjoitus.json").then((r) => r.json()).then((d) =>
    // Kuunteluharjoituksen sanat (harjoitus.js): tiedostot hakemistosta, suomi ja saame kustakin sanasta (Biret
    // sanastojen äänistä v.biret, 10.12.: ei omaa -sme-tiedostoa)
    d.lists.flatMap((l) => l.rows.flatMap((r, k) => [`audio/w/${l.id}-${k}-${lang}.ogg`, ...(r.v?.biret ? [] : [`audio/w/${l.id}-${k}-sme.ogg`]),
      ...Object.values(r.v || {}).map((x) => x[0]).filter((f) => f.startsWith("audio/w/"))]))).catch(() => []);
  const s = await caches.match("audio/s/index.json").then((r) => r.json()).then((d) =>
    Object.entries(d).flatMap(([v, idx]) => Object.values(idx).map((n) => `audio/s/${v}/${n}.ogg`))).catch(() => []);
  // Omien listojen sanaäänet eivät ole sovelluksessa (käyttäjä 10.12.): ladataan listan rattaasta (omat.js, satni-words)
  return [...AUDIO, ...kello, ...new Set([...w, ...s])];
}
// Sivun omat lataukset ensin: äänten lataus odottaa, kun sivu hakee jotain muuta (sanakirja, sanaparit, Wiktionary)
let pageBusy = 0, audioSync = null, audioSyncLang = null;
const track = (p) => { pageBusy++; return p.finally(() => { pageBusy--; }); };
self.addEventListener("message", (event) => {
  // { type: "sync-audio", lang }; pelkkä "sync-audio" = vanha sivu (suomi). Eri kielen pyyntö odottaa käynnissä olevan loppuun
  const sync = event.data === "sync-audio" ? "fi" : event.data?.type === "sync-audio" ? (["fi", "nb", "en"].includes(event.data.lang) ? event.data.lang : "fi") : null;
  if (sync && !(audioSync && audioSyncLang === sync)) {
    audioSyncLang = sync;
    const run = (audioSync || Promise.resolve()).catch(() => {}).then(() => (audioSyncLang === sync ? audioList(sync).then(syncAudio) : null)).finally(() => { if (audioSync === run) audioSync = null; });
    audioSync = run;
  }
  if (sync) event.waitUntil(audioSync);
  // Ensikäynnillä sanakirja latautui ennen kuin service worker ohjasi sivua, eikä se mennyt välimuistiin (QoL 11.12.:
  // offline toimi vasta toisen käynnin jälkeen): sivu pyytää tallentamaan sen nyt (yleensä selaimen HTTP-välimuistista)
  if (event.data === "cache-data") event.waitUntil(track(caches.open(DATA_CACHE).then(async (c) => { if (!(await c.match(DATA))) { const r = await fetch(DATA); if (await isData(r)) await c.put(DATA, r); } })).then(dropOldData).catch(() => {}));
});
// Vanhan version sanakirja poistetaan vasta, kun uusi on tallessa: muuten seuraava käynnistys ilman verkkoa jäi päivityksen
// jälkeen ilman sanakirjaa (yötesti 26.12.)
const oldData = () => caches.keys().then((keys) => keys.filter((k) => k.startsWith("satni-data-") && k !== DATA_CACHE));
async function dropOldData() {
  if (await (await caches.open(DATA_CACHE)).match(DATA)) await Promise.all((await oldData()).map((k) => caches.delete(k)));
}
const MANIFEST = "audio/manifest.json";
async function syncAudio(files) {
  const ac = await caches.open(AUDIO_CACHE);
  const man = await fetch(new Request(MANIFEST, { cache: "reload" })).then((r) => (r.ok ? r.json() : null)).catch(() => null);
  if (!man) return;  // ei verkkoa: muuten jokainen käynnistys yritti hakea kaikki noin 10 000 ääntä uudelleen (yötesti 26.12.)
  const old = await ac.match(MANIFEST).then((r) => (r ? r.json() : {})).catch(() => ({}));
  const rel = (u) => new URL(u, self.registration.scope).href.slice(self.registration.scope.length);
  if (man) for (const req of await ac.keys()) {
    const p = rel(req.url);
    if (p !== MANIFEST && (!man[p] || (old[p] && old[p] !== man[p]))) await ac.delete(req);
  }
  const todo = [];
  // Vain luettelon tiedostot (yötesti 12.12.: audio/s/index.json listaa myös Máhtten ja Sunnán ladattavat paketit, joita
  // ei ole sovelluksessa 10.12. alkaen: jokainen synkronointi haki ~8 800 olematonta tiedostoa, 404)
  for (const f of files) if (!(man && !man[f]) && !(man && old[f] && old[f] === man[f] && (await ac.match(f)))) todo.push(f);
  let i = 0;
  // Enintään kuusi kerrallaan (08.12.: kaikki rinnakkain katkaisi Firefoxissa samaan aikaan latautuvan sanakirjan)
  const next = async () => { while (i < todo.length) { while (pageBusy > 0) await new Promise((r) => setTimeout(r, 250)); if (i >= todo.length) return; const f = todo[i++]; try { const changed = man && old[f] && old[f] !== man[f]; const r = await fetch(new Request(f, changed ? { cache: "reload" } : {})); if (r.ok) await ac.put(f, r); } catch (e) { /* ohitetaan */ } } };
  await Promise.all(Array.from({ length: 6 }, next));
  if (man) await ac.put(MANIFEST, new Response(JSON.stringify(man), { headers: { "Content-Type": "application/json" } }));
}

self.addEventListener("activate", (event) => {
  // Poistetaan vanhojen versioiden välimuistit (sanakirja ja ääntämiset säilyvät)
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => !k.startsWith("satni-data-") && ![VERSION, DATA_CACHE, AUDIO_CACHE, "satni-tts", "satni-words", "satni-sme-words"].includes(k) && !k.startsWith("satni-voice-") && !/^satni-(sme-)?words~[0-9a-f]$/.test(k)).map((k) => caches.delete(k))))
      .then(dropOldData)
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (event) => {
  const url = new URL(event.request.url);
  if (event.request.method !== "GET" || url.origin !== location.origin) return;
  // DEVin äänipaketit (/satni-audio/, käyttäjä 15.12.): aanipaketit.js tallentaa ne omiin välimuisteihinsa kuten GitHubista
  if (/^\/satni-audio(-sme)?\//.test(url.pathname)) return;  // 17.12.: saamen äänet /satni-audio-sme/

  // Sanakirja ja inarin/koltan kuvasanastot (data/satni-smn.db.gz, satni-sms.db.gz; ladataan vain valittaessa),
  // omistusliitemuodot (satni-px.db.gz, 1.3.0; verkossa vasta kun haku ei muuten löydä)
  if (url.pathname.endsWith(DATA) || /\/data\/satni-(smn|sms|fin-ngram|nob-ngram|eng-ngram|px)\.db\.gz$/.test(url.pathname)) {
    // Sanakirja (~55 Mt): välimuistista, verkosta vain ensimmäisellä kerralla
    let done;
    track(new Promise((r) => { done = r; }));
    event.respondWith(caches.open(DATA_CACHE).then(async (cache) => {
      const cached = await cache.match(event.request);
      if (cached) { done(); return cached; }
      let response, good, err;
      try { response = await fetch(event.request); good = await isData(response); } catch (e) { err = e; }
      if (!good) {  // ei verkkoa tai väärä tiedosto: edellisen version sanakirja, jos se on vielä tallessa
        for (const k of await oldData()) { const r = await (await caches.open(k)).match(event.request); if (r) { done(); return r; } }
        if (err) throw err;
      }
      // Kesken, kunnes koko tiedosto on välimuistissa (vastauksen runko latautuu vielä sen jälkeen)
      if (good) cache.put(event.request, response.clone()).then(dropOldData).catch(() => {}).finally(done); else done();
      return response;
    }).finally(() => setTimeout(done, 60000)).catch((e) => { done(); throw e; }));
    return;
  }

  // Äänet: äänivälimuistista (pysyy päivitysten yli; syncAudio poistaa muuttuneet), muuten verkosta ja talteen
  if (/\/audio\/.+\.(ogg|mp3)$/.test(url.pathname)) {
    // Haku osoitteella ilman kyselyosaa, ei ignoreSearchilla: se käy koko ~10 000 äänen välimuistin läpi (puhelintesti 17.12.:
    // Samsungilla 4,1 s jokaista ääntä kohden, tavallinen haku 0,1 s; Nothingilla rinnakkaiset haut jumittuivat minuuteiksi)
    const key = url.origin + url.pathname;
    event.respondWith(caches.open(AUDIO_CACHE).then(async (cache) => {
      const cached = await cache.match(key);
      if (cached) return cached;
      const response = await fetch(event.request);
      if (response.ok) cache.put(key, response.clone());
      return response;
    }).catch(() => caches.match(key).then((r) => r || Response.error())));
    return;
  }

  // Sovelluksen tiedostot: verkosta, jotta päivitykset näkyvät heti; ilman verkkoa välimuistista
  event.respondWith(
    track(fetch(event.request))
      .then((response) => {
        if (response.ok) {
          const copy = response.clone();
          // Sivun avaus ilman kyselyosaa: jaettu teksti (?text=…, share_target) ei jää laitteen välimuistiin (tietoturvakatsaus 11.12.)
          const key = event.request.mode === "navigate" && new URL(event.request.url).search
            ? (() => { const u = new URL(event.request.url); u.search = ""; return u.href; })() : event.request;
          caches.open(VERSION).then((cache) => cache.put(key, copy));
        }
        return response;
      })
      // index.html vain sivun avaukselle: muuten puuttuva tiedosto (esim. licenses/desktop/files.txt) saisi sivun HTML:n
      // Ilman verkkoa ensin sovelluksen omista välimuisteista (beta.8-äänitesti 19.12.: caches.match kävi läpi myös ladatut
      // sanaäänet, ~147 000 merkintää, ja offline-avaus kesti ~60 s)
      .catch(async () => {
        for (const n of [VERSION, DATA_CACHE, AUDIO_CACHE]) { const r = await (await caches.open(n)).match(event.request, { ignoreSearch: true }); if (r) return r; }
        return event.request.mode === "navigate" ? ((await (await caches.open(VERSION)).match("index.html")) || caches.match("index.html")) : Response.error();
      })
  );
});
