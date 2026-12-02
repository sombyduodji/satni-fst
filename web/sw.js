/* Service worker: sovellus ja sanakirja toimivat ilman verkkoyhteyttä ensimmäisen käynnin jälkeen.
   Kun tiedostoja päivitetään, kasvata VERSION, jolloin selaimet hakevat uudet tiedostot. */
const VERSION = "satni-v478";  // v478: -han lauseen ensimmäiseen sanaan (inhan mun mana), 16 käyttäjän suomennosta (data v95), norja: bry seg om, sykt, siden av; v477: norja: määräinen subjekti, predikatiivin suku, verbien ja paikannimien prepositiot, osuvin vastine (NOB_PREF), sanajärjestys; v476: norja: sananvalinnat (buss, fem, veldig, som, da, andre, det), prepositio koko lausekkeen eteen, jeg/det-subjekti; v475: Lause: takiani, kanssani, on mentävä, älkää menkö, ketään, viiden minuutin; luulajansaamen väärät pois (data v94); v474: kiitoskortin sydän saamen väreissä; v473: Kiitos-sivu (kortti osallistumisikkunassa); v472: buorre beaivi / eahket / iđit / idja: suomennokset (data v93); v471: 223 verbin muodot (pelätä, harkita, todeta), ballat + lokatiivi, esimerkkien korjaukset (data v92); v470: koltan johdostunnisteet pois (data v91); v469: norja: suku ja luku (mange dager, et horoskop, blå øyne, femte mars); v468: Lause: koska = danin go, pitää (galgat / liikot / doallat / atnit), minun täytyy = mun ferten, kielet, vuodet, viikonpäivät, objektit, tervehdykset; norjan postpositiot (om, gjennom, mellom …); v467: Lause: verbi sidesanan jälkeen ja pronominin perässä (Matti ja asun talossa = orun, hän tuli = bođii); v466: jaettu teksti: 1–3 sanaa hakuun, 4–20 Lauseeseen; norjan sanaliitot (suku, osoittavat, postpositiot, kysymykset); v465: Puuttuvat käännökset: suljetun näkymän sisältö pois muistista; v464: Lause/sanapari: adjektiivin jälkeen substantiivi, ei samannäköinen verbi (hyvää päivää = buorre beaivvi, ei beive; toimelias nainen = nisu); Puuttuvat käännökset: vioittunut tallenne ei kaada näkymää (yötesti 02.12.); v463: vaihda-napautussuoja (tuplanapautus ei valitse merkitystä); v462: vaihda myös suomesta saameksi, 15 käyttäjän tarkistamaa käännöstä (ollugo = hvor mye), tuonnin tunnisteiden vaihtuminen: omistusliitedata uusilla tunnisteilla, saamelainen-sääntö järjestyksestä riippumaton; v461: ollu/olu taipumattomina (monikko ollugat), sanaparin merkityksen vaihto (vaihda), Myös-rivi ei jää hakuun ilman osumia; v460: sanaparit oletuksena päälle (kerran myös tallennetuille asetuksille), BETA-huomautus suosittaa yksittäisiä sanoja; v459: sanaparin oikea kirjoitusasu (ollugo maksit -> ollugo máksit, Tarkoititko), kaiutin sanaparikortissa, sirun nuoli ei jää yksin riville; v458: Son lea sápmelaš (ei sápmi), sanaparin kyselymuisti (28 % vähemmän kyselyjä), viesti-ikkunan myöhäinen close ei hukkaa viestiä; v457: saamelainen + substantiivi = sámi (saamelainen kulttuuri = sámi kultuvra); v456: norjan omistusrakenne (navnet mitt, mitt store hus, hjemme hos meg), mu nammii = minun nimeeni, mu ruovttus = minun kotonani; v455: sanaparitestin korjaukset (välimerkit, nimet, du-pronomini, luku + nominatiivi -vinkki, olu/moadde/eanaš, maŋŋá, pronomini + postpositio, sámi, ja-rinnastus, tuo/uusi substantiivin edellä); v454: Sanaparit haussa (BETA): 2–3 sanan haku kootaan Lauseen moottorilla, sanasirut, muotovinkki; Lause: genetiivipronomini + substantiivi = omistusliite; v453: viestin lähetys kaikilla alustoilla ikkunan kautta: viesti näkyvissä, Lähetä sähköpostiohjelmalla, Kopioi viesti, Kopioi osoite ja ohjeet; v452: Puuttuvat käännökset: ehdotuksista voi valita useamman, oma käännös täydentää valintoja; v451: Puuttuvat käännökset -näkymä (osallistumisikkuna: yleisimmät käännöksettömät sanat 50 sanan ryhmissä, sana kerrallaan, ehdotus + Oikein, Lähetä tarkistetut); v450: Lause: kaksi- ja kolmisanaiset ilmaukset yhtenä (danne go = koska, dan botta go = sillä aikaa kun); v449: Poimi lause: ensimmäinen ja viimeinen sana (sama sana kahdesti = automaattinen lause); v448: pitkän hakusanan sovitus mittaa otsikkorivin leveyden (lyhyetkin sanat siirsivät painikkeet alle); v447: Lause: saman asun kahdesta verbistä sanaparin mukaan (Lottit girdet = lentävät), lulli = etelä, BETA-merkki inarin valinnassa, tiivis yläpalkki matalassa vaakanäytössä, käyttäjän ilmoittamat sanat, data v88; v446: kaksisanainen haku säilyy, kun omistusliitedata valmistuu (pxRefresh); v445: suomen, norjan ja englannin konekäännöshaku vain kielen riveistä (koko trans_search-taulun läpikäynti pois, yötesti 01.12.)
// Sanastojen äänet: tervehdysten keskustelu saameksi; sanat ja lauseet kolmella äänellä hakemistosta (audio/s/index.json)
const AUDIO = ["audio/tervehdykset-sme.ogg"];
// Minipelin palauteäänet (Biret): viikonpäivät, vuodenajat ja kuukaudet, oikein ja väärin
for (let i = 0; i < 27; i++) AUDIO.push(`audio/peli/aika-${i}-ok.ogg`, `audio/peli/aika-${i}-no.ogg`);
for (let i = 0; i < 11; i++) AUDIO.push(`audio/peli/kysy-${i}-ok.ogg`, `audio/peli/kysy-${i}-no.ogg`);
// Kello (kello.py): 144 aikaa, pelin palaute ja kuunteluharjoitus (Biret ja Harri), Biretin kysymys
AUDIO.push("audio/peli/kello-q.ogg");
for (let i = 0; i < 144; i++) AUDIO.push(`audio/peli/kello-${i}-ok.ogg`, `audio/peli/kello-${i}-no.ogg`, `audio/w/kello-${i}-fi.ogg`, `audio/w/kello-${i}-sme.ogg`);
const APP_SHELL = [
  "./", "index.html", "boot.js", "styles.css", "i18n.js", "app.js", "lauseet.js", "sanastot.js", "harjoitus.js", "audio/w/harjoitus.json", "audio/s/index.json", "data/sanastot.json", "minipeli.js", "puuttuvat.js", "data/minipeli.json", "data/kello.json", "manifest.webmanifest",
  "vendor/sql-wasm.js", "vendor/sql-wasm.wasm",
  "icons/icon-192.png", "icons/icon-512.png", "icons/maskable-512.png", "icons/coffee.svg",
  "voices/biret.wav", "voices/mahtte.wav", "voices/sunna.wav",  // äänivalinnan näytteet
  "licenses/NOTICES.txt", "licenses/GPL-3.0.txt", "licenses/LGPL-3.0.txt", "licenses/CC-BY-4.0.txt", "licenses/CC-BY-3.0.txt",  // Lisenssit
  "licenses/MPL-2.0.txt", "licenses/Apache-2.0.txt", "licenses/CC-BY-SA-4.0.txt", "vendor/LICENSE-sql.js.txt",
];
const DATA = "data/satni-web.db.gz";
// Sanakirjalla on oma välimuistinsa, jottei noin 47 Mt ladata uudelleen joka sovelluspäivityksessä.
// Kasvata numeroa, kun tietokannan sisältö tai rakenne muuttuu (v2: käännökset kielittäin, v3: käänteiset sanakirjat,
// v5: astevaihtelun korjaus, dilli ll ~ l, v6: taivutusluokat,
// v7: muiden saamenkielten käännöksiä lisää ja suomennosehdotukset, v8: espanja, v9: haku ilman sulkeissa olevia tarkenteita,
// v10: Tarkoititko-hakusanat muille kielille, v11: englantia Wiktionarysta)
const DATA_CACHE = "satni-data-v95";  // v95: 16 käyttäjän suomennosta; v94: luulajansaamen 7 pohjoissaamenkielistä pois; v93: tervehdysten suomennokset; v92: fin_forms +223 verbiä, vaihtuneet esimerkit oikein päin, sme_cmp kiinteä järjestys; v91: koltansaamen johdostunnisteet (Der/NomAct ym.) pois sanoista ja kuvista; v90: missing_tr + missing_hint (puuttuvat.py, puuttuvat_vihjeet.py: SIKOR-yleisyys, esimerkkilauseet, tarkistamattomat ehdotukset); v89: monisanaiset ilmaukset (SIKOR 45, äidinkielinen tarkistaja: 34 korjattu, 12 uutta); v88: käyttäjän ilmoitukset: vuođđobuvttadeapmi = alkutuotanto, biebmobuvttadeapmi = ruoantuotanto, skábmadeaivvadeapmi = kaamostapaaminen, goatnil + akanvirta; v87: lulli = etelä, etelä-, eteläinen; v86: englannin tavallinen nimi ennen latinaa (fox (Canis vulpes)), álbmot N = people, liisen ≈ leasing; v85: leahkit freq 0, eteläsaamen väärät parit pois (leat = årrodh), saksan perussanat käsin (don = du); v84: termikorjaukset (Lapp -> Sámi, 152 riviä), sápmelaš A = saamelainen, viikonpäivä + eahket/eahkes/iđit/iđđes/idja (omat_sanat); v83: ovddit beaivi = toissapäivänä, ruhta = money, vuoi = oh, alas, fertet-selitteen kirjoitusvirhe; v82: norjannosehdotukset (nob_mt, 3+ reittiä, 28 sanaa); v81: tekstin kirjoitusasut (sme_variant); v78: paikannimien suomennokset osista (name_fin: Ohcejohnjálbmi ≈ Utsjoensuu, 53 maastonimeä); v77: omistusliitemuodot satni-px.db.gz (1.3.0; 4,9 milj. muotoa, suomennokset, yhdysmerkilliset yhdyssanat loppuosan mukaan); v76: saman sanan kirjoitusasut yhdeksi kortiksi (kirjoitusasut.tsv: tomáhta / tomáhtta, addes / addeš, čáhppesvielgat); v75: avoimet sulkeet (dulbestit, ahkejoavku); v74: alkuosasta kopioidut yhdyssanojen suomennokset korjattu (mielamielbargu, váimmoguovdobiebmu …); v73: saamen esimerkkien kirjoitusvirheet (olmmoš, prošeakta, čuohti …); v72: espanjan ja englannin kirjoitusvirheet; v71: suomen taivutuksen Voikko-korjaukset (veljien, täydenkuun, hyväksyntöjen, seisova); v70: kieliajo 28.11: kaksoiskappaleet (merkitykset, käännökset, kirjoitusvirheelliset sanat), yhdyssanojen väärät alkuosamuodot pois, seistä = seisoo, norjan ubøy-substantiivit, englannin ja esimerkkien korjaukset; v69: nob_forms: AdjN-merkintä (den voksne), ei vok+sen-jakoja; v68: 327 yhdyssanaa ja 39 norjannosta rinnakkaisteksteistä, guovtteolbmobeavdi (omat_sanat), Olla: leat -sanasto; v67: fin_forms +1 353 sanaa (eri sanaluokka, yhdyssanan loppuosa, Voikko vahvistaa), sme_extra Geahtes + intransitiivipassiivi, cmp_fin ryhmä D (98, rinnakkaistekstit); v66: sme_dominant pronominit (mis = mii "meillä", sis, su, sutnje, dan, dása; 359 sanaa); v65: sikor_freq, sme_dominant (korpuksen lukutapa, 353 sanaa: garra = kova, buorit = hyvät), giella = kieli ensin; v64: vertailuasteet sijoittain (kauneimpia), -minen ja 2. infinitiivi, sme_extra (omistusliitteet, passiivi, teonnimi, -goahtit); v63: alkumuodot: perusmuoto vain toisen sanan muotona pois (sreaŋga), saman sanan pidetään (loahppa); v61: saamen yhdyssanojen alkumuodot analysaattorilla tarkistettuina (29 239 -> 71 645); v58: saksan ja koltan haun indeksit, suomennosehdotusten tasapelit aakkosjärjestyksessä; v57: englannin, suomen, espanjan ja saksan konekäännökset (eng_mt, fin_mt, spa_mt, deu_mt); v56: ryhmä A tarkistettu, 24 pois; v55: yhdyssanojen suomennokset + ryhmä B; v54: yhdyssanojen suomennokset + ryhmä C; v53: yhdyssanojen tarkistetut suomennokset (cmp_fin); v52: suomen sanojen yleisyys vain Voikon hyväksymille; v51: johdokset (der_base, der_fin: váralašvuohta ≈ vaarallisuus); v50: suomen yleiset sanat yhdyssanojen käännökseen; v49: norjan sanaparit (satni-nob-ngram.db.gz); v48: suomen sanojen yleisyys (fin_unigram); v47: suomen sanaparit (satni-fin-ngram.db.gz, Leipzig CC BY); v46: inari ja koltta omiin tiedostoihinsa; v45: koltansaame kuviin (sms_words, sms_forms, sms_cmp); v44: inarin partitiivi, passiivi, vertailumuodot, teonnimi; v43: inarinsaame kuviin (smn_words, smn_forms, smn_cmp); v42: sme_cmp (saamen yhdysmuodot); v41: fin_cmp (suomen yhdyssanojen alkuosat); v40: fin_also

self.addEventListener("install", (event) => {
  // cache: "reload": sovelluksen tiedostot verkosta eikä selaimen HTTP-välimuistista (muuten vanha app.js voisi jäädä);
  // äänilistat saavat tulla HTTP-välimuistista, ne muuttuvat harvoin ja ovat isoja
  const fresh = (f) => new Request(f, { cache: "reload" });
  event.waitUntil(caches.open(VERSION).then((cache) =>
    cache.addAll(APP_SHELL.map(fresh)).then(() => Promise.allSettled([
      ...AUDIO.map((f) => cache.add(f)),
      // Kuunteluharjoituksen sanat (harjoitus.js): tiedostot hakemistosta, suomi ja saame kustakin sanasta
      cache.match("audio/w/harjoitus.json").then((r) => r.json()).then((d) => Promise.allSettled(
        d.lists.flatMap((l) => l.rows.flatMap((r, k) => [`audio/w/${l.id}-${k}-fi.ogg`, `audio/w/${l.id}-${k}-sme.ogg`,
          ...Object.values(r.v || {}).map((x) => x[0]).filter((f) => f.startsWith("audio/w/"))])).map((f) => cache.add(f)))),
      cache.match("audio/s/index.json").then((r) => r.json()).then((d) => Promise.allSettled(
        Object.entries(d).flatMap(([v, idx]) => Object.values(idx).map((n) => `audio/s/${v}/${n}.ogg`)).map((f) => cache.add(f)))),
    ]))));
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  // Poistetaan vanhojen versioiden välimuistit (sanakirja ja ääntämiset säilyvät)
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => ![VERSION, DATA_CACHE, "satni-tts"].includes(k)).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (event) => {
  const url = new URL(event.request.url);
  if (event.request.method !== "GET" || url.origin !== location.origin) return;

  // Sanakirja ja inarin/koltan kuvasanastot (data/satni-smn.db.gz, satni-sms.db.gz; ladataan vain valittaessa),
  // omistusliitemuodot (satni-px.db.gz, 1.3.0; verkossa vasta kun haku ei muuten löydä)
  if (url.pathname.endsWith(DATA) || /\/data\/satni-(smn|sms|fin-ngram|nob-ngram|px)\.db\.gz$/.test(url.pathname)) {
    // Sanakirja (~47 Mt): välimuistista, verkosta vain ensimmäisellä kerralla
    event.respondWith(caches.open(DATA_CACHE).then(async (cache) => {
      const cached = await cache.match(event.request);
      if (cached) return cached;
      const response = await fetch(event.request);
      if (response.ok) cache.put(event.request, response.clone());
      return response;
    }));
    return;
  }

  // Sovelluksen tiedostot: verkosta, jotta päivitykset näkyvät heti; ilman verkkoa välimuistista
  event.respondWith(
    fetch(event.request)
      .then((response) => {
        if (response.ok) {
          const copy = response.clone();
          caches.open(VERSION).then((cache) => cache.put(event.request, copy));
        }
        return response;
      })
      // index.html vain sivun avaukselle: muuten puuttuva tiedosto (esim. licenses/desktop/files.txt) saisi sivun HTML:n
      .catch(() => caches.match(event.request, { ignoreSearch: true })
        .then((r) => r || (event.request.mode === "navigate" ? caches.match("index.html") : Response.error())))
  );
});
