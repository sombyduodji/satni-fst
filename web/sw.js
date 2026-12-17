/* Service worker: sovellus ja sanakirja toimivat ilman verkkoyhteyttä ensimmäisen käynnin jälkeen.
   Kun tiedostoja päivitetään, kasvata VERSION, jolloin selaimet hakevat uudet tiedostot. */
const VERSION = "satni-v1283";  // v1283: äänet välimuistista ilman ignoreSearchia (puhelintesti 17.12.: 4 s viive jokaiseen ääneen); v1282: kertavihje osoittaa alapalkin Lisää-painiketta (G13), persoonapronominin muoto avaa perussanan kortin kaikilla kielillä (S13), tomáhta/tomáhtta-otsikko aina pääasu (C22); v1281: sanakortilta avattu lista sulkeutuu Androidin takaisin-eleellä suoraan kortille (puhelintesti 17.12. L06); v1280: varmuuskopion Lataa odottaa Asetusten tarkistuksen ja sanaäänten edistyminen näkyy uudelleenpiirron jälkeen (Samsung-testi 17.12.); v1279: sanakortin Listoissa-linkki avaa listan kortin päälle, Takaisin palaa kortille (verkkotesti 17.12. L06); v1278: varmuuskopio muistaa ladattujen äänten valinnan ja kysyy palautuksen jälkeen Lataa / Palauta äänitiedostosta / Ei nyt; kesken jäänyt äänilataus kysytään seuraavalla käynnistyksellä (käyttäjä 17.12.); v1277: englanninkielinen sanaparin muotovinkki (mun namma -> mu namma), Esc harjoituksessa sulkee ensin avoimen ikkunan, Lauseen vanha tulos himmeänä hitaan laitteen napautusrivin aikana (testit 17.12.); v1276: DEV näyttää saamen sanaäänten tasot myös words.jsonin "t"-avaimista; varmuuskopion palautus säilyttää Top 5 000 / 20 000 -valinnan (17.12.); v1275: Lause esilämmittää 7+ sanan saamenkielisen virkkeen 3 sanan ikkunoina (pisin jumi ~10× lyhyempi, 17.12.); v1274: saamen äänet omasta reposta satni-audio-sme (17.12.); v1273: listan edellinen/seuraava-nimet kahdelle riville, jos ei mahdu: allekkain (17.12.); v1270: saamen sanaäänet Top 20 000 (17.12.); v1269: Sää ja lumi -pelin sanamäärä 34 (yötesti 17.12.); v1263: 7 englannin harjoitussanaa (kuunneltu 16.12.: draught reindeer, fishhook, oar, gun, bow, licence, pine marten); badjealmmái piiloon norjaksi + Auta-kysymys; v1262: v1262: kaikki 89 paikkaa Harjoituksessa (kuunnellut otot: Karigasniemi, Nuvvus, Ruotsin kaupungit, Pechenga, Torne River)
// Sanastojen äänet: sanat ja lauseet kolmella äänellä hakemistosta (audio/s/index.json); tervehdysten keskustelu poistettu 07.12.
const AUDIO = [];
// Minipelin palauteäänet (Biret): viikonpäivät, vuodenajat ja kuukaudet, oikein ja väärin
for (let i = 0; i < 27; i++) AUDIO.push(`audio/peli/aika-${i}-ok.ogg`, `audio/peli/aika-${i}-no.ogg`);
for (let i = 0; i < 11; i++) AUDIO.push(`audio/peli/kysy-${i}-ok.ogg`, `audio/peli/kysy-${i}-no.ogg`);
// Kello (kello.py): 144 aikaa, pelin palaute ja kuunteluharjoitus (Biret ja Harri), Biretin kysymys
AUDIO.push("audio/peli/kello-q.ogg");
for (let i = 0; i < 144; i++) AUDIO.push(`audio/peli/kello-${i}-ok.ogg`, `audio/peli/kello-${i}-no.ogg`, `audio/w/kello-${i}-fi.ogg`, `audio/w/kello-${i}-sme.ogg`);
const APP_SHELL = [
  "./", "index.html", "boot.js", "styles.css", "i18n.js", "app.js", "lauseet.js", "lauseet-nb.js", "lauseet-nb-forms.json", "lauseet-en.js", "sanastot.js", "harjoitus.js", "audio/w/harjoitus.json", "audio/s/index.json", "data/sanastot.json", "minipeli.js", "peli2.js", "arvadus.json", "arvit-smn.json", "tarkistettavat.js", "puuttuvat.js", "kielioppi-aste.js", "kielioppi-i18n.js", "kielioppi.js", "aloitus.js", "qr.js", "omat.js", "varmuuskopio.js", "ohje-data.js", "ohje.js", "aanipaketit.js", "data/minipeli.json", "data/kello.json", "manifest.webmanifest",
  "vendor/sql-wasm.js", "vendor/sql-wasm.wasm", "vendor/jsQR.js",
  "icons/icon-192.png", "icons/icon-512.png", "icons/maskable-512.png", "icons/coffee.svg", "icons/logo-hattu.svg", "icons/play/fi.png", "icons/play/no.png", "icons/play/en.png",
  "voices/biret.wav", "voices/mahtte.wav", "voices/sunna.wav",  // äänivalinnan näytteet
  "licenses/NOTICES.txt", "licenses/GPL-3.0.txt", "licenses/LGPL-3.0.txt", "licenses/CC-BY-4.0.txt", "licenses/CC-BY-3.0.txt",  // Lisenssit
  "licenses/MPL-2.0.txt", "licenses/Apache-2.0.txt", "licenses/CC-BY-SA-4.0.txt", "vendor/LICENSE-sql.js.txt",
];
const DATA = "data/satni-web.db.gz";
// Sanakirjalla on oma välimuistinsa, jottei noin 55 Mt ladata uudelleen joka sovelluspäivityksessä.
// Kasvata numeroa, kun tietokannan sisältö tai rakenne muuttuu (v2: käännökset kielittäin, v3: käänteiset sanakirjat,
// v5: astevaihtelun korjaus, dilli ll ~ l, v6: taivutusluokat,
// v7: muiden saamenkielten käännöksiä lisää ja suomennosehdotukset, v8: espanja, v9: haku ilman sulkeissa olevia tarkenteita,
// v10: Tarkoititko-hakusanat muille kielille, v11: englantia Wiktionarysta)
const DATA_CACHE = "satni-data-v116";  // v116: norjan paikannimikorjaukset (korjaukset.tsv 12.12., 13.12.); v115: -vuohta-johdokset, norjan muodot, podcast pois (12.12.; DEV/BETA-julkaisu lisää nyt sisällön tiivisteen); v114: espanjan tyylimerkinnät (20 sanaa, käyttäjä 11.12.); v113: girji englanniksi book ensin (korjaukset.tsv, käyttäjä 11.12.); v112: joulusanat (79 omaa sanaa: rosolla, rušpelođá, juovlaliegga …), täysi tuonti 09.12. (tunnisteet vaihtuivat); v111: norjannosehdotuksiin opus-mt-fi-no (283 sanaa);  v110: norjannosehdotukset myös kahden reitin (219 sanaa, kokeellisella kytkimellä kuten suomessa);  v109: 1.4.0-tuonnin uudet tunnisteet (dassá go siirsi 59 330 sanaa): omistusliitedata numeroitu uudelleen (px_remap.py); Koti- ja Ruoka-sanat ja friend-vastaukset; v108: oahpahusdepartemeanta = opetusministeriö, láttegiella = suomen kieli, suomi; v107: viessu = house (termikorjaukset EXTRA_TRANS); v106: 124 suomennosta Auta käännöksissä -vastauksista (auta_vastaukset.tsv); v105: lapinpuku ja lapintakki -> saamenpuku (gákti, gávttehas ja 8 lapintakki-sanaa, esimerkit, haku säilyy vanhoilla sanoilla); v104: lyhyet puhekieliset rinnakkaismuodot (allegro: girjje, beaivve); v103: pronominien muotohakusanat (form_of), maid-huudahduksen merkitys; v102: mii: akkusatiivi myös man (+Known); v101: koltan epävarmat sanat (???) ja xxx-ehdotukset pois; v100: missing_minor (inarin- ja koltansaamesta puuttuvat); v99: čáihni = tikka, pisama; v98: rinnakkaismuodoista yleisin ensin (muotojarjestys.py); v97: viiden käyttäjän suomennoksen rinnakkaismuodot; v96: 23 käyttäjän suomennosta; v95: 16 käyttäjän suomennosta; v94: luulajansaamen 7 pohjoissaamenkielistä pois; v93: tervehdysten suomennokset; v92: fin_forms +223 verbiä, vaihtuneet esimerkit oikein päin, sme_cmp kiinteä järjestys; v91: koltansaamen johdostunnisteet (Der/NomAct ym.) pois sanoista ja kuvista; v90: missing_tr + missing_hint (puuttuvat.py, puuttuvat_vihjeet.py: SIKOR-yleisyys, esimerkkilauseet, tarkistamattomat ehdotukset); v89: monisanaiset ilmaukset (SIKOR 45, äidinkielinen tarkistaja: 34 korjattu, 12 uutta); v88: käyttäjän ilmoitukset: vuođđobuvttadeapmi = alkutuotanto, biebmobuvttadeapmi = ruoantuotanto, skábmadeaivvadeapmi = kaamostapaaminen, goatnil + akanvirta; v87: lulli = etelä, etelä-, eteläinen; v86: englannin tavallinen nimi ennen latinaa (fox (Canis vulpes)), álbmot N = people, liisen ≈ leasing; v85: leahkit freq 0, eteläsaamen väärät parit pois (leat = årrodh), saksan perussanat käsin (don = du); v84: termikorjaukset (Lapp -> Sámi, 152 riviä), sápmelaš A = saamelainen, viikonpäivä + eahket/eahkes/iđit/iđđes/idja (omat_sanat); v83: ovddit beaivi = toissapäivänä, ruhta = money, vuoi = oh, alas, fertet-selitteen kirjoitusvirhe; v82: norjannosehdotukset (nob_mt, 3+ reittiä, 28 sanaa); v81: tekstin kirjoitusasut (sme_variant); v78: paikannimien suomennokset osista (name_fin: Ohcejohnjálbmi ≈ Utsjoensuu, 53 maastonimeä); v77: omistusliitemuodot satni-px.db.gz (1.3.0; 4,9 milj. muotoa, suomennokset, yhdysmerkilliset yhdyssanat loppuosan mukaan); v76: saman sanan kirjoitusasut yhdeksi kortiksi (kirjoitusasut.tsv: tomáhta / tomáhtta, addes / addeš, čáhppesvielgat); v75: avoimet sulkeet (dulbestit, ahkejoavku); v74: alkuosasta kopioidut yhdyssanojen suomennokset korjattu (mielamielbargu, váimmoguovdobiebmu …); v73: saamen esimerkkien kirjoitusvirheet (olmmoš, prošeakta, čuohti …); v72: espanjan ja englannin kirjoitusvirheet; v71: suomen taivutuksen Voikko-korjaukset (veljien, täydenkuun, hyväksyntöjen, seisova); v70: kieliajo 28.11: kaksoiskappaleet (merkitykset, käännökset, kirjoitusvirheelliset sanat), yhdyssanojen väärät alkuosamuodot pois, seistä = seisoo, norjan ubøy-substantiivit, englannin ja esimerkkien korjaukset; v69: nob_forms: AdjN-merkintä (den voksne), ei vok+sen-jakoja; v68: 327 yhdyssanaa ja 39 norjannosta rinnakkaisteksteistä, guovtteolbmobeavdi (omat_sanat), Olla: leat -sanasto; v67: fin_forms +1 353 sanaa (eri sanaluokka, yhdyssanan loppuosa, Voikko vahvistaa), sme_extra Geahtes + intransitiivipassiivi, cmp_fin ryhmä D (98, rinnakkaistekstit); v66: sme_dominant pronominit (mis = mii "meillä", sis, su, sutnje, dan, dása; 359 sanaa); v65: sikor_freq, sme_dominant (korpuksen lukutapa, 353 sanaa: garra = kova, buorit = hyvät), giella = kieli ensin; v64: vertailuasteet sijoittain (kauneimpia), -minen ja 2. infinitiivi, sme_extra (omistusliitteet, passiivi, teonnimi, -goahtit); v63: alkumuodot: perusmuoto vain toisen sanan muotona pois (sreaŋga), saman sanan pidetään (loahppa); v61: saamen yhdyssanojen alkumuodot analysaattorilla tarkistettuina (29 239 -> 71 645); v58: saksan ja koltan haun indeksit, suomennosehdotusten tasapelit aakkosjärjestyksessä; v57: englannin, suomen, espanjan ja saksan konekäännökset (eng_mt, fin_mt, spa_mt, deu_mt); v56: ryhmä A tarkistettu, 24 pois; v55: yhdyssanojen suomennokset + ryhmä B; v54: yhdyssanojen suomennokset + ryhmä C; v53: yhdyssanojen tarkistetut suomennokset (cmp_fin); v52: suomen sanojen yleisyys vain Voikon hyväksymille; v51: johdokset (der_base, der_fin: váralašvuohta ≈ vaarallisuus); v50: suomen yleiset sanat yhdyssanojen käännökseen; v49: norjan sanaparit (satni-nob-ngram.db.gz); v48: suomen sanojen yleisyys (fin_unigram); v47: suomen sanaparit (satni-fin-ngram.db.gz, Leipzig CC BY); v46: inari ja koltta omiin tiedostoihinsa; v45: koltansaame kuviin (sms_words, sms_forms, sms_cmp); v44: inarin partitiivi, passiivi, vertailumuodot, teonnimi; v43: inarinsaame kuviin (smn_words, smn_forms, smn_cmp); v42: sme_cmp (saamen yhdysmuodot); v41: fin_cmp (suomen yhdyssanojen alkuosat); v40: fin_also

self.addEventListener("install", (event) => {
  // cache: "reload": sovelluksen tiedostot verkosta eikä selaimen HTTP-välimuistista (muuten vanha app.js voisi jäädä);
  // äänilistat saavat tulla HTTP-välimuistista, ne muuttuvat harvoin ja ovat isoja
  const fresh = (f) => new Request(f, { cache: "reload" });
  // Äänet eivät enää asennuksessa (09.12.: ensiasennus latasi ~17 800 ääntä ennen kuin service worker alkoi palvella sivua,
  // ja sanakirjan omat tiedostot jonottivat): sivu pyytää ne viestillä "sync-audio", kun sanakirja on auki (app.js)
  event.waitUntil(caches.open(VERSION).then((cache) => cache.addAll(APP_SHELL.map(fresh))));
  self.skipWaiting();
});

// Äänet omassa välimuistissaan, joka säilyy päivitysten yli (käyttäjä 2026-12-09; ennen jokainen päivitys latasi ~17 000
// ääntä uudelleen ja hidas puhelin jonotti muita latauksia). audio/manifest.json (audio_manifest.py) kertoo jokaisen
// tiedoston tiivisteen: muuttuneet ja poistetut pois välimuistista, uudet ja muuttuneet ladataan (muuttuneet ohi selaimen
// HTTP-välimuistin). Luettelo tallennetaan välimuistiin vasta, kun kaikki on käyty läpi.
const AUDIO_CACHE = "satni-audio";
// Äänilista: sovelluksen omat äänet (AUDIO), kuunteluharjoituksen sanat ja Sanastojen lauseäänet hakemistoista
async function audioList() {
  const w = await caches.match("audio/w/harjoitus.json").then((r) => r.json()).then((d) =>
    // Kuunteluharjoituksen sanat (harjoitus.js): tiedostot hakemistosta, suomi ja saame kustakin sanasta (Biret
    // sanastojen äänistä v.biret, 10.12.: ei omaa -sme-tiedostoa)
    d.lists.flatMap((l) => l.rows.flatMap((r, k) => [`audio/w/${l.id}-${k}-fi.ogg`, ...(r.v?.biret ? [] : [`audio/w/${l.id}-${k}-sme.ogg`]),
      ...Object.values(r.v || {}).map((x) => x[0]).filter((f) => f.startsWith("audio/w/"))]))).catch(() => []);
  const s = await caches.match("audio/s/index.json").then((r) => r.json()).then((d) =>
    Object.entries(d).flatMap(([v, idx]) => Object.values(idx).map((n) => `audio/s/${v}/${n}.ogg`))).catch(() => []);
  // Omien listojen sanaäänet eivät ole sovelluksessa (käyttäjä 10.12.): ladataan listan rattaasta (omat.js, satni-words)
  return [...AUDIO, ...new Set([...w, ...s])];
}
// Sivun omat lataukset ensin: äänten lataus odottaa, kun sivu hakee jotain muuta (sanakirja, sanaparit, Wiktionary)
let pageBusy = 0, audioSync = null;
const track = (p) => { pageBusy++; return p.finally(() => { pageBusy--; }); };
self.addEventListener("message", (event) => {
  if (event.data === "sync-audio") event.waitUntil(audioSync ||= audioList().then(syncAudio).finally(() => { audioSync = null; }));
  // Ensikäynnillä sanakirja latautui ennen kuin service worker ohjasi sivua, eikä se mennyt välimuistiin (QoL 11.12.:
  // offline toimi vasta toisen käynnin jälkeen): sivu pyytää tallentamaan sen nyt (yleensä selaimen HTTP-välimuistista)
  if (event.data === "cache-data") event.waitUntil(track(caches.open(DATA_CACHE).then(async (c) => { if (!(await c.match(DATA))) await c.add(DATA); })).catch(() => {}));
});
const MANIFEST = "audio/manifest.json";
async function syncAudio(files) {
  const ac = await caches.open(AUDIO_CACHE);
  const man = await fetch(new Request(MANIFEST, { cache: "reload" })).then((r) => (r.ok ? r.json() : null)).catch(() => null);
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
  const next = async () => { while (i < todo.length) { while (pageBusy > 0) await new Promise((r) => setTimeout(r, 250)); const f = todo[i++]; try { const changed = man && old[f] && old[f] !== man[f]; const r = await fetch(new Request(f, changed ? { cache: "reload" } : {})); if (r.ok) await ac.put(f, r); } catch (e) { /* ohitetaan */ } } };
  await Promise.all(Array.from({ length: 6 }, next));
  if (man) await ac.put(MANIFEST, new Response(JSON.stringify(man), { headers: { "Content-Type": "application/json" } }));
}

self.addEventListener("activate", (event) => {
  // Poistetaan vanhojen versioiden välimuistit (sanakirja ja ääntämiset säilyvät)
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => ![VERSION, DATA_CACHE, AUDIO_CACHE, "satni-tts", "satni-words", "satni-sme-words"].includes(k) && !k.startsWith("satni-voice-")).map((k) => caches.delete(k))))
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
      const response = await fetch(event.request);
      // Kesken, kunnes koko tiedosto on välimuistissa (vastauksen runko latautuu vielä sen jälkeen)
      if (response.ok) cache.put(event.request, response.clone()).finally(done); else done();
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
      .catch(() => caches.match(event.request, { ignoreSearch: true })
        .then((r) => r || (event.request.mode === "navigate" ? caches.match("index.html") : Response.error())))
  );
});
