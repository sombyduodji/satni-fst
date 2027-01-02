# Muutokset

Sátni FST:n kaikki versiot. Lataukset: [GitHub-julkaisut](https://github.com/sombyduodji/satni-fst/releases).
[English](CHANGELOG.md) · [Norsk](CHANGELOG.nb.md)

## 1.6.7 — 2027-01-02

- **Lause saameksi:** sovelluksessa on nyt sama uudempi lausekääntäjä kuin 1.7.0:n testiversiossa. Kielto ei enää katoa eikä siirry väärään paikkaan: *Miksei hän kuuntele minua?* on *Manne ii son guldal mu?*, norjan *Jeg prøvde å ikke le* on *Mun geahččalin leat boaguskeahttá* ja englannin *I hope not to see him* on *Mun doaivvun leat oainnekeahttá su*.
- **Lause saameksi:** lauseet, jotka alkavat tervehdyksellä, anteeksipyynnöllä tai sanalla *mutta*, pysyvät ehjinä: *Anteeksi, missä asema on?* on *Ándagassii, gos lea stašuvdna?* Myös monen muun lauseen sanajärjestystä, päätteitä ja arkisanoja on korjattu suomesta, norjasta ja englannista. *I will wake him* on *Mun bovttán su*, *Did he leave me?* on *Guđiigo son mu?* ja *Nobody will leave me* on *Oktage ii guođe mu*.
- **Lause saamesta:** *Bures! Mo dus manná?* on *Hei! Miten sinulla menee?*, *Mun lean náitalan nissonolbmuin* on *Minä olen naimisissa naisen kanssa*, *Girji leage buorre* on *Kirja on hyvä* ja *Mun human Tronda beatnaga birra* on *Minä puhun Trondin koirasta*.
- **Haku:** passiivimuodot, joilla ei löytynyt mitään, löytyvät nyt: *ásahuvvojedje* → *ásahit*, *váldojedje* → *váldit*.
- **Pelit:** *Tarkista* toimii ensimmäisellä napautuksella, kun näppäimistö on auki. Árvitissa sana ja putki ovat oikein myös, kun peli on auki yli keskiyön, eikä katkennut putki enää näy.
- **Äänet ja varmuuskopio:** äänten palautus tiedostosta toimii paremmin hitailla puhelimilla, näyttää edistymisen ja sen voi perua. Varmuuskopion palautus ei enää tee toista kopiota sanalistasta, joka sinulla jo on.
- **Aloitussivu:** saamelaisten kansallispäivän kortti mahtuu kapealle näytölle myös hyvin suurella tekstillä.
- **Tietokone:** sarkain ei enää jää jumiin suljetulle riville.
- **QR-koodit:** suurimmatkin listakoodit voi lukea kuvasta.
- **Harjoitus:** aiheiden valitseminen ja *Aloita*-painike eivät enää lakkaa toimimasta, kun äänten lataus tai tarkistus valmistuu sivun ollessa auki.
- **Jaetut linkit:** jaettu inarinsaamen peli avautuu inarinsaameksi myös heti käynnistyksen jälkeen, ja jaettu harjoitus avautuu myös, kun pelien kieleksi on valittu inarinsaame.
- **Varmuuskopio:** jos varmuuskopio ei mahdu laitteelle, *Korvaa* jättää nyt kaiken ennalleen. Ennen omat sanalistat saattoivat kadota.
- **Käynnistys:** jos verkosta tulee sanakirjan sijasta jotain muuta, esimerkiksi kirjautumissivu, sovellus ei enää jää jumiin: se yrittää uudelleen tai näyttää painikkeen *Yritä uudelleen*.

## 1.6.6 — 2026-12-28

- **Täynnä oleva tallennustila:** jos puhelimen tai tietokoneen tallennustila täyttyi kokonaan, sovellus saattoi kadottaa omat listat, suosikit, asetukset ja muut tallennetut tiedot. Nyt sovellus pitää niistä toisen kopion laitteella ja palauttaa puuttuvat tiedot seuraavalla käynnistyksellä. Ilmoitus kertoo, jos muutosta ei voitu tallentaa.
- **Tietokoneversiot:** viimeisimmät muutokset tallentuvat myös silloin, kun suljet ohjelman heti muutoksen jälkeen, ja kun järjestelmä sulkee sen, esimerkiksi uloskirjautumisessa.
- **Lause saameksi:** osa lauseista kääntyi päinvastaiseksi. Englannin *We have no more milk* on nyt *Mis ii leat šat mielki*, *Pue takki päälle* ja norjan *Ta på deg jakken* ovat *Cokka jáhka*, ja *Ta av deg skoene* on *Nuola gápmagiid*.
- **Lause saameksi:** monia monikoita ja arkisanoja korjattu: *uutiset* → *ođđasat*, *häihin* → *heajaide*, norjan *øya* → *suolu*, *dyr og planter* ja *Barn leker* → *Mánát stohket*, englannin *cats and dogs*, *experiences* ja *works*. Lisäksi *isompi* ja *isoin*, *toisiaan*, *pakkasasteet* ja *Mihin aikaan?*
- **Lause saamesta:** *Juovllat bohtet* on *Joulu tulee*. Norjaksi ja englanniksi *lea cuovkkas* on *er i stykker* / *is broken*, *lea buozus* on *er syk* / *is sick* ja *Mus lea eará biila* on *Jeg har en annen bil* / *I have another car*.
- **Haku:** *huomenta* löytää sanan *buorre iđit*, ja englannin *bird* avaa ensin sanan *loddi*. Ehdotusten pitkät käännökset eivät enää katkea kapealla näytöllä.
- **Tekstin jakaminen sovellukseen:** pitkä teksti ei enää jumita suomenkielistä sovellusta moneksi sekunniksi.
- **Sanakortti:** merkityksen 🔈 näkyy myös kortilla, joka avataan heti käynnistyksen jälkeen. Hyvin suurella tekstillä hakukenttä ja ikkunoiden painikkeet mahtuvat näytölle.
- **Linux (AppImage):** mukana olevissa järjestelmäkirjastoissa on uusimmat tietoturvakorjaukset.

## 1.6.5 — 2026-12-26

- **Verkkosovellus:** suosikit ja hakuhistoria eivät enää katoa, kun sovellus on auki kahdessa välilehdessä, eikä kieli vaihdu takaisin.
- **Verkkosovellus:** sanakirja avautuu ilman verkkoa myös heti päivityksen jälkeen.
- **Lause, pohjoissaameksi:** *Otan takkini mukaan* on nyt *Válddán iežan jáhka mielde*: oma asia on *iežan* tai *iežat*. Korjattu myös *Haluan tuota kahvia*, *tätä aluetta*, *He näkevät toisensa*, englannin *Come to me* ja *in our house* sekä norjan *Mandag begynner skolen* ja *Kom uten meg*. Suomen lauseessa tuntematon sana jää hakasulkeisiin ja muu lause käännetään.
- **Lause, pohjoissaamesta:** vastaus ei enää riipu siitä, mitä kieltä käytit aiemmin. *Mun logan iežan girjji* on *Minä luen minun kirjani*, ja *manaime* on *menimme*.
- **Lause ja sanakortti, suomeksi:** *Mu eadni* on *Minun äitini* eikä *Minun äidini*, samoin *poikani*, *kattoni* ja *käteni*.
- **Kuva:** kuvan lause taipuu oikein myös silloin, kun se käännetään eri kielelle kuin sovelluksen kieli.
- **Haku:** tavallinen sana tulee ennen samannäköistä harvinaista saamen sanaa (*silta* → *šaldi*, norjan *bordet* → *beavdi*).
- **Lataukset:** kun äänipalvelin rajoittaa latauksia, sovellus odottaa ja jatkaa itsestään.
- **Pelit:** väärä vaihtoehto ei ole enää joskus myös oikea vastaus, ja asetuspainike pysyy ruudulla suurellakin tekstillä.
- Saamelainen nimi jaetussa lauseessa ei enää käännä suuntaa väärin päin, sanakortin huomautukset ovat sovelluksen kielellä eikä päivän sana toistu seuraavana päivänä.

## 1.6.4 — 2026-12-26

- **Haku:** arkisanat avaavat ensin oikean sanan. Taivutusmuoto avaa saman sanan kuin perusmuoto (*joen* → *johka*, *veden* → *čáhci*, norjan *barna* → *mánná*), ja tavallinen sana tulee ennen samannäköistä nimeä. Englannin *cat* avaa nyt sanan *bussá* ja *church* sanan *girku*.
- **Haku:** nopea Enter avaa saman sanan kuin ehdotusten odottaminen. Englannin *my*, *their*, *she* ja *him* avaavat oikean pronominin, ja ilman saamen kirjaimia kirjoitettu saamen sana löytyy useammin (*cuojahit* → *čuojahit*).
- **Lause, pohjoissaameksi:** monet arkilauseet kääntyvät nyt oikein suomesta, norjasta ja englannista: nimet (*odottaa Biretiä* → *vuordit Bireha*), viikonpäivät, *oma*, *ilman minua* ja yhdyssanat. *Laukku* ja *kassi* ovat kaikilla kielillä *lávka* tai *seahkka* eivätkä *busse*, joka tarkoittaa yleensä bussia.
- **Lause:** sana *constructor* ei enää sotke käännöstä.
- **Verkkosovellus:** käynnistys ilman verkkoa ei enää yritä ladata kaikkia ääniä uudelleen.

## 1.6.3 — 2026-12-25

- **Lause:** kielto ei enää katoa saamennoksesta. Esimerkiksi *Røyk ikke her!* tai *She had no friends* saattoi kääntyä päinvastaiseksi; nyt *Ale borggut dáppe!* ja *Sus eai lean ustibat.* Korjattu myös *ettei*-lauseet, *Voinko maksaa kortilla?*, *Mennään kotiin!*, *Päähäni sattuu* ja monta muuta arkilausetta molempiin suuntiin ja kaikilla kolmella kielellä.
- **Lause:** lyhyt saamenkielinen lause ei enää jumita näyttöä hetkeksi Androidissa. Aiempi käännös tehdään uudelleen, kun sovelluksen kieli vaihtuu.
- **Sanakirja:** englanti noin 230 yleiselle sanalle, joilta se puuttui. Taivutustaulukko näyttää muotojen käännökset myös englanniksi. *ráidu* on myös ”sarja”. Käännös ei enää katkea sulkeiden sisällä olevaan pilkkuun.
- **Haku:** yleisen sanan taivutusmuoto tulee ennen harvinaista sanaa, jolla ei ole käännöstä (*oahpaheaddjit* → *oahpaheaddji*).
- **Kuva:** liian pieni kuva saa oman viestin, eikä epäonnistunut kuva jätä edellisen kuvan sanoja näkyviin. Iso kirjain virkkeen alussa ei enää tee tavallisesta sanasta nimeä. Englannin voi valita kuvan käännöskieleksi sovelluksen kaikilla kielillä, ja *Valitse itse* toimii myös englanniksi. Vihje kertoo, kun kuvan teksti on eri kieltä kuin sovellus.
- **Harjoitus:** *Kellonajat* toimii myös englanniksi, ja ilman verkkoa äänet kuuluvat sovelluksen kielellä.
- **Verkkosovellus:** jos yhteys katkeaa latauksen aikana, sovellus yrittää uudelleen ja näyttää sitten selkeän viestin ja *Yritä uudelleen* -painikkeen.
- **Android:** näytön ylä- ja alapalkki noudattavat sovelluksen omaa vaaleaa tai tummaa teemaa.
- Suurempi tekstikoko (130 %) ei enää katkaise painikkeiden tekstejä, ja lausekentällä ja ilmoituslomakkeella on nimet ruudunlukijalle.

## 1.6.2 — 2026-12-24

- **Kuva:** kuvan sanojen haku ei enää jumita sovellusta. Runsassanainen suomenkielinen kuva saattoi Androidilla jähmettää näkymän jopa minuutiksi tai pidemmäksikin ajaksi; nyt sanat tarkistetaan pienissä osissa ja näkymä vastaa koko ajan. Sanojen haku on myös nopeampi.
- **Kuva:** kuva, jossa on läpinäkyvä tausta (esimerkiksi PNG-kuvakaappaus mustalla tekstillä), luetaan taas; ennen se antoi ilmoituksen ”Kuvasta ei löytynyt tekstiä”.
- **Kuva:** nopea kaksois- tai kolmoisnapautus *Valitse kuva* -painikkeeseen avaa vain yhden kuvavalitsimen.
- **Árvit:** vastaaminen jo pysäytetyssä pelissä ei enää näytä virhettä eikä tallenna arvausta.

## 1.6.1 — 2026-12-23

- **1.5.x-versiolla ladatut saamen sanaäänet** soivat taas heti sovelluksen käynnistyttyä. Ennen ensimmäinen kuuntelu käynnistyksen jälkeen saattoi jäädä äänettömäksi tai käyttää verkon puhepalvelua, koska leikkeet on tallennettu vanhalla osoitteella.
- **Tietoja → Lähteet, lisenssit ja tietosuoja** kertoo nyt Androidin WebView-komponentista ja Safe Browsingista (sovelluksessa pois päältä; Googlelle ei lähetetä mitään) ja linkittää koko tietosuojaselosteeseen osoitteessa satni.somby.fi/privacy.html.

## 1.6.0 — 2026-12-22

- **Käyttöohje sovelluksessa** (*Lisää → Käyttöohje*): pikaopas ja koko ohje suomeksi, norjaksi ja englanniksi, sisällysluettelo ja *Avaa*-painikkeet, jotka vievät suoraan oikealle sivulle.
- **Lause englanniksi:** lauseiden kääntäminen toimii nyt myös englanninkielisellä käyttöliittymällä (englanti → pohjoissaame ja pohjoissaame → englanti).
- **Harjoitus jatkuu siitä, mihin jäit:** *Jatka* aloittaa samasta kortista ja kierroksesta eikä alusta. Sanaston *Harjoitus*-painike aloittaa harjoittelun heti.
- **Pelit:** väärin mennyt sana palaa muutaman kysymyksen päästä, ja se pitää osata kahdesti (myös kolmen elämän pelissä ja 60 sekunnin haasteessa). Pelit eivät enää lisää sanoja Harjoittelun kerrattaviin, joten pelin asetuksista on poistettu *Kertaus*-kytkin; kerrattavat sanat merkitään Harjoittelussa. Takaisin vastauksen palautteen aikana poistuu pelistä heti.
- **Jaetut listat:** uusi *Avaa jaettu linkki* -ikkuna (liitä, avaa, QR-kuva tai tiedosto). Jos sinulla on jo sama lista missä tahansa sanajärjestyksessä, oma listasi avautuu; jos jaetussa on enemmän sanoja, voit lisätä puuttuvat tai tallentaa sen uutena listana.
- **Liikkuminen:** nykyisen välilehden uusi napautus alapalkissa palaa osion päänäkymään. *Lisää*-valikolla on uusi asettelu, ja tyhjä historia ja suosikit näyttävät vihjeen.
- **Android:** satni.somby.fi-linkit avautuvat suoraan sovelluksessa (Android 12 ja uudemmat). Tabletit ja avatut taittopuhelimet kääntyvät vapaasti; puhelimet pysyvät pystyssä.
- **99 uutta suomennosta** äidinkieliseltä pohjoissaamen puhujalta (esimerkiksi *telefončoahkkin* = puhelinkokous, *bálges* = paliskunta).
- **Varmuuskopio:** yhdistäminen säilyttää lähetetyt *Auta käännöksissä* -vastaukset. Siirtolinkki kertoo, että tiedot tulevat linkistä.
- **Tietoturva:** työpöytäsovellus lähettää sisällön suojauskäytännön myös otsakkeena, ja Linuxissa Chromiumin hiekkalaatikko on päällä aina, kun järjestelmä sallii sen.
- **Sanakortti:** astevaihtelurivillä on vahva ja heikko esimerkkimuoto jokaisella sanalla (*leat, lean*; *máŋga, máŋgga*). Kysymysliitteinen muoto avaa ensin verbin (*gullogo* → *gullot*, kuuluuko).
- **Haku:** tavuviivoin kirjoitettu yhdyssana löytyy (*boazo-guohtun* → *boazoguohtun*). Jaettu sanalinkki (…/app/#/sana/…) avaa sanakortin sovelluksessa.
- **Lause:** isolla kirjoitettu *Mun* keskellä lausetta käännetään, sanojen välinen ajatusviiva säilyy, ja verbin muut merkitykset tarjotaan samassa muodossa (*Mii mannat* → *menemme*, *kuljemme*).
- **Käyttöohje:** miten selainversion saa iPhonen ja iPadin Koti-valikkoon.
- **Ladatut äänet:** suuret äänilataukset (yli noin 19 000 leikettä) toimivat taas Chromessa, Androidissa ja työpöytäsovelluksissa. Äänet tallennetaan nyt 16 osaan, ja aiemmat lataukset siirretään kerran automaattisesti. Ensimmäinen kuuntelu käynnistyksen jälkeen ei enää odota ladattujen äänten luetteloa, ja saamen sanaäänten uudet koot näkyvät heti, kun ne julkaistaan.
- **Ilman verkkoa:** päivitystarkistus kertoo, ettei yhteyttä ole, eikä näytä *Ajan tasalla*, ja äänten lataus pysähtyy heti yhteyden katketessa ja tarjoaa *Yritä uudelleen*. Divvunin puhe lopettaa yrittämisen 15 sekunnin jälkeen omalla viestillä.
- **Yksityisyys (Android):** sovellus ottaa yhteyttä vain omiin osoitteisiinsa. Selainkomponentin omat Google-haut ja Safe Browsing -tarkistukset ovat pois päältä; tietosuojasivu kertoo tästä.
- **Varmuuskopiot ja tiedostot:** selkeät viestit liian suurista, lukukelvottomista tai vioittuneista tiedostoista ja epäonnistuneista palautuksista. Epäonnistunut *Korvaa*-palautus perutaan, joten tietosi säilyvät.
- **Lause** alkaa tyhjällä lauseella; *Palauta edellinen lause* tuo edellisen takaisin.
- Korjauksia: alapalkki palaa näppäimistön sulkeuduttua puhelimen selaimessa; välilehdelle ei jää kohdistuskehää Takaisin-näppäimen jälkeen; Esc sulkee ensin ohje- ja asetusikkunat; Harjoituksen *Seuraava*-painikkeen tuplanapautus ei ohita korttia; kuuntelupeli tarjoaa omat listat, joiden sanoille on ladattu ääni; listan *Pelaa*-painike aloittaa valitun pelin; ensimmäisen käynnistyksen kielivalintaa ei voi sulkea valitsematta; alapalkin tekstit mahtuvat taas tekstikoon vaihtuessa; pitkä painallus poistaa sanan valikon historiasta Androidissa; pelitilastossa lukee *paras tulos*; kirjoituspeli ei anna pistettä väärän yrityksen jälkeen; näppäimistö sulkeutuu Enterillä haun jälkeen; asetusten otsikot ja tekstit mahtuvat suurimmallakin tekstikoolla; 16 lyhyttä -s-loppuista saamen ääntämistä leikattiin uudelleen, niin että loppu-*s* kuuluu.

## 1.5.3 — 2026-12-17

Vain verkkoversio (satni.somby.fi); Android-, Windows- ja Linux-sovellukset pysyvät versiossa 1.5.2.

- **Äänet soivat verkkoversiossa heti.** Kun ääntämisiä oli ladattu paljon, jokainen ääni saattoi odottaa puhelimessa noin 4 sekuntia, ja useat äänet yhtä aikaa saattoivat jumittua minuuteiksi ja estää sanakirjan avautumisen. Nyt äänet alkavat heti.

## 1.5.2 — 2026-12-17

- **Kuuntelupeli:** omien listojen sanat, joille on ladattu ääntäminen, soivat nyt, vaikka Asetuksissa on valittu toinen ääni (esimerkiksi ääntämiset ladattu Biretillä ja valittuna Sunná). Ennen peli tarjosi näitä sanoja mutta oli äänetön.
- Alapalkki palaa näppäimistön sulkeuduttua puhelimen selaimessa.
- Takaisin pelin vastauspalautteen aikana vie pelivalikkoon yhdellä painalluksella.
- **Android:** sovellus ei enää sulkeudu, kun se siirtyy taustalle sen jälkeen, kun on avattu paljon sanoja (noin 50 tai enemmän) peräkkäin.
- Varmuuskopion palautus säilyttää saamen sanojen ääntämisten valinnan (Top 5 000); ennen se piti valita uudelleen.

## 1.5.1 — 2026-12-13

- **Omien listojen laitteelle ladatut ääntämiset soivat nyt peleissä.** Sana, jolla ei ole sovelluksen omaa äänitettä (esimerkiksi *čoarbbealli*), oli peleissä äänetön, vaikka sen ääntäminen oli jo laitteella. Nyt se soi ilman verkkoa kuten Harjoituksessa.
- **Android:** kun Android oli sulkenut sovelluksen taustalla, avaaminen ei enää hae vanhaa jaettua sanaa uudelleen, vaan palaat siihen, mihin jäit.
- Etusivun käännetty tervehdys vaihtaa kieltä heti.

## 1.5.0 — 2026-12-13

Omat sanalistat, jaettavat harjoitukset ja pelit, varmuuskopio, ladattavat ääntämiset ja uusi osoite: **https://satni.somby.fi**.

- **Uusi osoite verkkosovellukselle ja kotisivulle: [satni.somby.fi](https://satni.somby.fi).** Vanha osoite toimii yhä ja näyttää kortin, joka vie uuteen osoitteeseen ja siirtää suosikit, historian, omat listat ja muut tiedot mukana.
- **Omat sanalistat** Sanastoissa: lisää sanoja sanakirjasta, harjoittele niitä Harjoituksessa ja pelaa niillä kaikissa peleissä. Jaa lista linkkinä, QR-koodina tai `.satni`-tiedostona; vastaanottaja tallentaa sen yhdellä napautuksella. Valmiin listan voi kopioida omaksi. Suosikit ovat automaattinen lista (★).
- **Jaa harjoitus tai peli** (opettajille): Harjoituksen ja pelivalikon jakonappi tekee valituista aiheista ja asetuksista linkin tai QR-koodin.
- **Harjoitus myös norjaksi ja englanniksi:** 3 190 korttia norjankielisellä äänellä (myös 144 kellonaikaa) ja 3 039 englanninkielisellä.
- **Varmuuskopio:** *Asetukset → Varmuuskopio* tallentaa asetukset, omat listat, suosikit, historian, harjoittelun edistymisen ja pelien ennätykset yhteen `.satnibackup`-tiedostoon, jonka voi palauttaa millä tahansa laitteella. Ladatut äänet voi tallentaa erikseen `.satnivoices`-tiedostoon.
- **Äänet ja lataukset** (*Asetukset*): Máhtte ja Sunná ovat ladattavia äänipaketteja (Biret on sovelluksessa valmiina); saamen sanojen ääntämiset kaikilla kolmella äänellä (*Top 5 000* tai *Top 10 000*) sekä suomen-, norjan- ja englanninkieliset sanaäänet omille listoille. Ladattu ääntäminen soi laitteelta, myös ilman verkkoa. *Tarkista päivitykset* tarkistaa vain, kun napautat sitä.
- **Lause (lauseiden käännös):** satoja parannuksia, ennen kaikkea norja ja englanti molempiin suuntiin. Pitkät tekstit käännetään virke kerrallaan, edistyminen näkyy ja *Peruuta* toimii; tekstin enimmäispituuden (oletus 300 merkkiä) voi nostaa 2 000:een. Tarkoitus liikeverbin jälkeen: *Mii mannat ihttin vuovdái murjet* = Menemme huomenna metsään poimimaan marjoja.
- **Haku:** *Tarkoititko*-ehdotukset kirjoitusvirheisiin (*cahcci* → *čáhci*); haku toimii ilman ä-, ö-, æ-, ø- ja å-kirjaimia; englannin ja norjan haussa artikkeli ja infinitiivin merkki ohitetaan; sanastojen ilmaukset löytyvät (*mitä kuuluu* = *Mo manná?*); *Puuttuuko sana?* -lomake.
- **Sanakirja:** 96 uutta äidinkielisten puhujien suomennosta, 659 uutta *-vuohta*-sanaa, 2 941 yhdyssanaehdotusta (merkitty *tarkistamaton*), espanjan karkeiden ja loukkaavien käännösten merkinnät, ja pronominien muodot linkittyvät taas oikeaan perussanaan.
- **Sanakortti:** *Jaa sana*; sanaston käännöksen voi kuunnella; muiden saamen kielten käännökset merkitään kielellään.
- **Sama näkymä kaikkialla:** alapalkki (Aloitus, Sanastot, Harjoitus, Pelit, Lause, Lisää) puhelimissa, tableteissa ja tietokoneella; Takaisin ja Esc sulkevat näkymät. Suuremmat napautusalueet ja parempi kontrasti.
- **Inarinsaamen** pelit ja sanastot merkitään kokonaan inarinsaameksi kaikilla käyttöliittymän kielillä.
- **Korjauksia:** sovellus käynnistyy, vaikka asetukset olisivat vioittuneet tai selain estäisi sivuston tiedot; Android ei enää sulkeudu, kun verkkonäkymä kaatuu; paljon korjauksia kapeille näytöille ja suurelle tekstille.

## 1.4.0 — 2026-12-08

Uusia sanastoja ja pelejä, uusi aloitussivu ja Harjoitus alapalkkiin.

- **Uusi aloitussivu.** Päivän sana on pääkortti, jossa on kaksi sen taivutusmuotoa (napautus avaa taivutustaulukon siihen muotoon) ja kaiutinpainike. *Jatka siitä mihin jäit* aloittaa viimeisimmän harjoituksen uudelleen. Puhelimessa työkalut ovat alapalkissa; leveällä näytöllä (verkko ja työpöytä) ne ovat kuvakkeina oikeassa yläkulmassa ja sivu on kaksipalstainen.
- **Harjoitus alapalkissa** (leveällä näytöllä yläpalkissa). Asetukset (suunta, miettimisaika, järjestys) ovat ⚙-painikkeen ja ohje ?-painikkeen takana.
- **Uudet sanastot**, äänitteet kolmella äänellä (Biret, Máhtte, Sunná, Divvun) ja kuunteluharjoitus:
  - *Koti*: Talo ja huoneet, Huonekalut, Keittiö, Sähkö ja laitteet, Kylpyhuone ja siivous, Työkalut.
  - *Ruoka* kaupan osastojen mukaan: Maito ja munat, Leipä ja vilja, Liha ja kala, Kuivat tuotteet, Juomat ja valmisruoka.
  - *Verbit*: 109 verbiä aiheittain, myös Liikkuminen ja lepo (*vuoiŋŋastit*, *nohkkat*, *čohkkedit*, *njuiket*). *Verbit: preesens* harjoittaa niitä kaikissa yhdeksässä persoonassa (981 korttia: *minä menen* → *mun manan*).
  - *Keho*, *Vaatteet*, *Tunteet ja olo* sekä *Kalastus ja metsästys* (42 sanaa: kalat, kalastus, metsästys); lumen ja jään sanoja.
  - *Tervehdykset* uudistettu: 8 osiota, 38 ilmausta vastauksineen ja hyvästit yhdelle, kahdelle tai useammalle.
  - Sanastoja voi hakea myös inarinsaameksi.
- **Uudet pelit:** *Muitte* (muistipeli), *Árvit* (päivän sana-arvoitus; voitetun pelin voi jakaa), *Sanelu* Čálessa (kuuntele ja kirjoita) ja 60 sekunnin haaste Vállje-, Čále- ja Guldal-tavoissa (väärä −3 s, viisi putkeen +2 s, omat ennätykset).
- **Pelit:** aihepeleissä saamenkielinen sana kuuluu (kysymys sen tullessa, oikea vastaus vastaamisen jälkeen); jokaisella aihepelin sanalla on äänite kolmella äänellä. Toisiinsa liittyvät pelit on yhdistetty (Arki: kaupassa, pankissa, liikkeellä; syöminen ja juominen Ruokaan; porot Eläimiin), ja *Kellonajat* on yksi peli, joka etenee tasan- ja puolitunneista viiden minuutin väleihin. Uudessa pelivalikossa on osiot ja sanamäärät; kieli, elämät, tulokset ja säännöt ovat ⚙-painikkeen takana.
- **Pohjoissaamenkieliset määritelmät poistettu** (GiellaLT dict-sme) Giellateknon pyynnöstä: sanakirja on keskeneräinen ja tarkistamaton.
- **Lause** ehdottaa toista suuntaa, kun teksti näyttää toiselta kieleltä. Epänormatiiviset *komiššuvdna* ja *komišuvdna* löytävät sanan *kommišuvdna*.
- **Auta käännöksissä:** äidinkielisen puhujan vastaukset toivat uusia suomennoksia (*kulturinstitušuvdna* = kulttuurilaitos, *hávdesadji* = hautausmaa).
- **Ohjeet** uudistettu neljään ryhmään: Haku ja sanakortti, Opi, Työkalut, Asetukset ja apu. Haku ottaa 1–3 sanaa; pidempi teksti kuuluu Lauseeseen.
- **Korjauksia:** luku 1 kirjoitetaan oikein kaikilla kielillä (*1 sana*, *+1 merkitys*); sanakirjan lataus Firefoxissa ei enää katkea virheeseen "Error in input stream"; kielteisellä imperatiivilla on suomennokset kaikissa persoonissa; sanakortin muut kielet näyttävät merkitykset järjestyksessä; kielen vaihto kesken pelin kysymyksen kysyy sen uudelleen uudella kielellä; Lauseen vanhan sirun napautus ei enää kaadu.

## 1.3.0 — 2026-12-05

Kaikki omistusliitteelliset muodot hakuun, sanakorttiin ja taivutustaulukkoon; sanakortilla useampi merkitys.

- **Omistusliitteet.** Jokaisella substantiivilla, adjektiivilla ja verbin gerundilla, jonka pohjoissaamen generaattori taivuttaa, on nyt omistusliitteelliset muodot: noin 4,9 miljoonaa muotoa (*eadnán* = äitini, *ruovttustis* = kodissaan, *mánáidasaset* = lapsilleen).
  - Haku löytää sanan mistä tahansa muodosta, ja kortti selittää muodon: *etniidanguin* ≈ *äitieni kanssa*, "monikon komitatiivi, omistusliite (minun)".
  - Suomennoksilla on omat omistusliitemuotonsa GiellaLT:n lang-fin-generaattorista, Voikolla tarkistettuina (*äitini*, *kodissaan*, *työskennellessäni*); norjaksi omalla sanajärjestyksellään (*moren min*, *til barnene sine*).
  - Taivutustaulukossa on kokoon taitettu *Omistusliitteet*-osio persoonasiruilla (*mun*, *don*, *son* … *sii*), adjektiiveilla myös asteittain. Haettu omistusliitemuoto avaa osion oikealla persoonalla ja korostuu. Verbeillä gerundi omistusliitteellä (*barggadettiinan* = työskennellessäni).
  - Adjektiiveilla vertailu- ja yliaste kaikissa sijamuodoissa (*buorebus*, *buoremusas*).
  - Valokuvahaku ja Lause tunnistavat ne (*viesustis* = *talossaan*, *bargguideamet* = *töidemme*).
  - Yhdysmerkilliset yhdyssanat saavat loppuosan muodot, kun niiden omat muodot vastaavat sitä (*ABC-girján*).
  - **Suomenkielinen haku** löytää myös omistusliitemuodot: *äitini* avaa sanan *eadni* ja näyttää muodon *eadnán*; *kodissaan* = *ruoktu* ≈ *ruovttustis*.
  - Jokainen muoto tarkistettiin pohjoissaamen analysaattorilla ja Divvunin oikolukijalla; 1 311 hylättyä muotoa jätettiin pois.
  - Sovelluksissa muodot tulevat asennuksen mukana (Play-versiossa osana latausta, noin 33 Mt lisää). Verkkoversiossa ne ladataan vain pyynnöstä (33 Mt).
- **Kaikki muodot.** *Kaikki*-välilehti on ryhmitelty: taivutusmuodot, vertailuasteet sijamuodoissa ja omistusliitteet persoonittain, hyppysirut ja jokaiselle muodolle luettava nimi.
- **Sanakortti.** Käännöslaatikko näyttää enintään neljä merkitystä, niin monta kuin mahtuu (*mustua, tummua, synketä, häipyä*); *Lisää ›* avaa Merkitykset-välilehden ruudun yläreunaan. Saamenkielisen hakusanan napautus kopioi sen.
- **Haku.** *ingo* löytyy muotona *in* + *-go* ennen nimeä *Ingo*; *-nai* kuvataan länsimurteeksi.
- **Omistusliitteet-sanasto** Ihmiset-ryhmässä: *eadni* kaikissa yhdeksässä persoonassa (*eadnán* = äitini … *eadniset* = heidän äitinsä) ja kahdeksan perhesanaa minun-, sinun- ja hänen-muodoissa (*áhččán*, *áhččát*, *áhččis*); äänet kolmella äänellä, kuunteluharjoitus ja peli.
- **Sanastot.** *Pronominit*-sanastossa myös akkusatiivit; neljä 1.2.0:ssa sanakorttilinkkinsä menettänyttä sanaa linkittyy taas (*deike*, *tomáhtta*, *gáhtta*, *njuolgga*).
- **Paikannimet osista.** Paikannimi ilman suomennosta saa sen osistaan, kun osat ovat sanakirjassa: *Ohcejohnjálbmi* ≈ Utsjoensuu, *Deanuleahki* ≈ Tenonlaakso (53 nimeä, merkitty likimääräisiksi).
- **Lause:** *eai čohkkán* = *eivät istuneet*, *goappát beale* = *molemmin puolin*, paikannimen sisältävä yhdyssana pysyy yhtenä sanana (*Tenonlaakson*).
- **Poimi lause** (kuvahaku) neuvoo: kuvan sanat sykkivät, ohjepalkki kertoo, että mikä tahansa lauseen sana kelpaa, ja valittu lause välähtää ennen käännöstä.
- **Muut kielet tiiviinä:** asetuksista voi valita, näkyvätkö muut kielet sanakortilla omilla riveillään (laaja) vai yhdellä rivillä (tiivis: *enni* inari · *iednne* luulaja …).
- **Tavallinen muoto ensin:** omistusliitetulkinta ei enää peitä tavallista taivutusmuotoa (*gáttátgo* = luuletko, *biilabárttis* = auto-onnettomuudessa, kuvasta luettu *linját* = *linjját* = viivat).
- **Kolmen lähteen ehdotukset aina näkyvissä:** sana, jolla ei ole suomennosta tai norjannosta sanakirjoissa, saa ehdotuksen, kun vähintään kolme toisistaan riippumatonta reittiä on samaa mieltä (61 suomen sanaa, *heahpatvuohta* ≈ *häpeä*; 28 norjan, *sihke* ≈ *både*, *njuolggus* ≈ *rett*), merkittynä konekäännökseksi ja haettavissa. Testissä noin 93 % oli oikein. Kahden lähteen suomennosehdotukset ja Apertiumin norjannokset ovat yhä kytkimien takana Käännöskielet-sivulla. **Inarinsaamen** minipeliin ja sanastoihin voi kytkeä nyt myös Käännöskielet-sivulla inarinsaamen alta.
- **Suomi ja norja muina kielinä:** suomenkielisessä sovelluksessa voi nyt valita Muut kielet -kohdasta norjan (ja norjankielisessä suomen). Se näkyy vain sanakortilla, ehdotukset merkittyinä; hakuun se ei vaikuta.
- **Korjauksia käyttäjätestistä (30.11.):** haku ilman osumia ei enää näytä edellisen sanan käännöstä; Sanastot palaa sanakortilta samaan kohtaan listassa; sovellukseen jaettu teksti avautuu, vaikka Sanastot, Peli tai Lause olisi auki; pitkä hakusana pienenee eikä katkea kesken suurella tekstikoolla; minipeli ei jätä kosketusnäytöllä vihjeen näköistä reunusta, eikä 0 pisteen peli ole paras tulos; *Viimeksi haetut* näyttää haut ennen suosikkeja; Lause ottaa enintään 300 merkkiä (hyvin pitkä teksti jäädytti sen) ja panee adjektiivin substantiivin edellä attribuuttimuotoon (*uusi auto* = *ođđa biila*, *saamelainen kulttuuri* = *sámi kultuvra*, *Hän on saamelainen* = *Son lea sápmelaš*); *toissapäivänä* = *ovddit beaivi*. Lisäksi: kieltoverbillä (*ii*) on muototaulukko; nopea toinen napautus ei enää osu seuraavaan näkymään (tuplanapautus asetuksissa saattoi vaihtaa sovelluksen kielen); Lause välittää välimerkit oikein (*Eadni – áhčči*, *Mun (eadni)*); tulosluettelon sanaluokat kirjoitettuina; sama ehdotus ei näy kahdesti; varakieltä ei näytetä, kun valittu muu kieli antaa jo käännöksen; kirjoituspelin *Näytä saamen kirjaimet* toimii yhdellä napautuksella.
- **Haun järjestys:** tarkalleen kirjoitettu saamen hakusana tulee nyt toisen sanan taivutusmuodon edelle, vaikka sillä ei ole käännöstä valitulla kielellä (*doarvái* = tarpeeksi eikä *doarvi* illatiivissa; *okte*, *kárten*, *guoddalus*). Hyvin yleisten sanojen muodot ovat yhä ensin (*mana* = *mannat*).
- **Sanoja:** viikonpäivä + ilta, aamu ja yö, esim. *sotnabeaieahket* (sunnuntai-ilta), *sotnabeaieahkes* (sunnuntai-iltana), *mánnodatiđit*, *bearjadatidja*: 35 sanaa, seitsemän päivää. **Vanhat termit vaihdettu:** vanhasta lähteestä tulleissa englanninnoksissa oli "Lapp" (*Lapp brogue*, *Mountain Lapp*, *sing in the Lapp style*); nyt Sámi ja joik. *sápmelaš* (adjektiivi) = *saamelainen*.
- **Kaksisanainen haku:** kieltoverbi, persoonapronomini tai suomen kielto verbin edellä löytää verbin muodon (*in boađe*, *eat mannan*, *ale mana*, *mun ledjen*, *en tule*). **Ehdotus käännöslaatikossa:** sana ilman sanakirjan käännöstä näyttää merkityn ehdotuksensa itse laatikossa (katkoviivareunus). Hakukenttä valitsee edellisen sanan ensimmäisellä napautuksella, joten kirjoitus korvaa sen. Minipelin väärä vastaus näyttää valitun sanan merkityksen. *lehket*, *leamaš* avaavat *leat*-sanan. Korjattu: perussanojen väärät saksannokset (*don* = du, *lohkat* = lesen), väärät eteläsaamen käännökset (*leat* = vain *årrodh*).
- **Lause saamesta lukee lauseita paremmin:** sana, joka voi olla puuttuva verbi, luetaan verbiksi (*Nieida lávlu* = Tyttö laulaa, ei "Tyttö laulu"); adjektiivi, joka ei voi olla predikatiivi, luetaan substantiivin sijamuodoksi (*mannat vuovdái* = menemme metsään); virkkeen alun iso alkukirjain ei tee tavallisesta sanasta nimeä (*Soffá guoras* = Sohvan äärellä, *Lea* = On); antaa-, kertoa- ja lukea-tyyppisten verbien kanssa ihminen saa -lle-päätteen (*addá biepmu mánáide* = antaa ruoan lapsille); objekti illatiivin edellä pysyy objektina (*lohká girjjiid mánáide* = lukee kirjoja lapsille). Testilauseet (3 508): chrF2 58,58 → 58,66.
- **Minipeli:** tulosten sana avaa sanakortin, ja Takaisin palaa tuloksiin; kesken jäänyt peli säilyy, kun aloitat toisen (jokainen pelityyppi muistaa omansa); valintapelin keskeneräinen peli kertoo oikeat vastaukset, ei pisteitä. **Sanastot:** sanan kuplassa merkitys ja taivutetulle muodolle perusmuoto. **Englanti:** tavallinen nimi ennen latinankielistä (*fox (Canis vulpes)*); *álbmot* = people. *liisen* ≈ leasing.
- **Hakuehdotukset** näyttävät tavalliset ja yleiset sanat ennen nimiä (*gir* → *girji* ensin). Liian lyhyt jokerihaku (`*a*`) kertoo, montako kirjainta tarvitaan.
- **Sanoja ilmoituksista:** *vuođđobuvttadeapmi* = alkutuotanto, *biebmobuvttadeapmi* = ruoantuotanto, *skábmadeaivvadeapmi* = kaamostapaaminen, *goatnil* myös akanvirta; *lulli* = etelä (ei itä). Lause valitsee saman asun kahdesta verbistä ympäröivien sanojen mukaan (*Lottit girdet* = Linnut lentävät). Inarinsaamen valinnassa merkki *BETA* (mahtuu suurella tekstikoolla), ja yläpalkki on matalassa vaakanäytössä tiivis.
- **Sanaparit haussa (BETA):** Kahden tai kolmen sanan haku, jolle sanakirjassa ei ole hakusanaa, kokoaa käännöksen sanoista samalla tavalla kuin Lause: *mu namma* ≈ minun nimeni, *stuorra viessu* ≈ iso talo, *minun nimeni* ≈ mu namma. Jokainen sana on oma sirunsa, joka avaa sanan kortin, ja varmoissa tapauksissa kortti ehdottaa oikeaa muotoa (*mun namma* → mu namma, *ođas biila* → ođđa biila). Pronomini + verbi (*mun boađán*) avaa yhä verbin taulukon oikeassa kohdassa. Lause: genetiivipronomini + substantiivi saa omistusliitteen (*su váhnemat* = hänen vanhempansa, *mu ruovttus* = minun kotonani, *su luhtte* = hänen luonaan), norjaksi määräinen muoto ja omistussana suvun mukaan (*mu namma* = navnet mitt, *mu stuorra viessu* = mitt store hus). Sanaparihaku tekee noin 28 % vähemmän tietokantakyselyjä. Ilman saamen kirjaimia kirjoitettu saamen sana näytetään oikein kirjoitettuna ja Tarkoititko-rivin kanssa (*ollugo maksit* → ollugo máksit), ja kaiutinpainike lukee saamenkielisen puolen ääneen. Sanaparit ovat nyt oletuksena päällä (asetuksista voi kytkeä pois), ja kortti muistuttaa, että luotettavimmin haetaan yksi sana kerrallaan. Sanalle, jolla on useampi merkitys, voi valita toisen (*vaihda*: *ollugo diibmu lea* ≈ paljonko kello on). Vaihto toimii myös suomesta saameksi (*paljonko kello on*: kello = diibmu, tiibmu tai biellu). Tuplanapautus vaihda-linkkiin ei valitse merkitystä itsestään, ja kielen vaihto nollaa valinnat. Norjankieliset sanaparit ovat luonnollisempaa norjaa (*ollugo diibmu lea* ≈ hva er klokka, *stuorra viessu* ≈ stort hus, *dát girji* ≈ denne boken, *viesu duohken* ≈ bak huset, *boađátgo don* ≈ kommer du).
- **Lause, suomesta saameksi:** verbi tunnistetaan sidesanan jälkeen ja persoonapronominin perässä myös silloin, kun sana näyttää substantiivilta: *Minun nimeni on Matti ja asun talossa* = *… ja orun viesus*, *hän tuli kotiin ja söi* = *son bođii ruoktot ja borai*.
- **Lause, suomesta saameksi:** arkilauseita korjattu sanakirjan ihmisten kääntämien esimerkkien mukaan: *pidän sinusta* = *liikon dutnje*, *minun pitää mennä* = *mun galggan mannat*, *minun täytyy* = *mun ferten*, *koska* (syy) = *danin go*, *puhun suomea* = *human suomagiela*, *tänä vuonna* = *dán jagi*, *ostan kengät* = *oasttán gápmagiid*, *avaa ovi* = *raba uvssa*, *hyvää huomenta* = *buorre iđit*.
- **Norja:** saamen postpositiot oikeaan paikkaan useammin: *skogens gjennom* → *gjennom skogen*, *sorgens rundt* → *om sorgen*. Suku ja luku sopivat useammin yhteen: *mange dager*, *et horoskop*, *femte mars*, *blå øyne*.
- **Koltansaame:** johdosten tunnisteet (*Der/NomAct*) eivät enää näy sanoina.
- **Haku ja Lause:** 223 suomen verbin taivutusmuodot löytyvät (*pelkään*, *harkitsin*, *totesi*); vaihtuneet esimerkkilauseet oikein päin.
- **Lause, suomesta saameksi:** käännös näkyy myös lauseissa, joissa on *kanssa* (*Menen ystävän kanssa kauppaan*), *hyvää huomenta* tai *tänä vuonna*; ennen tulosrivi jäi piiloon.
- **Lause:** *hänen on mentävä* = *son ferte mannat*, *älkää menkö* = *allet mana*, *viiden minuutin päästä* = *viđa minuhta geahčen*, *kanssani* = *muinna*, *sinun takiasi* = *du dihte*.
- **Saame → norja:** sananvalinnat ja sanajärjestys osuvat useammin: *busse* = *buss*, *viđa* = *fem*, *mii* = *som*, *dihto ášši birra* = *om en viss sak*, *in leat oaidnán* = *jeg har ikke sett*.
- **Saame → norja:** määräinen muoto (*biila mii lea olgun* = *bilen som er ute*), adjektiivin suku (*huset er fem år gammelt*), prepositiot (*mun orun Romssas* = *jeg bor i Tromsø*) ja tavallisempi vastine noin 200 sanalle.
- **Taivutustaulukko ja Lause:** liite *-han* tulee lauseen ensimmäiseen sanaan: *inhan mun mana* (ei *mun inhan mana*), *mananhan mun*; *enhän minä mene* = *inhan mun mana*.
- **Liitteet muissa sanoissa:** suomen vokaalisointu yhdyssanoissa (*samanniminenkö*, *lähdevesikö*), duaalin pronominit (*hekö (2)*), eikä liitteitä enää sanoilla, joihin ne eivät käy (*milj.*).
- **Suomennokset:** 39 uutta tarkistettua käännöstä (*giellaarena* = *kieliareena*, *unnitlogugiella* = *vähemmistökieli*, *giliskuvla* = *kyläkoulu*).
- **Tervehdykset:** *buorre beaivi* (hyvää päivää), *buorre eahket* (hyvää iltaa), *buorre iđit* (hyvää huomenta) ja *buorre idja* (hyvää yötä) saivat suomennokset.
- **Jaettu teksti (Android):** 1–3 sanaa haetaan kokonaisena (sana, ilmaus tai sanapari), ja 4 tai enemmän avautuu Lauseeseen suomenkielisessä käyttöliittymässä. Suunta valitaan tekstin mukaan, ja mukaan otetaan enintään 20 ensimmäistä sanaa.
- **Viestin lähetys:** palaute, virheilmoitus ja käännösehdotukset näytetään ensin ikkunassa: Lähetä sähköpostiohjelmalla avaa oletussovelluksen, ja verkkopostia (esim. Gmail selaimessa) varten viestin ja osoitteen voi kopioida ohjeiden mukaan. Työpöydän BETA on oma sovelluksensa omine asetuksineen.
- **Auta käännöksissä** (aloitussivu ja Lisää → Osallistu ja tue): auta kymmenen sanaa kerrallaan; kaksi yleisintä ensin, muut vaihtelevat. Valitse saamen kieli (inarin- ja koltansaame, jos ne ovat käytössä asetuksissa) ja tehtävä: vahvista koneellinen ehdotus, käännä puuttuva sana tai kerro, onko epäilyttävä käännös oikein. *Tarkista ja lähetä* näyttää kaikki vastaukset ennen lähetystä: väärin menneen voi poistaa (sitä sanaa ei kysytä uudelleen) tai palauttaa. Kaikki vastaukset lähtevät yhdessä viestissä (Windowsin sähköpostiohjelmaan osissa; *Kopioi viesti* vie aina kaikki). Lähettämättömät vastaukset säilyvät oikealla sanalla, kun sanakirja päivittyy. Vastaukset lähetetään omasta sähköpostista, ja ne tarkistetaan ennen kuin mitään muuttuu sanakirjassa. Ensimmäisistä vastauksista tuli jo 126 uutta suomennosta (*rahpanáigi* = aukioloaika, *jietnagirji* = äänikirja).
- **Monisanaiset ilmaukset:** korpuksen 45 yleisintä (*earret eará* = muun muassa, *danne go* = koska, *maŋŋel go* = sen jälkeen kun, *dan botta go* = sillä aikaa kun) tarkisti äidinkielinen puhuja: 34 korjattu ja 12 uutta hakusanaa. Lause kääntää ne yhtenä.
- **Poimi lause (kuva):** napauta lauseen ensimmäistä ja viimeistä sanaa; niiden väliltä kaikki käännetään. Saman sanan kaksi napautusta valitsee lauseen yhä automaattisesti.
- **Korjauksia:** *kumpi* sai monikon nominatiivin (*goappát* = kummat); *goabbat* (kumpikin) ja *guhtet* (kukin) taipuvat (*goappat* = kummankin); *goappat beale joga* = molemmin puolin jokea; toisesta sovelluksesta jaettu sana avautuu sivun yläreunasta; pitkät omistusliitemuodot rivittyvät kapealla puhelimella; taulukon osiot voi taittaa kokoon.
- **Lause saamesta:** *In mun mana*, *Iihan son mana* = *jeg går ikke*, *han går ikke* ja *Boađát go?* = *kommer du?* norjaksi; suomeksi *Ferten vuolgit* = *minun täytyy lähteä*, *Mun galggan mannat* = *minun pitää mennä*, *Mus ii leat dilli* = *minulla ei ole aikaa*, *Lea go dus dilli?* = *onko sinulla aikaa?*
- **Uusi aloitussivu:** tervehdys ja päivämäärä saameksi, päivän sana äänineen, pikalaatat (Sanastot, Harjoittele, Peli, Kuva, Lause), viimeksi haetut merkityksineen ja *Auta käännöksissä*. Viimeksi haetut myös tyhjän hakukentän napautuksella; historia ja suosikit ovat Lisää-valikossa, jossa on kaksi painiketta: Asetukset ja Osallistu ja tue.
- **Lause, suomesta saameksi (äidinkielisen puhujan vastaukset):** *voin hyvin* = *veaján bures*, *minuun sattuu* = *mus lea bávččas*, *pidä hauskaa* = *návddaš*, *nähdään* = *oaidnalit*, *terveisiä kotiin* = *dearvvuođat ruoktot*, *näytät väsyneeltä* = *orut váiban*, *soitan sinulle huomenna* = *riŋgen dutnje ihttin*; *lähteä* = *vuolgit*, *olen ollut* = *lean leamaš*, *kotoa* = *ruovttus*, *kolmen aikaan* = *golmma áigge*. Lauseen sanavalinnat tallentuvat sanana, joten päivitys ei siirrä niitä toiselle sanalle.
- **Takaisin** sulkee päällekkäisistä ikkunoista aina viimeksi avatun.
- **Rinnakkaismuodot:** kun substantiivilla on kaksi hyväksyttyä muotoa, yleisempi on taulukossa ensin (*bearraša* ennen muotoa *bearraha*, *geavaheamis* ennen muotoa *geavaheames*). Molemmat näkyvät ja löytyvät haulla kuten ennenkin.
- **Sanastot: haku ja astevaihtelu.** Sanastojen alussa on haku, joka löytää aiheet, sanat ja säännöt, ja Kielioppi-ryhmässä astevaihtelun taulukko esimerkkeineen (*sámegiella → sámegiela*). Kaikki asteet III, II ja I sekä haku konsonanteilla tai sanalla.
- **Englanti:** *house* löytää nyt ensimmäisenä sanan *viessu* (talo).
- **Kiitos:** *Osallistu ja tue* -ikkunassa on uusi *Giitu!*-kortti, joka avaa kiitossivun auttajille (erityiskiitos: Ari Halvari, Eemeli Somby ja Kultur-Ville). *Tietoa*-ikkunassa on uusi kohta *Sátni FST mediassa* (Anarâš aavis 4.12.2026).

## 1.2.0 — 2026-11-29

Kysymys- ja korostusliitteet taivutustaulukossa, uusia sanastoja ja pelejä, 327 uutta yhdyssanaa, yksi sanakortti kahdella tavalla kirjoitetuille sanoille sekä valokuvahaku ja Lause vakiotyökaluina.

- **Kysymys- ja korostusliitteet.** Jokaisen taivutustaulukon yläpuolella on valinta, joka näyttää muodot liitteen *-go* (kysymys), *-ge* (myös; kieltolauseessa -kaan, -kään), *-nai* (myös), *-son* (-kohan) tai *-han* (-han, -hän) kanssa tai ilman liitettä.
  - *-go*- ja *-son*-liitteen kanssa verbi on ensin, kuten kysymyksessä: *oaččungo mun?*, *oaččungoson mun?*
  - Liite tulee kieltoverbiin (*ingo*, *inge*, *inhan*). Kieltoverbi ei saa *-nai*-liitettä, eikä imperatiivi mitään liitettä. *-son* näytetään vain verbeille.
  - Kun muotojen käännökset ovat päällä (kokeellinen), suomennokset saavat saman liitteen: *menenkö minä?*, *enkö minä mene?*, *menenköhän minä?*, *en menekään*.
  - Liitteellisen muodon haku (*ožžogo*, *boađátgo*) avaa sanan, jonka muotoon liite voi tulla, liite valittuna ja muoto korostettuna. Suomen *tuletkohan* löytää muodon *boađátgoson*.
  - Kaikki 603 248 muotoa tarkistettiin GiellaLT:n pohjoissaamen generaattoria vasten ja suomen muodot Voikko-oikoluvulla.
- **Yksi kortti kahdelle kirjoitusasulle.** Noin 1 300 sanaa, jotka lähteissä on kirjoitettu kahdella tavalla, kaksoiskonsonantilla tai ilman (*tomáhta*, *tomáhtta*), *s*:llä tai *š*:llä tai *a*:lla tai *á*:lla (*addes*, *addeš*) tai yhdysmerkillä, välilyönnillä tai ilman (*čáhppesvielgat*), ovat nyt samalla kortilla. Kumpikin asu löytää sen, ja kortti näyttää toisen (*Myös: tomáhtta*). Parit tarkistettiin Pekka Sammallahden sanakirjasta ja Termwikistä sátni.orgissa; eri sanoiksi osoittautuneet, kuten *ovdal* ja *ovddal*, pysyvät erillään.
- **Uudet sanastot:** *Olla: leat*, jossa *leat* kaikissa yhdeksässä persoonassa myönteisenä ja kieltoverbin kanssa; *Arki*-ryhmä (Kaupassa, Pankissa, Liikkeellä, Syöminen ja juominen; 54 sanaa) ja *Puut ja kasvit* (27 sanaa). Kaikissa on ääni kolmella Divvunin äänellä ja kuunteluharjoitus; 17 sanakirjan esimerkkilausetta ja lyhyet vinkit 9 sanastoon.
- **Pronominit kaikkine muotoineen.** Pronominien kuunteluharjoituksessa ja pelissä ovat nyt kaikki listan muodot eivätkä vain *mun*, *don* …: *mu*, *munnje*, *mus*, *muinna* ja niin edelleen, yhteensä 45. Harjoituksessa yksikön, kaksikon ja monikon voi valita erikseen tai kaikki yhdessä.
- **Pelit.** Oletuksena kolme elämää (väärä vaihtoehto himmenee ja sama sana jatkuu) tai yksi yritys omine ennätyksineen. Tulosruutu luettelee pelatut sanat. 25 uutta sanastopeliä, joista 15 inarinsaameksi, ja kuuntelupeli *Guldal*: sana kuuluu, valitse sen merkitys.
- **327 uutta yhdyssanaa** suomen- tai norjankielisine käännöksineen ja 39 norjannosta sanoille, joilta se puuttui, GiellaLT:n vapaasta ihmisten kääntämien tekstien korpuksesta.
- **Haku.** Suomen- ja norjankielinen haku näyttää ensin sanan, jolla on perusmerkitys (*tehdä* = *dahkat*, *hus* = *viessu*); kun sanakirja antaa useamman sanan tasavertaisina, yleisempi on ensin (*kotiin* = *ruoktot*, *tre* = *golbma*). Sanakirjasta puuttuvat yhdyssanat näytetään osina useammin, myös lukusanojen ja monikon genetiivin kanssa (*guovtte-olbmo-beavddi*).
- **Valokuvahaku ja Lause ovat vakiotyökaluja.** Ne ovat oletuksena päällä ja voi piilottaa kohdassa Lisää → Työkalut. Valokuvahaku lukee useamman sanan oikein (*å*, *ä* tai ylimääräinen tarke *á*:n tilalla, puuttuvat *ŋ* ja *đ*, välimerkin katkaisemat palat), ja lause kuvasta osaa yhdyssanat, omistusliitteet, vertailumuodot ja uusia norjan muotoja.
- **Parempi aineisto.** Toistuvat merkitykset, käännökset ja esimerkit poistettiin, väärin kirjoitetut kaksoiskappaleet yhdistettiin ja kirjoitusvirheitä korjattiin saamen, suomen, englannin ja espanjan esimerkeistä ja käännöksistä, kun jokainen sana tarkistettiin offline-oikolukimilla (Divvun, Voikko, Hunspell). Suomen taivutus noin 1 060 käännökselle lisää ja korjauksia kuten *veljien* ja *seisova*; norjassa substantiivina käytettyjen adjektiivien taivutus (*den voksne*).
- **Android.** GitHub-versio on Play-version tavoin tehty Android 16:lle; inarinsaame, koltansaame ja sanaparit luetaan nekin puhelimen omalla tietokantamoottorilla (vähemmän muistia); pienempi sovellus.
- **Korjaukset:** ?-opas matalalla vaakanäytöllä, tuplanapautukset harjoituksessa ja Lauseessa, Guldalin "ei ääntä" nopeassa uusinnassa, yksinäinen kauttaviiva taivutustaulukossa, ja hyvin vanhat puhelimet näyttävät vain ilmoituksen liian vanhasta selaimesta.

## 1.1.0 — 2026-11-26

Paljon vähemmän muistia ja nopeampi käynnistys Androidilla, englanninkielinen käyttöliittymä, uudistettu sanakortti sekä uusia sanastoja ja pelejä.

- **Paljon vähemmän muistia, nopeampi käynnistys (Android).** Sanakirja luetaan nyt puhelimen omalla SQLite-tietokantamoottorilla sen sijaan, että se ladattaisiin sovelluksen muistiin. Sovellus käyttää noin 70–80 Mt noin 400 Mt:n sijaan, on hakuvalmis 0,4–0,8 sekunnissa (ennen 1,2–3,3 s), ja jokerihaut ovat jopa neljä kertaa nopeampia. Ensimmäinen käynnistys päivityksen jälkeen kopioi sanakirjan puhelimen tallennustilaan (noin 165 Mt, alle sekunti); jos se ei onnistu, esimerkiksi tila on täynnä, sovellus toimii vanhalla tavalla. 330 testihakua antoi molemmilla moottoreilla täsmälleen samat tulokset.
- **Englanninkielinen käyttöliittymä.** Sovellusta, sanastoja ja peliä voi käyttää suomen ja norjan lisäksi englanniksi (valinta valikosta). Haku toimii englannin sanoilla ja niiden taivutusmuodoilla (*dogs*, *went*).
- **Uudistettu sanakortti.**
  - Pääsanamuodot sanan alla kuten painetuissa sanakirjoissa: *áhčči, áhči*; *vielgat, vielgada, attr. vilges*; *dahkat, dagan*. Astevaihtelussa vaihtuvat konsonantit on väritetty, ja linkki vie koko selitykseen.
  - Käännös omassa laatikossaan. Taivutetusta muodosta kerrotaan myös kielioppi selkokielellä (*manai ≈ meni, kulki · preteriti, yks. 3. persoona*).
  - Kuuntele, suosikki ja ilmoita virheestä ovat kuvakkeina vierekkäin; muut merkitykset ja muut kielet ovat siistimmin; muut hakutulokset tiivistyvät yhdelle riville; tyhjät välilehdet piilotetaan; puhelimessa verbin aikamuodot näkyvät allekkain.
- **Sanaperhe.** Uusi välilehti näyttää sanasta johdetut sanat ja yhdyssanat, joissa se on, kun GiellaLT:n jäsennin yhdistää ne ja molemmat sanat ovat sanakirjassa.
- **Opas.** Hakurivin lopussa oleva **?** selittää sanakortin osat yksi kerrallaan; myös mitä tahansa kortin osaa voi napauttaa.
- **Fiksumpi haku taivutetuilla sanoilla.** Esimerkiksi *lohkamin* tai *guliid* näyttää nyt ensin sanan, johon muoto kuuluu (*lohkat*, *guolli*).
- **Ei umpikujia.** Jos sanalla ei ole käännöstä valitulla kielellä, kortti näyttää käännöksen toisella kielellä (merkittynä) tai johdoksen kantasanan sekä linkin puuttuvan käännöksen ilmoittamiseen. *Ei tuloksia* -näkymässä on *Ilmoita puuttuvasta sanasta*.
- **Kellonajat.** Peli analogisella kellolla (*Ollugo diibmu lea?*): valitse tai kirjoita aika, tai kuuntele Biretiä ja valitse oikea kello; tasatunnit, puolet ja vartit tai viiden minuutin välein. *Vuorokausi → Kellonajat* näyttää kaikki ajat kelloina. Saamessa minuutit 20–40 lasketaan puolesta tunnista (*logi badjel beal vihtta* = 4.40), ja suomennos tekee nyt samoin. Ajanilmaukset ovat GiellaLT:n kellogeneraattorista.
- **Uusia sanastoja.** *Eläimet*; *Marjat, hedelmät ja kasvikset*; *Lähellä ja kaukana* (*dát* lähellä minua, *diet* lähellä sinua, *duot* tuolla, *dot* kauempana sekä niiden missä- ja mihin-sanat) omalla pelillään; sekä apusanat: *Tämä ja se*, *Täällä ja tuolla*, *Ennen ja jälkeen* ja *Sidesanat ja pikkusanat* esimerkkilauseineen. *Vuorokaudessa* on kahdeksan sanaa lisää, ja kysymyssanat, pronominit ja demonstratiivit näyttävät useampia sijamuotoja (*gii · gean · geasa · geas*, *muinna*). Sanastoissa, joilla on peli, on *Pelaa*-painike.
- **Parempi ääni.** Kaikki sanojen äänet tehtiin uudelleen, jotta lyhyistä sanoista ei katoa äänteitä, ja jokainen neljän äänen tallenne kuunneltiin korvakuulolta; 145 sanaa käyttää nyt parempaa tallennetta.
- **Valokuvahaku: valitse sanat itse** suoraan maalaamalla tai ympyröimällä, *Poimi lause* -painikkeen vieressä.
- **Kokeelliset käännöskielet** (oletuksena pois, *Asetukset → Käännöskielet*): konekäännetty englanti noin 17 000 sanalle lisää, espanja noin 6 300:lle ja saksa noin 5 750:lle (avointa pohjoissaame–saksa-sanakirjaa ei ole) sekä suomennosehdotukset noin 2 200 sanalle, joilla suomennosta ei ole. Käännös näytetään vain, kun useampi riippumaton lähde on samaa mieltä, ja se merkitään konekäännökseksi lähteiden määrän kanssa. Myös koltansaamen sanoilla voi hakea (*põrtt*, myös ilman erikoismerkkejä).
- **Inarinsaame:** lisää varmoja sanoja; epävarmat poistettiin. *Pelaa* näkyy vain sanastoissa, joiden pelissä on inarinsaamen sanoja.
- **Korjauksia:** jos Android jäädytti sovelluksen sanakirjan latautuessa, se saattoi jäädä tilaan "Ladataan sanakirjaa…" – lataus käynnistyy nyt itsestään uudelleen; virheilmoitus puhelimessa, jossa ei ole sähköpostisovellusta, tarjoaa viestin kopiointia; Takaisin sanastosta palaa korttiin, josta lähdit; tumman tilan vaihto ei enää lataa sovellusta uudelleen; ilmoitus vanhentuneesta järjestelmän WebViewistä näkyy puhelimen kielellä; kokeellinen lauseenrakentaja käsittelee paremmin monikko- ja duaalisubjektit, partisiipit ja passiivin kiellon.

## 1.0.0 — 2026-11-21

Ensimmäinen täysi versio. Sanakirjan lisäksi sovelluksessa on nyt sanastot ääntämyksineen, kuunteluharjoitus, sanapeli ja paljon parempi valokuvahaku.

- **Uusi ilme puhelimessa.** Alapalkissa Haku, Sanastot, Peli ja Lisää; käyttöön otetut työkalut (Kuva, Lause) saavat sinne omat painikkeensa. Asetukset on jaettu sivuiksi: Ulkoasu, Sanakortti, Käännöskielet, Historia, Työkalut ja Kokeelliset.
- **Sanastot.** Aihekohtaiset sanalistat Biretin, Máhtten ja Sunnán ääntäminä: luvut ja järjestysluvut, viikonpäivät, kuukaudet ja vuodenajat, suku, värit, kysymyssanat, porot, sää ja muuta. Napauta sanaa: kuuntele, kopioi tai avaa sanakortti. Tervehdykset voi kuunnella keskusteluna.
- **Kuunteluharjoitus.** Harri sanoo sanan suomeksi, saat hetken miettimisaikaa, ja saamenkielinen vastaus kuuluu ja näkyy. Valitse aiheet, lukualueet, suunta, miettimisaika ja ääni; harjoitus jatkuu näytön sammuttua, ja sen voi pysäyttää ilmoituksesta.
- **Sanapeli.** Valitse oikea käännös neljästä tai kirjoita sana saameksi (vihje maksaa pisteen, samoin puuttuvat erikoiskirjaimet). Aloittelija- ja edistynyt-taso sekä lyhyitä aihepelejä (järjestysluvut, ajat, värit, kysymyssanat, eläimet); aika- ja kysymyspeleissä Biret sanoo oikean vastauksen. Parhaat tulokset palkintokorokkeella. Tuplanapautus ei vastaa kahdesti eikä ohita tulosta.
- **Valokuvahaku** (Android, kytke päälle kohdasta *Työkalut*). Kuva koko näytöllä ja sanat merkittyinä; napauta sanaa, niin näet käännöksen oikeassa muodossa (*beavddis* = pöydässä). *Poimi lause* kääntää koko lauseen sana sanalta lauseyhteyden mukaan, ja *Valitse sanat itse* -toiminnolla voit maalata tai ympyröidä sanat sormella. Sivuttain oleva kuva käännetään itsestään. Kuvan voi lukea myös suomen- tai norjankielisenä tekstinä ja kääntää saameksi.
- **Parempi kuvan luku.** Väärin luetut sanat korjautuvat useammin: puuttuvat erikoiskirjaimet, yhdeksi luettu kaksoiskirjain, *I*/*l*-sekaannukset ja rivin lopussa katkenneet sanat. Tuntemattomat saamen sanat luetaan toiseen kertaan Norjan kansalliskirjaston saamen tekstintunnistusmallilla puhelimessa. Yhdyssana jaetaan osiin, jos koko sanaa ei ole sanakirjassa.
- **Inarin- ja koltansaame kuvissa** (kokeellinen, oletuksena pois). Sovellus tunnistaa kielen itse ja kääntää inarin tai koltan sanakirjojen kautta.
- **Inarinsaame pelissä ja sanastoissa** (kokeellinen, *Työkalut*).
- **Lausekääntäjä** (kokeellinen). Lyhyt suomenkielinen lause pohjoissaameksi sanakirjan sanoista ja muodoista; napauttamalla voi vaihtaa sanan tulkinnan tai muodon.
- **Sukulaissanat muissa saamen kielissä.** Sanakortti näyttää saman sanan inarin-, koltan-, luulajan- ja eteläsaamessa, kun saamelaiskielten etymologinen tietokanta Álgu yhdistää ne (*boazu*: puásui, puäʒʒ, boatsoj, bovtse). Noin 13 000 sanaa.
- **Paikannimet.** Norjan saamenkieliset paikannimet norjankielisine niminen (*Guovdageaidnu* – Kautokeino) Kartverketiltä ja suomenkieliset nimet noin 400 paikalle, kuten Utsjoki ja Ivalo.
- **Parempi suomi.** Noin 145 väärää tai harhaanjohtavaa suomennosta korjattu riippumattomia lähteitä vasten tarkistettuina, esimerkiksi *ektui* (suhteen, verrattuna), *gáhttet* (suojella) ja *hárjeheaddji* (valmentaja). Noin 1 300 yhdyssanaa, joilta suomennos puuttui, sai tarkistetun suomennoksen, ja *-vuohta*-loppuiset sanat saavat *-uus/-yys*-ehdotuksen (*mánnávuohta* ≈ lapsuus).
- **Jokerihaku.** `?` on yksi kirjain ja `*` mitä tahansa kirjaimia: `á?bmogis`, `bo*`. Jokerimerkillä alkava haku tarvitsee kolme kirjainta.
- **Nopeampi haku.** Haku on 20–40 kertaa nopeampi, ja sanakirja on pienempi ladata.
- **Ilmoita virheestä kaikkialta.** Sanakortti, taivutusmuodot, sanastot, peli, valokuvahaku ja lausenäkymät: virheilmoitus valmistelee sähköpostin.
- **Tallennetut ääntämiset.** Kuunnellut sanat säilyvät laitteella käytettäviksi ilman verkkoa; enimmäiskoon voi valita ja ne voi tyhjentää kohdassa *Sanakortti*.
- **Astevaihtelun värit.** Valitse vahvan ja heikon asteen värit tai alleviivaus, myös värisokeille sopiva valmis vaihtoehto.
- **Koltansaamen käännökset** (tarkistamaton, oletuksena pois) suomennosten kautta, varoituksen kanssa.
- **Tietosuoja.** Sovellus ei lähetä käyttötilastoja; Googlen ML Kitin tilastot on poistettu käytöstä. Kuva ei koskaan lähde puhelimesta. Verkkoa käytetään vain Divvunin ääntämispalveluun, kun painat kaiutinta.
- **Saavutettavuus ja korjaukset.** Parempi kontrasti, näppäimistökäyttö ja ruudunlukijan nimet; Takaisin ja Esc sulkevat yhden kerroksen kerrallaan; liian vanha Androidin WebView näyttää selvän ilmoituksen ikuisen latauksen sijaan; puhelimen fonttikoon muutos ei enää lataa sovellusta uudelleen.
- **Taivutusluokka.** Sanakortti näyttää substantiivin ja verbin luokan (I parillistavuinen, II paritontavuinen, III supistuma), kun lähde ja sanan muodot ovat samaa mieltä. Substantiiveille näytetään myös asteet. Muille sanoille luokkaa ei arvata.
- **Itä ja länsi.** Alueittain vaihtelevat sanat ja käännökset on merkitty (it) ja (lä). Saman sanan kaksi kirjoitusasua, kuten *girku* ja *kirku*, ovat samalla kortilla, jonka löytää kummallakin. Eri sanoista, kuten *gánda* ja *lunta*, on linkki toiseen.
- **Haku.** Aluemerkityt käännökset, kuten *patja*, löytyvät nyt.
- **Ääntäminen.** Uusi napautus pysäyttää soivan äänen ja peruu kesken olevan haun, joten äänet eivät enää soi päällekkäin tai peräkkäin.
- **Lisää saamenkielten käännöksiä.** Noin 40 sanaa saa puuttuvan inarin-, luulajan- tai eteläsaamen käännöksen GiellaLT:n inarin-, luulajan- ja eteläsaamen ja pohjoissaamen sanakirjoista.
- **Suomennosehdotukset (kokeellinen).** Sanalle, jolla ei ole suomennosta, sanakortti voi näyttää inarinsaamen tai norjan kautta muodostetun ehdotuksen, joka on merkitty tarkistamattomaksi. Ehdotus on noin 2 150 sanalla. Kytke päälle kohdasta *Kokeelliset ominaisuudet*.
- **Espanja.** Espanjankieliset käännökset noin 7 600 sanalle, myös noin kahdelle kolmasosalle yleisimmistä, merkityksineen ja esimerkkilauseineen GiellaLT:n espanjan sanakirjoista, jotka on tehnyt Ángel. Kytke päälle kohdasta *Muut kielet*.
- **Haku muilla kielillä.** Muut kielet -asetuksessa valituilla kielillä voi myös hakea, pohjoissaamen ja suomen osumien jälkeen: *perro* löytää sanan *beana*. Tuloslista kertoo, millä kielellä sana löytyi. Vain perusmuodot löytyvät.
- **Haku löytää käännökset, joissa on tarkenne sulkeissa.** *naida* löytää nyt sanat, joiden käännös on "naida (kerran)", ja *immoral* käännöksen "immoral (of women)": noin 3 400 sanaa, jotka löytyivät aiemmin vain kirjoittamalla tarkennekin.
- **"Tarkoititko" hakukentässä ja muilla kielillä.** Hakukenttä ehdottaa jo kirjoittaessa sanaa, josta puuttuvat erikoiskirjaimet on lisätty (*cahci* → *čáhci*), myös Muut kielet -asetuksessa valituilla kielillä (*arbol* → *árbol*, *tjielte* → *tjïelte*). Ehdotus vain lisää kirjaimia eikä vaihda niitä.
- **Lisää englantia.** Noin 3 100 sanaa saa englannin käännöksen Wiktionarysta, ja noin 1 800 sanalle näytetään tarkistamaton englannin ehdotus. Englanninkielinen haku ei välitä alun sanoista *to* ja *a* (*read* löytää "to read").
- **Taivutustaulukon suomennokset korjattu.** Saamen muodon vieressä oleva suomennos on nyt yleiskieltä: *haluan* eikä *haluun*, *kauniista* eikä *kaunista*, *kiipijöihin* eikä *kiipijiin*, *pelastusliiveiltä* eikä *pelastusliiveilta*. Noin 1 900 sanaa muuttui. Jokainen suomen muoto on tarkistettu Voikko-oikolukimella ja GiellaLT:n analysaattorilla. Jos oikeaa muotoa ei voitu varmistaa, solussa ei näytetä suomennosta väärän sijaan.
- **Tyylimerkinnät.** Alatyyliset, halventavat ja loukkaavat käännökset on merkitty sanakorttiin, merkityksiin ja tuloslistaan, esimerkiksi *perse* (alatyylinen), *muija* (halventava) ja *tater* (loukkaava). Merkinnät tulevat Wiktionaryn omista merkinnöistä, ja ne on käyty käsin läpi: merkittyjä käännössanoja on 37.
- **Siistimpi englanti.** Noin 1 100 englannin "käännöstä", jotka olivat oikeasti Konrad Nielsenin sanakirjan kielioppimerkintöjä ("continuative of njuol’got", "caus. of rok’čit"), vanhalla kirjoitusasulla kirjoitettuja saamen sanoja tai saksaa saame–saksa-alkuteoksesta ("den Schlucken haben"), on poistettu, ja noin 370 käännöksestä on poistettu tällainen merkintä niin, että englanti säilyy ("middlemost (= gâs’kâlâmŏs)" → "middlemost"). Wiktionaryn loukkaavaksi merkitsemää englantia käytetään vain, jos saamen sanakin on merkitty sellaiseksi, ja silloin merkinnän kanssa.
- **Kirjoitusvirheitä korjattu.** Noin 60 suomennosten kirjoitusvirhettä ja vanhentunutta kirjoitusasua on korjattu, esimerkiksi *kaivosyitys* → *kaivosyritys*, *taitelija* → *taiteilija* ja *tietokonenohjelma* → *tietokoneohjelma*; jokainen on varmistettu kahdella oikolukimella ja käsin. Espanjan kirjoitusvirheet kuten *latimarse* → *lastimarse* ja *reluctacia* → *reluctancia* on korjattu, ja lähdesanakirjoihin jääneet työmerkinnät ("XXX") on poistettu.

## 0.9.3 — 2026-11-03

- **Astevaihtelu korjattu.** Vahva ja heikko aste olivat väärin päin noin 340 sanalla, joukossa yleisiä sanoja kuten *dilli*, *gilli*, *sivva*, *nisu* ja *biras*. Sanakortti ja taivutustaulukon värit ovat nyt oikein. Myös ryhmän nimi korjattiin noin 450 sanalta, esimerkiksi *listu*.
- **Selkeämpi asterivi.** Kun asteet III ja II kirjoitetaan samoin, rivi merkitsee nyt asteen, jota sana todella käyttää: *mannat* näyttää *nn* II, ja kontrahoituvat sanat kuten *suolu* näyttävät *ll* III.
- **Lisää merkittyjä muotoja.** Joidenkin verbien asteen III muodot, kuten *viehkki* verbistä *viehkat*, on nyt merkitty vahvaksi asteeksi.
- **Kokeellinen: Apertium-käännökset.** Uusi kytkin, oletuksena pois päältä, näyttää norjan käännöksen noin 4 600 sanalle, joilla sitä ei ole sanakirjoissa. Käännökset ovat apertium-sme-nob-konekääntimen sanastosta, ne on merkitty tarkistamattomiksi eivätkä ne vaikuta hakuun.
- **Valikon löytäminen.** Kertavihje ☰-painikkeella kertoo, että kieli ja asetukset löytyvät valikosta, ja aloitussivulla on uusi Valikko-rivi.
- **Hakuehdotukset.** Lista näkyy nyt myös, kun kirjoitettu sana on ainoa osuma, joten ei enää näytä siltä, ettei mitään löytynyt ennen Enteriä.
- **Selainversio.** Asennettu selainversio lataa päivitetyn sanakirjan kerran, noin 45 Mt.

## 0.9.2.3 — 2026-11-03

- **Astevaihtelulaatikot puhelimessa.** Sanat eivät enää mene laatikon yli kapealla näytöllä. Tämä korjaa version 0.9.2.2. Sanaparilla
  ja astevaihteluryhmällä on nyt omat rivinsä.

## 0.9.2.2 — 2026-11-03

Pieni päivitys: siistimpi valikko ja tarkemmat lisenssitiedot.

- **Siistimpi valikko.** Ylimpänä ovat sovelluksen nimi ja tekijä, sitten suosikit ja historia. Asetukset, muut kielet
  ja kokeelliset ominaisuudet ovat yhdessä Asetukset-osiossa, joka avataan tarvittaessa.
- **Logo vie alkuun.** Logo ja sovelluksen nimi vievät takaisin aloitussivulle.
- **Selkeämpi Tietoa-ikkuna.** Ensin kerrotaan tekijä, kielidata ja palaute; lähteet, lisenssit ja tietosuoja ovat
  avattavassa osiossa.
- **Uudet palaute- ja tukikkunat.** Palauteikkunassa osoitteen voi kopioida, ja siinä on sähköposti- ja GitHub-linkit.
  *Osallistu ja tue* kertoo, miten voi auttaa: esimerkiksi käännösten korjaukset, ideat ja saavutettavuus.
- **Nimike vaihtui.** Sanakortin *Oahpa-ryhmä* on nyt *Astevaihteluryhmä*. Oahpa mainitaan edelleen taulukon lähteenä.
- **Lisenssitiedot.** Google ML Kitin lisäluvassa sanotaan nyt, että lähdekoodiin kuuluu kattava teos mutta ei ML Kitin
  omaa lähdekoodia. Pohjoissaamen kielimallit rakennetaan nyt kirjatuista GiellaLT-commiteista skriptillä `rakenna_fst.sh`.
- **Sanakirja rakennettu uudelleen näillä malleilla.** Sanat, käännökset ja esimerkit eivät muuttuneet. Yksi sana muuttui:
  *unnajuovllat* ei enää näytä astevaihtelua eikä muotoa *unajuovllat*.

## 0.9.2.1 — 2026-11-02

Pieni korjauspäivitys.

- **Duaalipronominit:** *moai*, *doai* ja *soai* ovat nyt *me (2)*, *te (2)* ja *he (2)*.
- **Tarkistetut suomennokset:** *nubbi*, *galle*, *ihtin*, *eisseváldi*, *earenomáš*, *maiddai*, *máid* ja *ovtta oaivilis*.
- **Kokeellinen koltansaame:** yleiset sanat tulevat ensin, kun sanoilla on sama pistemäärä.

## 0.9.2 — 2026-11-02

- **Suomenkielinen haku löytää enemmän muotoja.** Muut yleiset pronominit (*kenelle*, *tälle*, *niille*, *jolle*) sekä
  substantiivien, adjektiivien ja numeraalien päätteet *-lla*, *-lta* ja *-ksi* (*talolla*, *pöydältä*, *taloksi*) löytävät nyt sanan.
- **Ei epävarmoja saamen muotoja.** Suomen *-lla*, *-lta*, *-lle* ja *-ksi* eivät vastaa yhtä saamen muotoa: *pöydällä* on
  *beavddi alde*, ei *beavddis*. Näille sovellus löytää sanan, mutta ei enää ehdota muotoa. Tämä korjaa version 0.9.1, joka
  näytti esimerkiksi *kolmelle ≈ golbmii*. Ihmisiä koskevat muodot säilyvät: *minulla = mus*, *kenelle = geasa*.
- **Asemasanat sanakortissa:** *päällä: beavddi alde · alla: beavddi vuolde*, 10 substantiiville, jotka on tarkistettu
  sanakirjojen esimerkeistä. Vain tarkistetut ilmaukset näytetään, koska nämä sanat eivät sovi kaikkiin substantiiveihin.
- **37 liitepartikkelillisen hakusanan perussana:** *ollugo = ollu + -go*, ja linkki sanaan *ollu*.
- **Genetiivin päämuoto ensin:** *talon ≈ viesu*, ei *vieso*. Toinen muoto löytyy edelleen haulla.
- **Hakuehdotukset:** rivi *Haetaan muotoja…* muotohaun ajaksi, suorat osumat ensin ja ehdotukset kahdesta kirjaimesta.
- **Asetukset:** astevaihtelun asetus on kytkin, ja se piilottaa myös Astevaihtelu-laatikon. Kuvahaun asetus on *Valokuvahaku*.

## 0.9.1 — 2026-11-02

- **Suomenkielinen haku löytää taivutetut persoonapronominit.** *minulle*, *minulla*, *minut*, *sinulle*, *hänelle*,
  *meille* ja muut sijamuodot löytävät sanat *mun*, *don*, *son* ja muut pronominit ja näyttävät saamen muodon:
  *minulle = minä ≈ munnje*. Myös liitepartikkelit toimivat: *minulleko* → *munnjego*. Kaikki suomen pronominimuodot
  tarkistettiin GiellaLT:n suomen analysaattorilla.
- **Pronominien muodot sanakortissa:** haku *munnje* näyttää *minulle / minuun*. Duaali merkitään numerolla 2:
  *munnuide* näyttää *meille (2) / meihin (2)*, ja norjaksi *vi (2)* sanojen *vi to* sijaan.
- **Numeraalit suomenkielisessä haussa:** *kolmelle*, *kuuden* ja *sadalle* löytävät sanat *golbma*, *guhtta* ja
  *čuođi* ja näyttävät vastaavan saamen muodon.
- **Hakuehdotuksissa on taivutusmuodot.** Hakukentän alla näkyy perusmuoto lihavoituna ja saamen muoto kursiivilla sekä
  haulla *mus* että *minulla*: **mun** *mus*. Tavalliset ehdotukset tulevat heti ja muodot lyhyen kirjoitustauon
  jälkeen, jotta kirjoittaminen ei pätki. Testattu noin 2 500 haulla.
- **Persoonapronominien taulukoissa on käännökset:** muodon *munnje* alla lukee *minulle / minuun*, ja duaali merkitään
  numerolla 2.
- **Kokeellinen: konekäännökset taivutustaulukossa.** Kun ne kytkee päälle ☰-valikon kohdasta *Kokeelliset
  ominaisuudet*, myös muiden sanojen muotojen alle tulee käännös: *mun lean – minä olen*, *moai letne – me (2) olemme*.
  Ne muodostetaan automaattisesti sanan ensimmäisestä käännöksestä, joten ne eivät ole aina oikein. Muodolle, jolle ei
  saada luotettavaa käännöstä, ei näytetä mitään.
- **Valikko:** *Tietoa* ja *Buy me a coffee* siirtyivät ☰-valikon loppuun. Historiasta näkyy 10 viimeisintä hakua ja
  *Lisää…*-painike, ja näkymä palaa kymmeneen, kun valikko avataan uudelleen. Historian tyhjennys kysyy nyt vahvistuksen,
  ja sen painike on kauempana *Lisää…*-painikkeesta.
- **Korjaukset:** *olla*-verbin potentiaali suomeksi (*lienen, en liene*) ja norjan yksikön 3. persoonan imperatiivi
  (*la ham/henne*).
- Suomen muotojen haku on nopeampi, kun painat Enteriä.

## 0.9 — 2026-10-31

Sisältää testiversiot 0.8.2-dev–0.8.5-dev.

- **Haku löytää sanat liitepartikkelien kanssa.** *boađátgo*, *viesusge*, *mungo*, *dathan* ja *sonnai* löytävät sanat
  *boahtit*, *viessu*, *mun*, *dat* ja *son*, myös kahden liitepartikkelin (*buorregohan*) tai yhdysmerkin (*dalle-ge*)
  kanssa. Sanakortti selittää liitteen: *boađátgo = boađát + -go (kysymys: -ko, -kö)*. Merkitys näytetään liitteille -go,
  -ge, -nai, -son ja -han (tarkistettu sanakirjoista ja pohjoissaamen oppikirjasta); analysaattorin muut liitteet
  (-gen, -ges, -gis, -hal, -ba, -bai, -bat, -be) tunnistetaan ilman merkitystä. Testattu 2 000 sanalla, jotka
  pohjoissaamen analysaattori tarkisti: oikea sana löytyi 1 998:lle.
- **Liitepartikkelit myös suomeksi.** Suomenkieliseen muotoriviin tulee vastaava suomen liite (*boađátgo ≈ tuletko*,
  *viesusge ≈ talossakin / talossakaan*), ja suomeksi voi hakea liitteen kanssa: *tuletko*, *talossakin* ja *teetkö*
  löytävät sanat *boahtit*, *viessu* ja *bargat* ja näyttävät saamen muodon liitteineen (*tuletko = tulla ≈ boađátgo*).
  Kieltoverbin kanssa suomen liite menee oikeaan paikkaan: *(eikö) tuleskele*, *(ei) tulekaan*. Vokaalisointu määräytyy
  sanan päätteen tai yhdyssanan viimeisen osan mukaan (*lainausmerkissäkö*). Tarkistettu molempiin suuntiin 1 000 sanalla
  sekä GiellaLT:n suomen ja pohjoissaamen analysaattoreilla.
- **Tarkoititko:** kun haku ei löydä mitään tai löytää vain paljon harvinaisemman sanan, sovellus ehdottaa samaa sanaa
  saamen kirjaimin: *boadatgo* → *boađátgo* (boahtit), *cahci* → *čáhci*, *Danmarkun* → *Dánmárkun*. Testattu 2 000
  sanalla ilman saamen kirjaimia: oikea sana löytyi 96–97 %:lle.
- **Kokeellinen: koltansaame.** Kun sen kytkee päälle ☰-valikon kohdasta *Kokeelliset ominaisuudet*, sanakortti näyttää
  koltansaamen sanoja GiellaLT:n koltansaamen sanakirjoista: suomen- tai norjankieliselle hakusanalle suoraan sanakirjasta
  (*talo* → *tääll, põrtt*) ja pohjoissaamen sanalle sen suomennoksen kautta, merkintänä "suomen kautta". Koltansaamen
  osaaja ei ole vielä tarkistanut aineistoa.
- **Valikko:** *Muut kielet* ovat kytkimiä, ja jokaisella kokeellisella ominaisuudella on oma kytkin ja lyhyt kuvaus;
  päälle kytkettäessä kerrotaan ensin, mitä se tekee. Jos kuvasta haku oli päällä, se pysyy päällä.
- **Neahttadigisánit** Giellateknon taivutussivun sijaan: painike avaa sanan Giellateknon sanakirjassa (sanit.oahpa.no),
  jossa on käännökset, sanahistoria ja haku teksteistä (Korp).
- **Korjaukset:** hakuehdotus avaa valitun sanan (*vuostá* = juusto / vastaan avasi ennen ensimmäisen); ääntäminen ei enää
  epäonnistu virheeseen "not allowed by the user agent", kun äänen haku kestää hetken; tyhjä haku ei enää näytä edellisen
  sanan rivejä.

## 0.8.1 — 2026-10-31

- **Latauskehä kuvasta haussa** (Android, kokeellinen): kuvan päällä pyörii kehä, kun tekstiä tunnistetaan ja sanoja
  haetaan, myös kun suuntaa vaihdetaan (saame ⇄ suomi tai norja) kuvan ollessa auki. Sanojen haku toiseen suuntaan voi
  kestää puhelimella muutaman sekunnin, eikä sovellus enää näytä sillä välin jumittuneelta.
- **Buy me a coffee** -linkki Tietoa-ikkunan lopussa niille, jotka haluavat tukea Sátni FST:tä.
- Kuva näkyy heti, kun sen sanoja haetaan, ja suuntapainike vaihtuu heti napautuksesta.

## 0.8 — 2026-10-31

- **Kuuntele ja kopioi mikä tahansa muoto:** taivutustaulukon tai *Kaikki muodot* -välilehden muodon napautus avaa pienen
  kuplan, jossa on 🔈 ja kopiointipainike. Kopiointi toimii Androidilla, Windowsilla, Linuxilla ja selainversiossa.
- **Uusi kuuntelupainike:** sanan vieressä oleva pyöreä 🔈-painike korvaa *Kuuntele*-painikkeen; pyörivä kehä näkyy, kun
  ääntä haetaan.
- **Siistimpi sanakortti:** astevaihtelu näkyy nimetyissä soluissa (vahva → heikko muoto, konsonantit, asteet,
  Oahpa-ryhmä), jotka eivät enää katkea keskeltä riviä; puhelimessa ne muodostavat 2 × 2 -ruudukon.
- **Linkit muille sivuille painikkeina:** Giellatekno ja sátni.org ovat nyt pyöreitä painikkeita kohdassa *Sanasta muualla*,
  omassa laatikossaan sanan oikealla puolella leveällä näytöllä ja kortin lopussa puhelimessa. ChatGPT-painike poistettiin.
- **Kuvasta haun merkinnät Saamen lipun väreissä:** punainen, keltainen, sininen tai vihreä. Keltaisilla merkinnöillä on
  tummempi reuna, jotta ne erottuvat vaaleasta paperista.
- **Lisenssit sovelluksessa:** Tietoa-ikkunan *Lisenssit*-painike näyttää kaikki tekijänoikeus- ja lisenssitiedot ja
  lisenssien kokonaiset tekstit, myös työpöytäsovellusten mukana tulevien kirjastojen osalta. Tietoa-ikkuna mainitsee nyt
  myös Oahpan ja linkittää lähdekoodiin.

## 0.7.6.1 — 2026-10-30

- **Kokeellinen, Android: hae sanoja valokuvasta.** Ota kuva tekstistä tai valitse kuva, niin sanakirjasta löytyvät sanat
  merkitään kuvaan. Sanan napautus näyttää kuplan, jossa on käännös ja 🔈-painike, ja kuplan napautus avaa sanan
  sanakirjassa; Takaisin palaa kuvaan.
  - Toimii pohjoissaamesta suomeen tai norjaan (käyttöliittymän kieli) ja takaisin, myös taivutetuilla sanoilla
    (*dagan* → *dahkat*, *talossa* → *viessu*). Puuttuvat saamen kirjaimet korjataan sanakirjan avulla (*cahci* → *čáhci*).
  - Merkintätavaksi voi valita vaalean kehyksen tai alleviivauksen kuudessa värissä.
  - Lähennys kahdella sormella tai kaksoisnapautuksella.
  - Teksti tunnistetaan puhelimessa Google ML Kitillä; kuva ei lähde laitteesta. ML Kit voi lähettää Googlelle nimettömiä
    käyttötilastoja, kun ominaisuutta käytetään.
  - Oletuksena pois päältä: kytke päälle ☰-valikon lopun kohdasta *Kokeelliset ominaisuudet*.
- **Latausanimaatio** 🔈 Kuuntele -painikkeessa, kun ääntä haetaan.
- **Lisenssi:** GPL-3.0:n kohdan 7 mukainen lisälupa sallii Android-sovelluksen sisältää Google ML Kitin
  (ks. [CREDITS.md](CREDITS.md)).
- Android-sovellus on suurempi (noin 57 Mt) tekstintunnistusmallin vuoksi. Työpöytäsovellukset ja selainversio ovat
  ennallaan versionumeroa lukuun ottamatta.

## 0.7.5 — 2026-10-30

- Haku taivutetuilla suomen- ja norjankielisillä sanoilla: *juon* löytää sanan *juhkat*, *taloon* sanan *viessu*, *husene*
  sanan *dállu*. Suomenkielisille sanoille kortti näyttää myös saamen sanan samassa muodossa.
- Ensimmäinen vakaa versio; yhteystiedot ongelmia ja palautetta varten Tietoa-ikkunassa ja README-tiedostossa.

## 0.7.4 — 2026-10-30

- Käännös seuraa haettua muotoa (*viesus* ≈ *talossa / talosta*, *dagan* ≈ *teen*).
- Parempi haku taivutetuilla sanoilla: yleiset sanat ensin, haku rajattu pohjoissaameen ja käyttöliittymän kieleen.
- Siistimpi sanakirja: päällekkäiset hakusanat yhdistetty, kielioppihuomautuksia ei enää näytetä sanoina.
- Uusi ☰-valikko kaikilla alustoilla; käännökset seuraavat käyttöliittymän kieltä; muut kielet voi kytkeä päälle.
- Ääninäytteet (Biret, Máhtte, Sunná) sovelluksessa; ensimmäinen käynnistys kysyy kielen.

## 0.7.3 — 2026-10-30

- Android: jaa sana mistä tahansa sovelluksesta suoraan Sátni FST:hen.
- Hae sanaa sátni.orgista tai kysy ChatGPT:ltä sanakortista.
- Noin 1 300 suomennosta lisää suomi–saame-sanakirjasta.

## 0.7.2 — 2026-10-29

- Korjauksia.

## 0.7.1 — 2026-10-29

- Puhelinasettelun ja vierityksen korjauksia.

## 0.7 — 2026-10-29

- Puhelinasettelun korjauksia.

## 0.6 — 2026-10-29

- Selkeämmät hakutulokset; käännökset vain valitulla kielellä.

## 0.5 — 2026-10-29

- Yhteysosoite satni@somby.fi; Android-sovelluksen julkaisuavain (päivitykset asentuvat versioiden 0.5 ja uudempien päälle).

## 0.4 — 2026-10-29

- Android-sovellus, uusi logo, GPL-3.0-lisenssi ja tekijätiedot.

## 0.3 — 2026-10-29

- Käyttöliittymä suomeksi ja norjaksi, käännökset kuudella kielellä, käänteiset sanakirjat hakuun, 80 417 sanaa.

## 0.2 — 2026-10-28

- Astevaihtelu, saamen sijataulukko, merkitykset ja esimerkit, Giellatekno-painike.

## 0.1 — 2026-10-28

- Ensimmäinen versio.
