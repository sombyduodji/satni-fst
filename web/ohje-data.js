"use strict";
// Käyttöohje ja pikaopas (fi, nb, en): sovelluksen Käyttöohje-näkymä (ohje.js) ja tulostettavat PDF:t (kotisivu, site/opas/)
// tehdään tästä samasta tiedostosta. Merkinnät: {ui:Painike} {b:lihava} {i:kursiivi} {url:osoite} {ic:kuvake} {h:Väliotsikko}
// {ref:osio} = viittaus toiseen kohtaan numerolla, {pdf}/{app} rivin alussa = vain PDF:ssä / vain sovelluksessa.
const OHJE_TEXTS = {
 "fi": {
  "lang": "fi",
  "qs_title": "Pikaopas",
  "man_title": "Käyttöohje",
  "version": "Versio 1.7.0",
  "tagline": "Pohjoissaamen sanakirja, taivutukset, harjoitukset ja pelit",
  "footer": "Sátni FST · maksuton pohjoissaamen sanakirja · satni.somby.fi",
  "toc": "Sisältö",
  "qs": [
   {
    "n": "1",
    "title": "Ota käyttöön",
    "body": [
     "{b:Selaimessa:} {url:satni.somby.fi} – toimii puhelimessa ja tietokoneella. Ensimmäisen latauksen jälkeen myös ilman verkkoa. Voit lisätä sen puhelimen aloitusnäytölle.",
     "{b:Android:} Google Play, hae {i:Sátni FST}.",
     "{b:iPhone:} avaa Safarissa {url:satni.somby.fi/app} → {ui:Jaa} → {ui:Lisää Koti-valikkoon}.",
     "{b:Windows ja Linux:} lataa osoitteesta {url:satni.somby.fi}.",
     "Ensimmäisellä kerralla valitset kielen: suomi, norja tai englanti. Kielen voi vaihtaa myöhemmin asetuksista."
    ]
   },
   {
    "n": "2",
    "title": "Hae sana",
    "body": [
     "Kirjoita hakukenttään saameksi tai suomeksi. Myös taivutetut muodot löytyvät: {i:guliid} → {i:guolli}.",
     "Sanakortissa ovat käännökset, taivutustaulukko ja ääntäminen {ic:spk}. Tähti {ic:star} lisää sanan suosikkeihin."
    ]
   },
   {
    "n": "3",
    "title": "Harjoittele ja pelaa",
    "body": [
     "{ui:Sanastot}: aihepiirien sanalistat, esim. värit, eläimet ja kellonajat.",
     "{ui:Harjoitus}: kuuntele sana ja vastaa mielessäsi tai ääneen.",
     "{ui:Pelit}: valitse, kirjoita, kuuntele tai muista parit. Joka päivä uusi {i:Árvit}-sana-arvoitus."
    ]
   },
   {
    "n": "4",
    "title": "Tee oma lista",
    "body": [
     "Avaa sana ja paina {ic:list} {ui:Lisää listaan}. Valitse lista tai {ui:+ Uusi lista}.",
     "Listasi ovat kohdassa {ui:Sanastot} → {ui:Omat listat}. Siellä {ui:Harjoitus} ja {ui:Pelaa}."
    ]
   },
   {
    "n": "5",
    "title": "Jaa lista, harjoitus tai peli",
    "body": [
     "Avaa oma lista ja paina {ic:share}. Näytä {b:QR-koodi} luokan taululla, {ui:Kopioi linkki}, {ui:Lähetä…} viestinä tai tallenna {ui:Tiedosto (.satni)}.",
     "Valmis peli oppilaille: {ui:Pelit} → {ic:share} {ui:Jaa peli oppilaille}.",
     "Jaettu linkki avautuu suoraan sovelluksessa tai selaimessa. Voit myös liittää sen kohdassa {ui:Lisää} → {ui:Avaa linkki}."
    ]
   },
   {
    "n": "6",
    "title": "Lause ja Kuva",
    "body": [
     "{ui:Lause}: lyhyen lauseen käännös suomesta saameksi tai saamesta suomeksi. Käännös on suuntaa antava.",
     "{ui:Kuva} (Android): ota kuva saamenkielisestä tekstistä ja napauta sanaa. Kuva ei lähde puhelimesta."
    ]
   }
  ],
  "qs_note_h": "Tärkeää: ei käyttäjätiliä",
  "qs_note": [
   "Sátni FST:ssä ei ole tiliä eikä kirjautumista, eikä tietojasi lähetetä minnekään. {b:Omat listat, suosikit, historia ja asetukset ovat vain siinä laitteessa ja selaimessa, jossa käytät sovellusta.}",
   "Uusi laite tai selain aloittaa tyhjästä. Siirrä tiedot varmuuskopiolla: {ui:Lisää} → {ui:Asetukset} → {ui:Varmuuskopio} → {ui:Tallenna varmuuskopio}, ja avaa tiedosto uudessa laitteessa.",
   "{b:Muutitko vanhasta osoitteesta} (sombyduodji.github.io/satni-fst)? Avaa vanha osoite ja napauta aloitussivun korttia {ui:Sátni FST on muuttanut}. Tiedot siirtyvät mukana."
  ],
  "qs_help_h": "Apua ja palaute",
  "qs_help": [
   "Useimmilla sivuilla on {ui:?}-painike, joka kertoo, mitä sivulla voi tehdä.",
   "Virheet, puuttuvat sanat ja ideat: {ui:Lisää} → {ui:Osallistu ja tue} → {ui:Lähetä palautetta}, tai sähköpostilla {url:satni@somby.fi}.",
   "{pdf}Koko käyttöohje: {url:satni.somby.fi}"
  ],
  "intro": "Sátni FST on maksuton pohjoissaamen sanakirja. Siinä on sanojen käännökset suomeksi, norjaksi ja englanniksi, koko taivutus, ääntämiset sekä harjoituksia ja pelejä. Sovellus toimii ilman verkkoa, siinä ei ole mainoksia eikä käyttäjätiliä.",
  "sections": [
   {
    "id": "start",
    "title": "Aloitus",
    "shots": [
     "all-01-lang",
     "02-home"
    ],
    "body": [
     "{h:Mistä saat sovelluksen}",
     "{b:Selain:} avaa {url:satni.somby.fi} ja valitse {ui:Avaa sanakirja selaimessa}. Selainversio toimii puhelimessa ja tietokoneella. Kun sanakirja on kerran latautunut, se toimii myös ilman verkkoa. Puhelimessa voit lisätä sen aloitusnäytölle selaimen valikosta.",
     "{b:Android:} asenna Google Playsta ({i:Sátni FST – saamen sanakirja}).",
     "{b:iPhone ja iPad:} avaa Safarissa {url:satni.somby.fi/app} ja odota, että sanakirja latautuu. Napauta {ui:Jaa}-painiketta (neliö, josta lähtee nuoli ylöspäin; uusimmissa iPhoneissa osoiterivin {ui:⋯}-valikossa), valitse {ui:Lisää Koti-valikkoon} ja napauta {ui:Lisää}. Kuvake tulee kotinäytölle, ja sanakirja avautuu kuin sovellus ilman Safarin osoiteriviä. Ensimmäisen avauksen jälkeen se toimii myös ilman verkkoa.",
     "{b:Windows ja Linux:} lataa asennustiedosto osoitteesta {url:satni.somby.fi} → {ui:Lataa sovellus}.",
     "{h:Ensimmäinen käynnistys}",
     "Valitse käyttöliittymän kieli: suomi, norja tai englanti. Kieli määrää myös, mille kielelle sanat käännetään. Sen voi vaihtaa milloin tahansa: {ui:Lisää} → {ui:Asetukset} → {ui:Kielet}.",
     "{h:Aloitussivu}",
     "Aloitussivulla on päivän tervehdys saameksi, päivän sana, {ui:Päivän arvoitus} (Árvit), painikkeet harjoitukseen, peleihin, sanastoihin ja {ui:Sápmi}-kartalle sekä viimeksi haetut sanat ja suosikit. Uutenavuotena, saamelaisten kansallispäivänä, pääsiäisenä, juhannuksena ja jouluna siinä on myös kortti, jossa on toivotus saameksi ja linkki juhlan sanoihin.",
     "Voit valita, mitä aloitussivulla näkyy ja missä järjestyksessä: {ui:Lisää} → {ui:Asetukset} → {ui:Aloitussivu}. Valintaruutu näyttää tai piilottaa osan. Muuta järjestystä vetämällä osaa rivin oikean reunan kahvasta, tai napauta kahvaa ja valitse {ui:Ylös} tai {ui:Alas}. Neljällä painikkeella on oma luettelonsa. Piilottaminen ei poista hakuhistoriaa eikä suosikkeja, ja {ui:Palauta oletusjärjestys} tuo kaiken takaisin.",
     "{b:Mitä uutta} avautuu kerran, kun sovellus on päivittynyt uuteen versioon. Siinä voit myös ladata valikkojen kielen äänet tai valita laitteen oman äänen ja poistaa ladatut äänet, joita et käytä. Mitään ei ladata tai poisteta, ellet valitse sitä. Sivun saa uudelleen auki aloitussivun {ui:?}-painikkeesta.",
     "Alareunan valikosta pääset kaikkiin osiin: {ui:Koti}, {ui:Sanastot}, {ui:Harjoitus}, {ui:Pelit}, {ui:Lause}, Androidissa {ui:Kuva} ja {ui:Lisää}.",
     "Napauta avoinna olevaa välilehteä uudelleen, niin palaat osion päänäkymään."
    ]
   },
   {
    "id": "search",
    "title": "Sanan haku ja sanakortti",
    "shots": [
     "03-word",
     "04-form"
    ],
    "body": [
     "Kirjoita sana hakukenttään saameksi tai suomeksi ja paina {ic:search}. Erikoismerkit (á, č, đ, ŋ, š, ŧ, ž) eivät ole pakollisia: {i:cahci} löytää sanan {i:čáhci}.",
     "{b:Taivutetut muodot löytyvät:} jos haet muotoa {i:guliid}, sovellus näyttää perusmuodon {i:guolli} ja kertoo, mikä muoto oli kyseessä (monikon genetiivi).",
     "{h:Sanakortti}",
     "{ic:spk} kuuntele ääntäminen · {ic:star} suosikiksi · {ic:list} {ui:Lisää listaan} · {ic:share} jaa sana · {ic:flag} ilmoita virheestä.",
     "Välilehdet: {ui:Taivutus} (taivutustaulukko), {ui:Aste} (astevaihtelu: vahva GD ja heikko HD aste), {ui:Merkitykset}, {ui:Perhe} (johdokset ja yhdyssanat) ja {ui:Kaikki}.",
     "Napauta taulukon muotoa: kuulet sen ja voit kopioida sen. {ui:Kysymys- ja korostusliitteet} näyttävät muodot liitteillä {i:-go}, {i:-ge}, {i:-nai} ja {i:-han}."
    ]
   },
   {
    "id": "lists",
    "title": "Sanastot",
    "shots": [
     "05-sanastot",
     "06-list"
    ],
    "body": [
     "{ui:Sanastot} sisältää yli 70 aihepiirin sanalistat: luvut, värit, kysymyssanat, verbit, viikonpäivät, kellonajat, perhe, eläimet, kulkuneuvot, soittimet ja paljon muuta. Napauta osiota, esimerkiksi {b:Luonto}, niin sen listat avautuvat rivin alle. Ylimpänä on haku, jolla löydät aiheen, sanan tai säännön.",
     "Avaa lista: näet sanat käännöksineen ja esimerkkeineen. Napauta sanaa kuullaksesi sen tai avataksesi sanakortin.",
     "Listan yläreunassa: {ui:Harjoitus} aloittaa heti tämän listan harjoituksen, {ui:Pelaa} avaa pelin listan sanoilla ja {ic:share} jakaa listan.",
     "{ui:Kielioppi}-osiossa on astevaihtelun selitys esimerkkeineen. Omat listasi näkyvät kohdassa {ui:Omat listat}."
    ]
   },
   {
    "id": "sapmi",
    "title": "Sápmi",
    "shots": [
     "19-sapmi",
     "20-karttapeli"
    ],
    "body": [
     "{ui:Sápmi} löytyy {ui:Lisää}-valikosta ja aloitussivulta: kartta, jossa paikkojen nimet ovat saameksi. Lähennä kahdella sormella, niin näet lisää nimiä. Napauta nimeä, niin näet, mikä paikka on, ja voit avata sen sanakortin tai lisätä sen suosikkeihin.",
     "Hae paikkaa saamen-, suomen- tai norjankielisellä nimellä. Kerrospainikkeesta (+ ja − -painikkeiden yläpuolella) valitset, kuinka paljon nimiä näkyy ja näkyvätkö kylät, vedet, tunturit ja niemet. Haku löytää aina kaikki paikat.",
     "Kartan nimet ovat ensin pohjoissaameksi. Pisteviiva nimen alla kertoo, että nimi on inarin-, koltan-, luulajan- tai eteläsaamea; kerrospainikkeesta valitset, mitkä näistä kielistä näkyvät. Siellä on myös {ui:Nähtävyydet}: kirkot, museot, puistot ja perinteiset paikat.",
     "{ui:Pelaa} avaa karttapelin: etsi paikka kartalta tai valitse sen saamenkielinen nimi. Pelin {ic:gear} valitsee tehtävät, elämät ja äänen.",
     "Paikannimen sanakortissa, paikkalistojen sanoissa ja kuvan sanan paneelissa on nuppineula {ic:pin}: {ui:Näytä kartalla}."
    ]
   },
   {
    "id": "practice",
    "title": "Harjoitus",
    "shots": [
     "07-harjoitus"
    ],
    "body": [
     "Harjoituksessa kuulet tai näet sanan toisella kielellä, mietit hetken ja kuulet sitten vastauksen saameksi. Vastaa mielessäsi tai ääneen.",
     "Avaa osio, esimerkiksi {b:Perussanat}, ja napauta listoja, joita haluat harjoitella ({ui:Valitse kaikki} valitsee osion kaikki). Voit valita listoja useasta osiosta. Paina lopuksi {ui:Aloita}. Painikkeessa näkyy korttien määrä ja suunta, esim. suomi → saame.",
     "{ic:gear} asetuksista valitset suunnan, miettimisajan, tauon vastauksen jälkeen ja järjestyksen (sekoitettu, listan järjestys tai heikot ensin). {ic:share} jakaa valitun harjoituksen linkkinä.",
     "Aloitussivun {ui:Harjoitus}-painike, jossa lukee {ui:Jatka} ja aiheen nimi, ja {ui:Jatka} Harjoituksen yläosassa jatkavat samasta kortista ja kierroksesta.",
     "Sanat, joita et osaa: kytke {ic:gear} asetuksista päälle {ui:Merkitse kerrattavia sanoja} ja merkitse sana painikkeella {ui:Lisää kerrattaviin}. Merkityt sanat ovat kohdassa {ui:Kerrattavat sanat}, ja {ui:Kertaus} harjoittelee ne kaikista aiheista.",
     "Androidissa harjoitus jatkuu myös näytön ollessa sammuksissa, joten sitä voi kuunnella esimerkiksi kävellessä."
    ]
   },
   {
    "id": "games",
    "title": "Pelit",
    "shots": [
     "09-pelit",
     "10-game"
    ],
    "body": [
     "{b:Árvit} on päivän sana-arvoitus: arvaa viiden kirjaimen saamenkielinen sana kuudella yrityksellä. Joka päivä uusi. Avaa se aloitussivulta ({ui:Päivän arvoitus}) tai Peleistä.",
     "Muut pelit: napauta aihetta, esimerkiksi {b:Kuvat} tai {b:Perussanat}: sen pelit avautuvat rivin alle. Valitse sitten peli. Alareunaan avautuu ikkuna, jossa valitset pelitavan – {b:Vállje} (valitse oikea vastaus), {b:Čále} (kirjoita), {b:Guldal} (kuuntele) tai {b:Muitte} (muistipeli) – ja muodon: {b:Tavallinen} (3 elämää) tai {b:60 s} aikahaaste. Valintasi muistetaan. Omat listasi ovat omalla rivillään heti Päivän arvoituksen alla. Sivun yläreunassa on {b:Päivän kierros}: kymmenen kysymystä eri peleistä, joka päivä uudet. Sen vierestä jatkat kesken jäänyttä tai viimeksi pelattua peliä. {b:Kuvat}-rivillä on kuvapelejä: valitse kuvalle saamenkielinen nimi tai nimelle kuva, kirjoita kuvan nimi tai kuuntele sana ja valitse kuva; kuvat ovat myös Muitte-pelissä.",
     "{b:Puuttuva sana}: lauseesta puuttuu sana, esimerkiksi {i:leat}-verbin oikea muoto. Valitse se tai kirjoita se itse.",
     "{b:Paikannimet}: etsi saamenkielinen paikka kartalta neljästä neulasta tai valitse paikan saamenkielinen nimi. Vastauksen jälkeen näet nimen muilla kielillä, ja {ui:Näytä kartalla} avaa paikan kartalla.",
     "{b:Pokaalit}: pronssin saat yhdestä virheettömästä kierroksesta. Hopeaan tarvitset kaksi kierrosta peräkkäin: toinen virheettä ja toisessa 1–2 virhettä. Kultaan tarvitset kaksi virheetöntä kierrosta peräkkäin. Kierroksessa jokainen aiheen sana tulee kerran, isoissa aiheissa enintään 30 sanaa. {ui:?}-painike kertoo pokaaleista lisää.",
     "Väärin mennyt sana tulee uudelleen muutaman kysymyksen päästä, ja se pitää osata kahdesti. Takaisin-painallus vastauksen palautteen aikana vie heti pelivalikkoon.",
     "Ennätykset tallentuvat laitteeseen. {ic:share} {ui:Jaa peli oppilaille} tekee valmiin pelin linkiksi tai QR-koodiksi."
    ]
   },
   {
    "id": "sentence",
    "title": "Lause",
    "shots": [
     "11-lause"
    ],
    "body": [
     "{ui:Lause} kääntää lyhyen lauseen suomesta saameksi tai saamesta suomeksi. Valitse suunta ylhäältä ja kirjoita lause.",
     "{ui:Lause} ja {ui:Kuva} ovat {b:BETA}: niissä on vielä virheitä. Käännös kootaan sanakirjan sanoista ja taivutuksista. Se on {b:suuntaa antava}: tarkista sanat. Napauta sanaa nähdäksesi merkitykset tai vaihtaaksesi sen toiseen.",
     "{h:Kuva (vain Android)}",
     "{ui:Kuva}-välilehdellä voit ottaa kuvan saamen- tai suomenkielisestä tekstistä tai valita kuvan galleriasta. Voit myös jakaa kuvan toisesta sovelluksesta: {ui:Jaa} → Sátni FST. Kuvan kielen ja käännöskielen valitset yläreunan kielipainikkeesta. Teksti tunnistetaan puhelimessa, eikä kuva lähde laitteelta.",
     "{b:Napauta sanaa:} näet sanan perusmuodon ja käännöksen. Sininen painike avaa sanakortin, {ui:Tallenna} lisää sanan omaan listaasi ja {ui:Korjaa} korjaa väärin luetun sanan.",
     "{ui:Käännös} näyttää käännökset kuvan sanojen päällä. Napauta, niin käännös jää näkyviin, tai pidä pohjassa, niin se näkyy vain sen ajan.",
     "{ui:Poimi lause} kääntää lauseen: napauta sen ensimmäistä ja viimeistä sanaa. {ui:Valitse itse} -painikkeella valitset sanat yksitellen."
    ]
   },
   {
    "id": "own",
    "title": "Omat listat ja jakaminen",
    "shots": [
     "14-ownlist",
     "15-share"
    ],
    "body": [
     "{h:Tee lista}",
     "Sanakortissa {ic:list} {ui:Lisää listaan} → valitse lista tai {ui:+ Uusi lista}. Voit myös luoda listan kohdassa {ui:Sanastot} → {ui:Omat listat} → {ui:Uusi lista} ja lisätä sanoja painikkeella {ui:+ Lisää sanoja}. {ui:Valitse kuva} antaa listalle oman kuvan; se kulkee mukana, kun jaat listan.",
     "Listalla toimivat {ui:Harjoitus} ja {ui:Pelaa} kuten valmiilla listoilla. {ic:gear} nimeää uudelleen, poistaa sanoja tai koko listan. {ui:Lataa} lataa listan sanojen ääntämiset laitteelle.",
     "{h:Jaa}",
     "Paina {ic:share}. Vaihtoehdot: {b:QR-koodi} (oppilaat skannaavat sen puhelimen kameralla), {ui:Kopioi linkki}, {ui:Lähetä…}, {ui:Kopioi tekstinä}, {ui:Tallenna kuvana} ja {ui:Tiedosto (.satni)} pitkille listoille.",
     "{h:Avaa jaettu lista}",
     "Puhelimessa napauta linkkiä tai skannaa QR-koodi, ja paina {ui:Tallenna}. Selaimessa linkki aukeaa suoraan.",
     "{ui:Lisää} → {ui:Avaa linkki} toimii kaikissa laitteissa: liitä linkki ja paina {ui:Avaa} tai valitse {ui:QR-koodin kuva} tai {ui:.satni-tiedosto}.",
     "Jos sinulla on jo sama lista, avautuu oma listasi. Jos jaetussa listassa on enemmän sanoja, voit lisätä puuttuvat sanat omaan listaasi tai tallentaa sen uutena listana."
    ]
   },
   {
    "id": "settings",
    "title": "Lisää-valikko ja asetukset",
    "shots": [
     "12-menu",
     "13-settings"
    ],
    "body": [
     "{ui:Lisää} avaa paneelin, jossa ovat {ui:Sápmi}, {ui:Historia}, {ui:★ Suosikit}, {ui:Asetukset}, {ui:Käyttöohje}, {ui:Avaa linkki}, {ui:Osallistu ja tue} sekä {ui:Tietoa ja lisenssit}.",
     "{h:Asetukset}",
     "{ui:Aloitussivu}: mitä aloitussivulla näkyy ja missä järjestyksessä.",
     "{ui:Teema ja tekstin koko}: vaalea tai tumma teema ja tekstin koko.",
     "{ui:Sanakortti}: mitä sanakortissa näytetään, esim. astevaihtelun värit.",
     "{ui:Äänet ja lataukset}: ääni, lataukset ja tilankäyttö {ref:sounds}.",
     "{ui:Kielet}: valikkojen kieli, kielet, joilla haetaan ja jotka näkyvät sanakortilla, saamen kielet ja konekäännökset. Voit valita monta kieltä. Vähintään yhden pitää olla suomi, norja tai englanti. Ruotsi ja viro ovat {b:BETA}: ne ovat aluksi pois päältä, ja käännökset ovat konekäännöksiä.",
     "{ui:Työkalut}: lisätoiminnot, kuten pelit ja lausekääntäjä, päälle tai pois. Android-sovelluksessa {ui:Avaa jaetut linkit tässä sovelluksessa}: jos otat sen pois, muiden lähettämät linkit avautuvat selaimessa.",
     "{ui:Omat listat}, {ui:Historia ja suosikit}: hallinta ja tyhjennys.",
     "{ui:Varmuuskopio}: tietojen tallennus ja siirto {ref:backup}."
    ]
   },
   {
    "id": "sounds",
    "title": "Äänet ja lataukset",
    "shots": [
     "16-sounds"
    ],
    "body": [
     "Sivulla on kolme riviä: {ui:Pohjoissaame}, {ui:Suomi, norja ja englanti} ja {ui:Lataukset}. Kunkin alla näkyy nykyinen valinta.",
     "{ui:Pohjoissaame}: valitse {b:Biret}, {b:Máhtte} tai {b:Sunná}, ja kuuntele näyte ▶-painikkeesta. Biret on sovelluksessa valmiina. Máhtte ja Sunná ladataan ensin (noin 25 Mt), ja sen jälkeen ne toimivat myös ilman verkkoa. Ääntämiset ovat Divvunin saamen puhesynteesiä.",
     "{ui:Suomi, norja ja englanti}: valitse {ui:Sovelluksen oma ääni} tai {ui:Laitteen oma ääni}. Laitteen omaa ääntä ei tarvitse ladata. {ui:Täydennä laitteen äänellä} lukee sanat, joille sovelluksessa ei ole ääntä tai joiden ääniä ei ole ladattu. Valinnat näkyvät vain, jos laitteessa on sopiva ääni.",
     "Samalla sivulla ladataan sanastojen ja harjoitusten äänet kieli kerrallaan. Jos sanalle ei ole kumpaakaan ääntä, harjoitus näyttää sen tekstinä. Verkkosivulla latausta ei tarvita.",
     "{ui:Lataukset} näyttää, mitä laitteella on ja paljonko se vie tilaa. {ui:Poista} poistaa vain sen rivin äänet. {ui:Tallennetut ääntämiset} ovat kuunneltuja sanoja; niille voi valita enimmäiskoon.",
     "{ui:Lisää sanoja}: sanakortin {ic:spk} toimii ilman verkkoa myös yleisimmille sanoille, joita ei ole sanastoissa, ja omat listat saavat äänet. Napauta kieltä tai ääntä ja valitse määrä.",
     "Kun äänet on ladattu, {ui:Tarkista päivitykset} hakee uudet ja korjatut äänet. Sovellus tarkistaa vain, kun napautat painiketta.",
     "{ui:Tarkista ladatut äänet} poistaa rikkinäiset, vanhentuneet ja kahteen kertaan tallennetut äänet laitteelta. Se toimii ilman verkkoa. Sovellus tekee saman tarkistuksen itse kerran päivityksen jälkeen.",
     "{ui:Siirrä äänet toiselle laitteelle}: {ui:Tallenna äänet tiedostoon} tekee ladatuista äänistä .satnivoices-tiedoston. Toisessa laitteessa {ui:Palauta äänet} tuo ne ilman uutta latausta.",
     "{b:Lataa kaikki sanamuodot} (32 Mt) on verkkosivulla kohdassa {ui:Kielet}: harvinaisemmat taivutusmuodot haulle ilman verkkoa. Kytke pois, jos haluat säästää mobiilidataa."
    ]
   },
   {
    "id": "backup",
    "title": "Varmuuskopio ja tietojen siirto",
    "shots": [
     "17-backup"
    ],
    "body": [
     "Sátni FST:ssä ei ole käyttäjätiliä, eikä mitään lähetetä palvelimelle. Omat listat, suosikit, historia, harjoitusten edistyminen ja asetukset ovat vain siinä laitteessa ja selaimessa, jota käytät. Sovelluksen poisto tai selaimen tietojen tyhjennys poistaa ne.",
     "{ui:Tallenna varmuuskopio} tekee kaikesta yhden tiedoston (.satnibackup). Avaa se toisessa laitteessa kohdasta {ui:Palauta varmuuskopio}. Tiedosto toimii Androidissa, Windowsissa, Linuxissa ja selaimessa.",
     "Varmuuskopiossa ei ole itse ääniä, mutta se muistaa, mitä ääniä oli ladattu. Palautuksen jälkeen sovellus kysyy puuttuvista äänistä: {ui:Lataa} lataa ne, {ui:Palauta äänitiedostosta} avaa .satnivoices-tiedoston ja {ui:Ei nyt} jättää latauksen myöhemmäksi (kohta {ui:Äänet ja lataukset}).",
     "{h:Uusi osoite}",
     "Selainversio muutti versiossa 1.5.0 osoitteeseen {url:satni.somby.fi}. Jos käytit vanhaa osoitetta, avaa se ja napauta aloitussivun korttia {ui:Sátni FST on muuttanut}: tiedot siirtyvät uuteen osoitteeseen. Sovellusten käyttäjien ei tarvitse tehdä mitään."
    ]
   },
   {
    "id": "help",
    "title": "Auta käännöksissä ja palaute",
    "shots": [
     "18-auta"
    ],
    "body": [
     "{ui:Auta käännöksissä} (aloitussivulla) näyttää sanoja, joilta puuttuu käännös. Voit vahvistaa koneen ehdotuksen, kirjoittaa käännöksen itse tai kertoa, jos jokin näyttää väärältä. Kymmenen sanaa kerrallaan, voit lopettaa milloin vain.",
     "Vastauksesi lähetetään sähköpostilla, ja ne tarkistetaan ennen kuin ne lisätään sanakirjaan.",
     "{h:Palaute}",
     "Sanakortin {ic:flag} ilmoittaa virheestä juuri siinä sanassa. Muu palaute: {ui:Lisää} → {ui:Osallistu ja tue} → {ui:Lähetä palautetta}, tai {url:satni@somby.fi}.",
     "{ui:Osallistu ja tue} -ikkunan {ui:Giitu!}-kortti kertoo, ketkä ovat auttaneet sovelluksen teossa.",
     "{h:Vinkki}",
     "Useimmilla sivuilla on {ui:?}-painike, joka näyttää lyhyen ohjeen juuri sille sivulle."
    ]
   }
  ],
  "credits": "Sanakirja- ja kielitiedot mm. Giellatekno ja Divvun (UiT Norjan arktinen yliopisto), ääntämiset Divvun. Tekijä Juha Somby. Lisenssit: sovelluksessa {ui:Lisää} → {ui:Tietoa ja lisenssit}.",
  "ref": "(kohta {n})"
 },
 "nb": {
  "lang": "nb",
  "qs_title": "Hurtigguide",
  "man_title": "Brukerveiledning",
  "version": "Versjon 1.7.0",
  "tagline": "Nordsamisk ordbok, bøying, øvinger og spill",
  "footer": "Sátni FST · gratis nordsamisk ordbok · satni.somby.fi",
  "toc": "Innhold",
  "qs": [
   {
    "n": "1",
    "title": "Kom i gang",
    "body": [
     "{b:I nettleseren:} {url:satni.somby.fi} – virker på mobil og datamaskin. Etter første lasting også uten nett. Du kan legge den til på startskjermen.",
     "{b:Android:} Google Play, søk etter {i:Sátni FST}.",
     "{b:iPhone:} åpne {url:satni.somby.fi/app} i Safari → {ui:Del} → {ui:Legg til på Hjem-skjerm}.",
     "{b:Windows og Linux:} last ned fra {url:satni.somby.fi}.",
     "Første gang velger du språk: finsk, norsk eller engelsk. Språket kan endres senere i innstillingene."
    ]
   },
   {
    "n": "2",
    "title": "Søk etter et ord",
    "body": [
     "Skriv i søkefeltet på samisk eller norsk. Også bøyde former blir funnet: {i:guliid} → {i:guolli}.",
     "Ordkortet har oversettelser, bøyningstabell og uttale {ic:spk}. Stjernen {ic:star} legger ordet til favorittene."
    ]
   },
   {
    "n": "3",
    "title": "Øv og spill",
    "body": [
     "{ui:Ordlister}: ordlister etter emne, f.eks. farger, dyr og klokkeslett.",
     "{ui:Øving}: hør ordet og svar i tankene eller høyt.",
     "{ui:Spill}: velg, skriv, lytt eller husk par. Hver dag en ny {i:Árvit}-gåte."
    ]
   },
   {
    "n": "4",
    "title": "Lag din egen liste",
    "body": [
     "Åpne et ord og trykk {ic:list} {ui:Legg til i liste}. Velg en liste eller {ui:+ Ny liste}.",
     "Listene dine finner du under {ui:Ordlister} → {ui:Egne lister}. Der finner du {ui:Øving} og {ui:Spill}."
    ]
   },
   {
    "n": "5",
    "title": "Del en liste, øving eller et spill",
    "body": [
     "Åpne en egen liste og trykk {ic:share}. Vis {b:QR-koden} på tavla, {ui:Kopier lenken}, {ui:Send …} som melding eller lagre {ui:Fil (.satni)}.",
     "Ferdig spill for elever: {ui:Spill} → {ic:share} {ui:Del et spill med elever}.",
     "En delt lenke åpnes rett i appen eller nettleseren. Du kan også lime den inn under {ui:Mer} → {ui:Åpne lenke}."
    ]
   },
   {
    "n": "6",
    "title": "Setning og Bilde",
    "body": [
     "{ui:Setning}: oversetter en kort setning fra norsk til samisk eller fra samisk til norsk. Oversettelsen er veiledende.",
     "{ui:Bilde} (Android): ta bilde av samisk tekst og trykk på et ord. Bildet forlater ikke telefonen."
    ]
   }
  ],
  "qs_note_h": "Viktig: ingen brukerkonto",
  "qs_note": [
   "Sátni FST har ingen konto og ingen innlogging, og dataene dine sendes ingen steder. {b:Egne lister, favoritter, historikk og innstillinger finnes bare på den enheten og i den nettleseren du bruker.}",
   "En ny enhet eller nettleser starter tom. Flytt dataene med sikkerhetskopi: {ui:Mer} → {ui:Innstillinger} → {ui:Sikkerhetskopi} → {ui:Lagre sikkerhetskopi}, og åpne filen på den nye enheten.",
   "{b:Brukte du den gamle adressen} (sombyduodji.github.io/satni-fst)? Åpne den gamle adressen og trykk på kortet {ui:Sátni FST har flyttet} på startsiden. Dataene blir med."
  ],
  "qs_help_h": "Hjelp og tilbakemelding",
  "qs_help": [
   "De fleste sidene har en {ui:?}-knapp som forteller hva du kan gjøre der.",
   "Feil, manglende ord og ideer: {ui:Mer} → {ui:Bidra og støtt} → {ui:Send tilbakemelding}, eller e-post til {url:satni@somby.fi}.",
   "{pdf}Hele brukerveiledningen: {url:satni.somby.fi}"
  ],
  "intro": "Sátni FST er en gratis nordsamisk ordbok. Den har oversettelser til norsk, finsk og engelsk, full bøying, uttale samt øvinger og spill. Appen virker uten nett, og den har verken reklame eller brukerkonto.",
  "sections": [
   {
    "id": "start",
    "title": "Kom i gang",
    "shots": [
     "all-01-lang",
     "02-home"
    ],
    "body": [
     "{h:Hvor du får appen}",
     "{b:Nettleser:} åpne {url:satni.somby.fi} og velg {ui:Åpne ordboka i nettleseren}. Nettversjonen virker på mobil og datamaskin. Når ordboka er lastet én gang, virker den også uten nett. På mobilen kan du legge den til på startskjermen fra nettleserens meny.",
     "{b:Android:} installer fra Google Play (søk etter {i:Sátni FST}).",
     "{b:iPhone og iPad:} åpne {url:satni.somby.fi/app} i Safari og vent til ordboka er lastet. Trykk på {ui:Del}-knappen (en firkant med en pil opp; på de nyeste iPhonene i {ui:⋯}-menyen ved adressefeltet), velg {ui:Legg til på Hjem-skjerm} og trykk på {ui:Legg til}. Ikonet kommer på hjemskjermen, og ordboka åpnes som en app uten Safaris adressefelt. Etter første åpning virker den også uten nett.",
     "{b:Windows og Linux:} last ned fra {url:satni.somby.fi} → {ui:Last ned appen}.",
     "{h:Første oppstart}",
     "Velg språk for brukergrensesnittet: finsk, norsk eller engelsk. Språket bestemmer også hvilket språk ordene oversettes til. Du kan endre det når som helst: {ui:Mer} → {ui:Innstillinger} → {ui:Språk}.",
     "{h:Startsiden}",
     "Startsiden viser dagens hilsen på samisk, dagens ord, {ui:Dagens gåte} (Árvit), knapper til øving, spill, ordlister og kartet {ui:Sápmi}, og de siste søkene og favorittene. Ved nyttår, på samenes nasjonaldag, i påsken, på sankthans og i julen viser den også et kort med en hilsen på samisk og en lenke til ord for dagen.",
     "Du kan velge hva startsiden viser og i hvilken rekkefølge: {ui:Mer} → {ui:Innstillinger} → {ui:Startside}. Avkrysningsboksen viser eller skjuler en del. Endre rekkefølgen ved å dra delen i håndtaket til høyre på raden, eller trykk på håndtaket og velg {ui:Opp} eller {ui:Ned}. De fire knappene har sin egen liste. Å skjule en del sletter ikke søkehistorikken eller favorittene, og {ui:Gjenopprett standardrekkefølgen} henter alt tilbake.",
     "{b:Nyheter} åpnes én gang når appen er oppdatert til en ny versjon. Der kan du også laste ned lydene på menyspråket eller velge enhetens egen stemme, og slette nedlastede lyder du ikke bruker. Ingenting lastes ned eller slettes uten at du velger det. Åpne siden igjen med {ui:?}-knappen på startsiden.",
     "Menyen nederst leder til alle deler: {ui:Hjem}, {ui:Ordlister}, {ui:Øving}, {ui:Spill}, {ui:Setning}, på Android {ui:Bilde}, og {ui:Mer}.",
     "Trykk på fanen du allerede er i, så kommer du tilbake til hovedvisningen for den delen."
    ]
   },
   {
    "id": "search",
    "title": "Søk og ordkort",
    "shots": [
     "03-word",
     "04-form"
    ],
    "body": [
     "Skriv et ord i søkefeltet på samisk eller norsk og trykk {ic:search}. Spesialtegnene (á, č, đ, ŋ, š, ŧ, ž) er ikke nødvendige: {i:cahci} finner {i:čáhci}.",
     "{b:Bøyde former blir funnet:} søker du på {i:guliid}, viser appen grunnformen {i:guolli} og forteller hvilken form det var (genitiv flertall).",
     "{h:Ordkortet}",
     "{ic:spk} hør uttalen · {ic:star} favoritt · {ic:list} {ui:Legg til i liste} · {ic:share} del ordet · {ic:flag} meld fra om feil.",
     "Faner: {ui:Bøying} (bøyningstabell), {ui:Stadium} (stadieveksling: sterkt GD og svakt HD stadium), {ui:Betydninger}, {ui:Familie} (avledninger og sammensetninger) og {ui:Alle}.",
     "Trykk på en form i tabellen: du hører den og kan kopiere den. {ui:Spørre- og fokuspartikler} viser formene med {i:-go}, {i:-ge}, {i:-nai} og {i:-han}."
    ]
   },
   {
    "id": "lists",
    "title": "Ordlister",
    "shots": [
     "05-sanastot",
     "06-list"
    ],
    "body": [
     "{ui:Ordlister} har lister for over 70 emner: tall, farger, spørreord, verb, ukedager, klokkeslett, familie, dyr, kjøretøy, musikkinstrumenter og mye mer. Trykk på en del, for eksempel {b:Natur}, så åpnes listene under raden. Øverst er et søk etter emne, ord eller regel.",
     "Åpne en liste: du ser ordene med oversettelser og eksempler. Trykk på et ord for å høre det eller åpne ordkortet.",
     "Øverst i lista: {ui:Øving} starter straks øving på akkurat denne lista, {ui:Spill} åpner et spill med listens ord, og {ic:share} deler lista.",
     "Under {ui:Grammatikk} finner du stadievekslingen forklart med eksempler. Dine egne lister vises under {ui:Egne lister}."
    ]
   },
   {
    "id": "sapmi",
    "title": "Sápmi",
    "shots": [
     "19-sapmi",
     "20-karttapeli"
    ],
    "body": [
     "{ui:Sápmi} finner du i menyen {ui:Mer} og på startsiden: et kart med stedsnavn på samisk. Zoom inn med to fingre for å se flere navn. Trykk på et navn for å se hva slags sted det er, åpne ordkortet eller legge det til i favorittene.",
     "Søk etter et sted med det samiske, finske eller norske navnet. Med lagknappen over + og − velger du hvor mange navn du vil se, og om bygder, vann, fjell og nes skal vises. Søket finner alltid alle steder.",
     "Navnene på kartet er først på nordsamisk. En prikket linje under navnet betyr at det er enare-, skolte-, lule- eller sørsamisk; med lagknappen velger du hvilke av disse språkene som vises. Der finner du også {ui:Severdigheter}: kirker, museer, parker og tradisjonelle steder.",
     "{ui:Spill} åpner kartspillet: finn stedet på kartet eller velg det samiske navnet. I spillets {ic:gear} velger du oppgaver, liv og lyd.",
     "Ordkortet til et stedsnavn, ordene i stedslistene og panelet for et ord i bildet har en kartnål {ic:pin}: {ui:Vis på kartet}."
    ]
   },
   {
    "id": "practice",
    "title": "Øving",
    "shots": [
     "07-harjoitus"
    ],
    "body": [
     "I øvingen hører eller ser du ordet på et annet språk, tenker et øyeblikk og hører så svaret på samisk. Svar i tankene eller høyt.",
     "Åpne en del, for eksempel {b:Grunnord}, og trykk på listene du vil øve på ({ui:Velg alle} velger alle i delen). Du kan velge lister fra flere deler. Trykk til slutt {ui:Start}. Knappen viser antall kort og retning, f.eks. norsk → samisk.",
     "I {ic:gear} innstillingene velger du retning, betenkningstid, pause etter svaret og rekkefølge (blandet, listens rekkefølge eller svake først). {ic:share} deler den valgte øvingen som lenke.",
     "Knappen {ui:Øving} på startsiden, der det står {ui:Fortsett} og navnet på emnet, og {ui:Fortsett} øverst i Øving fortsetter fra samme kort og runde.",
     "Ord du ikke kan: slå på {ui:Merk ord til repetisjon} i {ic:gear} innstillingene, og merk ordet med {ui:Legg til repetisjon}. De merkede ordene finner du under {ui:Ord til repetisjon}, og {ui:Repetisjon} øver på dem fra alle emner.",
     "På Android fortsetter øvingen også når skjermen er av, så du kan lytte f.eks. mens du går."
    ]
   },
   {
    "id": "games",
    "title": "Spill",
    "shots": [
     "09-pelit",
     "10-game"
    ],
    "body": [
     "{b:Árvit} er dagens ordgåte: gjett et samisk ord på fem bokstaver på seks forsøk. Ny hver dag. Åpne den fra startsiden ({ui:Dagens gåte}) eller fra Spill.",
     "Andre spill: trykk på et emne, for eksempel {b:Bilder} eller {b:Grunnord}, så åpnes spillene under raden. Velg så et spill. Nederst åpnes et vindu der du velger spillmåte – {b:Vállje} (velg riktig svar), {b:Čále} (skriv), {b:Guldal} (lytt) eller {b:Muitte} (husk) – og variant: {b:Vanlig} (3 liv) eller {b:60 s} på tid. Valget ditt huskes. Dine egne lister har sin egen rad rett under Dagens gåte. Øverst på siden er {b:Dagens runde}: ti spørsmål fra ulike spill, nye hver dag. Ved siden av fortsetter du et uferdig spill eller det du spilte sist. Under {b:Bilder} finner du bildespill: velg det samiske navnet til bildet eller bildet til navnet, skriv hva bildet viser, eller lytt til ordet og velg bildet; bildene er også med i Muitte.",
     "{b:Ordet som mangler}: et ord mangler i setningen, for eksempel riktig form av verbet {i:leat}. Velg det eller skriv det selv.",
     "{b:Stedsnavn}: finn det samiske stedet på kartet blant fire nåler, eller velg stedets samiske navn. Etter svaret ser du navnet på andre språk, og {ui:Vis på kartet} åpner stedet på kartet.",
     "{b:Pokaler}: bronse får du for én feilfri runde. Til sølv trenger du to runder på rad: én uten feil og én med 1–2 feil. Til gull trenger du to feilfrie runder på rad. I en runde kommer hvert ord i emnet én gang, i store emner høyst 30 ord. {ui:?}-knappen forteller mer om pokalene.",
     "Et ord du svarer feil på, kommer igjen noen spørsmål senere og må besvares riktig to ganger. Trykker du Tilbake mens svaret vises, kommer du rett til spillmenyen.",
     "Rekordene lagres på enheten. {ic:share} {ui:Del et spill med elever} gjør et ferdig spill om til lenke eller QR-kode."
    ]
   },
   {
    "id": "sentence",
    "title": "Setning",
    "shots": [
     "11-lause"
    ],
    "body": [
     "{ui:Setning} oversetter en kort setning fra norsk til samisk eller fra samisk til norsk. Velg retning øverst og skriv setningen.",
     "{ui:Setning} og {ui:Bilde} er {b:BETA}: de gjør fortsatt feil. Oversettelsen settes sammen av ordbokas ord og bøyninger. Den er {b:veiledende}: sjekk ordene. Trykk på et ord for å se betydningene eller bytte det ut.",
     "{h:Bilde (bare Android)}",
     "I fanen {ui:Bilde} kan du ta bilde av samisk eller norsk tekst eller velge et bilde fra galleriet. Du kan også dele et bilde fra en annen app: {ui:Del} → Sátni FST. Språket i bildet og oversettelsesspråket velger du med språkknappen øverst. Teksten gjenkjennes på telefonen, og bildet forlater ikke enheten.",
     "{b:Trykk på et ord:} du ser grunnformen og oversettelsen. Den blå knappen åpner ordkortet, {ui:Lagre} legger ordet i din egen liste, og {ui:Rett} retter et ord som er lest feil.",
     "{ui:Oversett} viser oversettelsene oppå ordene i bildet. Trykk, så blir de stående, eller hold inne, så vises de bare så lenge.",
     "{ui:Hent setning} oversetter en setning: trykk på det første og det siste ordet. Med {ui:Velg selv} velger du ordene ett for ett."
    ]
   },
   {
    "id": "own",
    "title": "Egne lister og deling",
    "shots": [
     "14-ownlist",
     "15-share"
    ],
    "body": [
     "{h:Lag en liste}",
     "På ordkortet: {ic:list} {ui:Legg til i liste} → velg en liste eller {ui:+ Ny liste}. Du kan også lage en liste under {ui:Ordlister} → {ui:Egne lister} → {ui:Ny liste} og legge til ord med {ui:+ Legg til ord}. {ui:Velg bilde} gir lista et eget bilde; det følger med når du deler lista.",
     "{ui:Øving} og {ui:Spill} virker som på de ferdige listene. {ic:gear} gir nytt navn, sletter ord eller hele lista. {ui:Last ned} laster ned uttalen av listens ord til enheten.",
     "{h:Del}",
     "Trykk {ic:share}. Valg: {b:QR-kode} (elevene skanner den med mobilkameraet), {ui:Kopier lenken}, {ui:Send …}, {ui:Kopier som tekst}, {ui:Lagre som bilde} og {ui:Fil (.satni)} for lange lister.",
     "{h:Åpne en delt liste}",
     "På mobilen trykker du på lenken eller skanner QR-koden og trykker {ui:Lagre}. I nettleseren åpnes lenken direkte.",
     "{ui:Mer} → {ui:Åpne lenke} virker på alle enheter: lim inn lenken og trykk {ui:Åpne}, eller velg {ui:Bilde av QR-kode} eller {ui:.satni-fil}.",
     "Har du allerede den samme lista, åpnes din egen liste. Har den delte lista flere ord, kan du legge de manglende ordene til i din liste eller lagre den som ny liste."
    ]
   },
   {
    "id": "settings",
    "title": "Mer-menyen og innstillinger",
    "shots": [
     "12-menu",
     "13-settings"
    ],
    "body": [
     "{ui:Mer} åpner et panel med {ui:Sápmi}, {ui:Historikk}, {ui:★ Favoritter}, {ui:Innstillinger}, {ui:Veiledning}, {ui:Åpne lenke}, {ui:Bidra og støtt} og {ui:Om og lisenser}.",
     "{h:Innstillinger}",
     "{ui:Startside}: hva startsiden viser og i hvilken rekkefølge.",
     "{ui:Tema og tekststørrelse}: lyst eller mørkt tema og tekststørrelse.",
     "{ui:Ordkort}: hva ordkortet viser, f.eks. farger for stadieveksling.",
     "{ui:Lyd og nedlastinger}: stemme, nedlastinger og plassbruk {ref:sounds}.",
     "{ui:Språk}: menyspråk, språkene du søker med og ser på ordkortet, samiske språk og maskinoversettelser. Du kan velge flere språk. Minst ett må være finsk, norsk eller engelsk. Svensk og estisk er {b:BETA}: de er av til å begynne med, og oversettelsene er maskinoversettelser.",
     "{ui:Verktøy}: slå tilleggsfunksjoner som spill og setningsoversetter av eller på. I Android-appen også {ui:Åpne delte lenker i denne appen}: slår du det av, åpnes lenker fra andre i nettleseren.",
     "{ui:Egne lister}, {ui:Historikk og favoritter}: administrasjon og tømming.",
     "{ui:Sikkerhetskopi}: lagre og flytte dataene {ref:backup}."
    ]
   },
   {
    "id": "sounds",
    "title": "Lyd og nedlastinger",
    "shots": [
     "16-sounds"
    ],
    "body": [
     "Siden har tre rader: {ui:Nordsamisk}, {ui:Finsk, norsk og engelsk} og {ui:Nedlastinger}. Under hver rad ser du det du har valgt nå.",
     "{ui:Nordsamisk}: velg {b:Biret}, {b:Máhtte} eller {b:Sunná}, og hør en prøve med ▶. Biret følger med appen. Máhtte og Sunná lastes ned først (ca. 25 MB), og virker deretter også uten nett. Uttalen er Divvuns samiske talesyntese.",
     "{ui:Finsk, norsk og engelsk}: velg {ui:Appens egen stemme} eller {ui:Enhetens egen stemme}. Enhetens egen stemme trenger ingen nedlasting. {ui:Fyll ut med enhetens stemme} leser ord som appen mangler lyd for, eller der lydene ikke er lastet ned. Valgene vises bare hvis enheten har en egnet stemme.",
     "På samme side laster du ned lydene til ordlister og øvelser, ett språk om gangen. Finnes ingen av stemmene for et ord, viser øvelsen det som tekst. På nettsiden trengs ingen nedlasting.",
     "{ui:Nedlastinger} viser hva som ligger på enheten, og hvor mye plass det tar. {ui:Slett} fjerner bare lydene på den raden. {ui:Lagrede uttaler} er ord du har lyttet til; du kan velge en maksimal størrelse.",
     "{ui:Flere ord}: {ic:spk} på ordkortet virker uten nett også for de vanligste ordene som ikke er i ordlistene, og egne lister får lyd. Trykk på et språk eller en stemme og velg antall.",
     "Når lydene er lastet ned, henter {ui:Se etter oppdateringer} nye og rettede lyder. Appen sjekker bare når du trykker på knappen.",
     "{ui:Kontroller nedlastede lyder} fjerner ødelagte, utdaterte og dobbeltlagrede lyder fra enheten. Det virker uten nett. Appen gjør den samme kontrollen selv én gang etter en oppdatering.",
     "{ui:Flytt lydene til en annen enhet}: {ui:Lagre lydene i en fil} lager en .satnivoices-fil av de nedlastede lydene. På en annen enhet henter {ui:Gjenopprett lyder} dem uten ny nedlasting.",
     "{b:Last ned alle ordformer} (32 MB) ligger på nettsiden under {ui:Språk}: sjeldnere bøyningsformer for søk uten nett. Slå av hvis du vil spare mobildata."
    ]
   },
   {
    "id": "backup",
    "title": "Sikkerhetskopi og flytting av data",
    "shots": [
     "17-backup"
    ],
    "body": [
     "Sátni FST har ingen brukerkonto, og ingenting sendes til en server. Egne lister, favoritter, historikk, øvingsfremdrift og innstillinger finnes bare på den enheten og i den nettleseren du bruker. Avinstallering eller tømming av nettleserdata sletter dem.",
     "{ui:Lagre sikkerhetskopi} samler alt i én fil (.satnibackup). Åpne den på en annen enhet med {ui:Gjenopprett sikkerhetskopi}. Filen virker på Android, Windows, Linux og i nettleseren.",
     "Sikkerhetskopien inneholder ikke selve lydene, men husker hvilke lyder som var lastet ned. Etter gjenoppretting spør appen om lydene som mangler: {ui:Last ned} henter dem, {ui:Gjenopprett fra lydfil} åpner en .satnivoices-fil, og med {ui:Ikke nå} laster du dem ned senere under {ui:Lyd og nedlastinger}.",
     "{h:Ny adresse}",
     "Nettversjonen flyttet i versjon 1.5.0 til {url:satni.somby.fi}. Brukte du den gamle adressen, åpner du den og trykker på kortet {ui:Sátni FST har flyttet} på startsiden: dataene flyttes til den nye adressen. Brukere av appene trenger ikke gjøre noe."
    ]
   },
   {
    "id": "help",
    "title": "Hjelp med oversettelser og tilbakemelding",
    "shots": [
     "18-auta"
    ],
    "body": [
     "{ui:Hjelp med oversettelser} (på startsiden) viser ord som mangler oversettelse. Du kan bekrefte et maskinelt forslag, skrive oversettelsen selv eller si fra hvis noe ser feil ut. Ti ord om gangen, du kan slutte når som helst.",
     "Svarene dine sendes med e-post og blir sjekket før de legges inn i ordboka.",
     "{h:Tilbakemelding}",
     "{ic:flag} på ordkortet melder fra om feil i akkurat det ordet. Annen tilbakemelding: {ui:Mer} → {ui:Bidra og støtt} → {ui:Send tilbakemelding}, eller {url:satni@somby.fi}.",
     "Kortet {ui:Giitu!} i {ui:Bidra og støtt} viser hvem som har hjulpet med appen.",
     "{h:Tips}",
     "De fleste sidene har en {ui:?}-knapp med en kort veiledning for akkurat den siden."
    ]
   }
  ],
  "credits": "Ordbok- og språkdata blant annet fra Giellatekno og Divvun (UiT Norges arktiske universitet), uttale Divvun. Laget av Juha Somby. Lisenser: i appen {ui:Mer} → {ui:Om og lisenser}.",
  "ref": "(punkt {n})"
 },
 "en": {
  "lang": "en",
  "qs_title": "Quick start",
  "man_title": "User guide",
  "version": "Version 1.7.0",
  "tagline": "North Sámi dictionary, inflection, practice and games",
  "footer": "Sátni FST · free North Sámi dictionary · satni.somby.fi",
  "toc": "Contents",
  "qs": [
   {
    "n": "1",
    "title": "Get started",
    "body": [
     "{b:In a browser:} {url:satni.somby.fi} – works on phones and computers. After the first load it also works offline. You can add it to your home screen.",
     "{b:Android:} Google Play, search for {i:Sátni FST}.",
     "{b:iPhone:} open {url:satni.somby.fi/app} in Safari → {ui:Share} → {ui:Add to Home Screen}.",
     "{b:Windows and Linux:} download from {url:satni.somby.fi}.",
     "The first time, you choose a language: Finnish, Norwegian or English. You can change it later in the settings."
    ]
   },
   {
    "n": "2",
    "title": "Look up a word",
    "body": [
     "Type in the search field in Sámi or English. Inflected forms are found too: {i:guliid} → {i:guolli}.",
     "The word card has translations, the inflection table and pronunciation {ic:spk}. The star {ic:star} adds the word to your favourites."
    ]
   },
   {
    "n": "3",
    "title": "Practise and play",
    "body": [
     "{ui:Word lists}: word lists by topic, e.g. colours, animals and clock times.",
     "{ui:Practice}: hear the word and answer in your head or out loud.",
     "{ui:Games}: choose, write, listen or match pairs. A new {i:Árvit} word puzzle every day."
    ]
   },
   {
    "n": "4",
    "title": "Make your own list",
    "body": [
     "Open a word and tap {ic:list} {ui:Add to list}. Choose a list or {ui:+ New list}.",
     "Your lists are under {ui:Word lists} → {ui:Your lists}, with {ui:Practice} and {ui:Play}."
    ]
   },
   {
    "n": "5",
    "title": "Share a list, practice or game",
    "body": [
     "Open your list and tap {ic:share}. Show the {b:QR code} on the board, {ui:Copy link}, {ui:Send…} it in a message or save a {ui:File (.satni)}.",
     "A ready game for learners: {ui:Games} → {ic:share} {ui:Share a game with learners}.",
     "A shared link opens straight in the app or the browser. You can also paste it under {ui:More} → {ui:Open link}."
    ]
   },
   {
    "n": "6",
    "title": "Sentence and Photo",
    "body": [
     "{ui:Sentence}: translates a short sentence from English into Sámi or from Sámi into English. The translation is a rough guide.",
     "{ui:Photo} (Android): take a photo of Sámi text and tap a word. The photo never leaves the phone."
    ]
   }
  ],
  "qs_note_h": "Important: no user account",
  "qs_note": [
   "Sátni FST has no account and no sign-in, and your data is not sent anywhere. {b:Your lists, favourites, history and settings exist only on the device and in the browser where you use the app.}",
   "A new device or browser starts empty. Move your data with a backup: {ui:More} → {ui:Settings} → {ui:Backup} → {ui:Save backup}, then open the file on the new device.",
   "{b:Did you use the old address} (sombyduodji.github.io/satni-fst)? Open the old address and tap the {ui:Sátni FST has moved} card on the home page. Your data comes along."
  ],
  "qs_help_h": "Help and feedback",
  "qs_help": [
   "Most pages have a {ui:?} button that tells you what you can do there.",
   "Mistakes, missing words and ideas: {ui:More} → {ui:Take part and support} → {ui:Send feedback}, or email {url:satni@somby.fi}.",
   "{pdf}Full user guide: {url:satni.somby.fi}"
  ],
  "intro": "Sátni FST is a free North Sámi dictionary. It has translations into English, Finnish and Norwegian, full inflection, pronunciation, and practice and games. The app works offline and has no ads and no user account.",
  "sections": [
   {
    "id": "start",
    "title": "Getting started",
    "shots": [
     "all-01-lang",
     "02-home"
    ],
    "body": [
     "{h:Where to get the app}",
     "{b:Browser:} open {url:satni.somby.fi} and choose {ui:Open the dictionary in your browser}. The web version works on phones and computers. Once the dictionary has loaded, it also works offline. On a phone you can add it to the home screen from the browser menu.",
     "{b:Android:} install from Google Play (search for {i:Sátni FST}).",
     "{b:iPhone and iPad:} open {url:satni.somby.fi/app} in Safari and wait for the dictionary to load. Tap the {ui:Share} button (a square with an arrow pointing up; on the newest iPhones it is in the {ui:⋯} menu by the address bar), choose {ui:Add to Home Screen} and tap {ui:Add}. The icon appears on the Home Screen, and the dictionary opens like an app, without Safari's address bar. After the first opening it also works offline.",
     "{b:Windows and Linux:} download from {url:satni.somby.fi} → {ui:Download the app}.",
     "{h:First start}",
     "Choose the interface language: Finnish, Norwegian or English. It also sets the language words are translated into. You can change it at any time: {ui:More} → {ui:Settings} → {ui:Languages}.",
     "{h:The home page}",
     "The home page shows a greeting of the day in Sámi, the word of the day, the {ui:Daily puzzle} (Árvit), buttons to practice, games, word lists and the {ui:Sápmi} map, and your recent searches and favourites. At New Year, on Sámi National Day, at Easter, Midsummer and Christmas it also shows a card with a greeting in Sámi and a link to words for the day.",
     "You can choose what the home page shows and in which order: {ui:More} → {ui:Settings} → {ui:Home page}. The checkbox shows or hides a part. Change the order by dragging a part by the handle at the right end of its row, or tap the handle and choose {ui:Up} or {ui:Down}. The four buttons have their own list. Hiding a part doesn't delete your search history or favourites, and {ui:Restore default order} brings everything back.",
     "{b:What’s new} opens once when the app has been updated to a new version. There you can also download the sounds of your menu language or choose the device’s own voice, and remove downloaded sounds you don’t use. Nothing is downloaded or removed unless you choose it. Open the page again with the {ui:?} button on the home page.",
     "The bar at the bottom leads everywhere: {ui:Home}, {ui:Word lists}, {ui:Practice}, {ui:Games}, {ui:Sentence}, on Android {ui:Photo}, and {ui:More}.",
     "Tap the tab you are already on to go back to that section's main view."
    ]
   },
   {
    "id": "search",
    "title": "Searching and the word card",
    "shots": [
     "03-word",
     "04-form"
    ],
    "body": [
     "Type a word in the search field in Sámi or English and tap {ic:search}. The special letters (á, č, đ, ŋ, š, ŧ, ž) are optional: {i:cahci} finds {i:čáhci}.",
     "{b:Inflected forms are found:} if you search for {i:guliid}, the app shows the base form {i:guolli} and tells you which form it was (genitive plural).",
     "{h:The word card}",
     "{ic:spk} hear the pronunciation · {ic:star} favourite · {ic:list} {ui:Add to list} · {ic:share} share the word · {ic:flag} report a mistake.",
     "Tabs: {ui:Inflection} (the table), {ui:Grade} (consonant gradation: strong GD and weak HD grade), {ui:Meanings}, {ui:Family} (derived words and compounds) and {ui:All}.",
     "Tap a form in the table to hear it and copy it. {ui:Question and focus endings} show the forms with {i:-go}, {i:-ge}, {i:-nai} and {i:-han}."
    ]
   },
   {
    "id": "lists",
    "title": "Word lists",
    "shots": [
     "05-sanastot",
     "06-list"
    ],
    "body": [
     "{ui:Word lists} has lists for over 70 topics: numbers, colours, question words, verbs, days of the week, clock times, family, animals, vehicles, musical instruments and more. Tap a section, such as {b:Nature}, and its lists open under the row. At the top is a search for topics, words or rules.",
     "Open a list to see the words with translations and examples. Tap a word to hear it or open its word card.",
     "At the top of the list: {ui:Practice} starts practising just this list at once, {ui:Play} opens a game with its words, and {ic:share} shares it.",
     "Under {ui:Grammar} you find consonant gradation explained with examples. Your own lists appear under {ui:Your lists}."
    ]
   },
   {
    "id": "sapmi",
    "title": "Sápmi",
    "shots": [
     "19-sapmi",
     "20-karttapeli"
    ],
    "body": [
     "{ui:Sápmi} is in the {ui:More} menu and on the home page: a map with the place names in Sámi. Zoom in with two fingers to see more names. Tap a name to see what kind of place it is, open its word card or add it to your favourites.",
     "Search for a place by its Sámi, Finnish or Norwegian name. The layers button above + and − sets how many names you see and whether villages, waters, fells and headlands are shown. Search always finds every place.",
     "Names on the map are in North Sámi first. A dotted line under a name means it is Inari, Skolt, Lule or South Sámi; the layers button lets you choose which of these languages show. It also has {ui:Sights}: churches, museums, parks and traditional places.",
     "{ui:Play} opens the map game: find the place on the map or choose its Sámi name. The game's {ic:gear} sets the tasks, lives and sound.",
     "The word card of a place name, the words in the place lists and the panel of a word in a photo have a map pin {ic:pin}: {ui:Show on map}."
    ]
   },
   {
    "id": "practice",
    "title": "Practice",
    "shots": [
     "07-harjoitus"
    ],
    "body": [
     "In practice you hear or see the word in another language, think for a moment and then hear the answer in Sámi. Answer in your head or out loud.",
     "Open a section, such as {b:Basic words}, and tap the lists you want to practise ({ui:Select all} picks the whole section). You can choose lists from several sections. Then tap {ui:Start}. The button shows the number of cards and the direction, e.g. English → Sámi.",
     "In the {ic:gear} settings you choose the direction, thinking time, pause after the answer and order (shuffled, list order or weak first). {ic:share} shares the chosen practice as a link.",
     "The {ui:Practice} button on the home page, when it says {ui:Continue} and the topic, and {ui:Continue} at the top of Practice pick up from the same card and round.",
     "Words you don't know: turn on {ui:Mark words for review} in the {ic:gear} settings and mark the word with {ui:Add to review}. Marked words are under {ui:Review words}, and {ui:Review} practises them from all topics.",
     "On Android, practice keeps going with the screen off, so you can listen while walking, for example."
    ]
   },
   {
    "id": "games",
    "title": "Games",
    "shots": [
     "09-pelit",
     "10-game"
    ],
    "body": [
     "{b:Árvit} is the daily word puzzle: guess a five-letter Sámi word in six tries. A new one every day. Open it from the home page ({ui:Daily puzzle}) or from Games.",
     "Other games: tap a topic, such as {b:Pictures} or {b:Basic words}, and its games open under the row. Then choose a game. A sheet opens at the bottom, where you choose how to play – {b:Vállje} (choose the right answer), {b:Čále} (write), {b:Guldal} (listen) or {b:Muitte} (memory) – and the variant: {b:Standard} (3 lives) or {b:60 s} timed. Your choice is remembered. Your own lists have a row of their own right below the Daily puzzle. At the top of the page is the {b:Round of the day}: ten questions from different games, new every day. Next to it you can continue an unfinished game or the one you played last. The {b:Pictures} row has picture games: choose the Sámi name for the picture or the picture for the name, write what the picture shows, or listen to the word and choose the picture; the pictures are in Muitte too.",
     "{b:Missing word}: a word is missing from the sentence, for example the right form of the verb {i:leat}. Choose it or write it yourself.",
     "{b:Place names}: find the Sámi place on the map among four pins, or choose its Sámi name. After the answer you see the name in other languages, and {ui:Show on the map} opens the place on the map.",
     "{b:Trophies}: you get bronze for one flawless round. Silver takes two rounds in a row: one flawless and one with 1–2 mistakes. Gold takes two flawless rounds in a row. In a round every word of the topic comes once, in big topics at most 30 words. The {ui:?} button tells more about trophies.",
     "A word you get wrong comes back a few questions later and must be answered right twice. Back during the answer feedback takes you straight to the game menu.",
     "Records are saved on the device. {ic:share} {ui:Share a game with learners} turns a ready game into a link or QR code."
    ]
   },
   {
    "id": "sentence",
    "title": "Sentence",
    "shots": [
     "11-lause"
    ],
    "body": [
     "{ui:Sentence} translates a short sentence from English into Sámi or from Sámi into English. Choose the direction at the top and type the sentence.",
     "{ui:Sentence} and {ui:Photo} are {b:BETA}: they still make mistakes. The translation is built from the dictionary's words and inflected forms. It is a {b:rough guide}: check the words. Tap a word to see its meanings or swap it for another.",
     "{h:Photo (Android only)}",
     "In the {ui:Photo} tab you can take a photo of Sámi or English text or pick one from the gallery. You can also share a photo from another app: {ui:Share} → Sátni FST. Choose the photo's language and the translation language with the language button at the top. The text is recognised on the phone, and the photo never leaves the device.",
     "{b:Tap a word} to see its base form and translation. The blue button opens the word card, {ui:Save} adds the word to your own list, and {ui:Fix} corrects a word that was read wrong.",
     "{ui:Translate} puts the translations on top of the words in the photo. Tap to keep them on, or hold to see them only while you hold.",
     "{ui:Pick sentence} translates a sentence: tap its first and last word. With {ui:Choose words} you pick the words one by one."
    ]
   },
   {
    "id": "own",
    "title": "Your lists and sharing",
    "shots": [
     "14-ownlist",
     "15-share"
    ],
    "body": [
     "{h:Make a list}",
     "On a word card: {ic:list} {ui:Add to list} → choose a list or {ui:+ New list}. You can also create a list under {ui:Word lists} → {ui:Your lists} → {ui:New list} and add words with {ui:+ Add words}. {ui:Choose a picture} gives the list its own picture, which goes along when you share the list.",
     "{ui:Practice} and {ui:Play} work as on the ready-made lists. {ic:gear} renames the list or deletes words or the whole list. {ui:Download} downloads the pronunciation of the list's words to the device.",
     "{h:Share}",
     "Tap {ic:share}. Options: {b:QR code} (learners scan it with the phone camera), {ui:Copy link}, {ui:Send…}, {ui:Copy as text}, {ui:Save as image} and {ui:File (.satni)} for long lists.",
     "{h:Open a shared list}",
     "On a phone, tap the link or scan the QR code and tap {ui:Save}. In a browser the link opens directly.",
     "{ui:More} → {ui:Open link} works on every device: paste the link and tap {ui:Open}, or choose {ui:QR code picture} or {ui:.satni file}.",
     "If you already have the same list, your own list opens. If the shared list has more words, you can add the missing words to your list or save it as a new list."
    ]
   },
   {
    "id": "settings",
    "title": "The More menu and settings",
    "shots": [
     "12-menu",
     "13-settings"
    ],
    "body": [
     "{ui:More} opens a panel with {ui:Sápmi}, {ui:History}, {ui:★ Favourites}, {ui:Settings}, {ui:User guide}, {ui:Open link}, {ui:Take part and support} and {ui:About and licences}.",
     "{h:Settings}",
     "{ui:Home page}: what the home page shows and in which order.",
     "{ui:Theme and text size}: light or dark theme and text size.",
     "{ui:Word card}: what the word card shows, e.g. gradation colours.",
     "{ui:Sounds and downloads}: voice, downloads and storage {ref:sounds}.",
     "{ui:Languages}: the menu language, the languages you search with and see on the word card, Sámi languages and machine translations. You can choose several languages. At least one must be Finnish, Norwegian or English. Swedish and Estonian are {b:BETA}: they are off at first, and the translations are machine translations.",
     "{ui:Tools}: switch extra features such as games on or off. In the Android app also {ui:Open shared links in this app}: when it is off, links from others open in the browser.",
     "{ui:Your lists}, {ui:History and favourites}: manage and clear.",
     "{ui:Backup}: save and move your data {ref:backup}."
    ]
   },
   {
    "id": "sounds",
    "title": "Sounds and downloads",
    "shots": [
     "16-sounds"
    ],
    "body": [
     "The page has three rows: {ui:North Sámi}, {ui:Finnish, Norwegian and English} and {ui:Downloads}. Each row shows your present choice.",
     "{ui:North Sámi}: choose {b:Biret}, {b:Máhtte} or {b:Sunná}, and hear a sample with ▶. Biret is included in the app. Máhtte and Sunná are downloaded first (about 25 MB) and then work offline too. The pronunciations are Divvun's Sámi speech synthesis.",
     "{ui:Finnish, Norwegian and English}: choose {ui:The app’s own voice} or {ui:This device’s own voice}. The device’s own voice needs no download. {ui:Fill gaps with the device’s voice} reads words that the app has no sound for or whose sounds aren’t downloaded. The choices show only if the device has a suitable voice.",
     "On the same page you download the sounds for word lists and practice, one language at a time. If a word has neither voice, practice shows it as text. On the website no download is needed.",
     "{ui:Downloads} shows what is on the device and how much space it takes. {ui:Delete} removes only the sounds on that row. {ui:Saved pronunciations} are words you have listened to; you can choose a maximum size for them.",
     "{ui:More words}: {ic:spk} on the word card also works offline for the most common words that aren't in the word lists, and your own lists get sounds. Tap a language or a voice and choose how many.",
     "Once the sounds are downloaded, {ui:Check for updates} fetches new and fixed ones. The app only checks when you tap the button.",
     "{ui:Check downloaded sounds} removes broken, outdated and duplicate sounds from the device. It works offline. The app runs the same check by itself once after an update.",
     "{ui:Move sounds to another device}: {ui:Save voices to a file} puts the downloaded voices in a .satnivoices file. On another device, {ui:Restore voices} brings them back without downloading again.",
     "{b:Download all word forms} (32 MB) is on the website under {ui:Languages}: rarer inflected forms for offline search. Turn it off to save mobile data."
    ]
   },
   {
    "id": "backup",
    "title": "Backup and moving your data",
    "shots": [
     "17-backup"
    ],
    "body": [
     "Sátni FST has no user account, and nothing is sent to a server. Your lists, favourites, history, practice progress and settings exist only on the device and in the browser you use. Uninstalling the app or clearing browser data deletes them.",
     "{ui:Save backup} puts everything in one file (.satnibackup). Open it on another device with {ui:Restore backup}. The file works on Android, Windows, Linux and in the browser.",
     "The backup doesn't contain the sounds themselves, but it remembers which ones were downloaded. After a restore the app asks about the missing sounds: {ui:Download} fetches them, {ui:Restore from voice file} opens a .satnivoices file, and with {ui:Not now} you download them later under {ui:Sounds and downloads}.",
     "{h:New address}",
     "In version 1.5.0 the web version moved to {url:satni.somby.fi}. If you used the old address, open it and tap the {ui:Sátni FST has moved} card on the home page: your data moves to the new address. App users don't need to do anything."
    ]
   },
   {
    "id": "help",
    "title": "Help with translations and feedback",
    "shots": [
     "18-auta"
    ],
    "body": [
     "{ui:Help with translations} (on the home page) shows words that lack a translation. You can confirm a machine suggestion, write the translation yourself, or tell us if something looks wrong. Ten words at a time; stop whenever you like.",
     "Your answers are sent by email and checked before they go into the dictionary.",
     "{h:Feedback}",
     "{ic:flag} on the word card reports a mistake in that word. Other feedback: {ui:More} → {ui:Take part and support} → {ui:Send feedback}, or {url:satni@somby.fi}.",
     "The {ui:Giitu!} card in {ui:Take part and support} shows who has helped make the app.",
     "{h:Tip}",
     "Most pages have a {ui:?} button with a short guide to that page."
    ]
   }
  ],
  "credits": "Dictionary and language data from Giellatekno and Divvun, among others (UiT The Arctic University of Norway), pronunciations by Divvun. Made by Juha Somby. Licences: in the app, {ui:More} → {ui:About and licences}.",
  "ref": "(section {n})"
 }
};
