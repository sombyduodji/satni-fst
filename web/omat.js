// Omat listat (1.5.0, käyttäjä 09.12.): käyttäjän omat sanalistat Sanastoissa (ensimmäisinä), Harjoittelussa ja peleissä;
// sanojen lisäys sanakortista, sanaston kuplasta ja hakutuloksen pitkällä painalluksella; jako linkkinä, QR-koodina,
// tiedostona (.satni) ja tekstinä; "Lähetä Sátnille" ehdottaa listaa pysyväksi. Sanat tallennetaan perusmuotona ja
// sanaluokkana (ei sanakirjan tunnisteena: tunnisteet vaihtuvat jokaisessa tuonnissa), mukana käännökset lisäyshetkeltä,
// jotta lista näkyy myös versiossa, josta sana puuttuu. Äänet eivät kulje jaossa: vastaanottaja lataa ne itse.
// Linkit valmiisiin listoihin: #/sanasto/<id>, #/harjoittele/<id>, #/peli/<tila> (tunnisteet jäädytetty 09.12.; nimen
// muutos ei riko linkkiä, ja vanha tunniste ohjataan OM_ALIAS:lla uuteen).
const OM_KEY = "satni-omat";
const OM_MAX_LISTS = 200, OM_MAX_WORDS = 500, OM_NAME_MAX = 60;
const OM_FILE_WORDS = 80, OM_LINK_MAX = 2000;  // tätä suuremmat jaetaan ensisijaisesti tiedostona
const OM_GAME_MIN = 4;                         // monivalinta tarvitsee neljä sanaa
const OM_ALIAS = {};                           // vanha tunniste -> uusi (listan tai pelin nimen muuttuessa)
const OM_ICON = '<path d="M6 3.5h12a1 1 0 0 1 1 1V21l-7-4.5L5 21V4.5a1 1 0 0 1 1-1z"/><path d="M9 8.5h6M9 11.5h4"/>';
if (typeof SANASTO_ICON !== "undefined") SANASTO_ICON.omat = OM_ICON;

const OM_TEXTS = {
  fi: {
    group: "Omat listat", fewGame: (n, m) => `Liian vähän sanoja (${n}), vähintään ${m}`, newList: "Uusi lista", copyOwn: "Kopioi omaksi listaksi", copiedOwn: (n, k) => `Oma lista ${n} (${k} ${k === 1 ? "sana" : "sanaa"}) luotu: muokkaa sitä rattaasta.`, newListHint: "Kokoa omat sanasi listaksi: harjoittele, pelaa ja jaa.", makeOwn: "Tee oma lista", createList: "Luo lista", haveFile: "Sait listan tiedostona?", openFile: "Avaa tiedosto", words: (n) => `${n} ${n === 1 ? "sana" : "sanaa"}`,
    emptyList: "Lista on tyhjä. Lisää sanoja yllä olevalla + Lisää sanoja -painikkeella tai sanakortin kirjanmerkkipainikkeella (Lisää listaan). Kokeile hakea esim. beana.",
    gear: "Listan asetukset", addWords: "Lisää sanoja", removeWords: "Poista sanoja", rename: "Nimeä uudelleen",
    gWords: "Sanat", gShare: "Jakaminen", gAudio: "Äänet", gList: "Lista", addWordsSub: "Hae ja valitse sanat", removeWordsSub: "Valitse poistettavat sanat", shareSub: "Linkki, tiedosto tai teksti", sendSub: "Lähetä lista sovelluksen tekijälle", audioSub: "Äänet laitteelle, toimii ilman verkkoa",
    audio: "Lataa äänet", share: "Jaa", send: "Ehdota pysyväksi listaksi", del: "Poista lista",
    delQ: (n) => `Poistetaanko lista ”${n}”?`, delBody: "Listaa ei voi palauttaa. Sanakirjan sanat eivät poistu.", delYes: "Poista", cancel: "Peruuta",
    close: "Sulje", save: "Tallenna", name: "Listan nimi", nameHint: "Esimerkiksi Joulusanat luokalle", nameEmpty: "Anna listalle nimi",
    search: "Hae sanaa saameksi tai suomeksi", added: (w, n) => `${w} lisätty listaan ${n}`, already: "Jo listassa", add: "Lisää",
    addTo: "Lisää listaan", addToQ: (w) => `Lisää ”${w}” listaan`, createAdd: "Luo lista ja lisää", noLists: "Sinulla ei vielä ole omia listoja.",
    removeSel: "Poista valitut", removed: (n) => `${n} ${n === 1 ? "sana poistettu" : "sanaa poistettu"}`,
    full: `Listassa voi olla enintään ${OM_MAX_WORDS} sanaa.`, tooMany: `Omia listoja voi olla enintään ${OM_MAX_LISTS}.`,
    missing: "ei tässä versiossa", missingN: (n) => `${n} ${n === 1 ? "sana puuttuu" : "sanaa puuttuu"} tämän version sanakirjasta`,
    barSme: (v) => `Saame (${v})`, barUi: "Suomi", loadingBoth: "Ladataan…", loadedAll: "Ladattu! Listan äänet ovat laitteella, myös ilman verkkoa.", allThere: "✓ Listan äänet ovat jo laitteella, myös ilman verkkoa.", uiNone: (n) => `${n} sanalle ei vielä ole suomenkielistä ääntä.`,
    toLoad: (n, kb) => `${n} ${n === 1 ? "ääni" : "ääntä"} ladattavissa (noin ${kb} kt).`, later: "Myöhemmin", missN: (n) => `${n} puuttuu`, allHere: "kaikki laitteella", dlN: (n) => `${n} ladattavissa`, dlMissing: (n) => `Lataa puuttuvat (${n})`, naN: (n) => `${n} ei saatavilla`, uiLocal: "Käytä laitteen ääntä, älä lataa suomen ääniä", uiLocalN: (n) => `${n} laitteen äänellä`, askN: (n) => `Pyydä äänitteet puuttuville sanoille (${n})`, voiceMiss: (n) => `${n} sanan ääni puuttuu laitteelta`, voiceAll: "Kaikki äänet laitteella ✓",
    audioTitle: "Äänet laitteelle", audioBody: (b, n) => `${b} ${b === 1 ? "sana" : "sanaa"} on jo sovelluksessa. ${n} sanan ääni haetaan Divvunin puhepalvelusta ja tallennetaan laitteelle, jolloin lista toimii myös ilman verkkoa.`,
    listAudio: "Lataa listan äänet", audioVoice: (v) => `Lataa: ${v}`, audioAll: "Lataa kaikki äänet", audioDone: (n) => `Valmis: ${n} ${n === 1 ? "ääni" : "ääntä"} laitteella`, audioProg: (i, n) => `Ladataan ${i} / ${n}…`,
    audioFail: (n) => `${n} ääntä ei saatu (ei verkkoa, tai äänipalvelu oli kiireinen). Yritä hetken päästä uudelleen.`, audioNone: "Kaikki saamenkieliset äänet ovat jo sovelluksessa.", audioSize: (kb) => `noin ${kb} kt`,
    wordsAvail: (n, kb) => `Lisäksi ${n} sanan suomenkielinen ääni on ladattavissa (noin ${kb} kt).`, wordsBtn: "Lataa suomen äänet", wordsChecking: "Tarkistetaan ladattavia ääniä…",
    wordsDone: (n) => `Valmis: ${n} sanaääntä laitteella`, wordsOffline: "Ladattavia ääniä ei voitu tarkistaa (ei verkkoa?).",
    delAudio: (n) => `Poista myös listan ladatut äänet (${n})`, delAudioNote: "Muiden listojen käyttämät äänet säilyvät. Jos jätät ne, ne ovat valmiina, kun lisäät samoja sanoja myöhemmin.",
    dlHead: "Ladatut sanaäänet", dlInfo: (n, size) => `${n} ${n === 1 ? "ääni" : "ääntä"} · ${size}`, dlNone: "Ei ladattuja sanaääniä",
    dlNote: "Omien listojen sanaäänet, jotka olet ladannut listan rattaasta (Lataa äänet). Suomen, norjan ja englannin äänet haetaan GitHubista (sombyduodji.github.io), saamen äänet Divvunin puhepalvelusta.",
    dlClear: "Poista ladatut äänet", dlClearQ: "Poistetaanko ladatut äänet?", dlClearBody: "Omien listojen ladatut suomen-, norjan- ja englanninkieliset sanaäänet poistetaan laitteelta. Ne voi ladata uudelleen listan rattaasta.", dlCleared: "Ladatut äänet poistettu",
    shareTitle: "Jaa lista", shareLink: "Linkki", copyLink: "Kopioi linkki", sendLink: "Lähetä…", qr: "QR-koodi", qrBig: "Näytä isona", qrSave: "Tallenna kuvana",
    file: "Tiedosto (.satni)", copyText: "Kopioi tekstinä", copied: "Kopioitu", shareNoteSel: "Linkki avaa saman aiheen ja valinnat. Linkki avautuu myös selaimessa ilman sovellusta.", shareNote: "Linkissä on listan nimi ja sanat. Ääniä ei lähetetä: vastaanottaja voi ladata ne itse. Linkki avautuu myös selaimessa ilman sovellusta.",
    fileFirst: "Lista on pitkä: tiedosto toimii varmimmin. Linkki ja QR-koodi voivat olla liian pitkiä viestisovelluksille.",
    qrTooLong: "Lista on liian pitkä QR-koodiksi. Jaa se tiedostona tai linkkinä.", openIn: "Avaa Sátni FST:ssä",
    expire: "Poista lista automaattisesti", expNever: "Ei koskaan", expOpts: ["1 viikon", "1 kuukauden", "3 kuukauden", "6 kuukauden", "1 vuoden"],
    expIn: (x) => `${x} kuluttua`, expOn: (d) => `poistuu ${d}`, expItem: "Poistopäivä", expTitle: "Poista lista automaattisesti",
    expBody: "Lista poistuu laitteelta valittuna päivänä. Valinta on vapaaehtoinen; sen voi muuttaa tai perua listan rattaasta.", expNone: "Ei poistopäivää",
    kuvaValitse: "Valitse kuva", kuvaValmis: "Valmis", recvTitle: "Jaettu sinulle", recvAll: (n) => `Näytä kaikki ${n} sanaa`, recvMiss: (n) => `${n} ${n === 1 ? "sana ei ole" : "sanaa ei ole"} tässä versiossa`, recvPeli: "Jaettu peli", recvHarjoittele: "Jaettu harjoitus",
    recvNotePeli: "Peli käyttää tämän listan sanoja. Tallenna lista, niin peli alkaa.", recvNoteHarjoittele: "Harjoitus käyttää tämän listan sanoja. Tallenna lista, niin harjoitus avautuu.",
    savePeli: "Tallenna ja pelaa", saveHarjoittele: "Tallenna ja harjoittele",
    cancelPeli: "Peliä ei aloitettu, koska listaa ei tallennettu.", cancelHarjoittele: "Harjoitusta ei aloitettu, koska listaa ei tallennettu.",
    
    saveTo: "Tallenna omiin listoihin", saveShort: "Tallenna", nameTaken: (s) => `Sinulla on jo lista tällä nimellä. Ehdotus: ${s}`, saved: "Tallennettu omiin listoihin",
    alreadyHave: "Lista on jo omissa listoissasi.", fileSaved: "Tiedosto tallennettu",
    mergeTitle: (n, k) => `Sinulla on jo lista ${n}: siinä on ${k} näistä sanoista.`, mergeAdd: (m, n) => (m === 1 ? `Lisää puuttuva sana listaan ${n}` : `Lisää puuttuvat ${m} sanaa listaan ${n}`),
    saveNew: "Tallenna uutena listana", merged: (m, n) => `${m} ${m === 1 ? "sana" : "sanaa"} lisätty listaan ${n}`, sameWords: (n) => `Samat sanat ovat jo listassa ${n}.`,
    allIn: (n) => `Kaikki sanat ovat jo listassa ${n}.`, nameUsed: "Sinulla on jo lista tällä nimellä. Anna uusi nimi.", nameAsk: (n) => `Sinulla on jo lista nimeltä ${n}, jossa on eri sanat. Anna uudelle listalle oma nimi.`,
    savedBody: "Harjoittele ja Pelaa toimivat heti. Äänet voi ladata laitteelle nyt tai myöhemmin listan asetuksista (⚙).", openList: "Avaa lista",
    badLink: "Linkkiä ei voitu lukea. Se voi olla katkennut viestissä.", badFile: "Tiedosto ei ole Sátni FST:n sanalista.", notSatniFile: "Tämä ei ole Sátni FST:n tiedosto (.satni, .satnibackup tai .satnivoices).", olTitle: "Avaa jaettu linkki", olIntro: "Avaa lista, sanasto, harjoitus tai peli, jonka joku on jakanut sinulle.", olOr: "tai", olQrSub: "kuva galleriasta", olFileSub: "jaettu tiedosto", olPaste: "Liitä", olLabel: "Linkki", olOpen: "Avaa", olQr: "QR-koodin kuva", olFile: ".satni-tiedosto", olDrop: "Voit myös vetää kuvan tai tiedoston tähän.", olNoQr: "Kuvasta ei löytynyt QR-koodia. Kokeile tarkempaa kuvaa, jossa koodi näkyy kokonaan.", olNotSatni: "Tämä ei ole Sátni FST:n jakolinkki.", olEmpty: "Liitä ensin linkki.", olReading: "Luetaan QR-koodia…",
    sendSubject: (n) => `Lista pysyväksi: ${n}`, sendIntro: "Ehdotan tätä listaa Sátni FST:n pysyväksi sanastoksi.",
    linkList: "Jaa linkki", shareGame: "Jaa peli", shareHarj: "Jaa harjoitus", linkGame: "Jaa linkki tähän peliin", linkHarj: "Jaa linkki tähän harjoitukseen", harjNA: "Harjoitus toimii, kun sovelluksen kieli on suomi, norja tai englanti ja saame on pohjoissaame.", practice: "Harjoittele", play: "Pelaa", manage: "Omat listat", manageSub: (n) => (n ? `${n} ${n === 1 ? "lista" : "listaa"}` : "Ei listoja"),
    manageIntro: "Omat sanalistat näkyvät Sanastoissa, Harjoituksessa ja Peleissä.", openSanastot: "Avaa", dropHere: "Pudota .satni-tiedosto tähän",
    gameTooFew: (n) => `Peliin tarvitaan vähintään ${OM_GAME_MIN} sanaa (nyt ${n}).`,
    noAudioN: (n) => `${n} ${n === 1 ? "sanalla" : "sanalla"} ei ole valmista suomenkielistä äänitettä. Harjoittelussa ${n === 1 ? "se luetaan" : "ne luetaan"} laitteen äänellä tai ${n === 1 ? "näytetään" : "näytetään"} tekstinä.`,
    noAudioItem: (n) => `Sanat ilman äänitettä (${n})`, noAudioItemSub: "Kokeile laitteen ääntä, pyydä äänitteet puuttuville sanoille", noAudioTitle: "Sanat ilman äänitettä", noAudioDevice: "Näille sanoille ei ole vielä sovelluksen omaa suomenkielistä äänitettä. Harjoittelussa ne luetaan laitteesi omalla äänellä. Kokeile, miltä se kuulostaa: ▶.", noAudioText: "Näille sanoille ei ole vielä sovelluksen omaa suomenkielistä äänitettä, eikä tässä laitteessa ole käyttökelpoista suomen ääntä. Harjoittelussa ne näytetään vain tekstinä.", tryVoice: "Kuuntele laitteen äänellä", tryVoiceTr: "Kuuntele", noVoice: "Laitteessa ei ole tämän kielen ääntä.", trNeedNet: "Tämän sanan ääni ladataan verkosta. Yhdistä verkkoon ja yritä uudelleen.", askAudio: "Pyydä äänitteet puuttuville sanoille", noAudioShort: (n) => `${n} ${n === 1 ? "sana" : "sanaa"} ilman suomenkielistä äänitettä. Äänitteet tulevat sovelluksen myöhempään päivitykseen, eivät heti.`, askAudioSubject: (n) => `Äänitepyyntö: ${n}`,
    askAudioIntro: "Näiltä sanoilta puuttuu suomenkielinen äänite. Voisitteko lisätä ne Sátni FST:n seuraavaan versioon?",
  },
  nb: {
    group: "Egne lister", fewGame: (n, m) => `For få ord (${n}), minst ${m}`, newList: "Ny liste", copyOwn: "Kopier som egen liste", copiedOwn: (n, k) => `Egen liste ${n} (${k} ord) laget: rediger den med tannhjulet.`, newListHint: "Samle dine egne ord i en liste: øv, spill og del.", makeOwn: "Lag din egen liste", createList: "Lag liste", haveFile: "Fikk du en liste som fil?", openFile: "Åpne fil", words: (n) => `${n} ord`,
    emptyList: "Listen er tom. Legg til ord med + Legg til ord-knappen over eller med bokmerkeknappen på ordkortet (Legg til i liste). Prøv å søke på for eksempel beana.",
    gear: "Listeinnstillinger", addWords: "Legg til ord", removeWords: "Fjern ord", rename: "Gi nytt navn",
    gWords: "Ord", gShare: "Deling", gAudio: "Lyd", gList: "Liste", addWordsSub: "Søk og velg ord", removeWordsSub: "Velg ord som skal fjernes", shareSub: "Lenke, fil eller tekst", sendSub: "Send listen til appens utvikler", audioSub: "Lyd på enheten, virker uten nett",
    audio: "Last ned lyd", share: "Del", send: "Foreslå som fast liste", del: "Slett listen",
    delQ: (n) => `Slette listen «${n}»?`, delBody: "Listen kan ikke gjenopprettes. Ordene i ordboka slettes ikke.", delYes: "Slett", cancel: "Avbryt",
    close: "Lukk", save: "Lagre", name: "Navn på listen", nameHint: "For eksempel Juleord for klassen", nameEmpty: "Gi listen et navn",
    search: "Søk etter et ord på samisk eller norsk", added: (w, n) => `${w} lagt til i ${n}`, already: "Allerede i listen", add: "Legg til",
    addTo: "Legg til i liste", addToQ: (w) => `Legg «${w}» til i en liste`, createAdd: "Lag liste og legg til", noLists: "Du har ingen egne lister ennå.",
    removeSel: "Fjern valgte", removed: (n) => `${n} ord fjernet`,
    full: `En liste kan ha høyst ${OM_MAX_WORDS} ord.`, tooMany: `Du kan ha høyst ${OM_MAX_LISTS} egne lister.`,
    missing: "ikke i denne versjonen", missingN: (n) => `${n} ord mangler i ordboka i denne versjonen`,
    barSme: (v) => `Samisk (${v})`, barUi: "Norsk", loadingBoth: "Laster ned…", loadedAll: "Lastet ned! Lydene i listen er på enheten, også uten nett.", allThere: "✓ Lydene i listen er allerede på enheten, også uten nett.", uiNone: (n) => `${n} ord har ennå ingen norsk lyd.`,
    toLoad: (n, kb) => `${n} ${n === 1 ? "lyd" : "lyder"} kan lastes ned (omtrent ${kb} kB).`, later: "Senere", missN: (n) => `${n} mangler`, allHere: "alle på enheten", dlN: (n) => `${n} kan lastes ned`, dlMissing: (n) => `Last ned manglende (${n})`, naN: (n) => `${n} ikke tilgjengelig`, uiLocal: "Bruk enhetens stemme, ikke last ned norske lyder", uiLocalN: (n) => `${n} med enhetens stemme`, askN: (n) => `Be om lydopptak av ord som mangler lyd (${n})`, voiceMiss: (n) => `${n} ord mangler lyd på enheten`, voiceAll: "Alle lyder er på enheten ✓",
    audioTitle: "Lyd på enheten", audioBody: (b, n) => `${b} ord har allerede lyd i appen. Lyden for ${n} ord hentes fra Divvuns taletjeneste og lagres på enheten, så listen virker også uten nett.`,
    listAudio: "Last ned lydene i listen", audioVoice: (v) => `Last ned: ${v}`, audioAll: "Last ned alle stemmer", audioDone: (n) => `Ferdig: ${n} lydfiler på enheten`, audioProg: (i, n) => `Laster ned ${i} / ${n} …`,
    audioFail: (n) => `${n} lydfiler kunne ikke hentes (uten nett, eller lydtjenesten var opptatt). Prøv igjen om litt.`, audioNone: "All samisk lyd finnes allerede i appen.", audioSize: (kb) => `omtrent ${kb} kB`,
    wordsAvail: (n, kb) => `I tillegg kan norsk lyd for ${n} ord lastes ned (ca. ${kb} kB).`, wordsBtn: "Last ned norsk lyd", wordsChecking: "Sjekker lyd som kan lastes ned …",
    wordsDone: (n) => `Ferdig: ${n} ordlyder på enheten`, wordsOffline: "Kunne ikke sjekke lyd som kan lastes ned (uten nett?).",
    delAudio: (n) => `Slett også listens nedlastede lyd (${n})`, delAudioNote: "Lyd som andre lister bruker, beholdes. Lar du den ligge, er den klar når du legger til de samme ordene senere.",
    dlHead: "Nedlastet ordlyd", dlInfo: (n, size) => `${n} lydfiler · ${size}`, dlNone: "Ingen nedlastet ordlyd",
    dlNote: "Ordlyd for egne lister som du har lastet ned fra listens tannhjul (Last ned lyd). Finsk, norsk og engelsk lyd hentes fra GitHub (sombyduodji.github.io), samisk lyd fra Divvuns taletjeneste.",
    dlClear: "Slett nedlastet lyd", dlClearQ: "Slette nedlastet lyd?", dlClearBody: "Nedlastet finsk, norsk og engelsk ordlyd for egne lister slettes fra enheten. Den kan lastes ned igjen fra listens tannhjul.", dlCleared: "Nedlastet lyd slettet",
    shareTitle: "Del listen", shareLink: "Lenke", copyLink: "Kopier lenken", sendLink: "Send …", qr: "QR-kode", qrBig: "Vis stort", qrSave: "Lagre som bilde",
    file: "Fil (.satni)", copyText: "Kopier som tekst", copied: "Kopiert", shareNoteSel: "Lenken åpner samme emne og valg. Den åpnes også i nettleseren uten appen.", shareNote: "Lenken inneholder navnet og ordene. Lyd sendes ikke: mottakeren kan laste den ned selv. Lenken åpnes også i nettleseren uten appen.",
    fileFirst: "Listen er lang: en fil virker sikrest. Lenken og QR-koden kan bli for lange for meldingsapper.",
    qrTooLong: "Listen er for lang for en QR-kode. Del den som fil eller lenke.", openIn: "Åpne i Sátni FST",
    expire: "Slett listen automatisk", expNever: "Aldri", expOpts: ["1 uke", "1 måned", "3 måneder", "6 måneder", "1 år"],
    expIn: (x) => `om ${x}`, expOn: (d) => `slettes ${d}`, expItem: "Slettedato", expTitle: "Slett listen automatisk",
    expBody: "Listen slettes fra enheten på valgt dato. Valget er frivillig; du kan endre eller fjerne det fra listens tannhjul.", expNone: "Ingen slettedato",
    kuvaValitse: "Velg bilde", kuvaValmis: "Ferdig", recvTitle: "Delt med deg", recvAll: (n) => `Vis alle ${n} ord`, recvMiss: (n) => `${n} ord er ikke i denne versjonen`, recvPeli: "Delt spill", recvHarjoittele: "Delt øving",
    recvNotePeli: "Spillet bruker ordene i denne listen. Lagre listen, så starter spillet.", recvNoteHarjoittele: "Øvingen bruker ordene i denne listen. Lagre listen, så åpnes øvingen.",
    savePeli: "Lagre og spill", saveHarjoittele: "Lagre og øv",
    cancelPeli: "Spillet ble ikke startet fordi listen ikke ble lagret.", cancelHarjoittele: "Øvingen ble ikke startet fordi listen ikke ble lagret.",
    
    saveTo: "Lagre i egne lister", saveShort: "Lagre", nameTaken: (s) => `Du har allerede en liste med dette navnet. Forslag: ${s}`, saved: "Lagret i egne lister",
    alreadyHave: "Listen finnes allerede blant dine lister.", fileSaved: "Filen er lagret",
    mergeTitle: (n, k) => `Du har allerede listen ${n}: den har ${k} av disse ordene.`, mergeAdd: (m, n) => (m === 1 ? `Legg til det manglende ordet i ${n}` : `Legg til de ${m} manglende ordene i ${n}`),
    saveNew: "Lagre som ny liste", merged: (m, n) => `${m} ord lagt til i ${n}`, sameWords: (n) => `De samme ordene finnes allerede i listen ${n}.`,
    allIn: (n) => `Alle ordene finnes allerede i listen ${n}.`, nameUsed: "Du har allerede en liste med dette navnet. Velg et nytt navn.", nameAsk: (n) => `Du har allerede en liste som heter ${n}, med andre ord. Gi den nye lista et eget navn.`,
    savedBody: "Øving og Spill virker med en gang. Lyd kan lastes ned nå eller senere fra listeinnstillingene (⚙).", openList: "Åpne listen",
    badLink: "Lenken kunne ikke leses. Den kan ha blitt kuttet i meldingen.", badFile: "Filen er ikke en ordliste fra Sátni FST.", notSatniFile: "Dette er ikke en Sátni FST-fil (.satni, .satnibackup eller .satnivoices).", olTitle: "Åpne delt lenke", olIntro: "Åpne en liste, ordliste, øvelse eller et spill som noen har delt med deg.", olOr: "eller", olQrSub: "bilde fra galleriet", olFileSub: "delt fil", olPaste: "Lim inn", olLabel: "Lenke", olOpen: "Åpne", olQr: "Bilde av QR-kode", olFile: ".satni-fil", olDrop: "Du kan også dra et bilde eller en fil hit.", olNoQr: "Fant ingen QR-kode i bildet. Prøv et skarpere bilde der hele koden vises.", olNotSatni: "Dette er ikke en delingslenke fra Sátni FST.", olEmpty: "Lim inn en lenke først.", olReading: "Leser QR-koden…",
    sendSubject: (n) => `Liste som fast ordliste: ${n}`, sendIntro: "Jeg foreslår denne listen som fast ordliste i Sátni FST.",
    linkList: "Del lenke", shareGame: "Del spillet", shareHarj: "Del øvelsen", linkGame: "Del lenke til dette spillet", linkHarj: "Del lenke til denne øvelsen", harjNA: "Øvelsen fungerer når appens språk er finsk, norsk eller engelsk og samisk er nordsamisk.", practice: "Øv", play: "Spill", manage: "Egne lister", manageSub: (n) => (n ? `${n} ${n === 1 ? "liste" : "lister"}` : "Ingen lister"),
    manageIntro: "Egne ordlister vises i Ordlister, Øving og Spill.", openSanastot: "Åpne", dropHere: "Slipp en .satni-fil her",
    gameTooFew: (n) => `Spillet trenger minst ${OM_GAME_MIN} ord (nå ${n}).`,
    noAudioN: (n) => `${n} ord har ikke ferdig norsk innspilling. I øvingen leses ${n === 1 ? "det" : "de"} med enhetens stemme eller vises som tekst.`,
    noAudioItem: (n) => `Ord uten innspilling (${n})`, noAudioItemSub: "Prøv enhetens stemme, be om lydopptak av ord som mangler lyd", noAudioTitle: "Ord uten innspilling", noAudioDevice: "Disse ordene har ennå ikke appens egen norske innspilling. I øvingen leses de med enhetens egen stemme. Prøv hvordan den høres ut: ▶.", noAudioText: "Disse ordene har ennå ikke appens egen norske innspilling, og denne enheten har ingen brukbar norsk stemme. I øvingen vises de bare som tekst.", tryVoice: "Lytt med enhetens stemme", tryVoiceTr: "Lytt", noVoice: "Enheten har ingen stemme for dette språket.", trNeedNet: "Lyden for dette ordet lastes ned fra nettet. Koble til nettet og prøv igjen.", askAudio: "Be om lydopptak av ord som mangler lyd", noAudioShort: (n) => `${n} ord uten norsk innspilling. Innspillingene kommer i en senere oppdatering av appen, ikke med en gang.`, askAudioSubject: (n) => `Ønske om innspillinger: ${n}`,
    askAudioIntro: "Disse ordene mangler norsk innspilling. Kan dere legge dem til i neste versjon av Sátni FST?",
  },
  en: {
    group: "Your lists", fewGame: (n, m) => `Not enough words (${n}), minimum ${m}`, newList: "New list", copyOwn: "Copy as your own list", copiedOwn: (n, k) => `Your list ${n} (${k} ${k === 1 ? "word" : "words"}) created: edit it with the gear.`, newListHint: "Collect your own words in a list: practise, play and share.", makeOwn: "Make your own list", createList: "Create list", haveFile: "Got a list as a file?", openFile: "Open file", words: (n) => `${n} ${n === 1 ? "word" : "words"}`,
    emptyList: "The list is empty. Add words with the + Add words button above or with the bookmark button on the word card (Add to list). Try searching for beana, for example.",
    gear: "List settings", addWords: "Add words", removeWords: "Remove words", rename: "Rename",
    gWords: "Words", gShare: "Sharing", gAudio: "Audio", gList: "List", addWordsSub: "Search and pick words", removeWordsSub: "Pick words to remove", shareSub: "Link, file or text", sendSub: "Send the list to the app\u2019s developer", audioSub: "Audio on the device, works offline",
    audio: "Download audio", share: "Share", send: "Suggest as a permanent list", del: "Delete list",
    delQ: (n) => `Delete the list “${n}”?`, delBody: "The list can't be restored. Words in the dictionary aren't deleted.", delYes: "Delete", cancel: "Cancel",
    close: "Close", save: "Save", name: "List name", nameHint: "For example Christmas words for class", nameEmpty: "Enter a name for the list",
    search: "Search for a word in Sámi or English", added: (w, n) => `${w} added to ${n}`, already: "Already in the list", add: "Add",
    addTo: "Add to list", addToQ: (w) => `Add “${w}” to a list`, createAdd: "Create list and add", noLists: "You don't have any lists yet.",
    removeSel: "Remove selected", removed: (n) => `${n} ${n === 1 ? "word" : "words"} removed`,
    full: `A list can have up to ${OM_MAX_WORDS} words.`, tooMany: `You can have up to ${OM_MAX_LISTS} lists.`,
    missing: "not in this version", missingN: (n) => `${n} ${n === 1 ? "word is" : "words are"} missing from this version's dictionary`,
    barSme: (v) => `Sámi (${v})`, barUi: "English", loadingBoth: "Downloading…", loadedAll: "Downloaded! The list's audio is on this device, offline too.", allThere: "✓ The list's audio is already on this device, offline too.", uiNone: (n) => (n === 1 ? "1 word doesn't have English audio yet." : `${n} words don't have English audio yet.`),
    toLoad: (n, kb) => `${n} ${n === 1 ? "clip" : "clips"} to download (about ${kb} kB).`, later: "Later", missN: (n) => `${n} missing`, allHere: "all on this device", dlN: (n) => `${n} available`, dlMissing: (n) => `Download missing (${n})`, naN: (n) => `${n} not available`, uiLocal: "Use the device voice, don't download English audio", uiLocalN: (n) => `${n} with the device voice`, askN: (n) => `Request audio for words without it (${n})`, voiceMiss: (n) => `${n} ${n === 1 ? "word has" : "words have"} no sound on this device`, voiceAll: "All audio on this device ✓",
    audioTitle: "Audio on this device", audioBody: (b, n) => `${b} ${b === 1 ? "word already has" : "words already have"} audio in the app. Audio for ${n} ${n === 1 ? "word" : "words"} comes from Divvun's speech service and is saved on this device, so the list also works offline.`,
    listAudio: "Download the list's audio", audioVoice: (v) => `Download: ${v}`, audioAll: "Download all voices", audioDone: (n) => `Done: ${n} audio files on this device`, audioProg: (i, n) => `Downloading ${i} / ${n}…`,
    audioFail: (n) => `${n} audio files couldn't be downloaded (offline, or the audio service was busy). Try again in a moment.`, audioNone: "All Sámi audio is already in the app.", audioSize: (kb) => `about ${kb} kB`,
    wordsAvail: (n, kb) => `English audio for ${n} more words can be downloaded (about ${kb} kB).`, wordsBtn: "Download English audio", wordsChecking: "Checking for downloadable audio…",
    wordsDone: (n) => `Done: ${n} word clips on the device`, wordsOffline: "Couldn't check for downloadable audio (offline?).",
    delAudio: (n) => `Also delete the list's downloaded audio (${n})`, delAudioNote: "Audio used by other lists is kept. If you keep it, it's ready when you add the same words later.",
    dlHead: "Downloaded word audio", dlInfo: (n, size) => `${n} ${n === 1 ? "clip" : "clips"} · ${size}`, dlNone: "No downloaded word audio",
    dlNote: "Word audio for your own lists that you downloaded from the list's gear menu (Download audio). Finnish, Norwegian and English audio comes from GitHub (sombyduodji.github.io), Sámi audio from Divvun's speech service.",
    dlClear: "Delete downloaded audio", dlClearQ: "Delete downloaded audio?", dlClearBody: "Downloaded Finnish, Norwegian and English word audio for your own lists is deleted from the device. You can download it again from the list's gear menu.", dlCleared: "Downloaded audio deleted",
    shareTitle: "Share list", shareLink: "Link", copyLink: "Copy link", sendLink: "Send…", qr: "QR code", qrBig: "Show large", qrSave: "Save as image",
    file: "File (.satni)", copyText: "Copy as text", copied: "Copied", shareNoteSel: "The link opens the same topic and choices. It also opens in a browser without the app.", shareNote: "The link holds the list's name and words. Audio isn't sent: the receiver can download it. The link also opens in a browser without the app.",
    fileFirst: "This list is long: a file works best. The link and QR code may be too long for messaging apps.",
    qrTooLong: "This list is too long for a QR code. Share it as a file or link.", openIn: "Open in Sátni FST",
    expire: "Delete the list automatically", expNever: "Never", expOpts: ["1 week", "1 month", "3 months", "6 months", "1 year"],
    expIn: (x) => `in ${x}`, expOn: (d) => `deleted ${d}`, expItem: "Delete date", expTitle: "Delete the list automatically",
    expBody: "The list is deleted from the device on the chosen date. This is optional; you can change or remove it from the list's gear menu.", expNone: "No delete date",
    kuvaValitse: "Choose a picture", kuvaValmis: "Done", recvTitle: "Shared with you", recvAll: (n) => `Show all ${n} words`, recvMiss: (n) => `${n} ${n === 1 ? "word" : "words"} not in this version`, recvPeli: "Shared game", recvHarjoittele: "Shared practice",
    recvNotePeli: "The game uses the words in this list. Save the list and the game starts.", recvNoteHarjoittele: "The practice uses the words in this list. Save the list and the practice opens.",
    savePeli: "Save and play", saveHarjoittele: "Save and practise",
    cancelPeli: "The game didn't start because the list wasn't saved.", cancelHarjoittele: "The practice didn't start because the list wasn't saved.",
    
    saveTo: "Save to your lists", saveShort: "Save", nameTaken: (s) => `You already have a list with this name. Suggestion: ${s}`, saved: "Saved to your lists",
    alreadyHave: "You already have this list.", fileSaved: "File saved",
    mergeTitle: (n, k) => `You already have the list ${n}: it has ${k} of these words.`, mergeAdd: (m, n) => (m === 1 ? `Add the missing word to ${n}` : `Add the ${m} missing words to ${n}`),
    saveNew: "Save as a new list", merged: (m, n) => `${m} ${m === 1 ? "word" : "words"} added to ${n}`, sameWords: (n) => `The same words are already in your list ${n}.`,
    allIn: (n) => `All the words are already in your list ${n}.`, nameUsed: "You already have a list with this name. Choose a new name.", nameAsk: (n) => `You already have a list called ${n} with different words. Give the new list its own name.`,
    savedBody: "Practice and Play work right away. Download audio now or later from the list's cogwheel menu.", openList: "Open list",
    badLink: "The link couldn't be read. It may have been cut off in the message.", badFile: "This file isn't a Sátni FST word list.", notSatniFile: "This is not a Sátni FST file (.satni, .satnibackup or .satnivoices).", olTitle: "Open a shared link", olIntro: "Open a list, word list, practice or game that someone shared with you.", olOr: "or", olQrSub: "picture from gallery", olFileSub: "shared file", olPaste: "Paste", olLabel: "Link", olOpen: "Open", olQr: "QR code picture", olFile: ".satni file", olDrop: "You can also drag a picture or a file here.", olNoQr: "No QR code found in the picture. Try a sharper picture that shows the whole code.", olNotSatni: "This isn't a Sátni FST share link.", olEmpty: "Paste a link first.", olReading: "Reading the QR code…",
    sendSubject: (n) => `Permanent list suggestion: ${n}`, sendIntro: "I suggest this list as a permanent word list in Sátni FST.",
    linkList: "Share link", shareGame: "Share game", shareHarj: "Share practice", linkGame: "Share a link to this game", linkHarj: "Share a link to this practice", harjNA: "Practice works when the app language is Finnish, Norwegian or English and the Sámi language is North Sámi.", practice: "Practice", play: "Play", manage: "Your lists", manageSub: (n) => (n ? `${n} ${n === 1 ? "list" : "lists"}` : "No lists"),
    manageIntro: "Your word lists show in Word lists, Practice and Games.", openSanastot: "Open", dropHere: "Drop a .satni file here",
    gameTooFew: (n) => `The game needs at least ${OM_GAME_MIN} words (now ${n}).`,
    noAudioN: (n) => `${n} ${n === 1 ? "word has" : "words have"} no English recording yet. In Practice the device voice reads ${n === 1 ? "it" : "them"}, or ${n === 1 ? "it's" : "they're"} shown as text.`,
    noAudioItem: (n) => `Words without a recording (${n})`, noAudioItemSub: "Try the device voice, request audio for words without it", noAudioTitle: "Words without a recording", noAudioDevice: "These words don't have the app's own English recording yet. In Practice your device's own voice reads them. Try how it sounds: ▶.", noAudioText: "These words don't have the app's own English recording yet, and this device has no usable English voice. In Practice they're shown as text only.", tryVoice: "Listen with the device voice", tryVoiceTr: "Listen", noVoice: "The device has no voice for this language.", trNeedNet: "The sound for this word is downloaded from the internet. Connect and try again.", askAudio: "Request audio for words without it", noAudioShort: (n) => `${n} ${n === 1 ? "word" : "words"} without an English recording. Recordings come in a later app update, not right away.`, askAudioSubject: (n) => `Recording request: ${n}`,
    askAudioIntro: "These words have no English recording. Could you add them to the next version of Sátni FST?",
  },
};
const omT = (k, ...a) => { const L = OM_TEXTS[typeof sanastoLang === "function" ? sanastoLang() : "fi"] || OM_TEXTS.fi; const v = L[k] ?? OM_TEXTS.fi[k]; return typeof v === "function" ? v(...a) : v; };
// Oman listan kuva (käyttäjä 1.1.2027): listassa, linkissä ja tiedostossa on vain kuvan numero = paikka tässä taulukossa.
// Uudet kuvat vain loppuun; numeroa ei koskaan vaihdeta eikä käytetä uudelleen (check_web_data.py vertaa). 0 = kirjanmerkki.
// Uudemman version tuntematon numero näkyy kirjanmerkkinä, mutta säilyy listassa ja jaossa.
const OM_KUVAT = [
  ["omat", "Kirjanmerkki", "Bokmerke", "Bookmark"], ["nisakkaat", "Kettu", "Rev", "Fox"], ["elaimet", "Lammas", "Sau", "Sheep"], ["linnut", "Lintu", "Fugl", "Bird"],
  ["kalat", "Kala", "Fisk", "Fish"], ["porot2", "Poro", "Rein", "Reindeer"], ["kukat", "Kukka", "Blomst", "Flower"], ["marjat", "Marjat", "Bær", "Berries"],
  ["sienet", "Sieni", "Sopp", "Mushroom"], ["h-puut", "Puu", "Tre", "Tree"], ["saa", "Sää", "Vær", "Weather"], ["sapmi", "Revontulet", "Nordlys", "Northern lights"],
  ["maisema", "Maisema", "Landskap", "Landscape"], ["h-kesa", "Aurinko", "Sol", "Sun"], ["kuukaudet", "Kuu", "Måne", "Moon"], ["leipa", "Leipä", "Brød", "Bread"],
  ["maito", "Maito", "Melk", "Milk"], ["juomat", "Kahvi", "Kaffe", "Coffee"], ["h-onnittelut", "Kakku", "Kake", "Cake"], ["syominen", "Keitto", "Suppe", "Soup"],
  ["keittio", "Kattila", "Kjele", "Pot"], ["talo", "Talo", "Hus", "House"], ["h-huone", "Huone", "Rom", "Room"], ["huonekalut", "Sohva", "Sofa", "Sofa"],
  ["vaatteet", "Takki", "Jakke", "Jacket"], ["koulu2", "Koulu", "Skole", "School"], ["koulu", "Reppu", "Ryggsekk", "Backpack"], ["h-kirjat", "Kirjat", "Bøker", "Books"],
  ["koulutavarat", "Kynä", "Blyant", "Pencil"], ["kirjatjalehdet", "Kirjat ja lehti", "Bøker og avis", "Books and a newspaper"], ["h-miksi", "Lamppu", "Lyspære", "Light bulb"], ["kysymykset", "Kysymysmerkki", "Spørsmålstegn", "Question mark"],
  ["luvut", "Helmitaulu", "Kuleramme", "Abacus"], ["kellonajat", "Herätyskello", "Vekkerklokke", "Alarm clock"], ["ihmiset", "Perhe", "Familie", "Family"], ["suku", "Isovanhemmat", "Besteforeldre", "Grandparents"],
  ["tunteet", "Sydän", "Hjerte", "Heart"], ["leat", "Hymynaama", "Smilefjes", "Smiley"], ["tervehdykset", "Käsi", "Hånd", "Hand"], ["kielet2", "Puhekuplat", "Snakkebobler", "Speech bubbles"],
  ["luohti", "Nuotit", "Noter", "Music notes"], ["soittimet", "Kitara", "Gitar", "Guitar"], ["verbit", "Kenkä", "Sko", "Shoe"], ["kulkuneuvot", "Traktori", "Traktor", "Tractor"],
  ["liikkeella", "Bussi", "Buss", "Bus"], ["tyokalut2", "Pihdit", "Tang", "Pliers"], ["duodji", "Puukuksa", "Trekopp", "Wooden cup"], ["advanced", "Pokaali", "Pokal", "Trophy"],
  ["h-tahtominen", "Taikasauva", "Tryllestav", "Magic wand"], ["joulu", "Tähti", "Stjerne", "Star"], ["joulukoriste", "Joulukuusi", "Juletre", "Christmas tree"], ["paikat", "Karttamerkki", "Kartnål", "Map pin"],
];
const omKuvaNro = (v) => (Number.isInteger(v) && v > 0 && v < 10000 ? v : 0);
const omKuvaFile = (k) => (OM_KUVAT[k] || OM_KUVAT[0])[0];
const omKuvaImg = (k) => `<span class="om-kuva on-kuva" aria-hidden="true">${osioKuva(omKuvaFile(k))}</span>`;
const omKuvaNimi = (k) => (OM_KUVAT[k] || OM_KUVAT[0])[{ nb: 2, en: 3 }[omLang()] || 1];
window.omKuva = (id) => (String(id).startsWith("oma-") ? omKuvaFile(omById(id)?.k) : "");
const omLang = () => (typeof sanastoLang === "function" ? sanastoLang() : "fi");

// --- Tallennus ---
let omat = null;
function omAll() {
  if (!omat) {
    try { omat = JSON.parse(localStorage.getItem(OM_KEY) || "[]"); } catch (e) { omat = []; }
    if (!Array.isArray(omat)) omat = [];
    omat = omat.filter((o) => o && typeof o.u === "string" && Array.isArray(o.w)).map((o) => ({ ...o, k: omKuvaNro(o.k) || undefined, n: String(o.n || "").slice(0, OM_NAME_MAX),
      // Vioittunut sana (null, pelkkä luku) kaatoi harjoituksen (turvatesti 10.12.)
      w: o.w.filter((w) => w && typeof w === "object" && typeof w.l === "string" && w.l) }));
    omExpire(false);
  }
  return omat;
}
// Käyttäjän valitsema poistopäivä (o.x, ms; käyttäjä 10.12.: valinta käsin, oletuksena ei poistopäivää). Vanhentunut
// lista poistuu, kun listat luetaan (käynnistys) tai sovellus palaa näkyviin; ladatut äänet jäävät (Asetuksista poistettavissa)
const OM_EXP_DAYS = [7, 30, 91, 182, 365];
function omExpire(sync = true) {
  if (!omat) return;
  const now = Date.now(), keep = omat.filter((o) => !(o.x && o.x <= now));
  if (keep.length === omat.length) return;
  omat = keep;
  try { localStorage.setItem(OM_KEY, JSON.stringify(omat)); } catch (e) { /* täynnä */ }
  if (sync) omSync();
}
document.addEventListener("visibilitychange", () => { if (document.visibilityState === "visible") omExpire(); });
const omExpDate = (x) => new Date(x).toLocaleDateString(({ fi: "fi-FI", nb: "nb-NO", en: "en-GB" })[typeof sanastoLang === "function" ? sanastoLang() : "fi"] || "fi-FI");
const omExpSelect = (cur = 0) => `<select class="om-exp">` + `<option value="0">${esc(omT("expNever"))}</option>` +
  OM_EXP_DAYS.map((d, i) => `<option value="${d}"${cur === d ? " selected" : ""}>${esc(omT("expIn", omT("expOpts")[i]))}</option>`).join("") + `</select>`;
const omExpFrom = (days) => (Number(days) > 0 ? Date.now() + Number(days) * 86400000 : 0);
function omExpDialog(uid) {
  const o = omByUid(uid);
  if (!o) return;
  const d = omDialog(`<h2>${esc(omT("expTitle"))}</h2><p>${esc(omT("expBody"))}</p>` +
    `<p class="om-sub">${esc(o.x ? omT("expOn", omExpDate(o.x)) : omT("expNone"))}</p><label class="om-lab">${esc(omT("expItem"))}${omExpSelect()}</label>` +
    `<div class="dialog-actions">${omBtn("cancel", omT("cancel"))}${omBtn("save", omT("save"), "primary")}</div>`);
  d.addEventListener("click", (e) => {
    const a = e.target.closest("[data-om-act]")?.dataset.omAct;
    if (a === "cancel") d.close();
    if (a !== "save") return;
    const x = omExpFrom(d.querySelector(".om-exp").value);
    if (x) o.x = x; else delete o.x;
    d.close(); omSave();
  });
}
function omSave() {
  try { localStorage.setItem(OM_KEY, JSON.stringify(omat)); window.askPersist?.(); } catch (e) { if (window.storageFull) window.storageFull(e); }
  omSync();
  window.omCardSync?.();
}
const omId = (o) => "oma-" + o.u;
const OM_FAV = "oma-suosikit";  // suosikit automaattisena listana (ei muokattava, ei jaettava)
const omByUid = (u) => omAll().find((o) => o.u === u);
const omById = (id) => (typeof id === "string" && id.startsWith("oma-") ? omByUid(id.slice(4)) : null);
const omNewUid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
const omKey = (w) => w.l + "|" + w.p;
// Ohjausmerkit pois, myös suunnanvaihdot ja näkymättömät merkit (turvatesti 10.12.: listan nimi näytti toiselta)
const omClean = (s) => (typeof s === "string" || typeof s === "number" ? String(s) : "").replace(/[\u0000-\u001f\u007f\u200b\u200e\u200f\u202a-\u202e\u2060-\u2069\ufeff]/g, " ").replace(/\s+/g, " ").trim();
function omUniqueName(name, skipUid = null) {
  const base = omClean(name).slice(0, OM_NAME_MAX) || omT("newList");
  const taken = new Set(omAll().filter((o) => o.u !== skipUid).map((o) => o.n.toLowerCase()));
  if (!taken.has(base.toLowerCase())) return base;
  // Pääte mahtuu nimen enimmäispituuteen (testi 10.12.: 60 merkin nimi + " (2)" lyheni latauksessa samaksi nimeksi)
  for (let i = 2; ; i++) { const suf = ` (${i})`, s = base.slice(0, OM_NAME_MAX - suf.length).trimEnd() + suf; if (!taken.has(s.toLowerCase())) return s; }
}
function omCreate(name, words = [], k = 0) {
  if (omAll().length >= OM_MAX_LISTS) { toast(omT("tooMany")); return null; }
  const o = { u: omNewUid(), n: omUniqueName(name), w: [], t: Date.now(), k: omKuvaNro(k) || undefined };
  for (const w of words) omPush(o, w);
  omat.unshift(o);
  omSave();
  return o;
}
function omPush(o, w) {
  if (!w || !w.l) return false;
  if (o.w.length >= OM_MAX_WORDS) return false;
  const k = omKey(w);
  if (o.w.some((x) => omKey(x) === k)) return false;
  o.w.push({ l: omClean(w.l).slice(0, 80), p: omClean(w.p).slice(0, 12), ...(w.fi ? { fi: omClean(w.fi).slice(0, 120) } : {}),
    ...(w.nb ? { nb: omClean(w.nb).slice(0, 120) } : {}), ...(w.en ? { en: omClean(w.en).slice(0, 120) } : {}) });
  return true;
}

// --- Sanakirjahaku: perusmuoto + sanaluokka -> sanakirjan rivi tässä versiossa ---
const omTr = (s) => (typeof splitList === "function" ? splitList(s || "").slice(0, 2).join(", ") : String(s || ""));
// Ennakkohaku (1.6.0-puhelintesti 19.12.: 200 listaa × 500 sanaa jäädytti käynnistyksen OnePlussalla ~4,5 min, koska
// jokainen sana haettiin omalla kyselyllä, Androidissa JavaBridgen yli, kahdesti): listojen perusmuodot haetaan kerralla
// 400 sanan IN-kyselyinä muistiin, ja omLookup lukee sieltä. Sanakirja ei muutu istunnon aikana (uusi db = uusi muisti).
let omLk = { db: null, m: new Map() };
function omPrefetch(lemmas) {
  if (typeof db === "undefined" || !db) return;
  if (omLk.db !== db) omLk = { db, m: new Map() };
  const need = [...new Set(lemmas)].filter((l) => typeof l === "string" && l && !omLk.m.has(l));
  for (let i = 0; i < need.length; i += 400) {
    const part = need.slice(i, i + 400);
    let rows;
    try { rows = all(`SELECT id, sme_lemma, pos, finnish_translation AS f, nob_translation AS n, eng_translation AS e FROM dictionary WHERE sme_lemma IN (${part.map(() => "?").join(",")}) ORDER BY id`, part); }
    catch (e) { return; }  // haku epäonnistui: omLookup hakee sanat yksitellen kuten ennen
    for (const l of part) omLk.m.set(l, []);
    for (const r of rows) omLk.m.get(r.sme_lemma)?.push(r);
  }
}
function omLookup(w) {
  if (typeof db === "undefined" || !db) return null;
  if (omLk.db === db && omLk.m.has(w.l)) {
    const any = omLk.m.get(w.l), rows = any.filter((r) => r.pos === w.p);
    if (rows.length > 1) return omHomPick(rows.map((r) => ({ ...r })), w);
    const r = rows[0] || (w.p ? null : any[0]);
    return r ? { ...r } : null;
  }
  try {
    const q = "SELECT id, sme_lemma, pos, finnish_translation AS f, nob_translation AS n, eng_translation AS e FROM dictionary WHERE sme_lemma = ?";
    // Samoin kirjoitettu ja sama sanaluokka (vuovdi = metsä / myyjä, 8 paria; käyttäjä 10.12.): oikea rivi merkityksen
    // mukaan (jaetun linkin vihje h tai listaan tallennettu käännös), ei tunnisteella, joka vaihtuu jokaisessa tuonnissa
    const rows = all(q + " AND pos = ? ORDER BY id", [w.l, w.p]);
    if (rows.length > 1) return omHomPick(rows, w);
    return rows[0] || (w.p ? null : all(q + " ORDER BY id LIMIT 1", [w.l])[0]) || null;
  } catch (e) { return null; }
}
const omFirst = (x) => om1(omTr(x || "")).replace(/\s*\([^)]*\)/g, "").trim().toLowerCase();
function omHomPick(rows, w) {
  const hints = [w.h, w.fi, w.nb, w.en].map(omFirst).filter(Boolean);
  for (const h of hints) {
    const r = rows.find((r) => [r.f, r.n, r.e].some((t) => splitList(omTr(t || "").toLowerCase()).map((x) => x.replace(/\s*\([^)]*\)/g, "").trim()).includes(h)));
    if (r) return r;
  }
  return rows[0];
}
// Jaettavaan linkkiin merkityksen vihje vain samoin kirjoitetuille sanoille (lyhyt linkki); vanhat versiot ohittavat
// kolmannen kentän ja lukevat sanan kuten ennen
function omHomHint(w) {
  if (typeof db === "undefined" || !db) return "";
  try {
    const rows = all("SELECT id, finnish_translation AS f, nob_translation AS n, eng_translation AS e FROM dictionary WHERE sme_lemma = ? AND pos = ? ORDER BY id", [w.l, w.p || ""]);
    if (rows.length < 2) return "";
    const r = omHomPick(rows, w);
    return omFirst(r.f) || omFirst(r.n) || omFirst(r.e) || "";
  } catch (e) { return ""; }
}
// Sanan tiedot lisättäväksi (sanakirjan rivistä): käännökset talteen, jotta lista näkyy myös vanhemmassa versiossa
const omFromRow = (r) => ({ l: r.sme_lemma, p: r.pos || "", fi: omTr(r.finnish_translation ?? r.f), nb: omTr(r.nob_translation ?? r.n), en: omTr(r.eng_translation ?? r.e) });
// Valmiiden sanastojen käännökset (käsin tarkistetut) sanoille, joilta sanakirjasta puuttuu esim. englanti (skeaŋka: gift)
let omBuiltinTr = null;
function omBuiltin(l) {
  if (!omBuiltinTr && typeof sanastot !== "undefined" && Array.isArray(sanastot)) {
    omBuiltinTr = new Map();
    for (const list of sanastot) for (const r of list.rows || []) {
      if (r.sme?.length !== 1 || r.sme[0].w?.length !== 1) continue;
      const k = r.sme[0].w[0], x = omBuiltinTr.get(k) || {};
      for (const c of ["fi", "nb", "en"]) if (!x[c]) x[c] = r.sme[0][c] || r[c]?.[0] || "";
      omBuiltinTr.set(k, x);
    }
  }
  return omBuiltinTr?.get(l) || {};
}
function omResolve(o) {
  return o.w.map((w) => {
    const r = omLookup(w), b = omBuiltin(w.l);
    const pick = (c, dbv) => (r ? omTr(dbv) : "") || w[c] || b[c] || "";
    return { w, id: r ? r.id : null, fi: pick("fi", r?.f), nb: pick("nb", r?.n), en: pick("en", r?.e), ok: !!r || !db };
  });
}

// --- Sanastot: oma lista sanastolistan muodossa (sanastot.js renderSanasto piirtää sen kuten muutkin) ---
let omCache = null;
function omSanastot() {
  if (omCache) return omCache;
  const favs0 = (typeof settings !== "undefined" && Array.isArray(settings.favourites)) ? settings.favourites.slice(0, 500) : [];
  omPrefetch([...omAll().flatMap((o) => o.w.map((w) => w.l)), ...favs0]);
  omCache = omAll().map((o) => {
    const rows = omResolve(o).map((x) => ({
      fi: [x.fi], nb: [x.nb], en: [x.en],
      sme: [{ w: [x.w.l], id: x.id, fi: x.fi, nb: x.nb, en: x.en, p: x.w.p }],
      ...(x.ok ? {} : { note: { fi: OM_TEXTS.fi.missing, nb: OM_TEXTS.nb.missing, en: OM_TEXTS.en.missing } }),
    }));
    return { id: omId(o), icon: "omat", title: { fi: o.n, nb: o.n, en: o.n }, rows, own: true, uid: o.u };
  });
  // Suosikit omana listana (QoL 11.12., käyttäjä: harjoiteltavaksi ja pelattavaksi): automaattinen, vain luettava;
  // ★ sanakortissa lisää ja poistaa
  const favs = (typeof settings !== "undefined" && Array.isArray(settings.favourites)) ? settings.favourites : [];
  if (favs.length && typeof db !== "undefined" && db) {
    const rows = [];
    for (const l of favs.slice(0, 500)) {
      const r = omLookup({ l, p: "" });
      if (!r) continue;
      const fi = omTr(r.f), nb = omTr(r.n), en = omTr(r.e);
      rows.push({ fi: [fi], nb: [nb], en: [en], sme: [{ w: [r.sme_lemma], id: r.id, fi, nb, en, p: r.pos }] });
    }
    if (rows.length) omCache.unshift({ id: OM_FAV, icon: "omat", title: { fi: "★ Suosikit", nb: "★ Favoritter", en: "★ Favourites" }, rows, own: true, uid: null, fav: true });
  }
  return omCache;
}
window.omSanastot = omSanastot;

// --- Synkronointi: Sanastojen ryhmä, pelitilat ja harjoituslistat päivittyvät listojen muuttuessa ---
function omSync() {
  omCache = null;
  const lists = omSanastot();
  if (typeof SANASTO_GROUPS !== "undefined") {
    let g = SANASTO_GROUPS.find((x) => x.id === "omat");
    if (!g) { g = { id: "omat", color: "blue", lists: [] }; SANASTO_GROUPS.unshift(g); }
    g.lists = lists.map((l) => l.id);
  }
  if (typeof SANASTO_GAME !== "undefined") {
    for (const k of Object.keys(SANASTO_GAME)) if (k.startsWith("oma-")) delete SANASTO_GAME[k];
    for (const l of lists) if (omGameWords(l).length >= OM_GAME_MIN) SANASTO_GAME[l.id] = l.id;
  }
  omSyncPeli();
  omSyncHarj();
  // Avoin näkymä ajan tasalle
  if (typeof sanastoAuki !== "undefined" && $("sanasto-view") && !$("sanasto-view").hidden) {
    if (sanastoAuki && sanastoAuki.startsWith("oma-")) { if (omById(sanastoAuki) || (sanastoAuki === OM_FAV && lists.some((l) => l.id === OM_FAV))) renderSanasto(sanastoAuki); else { sanastoAuki = null; renderSanastoGrid(); } }
    else if (!sanastoAuki) renderSanastoGrid();
  }
  omRenderSettings();
}

// Pelin ja harjoituksen sanat: vain ensimmäinen merkitys (kynttilä, ei "kynttilä, vahakynttilä"), jolloin myös valmiit
// harjoitusäänet löytyvät useammin
const om1 = (s) => splitList(String(s || ""))[0] || "";
// Pelin englanti kuten pelin omissa sanoissa (testi 10.12.: "to come" ja "sleep" sekaisin, "ptarmigan (Lagopus lagopus)"
// erottui vaihtoehdoista): to-infinitiivin merkki ja tieteellinen nimi pois
const omEn1 = (s) => om1(s).replace(/\s*\((?:[A-Z][a-z]+ [a-z]+(?: [a-z]+)?|[A-Z][a-z]+ sp\.?)\)/g, "").replace(/^to (?=\S)/, "").trim();
// Pelivalikkoon harmaina listat, joissa on sanoja mutta alle OM_GAME_MIN (käyttäjä 11.12.: Suosikit ei näkynyt eikä kerrottu miksi)
window.omFewGame = () => (typeof omSanastot === "function" ? omSanastot() : []).map((l) => ({ l, n: omGameWords(l).length }))
  .filter((x) => x.n > 0 && x.n < OM_GAME_MIN)
  .map(({ l, n }) => ({ id: l.id, title: l.title[omLang()] || l.title.fi, text: omT("fewGame", n, OM_GAME_MIN) }));
const omGameWords = (l) => l.rows.filter((r) => r.sme[0].w[0] && r.fi[0] && (r.nb[0] || r.en[0]));
function omSyncPeli() {
  if (typeof PELI_MODES === "undefined") return;
  for (let i = PELI_MODES.length - 1; i >= 0; i--) if (PELI_MODES[i].id.startsWith("oma-")) PELI_MODES.splice(i, 1);
  const lists = omSanastot().filter((l) => omGameWords(l).length >= OM_GAME_MIN);
  const ids = lists.map((l) => l.id);
  PELI_MODES.push(...ids.map((id) => ({ id, group: "cats", color: "blue", own: true })));
  if (typeof PELI_SECTIONS !== "undefined") {
    let s = PELI_SECTIONS.find((x) => x.id === "omat");
    if (!s) { s = { id: "omat", color: "blue", modes: [] }; PELI_SECTIONS.splice(PELI_OWN_AT, 0, s); }
    s.modes = ids;
  }
  for (const l of lists) {
    const n = omGameWords(l).length;
    for (const lang of ["fi", "nb", "en"]) if (PELI_TEXTS[lang]) PELI_TEXTS[lang].modes[l.id] = [l.title[lang] || l.title.fi, OM_TEXTS[lang].words(n)];
    if (typeof PELI_MODE_SANASTO_ICON !== "undefined") PELI_MODE_SANASTO_ICON[l.id] = "omat";
    if (typeof PELI_LIST !== "undefined") PELI_LIST[l.id] = l.id;
  }
  if (typeof peli !== "undefined" && peli) {
    peli.cats = peli.cats || {}; peli.enCats = peli.enCats || {};
    for (const k of Object.keys(peli.cats)) if (k.startsWith("oma-")) { delete peli.cats[k]; delete peli.enCats[k]; }
    for (const l of lists) {
      const ws = omGameWords(l);
      peli.cats[l.id] = ws.map((r) => [r.sme[0].w[0], om1(r.fi[0]), (r.nb[0] ? om1(r.nb[0]) : omEn1(r.en[0])), r.sme[0].p || "N"]);  // 4.: sanaluokka (väärät vaihtoehdot)
      peli.enCats[l.id] = Object.fromEntries(ws.filter((r) => r.en[0]).map((r) => [r.sme[0].w[0], omEn1(r.en[0])]));
    }
  }
}
window.omSyncPeli = omSyncPeli;

// Harjoittelu: rivit { fi, sme, nb, en, d, dn, de, src: {fi, nb, en}, v } (harjoitus.js harjSides: src ja tts:-osoite)
let omHarjAudio = null;  // valmiiden harjoitusäänien hakemisto: teksti -> [tiedosto, kesto] kielittäin
// Valmis harjoitusääni tekstille; ei, jos kielen ääniä ei ole vielä ladattu (listaaanet.js)
const omHA = (lang, text) => { const a = omHarjAudio?.[lang]?.[text]; return a && !window.laGone?.(a[0]) ? a : null; };
function omHarjAudioMap(all) {
  if (omHarjAudio) return omHarjAudio;
  const m = { fi: {}, nb: {}, en: {}, sme: {} };
  for (const l of all.lists) {
    if (l.id.startsWith("oma-") || l.id === "kello") continue;
    l.rows.forEach((r) => {
      if (r.src) { for (const g of ["fi", "nb", "en"]) if (r[g] && r.src[g] && !m[g][r[g]]) m[g][r[g]] = r.src[g]; return; }  // luontosanastot: tiedosto rivillä
      if (r.fi && r.d && !m.fi[r.fi] && !r.nofi && !r.an?.fi) m.fi[r.fi] = [window.laSrc("fi", r.fi), r.d[0]];  // rivin oma äänen nimi (an) ei käy muille samoin kirjoitetuille
      if (r.nb && r.dn && !m.nb[r.nb] && !r.an?.nb) m.nb[r.nb] = [window.laSrc("nb", r.nb), r.dn];
      if (r.en && r.de && !m.en[r.en] && !r.an?.en) m.en[r.en] = [window.laSrc("en", r.en), r.de];
    });
  }
  return (omHarjAudio = m);
}
// Äänten nimet (MD5) paloina valmiiksi laSrc:n muistiin, jolloin omHarjAudioMap on nopea (OnePlus 0,7 s; B170-219)
async function omHarjAudioWarm(all) {
  if (omHarjAudio) return;
  let n = 0;
  for (const l of all.lists) {
    if (l.id.startsWith("oma-") || l.id === "kello") continue;
    for (const r of l.rows) {
      if (r.src) continue;
      if (r.fi && r.d && !r.nofi && !r.an?.fi) window.laSrc("fi", r.fi);
      if (r.nb && r.dn && !r.an?.nb) window.laSrc("nb", r.nb);
      if (r.en && r.de && !r.an?.en) window.laSrc("en", r.en);
      if (++n % 60 === 0) await tauko();
    }
  }
}
function omHarjLists(all, lists = omSanastot(), own = true) {
  const audio = omHarjAudioMap(all);
  const idx = (typeof sayIndex !== "undefined" && sayIndex) || {};
  return lists.map((l) => ({
    id: l.id, ...(own ? { own: true } : {}),
    rows: l.rows.filter((r) => r.sme[0].w[0] && (r.fi[0] || r.nb[0] || r.en[0])).map((r, k) => {
      const sme = r.sme[0].w[0];
      const v = {};
      for (const vo of ["biret", "mahtte", "sunna"]) if (idx[vo] && idx[vo][sme] != null) v[vo] = [`audio/s/${vo}/${idx[vo][sme]}.ogg`, 1.8];
      const row = { fi: om1(r.fi[0]), sme, d: [1.6, 1.8], k, src: {}, v, ...(r.fi[0] ? {} : { nofi: 1 }) };
      if (r.nb[0]) { row.nb = om1(r.nb[0]); row.dn = 1.6; }
      if (r.en[0]) { row.en = om1(r.en[0]); row.de = 1.6; }
      // Valmis harjoitusääni samalle tekstille; muuten yleisimpien sanojen äänet (audio/w/sanat.json, 09.12.)
      for (const lang of ["fi", "nb", "en"]) {
        const x = row[lang] && (audio[lang][row[lang]] || omWordAudio?.[lang]?.[row[lang]]);
        if (x) row.src[lang] = x;
      }
      return row;
    }),
  })).filter((l) => l.rows.length);
}
// Yleisimpien sanojen suomen-, norjan- ja englanninkieliset äänet (fi-tts, Piper, Chatterbox; Whisper-tarkistetut) ladataan
// tarvittaessa (käyttäjä 10.12.: ei sovelluksen mukana, vaan listan rattaasta napautuksella): GitHub Pages
// (sombyduodji/satni-audio, CC BY 4.0), luettelo sanat.json { fi: { teksti: ["sana/<tiedosto>.ogg", kesto] }, nb, en }.
// Ladatut leikkeet ja luettelo Cache Storagessa (OM_WORDS_CACHE, osoite avaimena); verkkoon mennään vain käyttäjän
// avatessa Lataa äänet -ikkunan. omWordAudio = ladatut: { kieli: { teksti: ["dl:<osoite>", kesto] } }
// DEV-verkkosivu: suomen sanaäänet omalta testipalvelimelta kuten äänipaketit (sama ehto kuin aanipaketit.js:n VP_BASE, käyttäjä 15.12.; omat.js latautuu ensin)
const OM_WORDS_BASE = window.SATNI_LOCAL_AUDIO === true ? location.origin + "/satni-audio/" : "https://sombyduodji.github.io/satni-audio/", OM_WORDS_INDEX = OM_WORDS_BASE + "sanat.json", OM_WORDS_CACHE = "satni-words";
let omWordAudio = null, omRemoteAudio = null;
// Leikkeen osoite versiolla (sanat.json neljäs kenttä = sisällön tiiviste, 10.12.): korjattu leike = uusi osoite
const omWUrl = (v) => OM_WORDS_BASE + v[0] + (v[3] ? "?v=" + v[3] : "");
// Luettelo GitHubista on ulkoista dataa (10.12. kovennus): vain odotetun muotoiset rivit, muut pois
async function omIdxClean(x) {  // ~57 000 riviä: paloina, ettei hidas puhelin pysähdy (OnePlus 1,2 s; B170-219)
  const out = { fi: {}, nb: {}, en: {} };
  if (!x || typeof x !== "object") return out;
  let n = 0;
  for (const k of Object.keys(out)) {
    await tauko();
    const re = new RegExp(`^sana/${k}-[0-9a-f]{10}\\.ogg$`);
    const y = x[k] || {};
    for (const t of Object.keys(y)) {
      if (++n % 1500 === 0) await tauko();
      const v = y[t];
      if (typeof t === "string" && t.length <= 200 && Array.isArray(v) && re.test(v[0]) && (v[3] == null || /^[0-9a-f]{6}$/.test(v[3]))) out[k][t] = v;
    }
  }
  return out;
}
// Laitteella oleva luettelo: yksi luku kerrallaan, muut odottavat samaa (käynnistyksessä se siistittiin kahdesti; B170-219)
let omIdxTyo = null;
function omIdxCache(c) {
  if (omRemoteAudio) return Promise.resolve(omRemoteAudio);
  if (!omIdxTyo) {
    const p = omIdxTyo = c.match(OM_WORDS_INDEX).then((r) => (r ? r.json().then(omIdxClean) : null)).finally(() => { if (omIdxTyo === p) omIdxTyo = null; });
  }
  return omIdxTyo;
}
window.omWUrl = omWUrl;
// Liian suuren vanhan välimuistin siirto osiin (app.js: cacheOpen): osoitteet luettelosta, versiolla ja ilman
if (typeof bigMigrateUrls !== "undefined") bigMigrateUrls["satni-words"] = async (old) => {
  const r = await old.match(OM_WORDS_INDEX), idx = r ? await omIdxClean(await r.json()) : null, out = [OM_WORDS_INDEX];
  for (const k of ["fi", "nb", "en"]) for (const v of Object.values(idx?.[k] || {})) { out.push(omWUrl(v)); if (v[3]) out.push(OM_WORDS_BASE + v[0]); }
  return out;
};
const omCaches = () => (typeof caches !== "undefined" ? cacheOpen(OM_WORDS_CACHE) : Promise.reject(new Error("no caches")));
let omLoadN = 0, omLoadTyo = null;  // viimeksi alkanut luku voimaan; samanaikaiset tavalliset pyynnöt jakavat saman luvun
function omWordAudioLoad(force) {
  if (omWordAudio && !force) return Promise.resolve(omWordAudio);
  if (omLoadTyo && !force) return omLoadTyo;
  const p = omLoadTyo = omWordAudioRead(++omLoadN).finally(() => { if (omLoadTyo === p) omLoadTyo = null; });
  return p;
}
async function omWordAudioRead(no) {
  const m = { fi: {}, nb: {}, en: {} };
  try {
    const c = await omCaches();
    const idx = await omIdxCache(c);
    if (idx) {
      if (no === omLoadN) omRemoteAudio ||= idx;
      // Kymmeniätuhansia ääniä: paloina, ettei hidas puhelin pysähdy (OnePlus 2 s, yötesti 30.12.2026)
      const have = new Map(); let n = 0;
      for (const { url } of await c.keys()) { have.set(url.split("?")[0], url); if (++n % 2000 === 0) await tauko(); }  // mikä tahansa versio soi
      for (const k of Object.keys(m)) for (const [t, v] of Object.entries(idx[k] || {})) { const u = have.get(OM_WORDS_BASE + v[0]); if (u) m[k][t] = ["dl:" + u, v[1]]; if (++n % 2000 === 0) await tauko(); }
    }
  } catch (e) { /* ei välimuistia: ei ladattuja ääniä */ }
  if (no === omLoadN || !omWordAudio) omWordAudio = m;
  return omWordAudio;
}
// Luettelo verkosta (vain käyttäjän pyynnöstä); ilman verkkoa aiemmin haettu
async function omRemoteFetch() {
  omRemoteFetch.ok = false;  // tuliko luettelo verkosta (Tarkista päivitykset -palaute, Windows-testi 18.12.)
  try {
    const r = await fetch(OM_WORDS_INDEX, { cache: "no-cache" });
    if (r.ok) { omRemoteFetch.ok = true; omRemoteAudio = await omIdxClean(await r.clone().json()); try { await (await omCaches()).put(OM_WORDS_INDEX, r); } catch (e) { /* ei välimuistia */ } return omRemoteAudio; }
  } catch (e) { /* ei verkkoa */ }
  if (!omRemoteAudio) await omWordAudioLoad(true);
  return omRemoteAudio;
}
// Listan sanat, joilta puuttuu sekä valmis että ladattu ääni ja joille on ladattava ääni
function omWordsNeed(listId, lang) {
  const l = omSanastot().find((x) => x.id === listId);
  if (!l || !omRemoteAudio) return [];
  return [...new Set(l.rows.map((r) => om1(r[lang]?.[0])).filter((t) => t && !omHA(lang, t) && !omWordAudio?.[lang]?.[t] && omRemoteAudio[lang]?.[t]))];
}
async function omWordsDownload(texts, lang, signal, prog) {
  window.audHoldReset?.();
  const c = await omCaches();
  let ok = 0, fail = 0, i = 0, list = texts, streak = 0;
  const failed = [];
  // Verkko poissa (yötesti 19.12.: ~56 000 epäonnistunutta pyyntöä ja yli 2 min ennen ilmoitusta): lopetus 24 peräkkäisen
  // virheen jälkeen tai heti offline-tilassa, kuten vpDownloadissa ja swDownloadissa
  const dead = () => streak >= 24 || navigator.onLine === false;
  // Ladatut avaimet kerran (ennen: ignoreSearch-poisto jokaiselle leikkeelle kävi koko välimuistin läpi, käyttäjä 12.12.)
  const km = new Map((await c.keys()).map((r) => [r.url.split("?")[0], r.url]));
  const prog0 = prog; let top = 0; prog = (a, b) => prog0(top = Math.max(top, a), b);  // ei taaksepäin, kun yksittäiset alkavat
  // Yhdistetyt tiedostot ensin (aanitiedostot.js); mitä niissä ei ole, haetaan yksitellen kuten ennen
  if (window.pkFetch) for (const u of await window.pkFetch(OM_WORDS_CACHE, lang, texts.map((t) => omWUrl(omRemoteAudio[lang][t])), { signal, oldOf: (b) => km.get(b), prog: (n) => prog(n, texts.length) })) { km.set(u.split("?")[0], u); }
  const work = async () => {
    while (i < list.length && !signal.aborted && !dead()) {
      const t = list[i++], u = omWUrl(omRemoteAudio[lang][t]), b0 = u.split("?")[0], old = km.get(b0);
      try {
        if (old !== u) {
          // Yksittäinen napautettu sana ei jää odottamaan palvelimen rajoitusta (audFetch, aanipaketit.js)
          const r = texts.length > 1 && window.audFetch ? await window.audFetch(u, { signal }, () => prog(ok + failed.length, texts.length)) : await fetch(u, { signal });
          if (!r.ok) throw new Error(r.status);
          if (old) await c.delete(old);  // vanha versio pois
          await c.put(u, r); km.set(b0, u);
        }
        ok++; streak = 0;
      } catch (e) { if (list === texts) failed.push(t); else fail++; if (!signal.aborted) streak++; }
      prog(ok + (list === texts ? failed.length : failed.length), texts.length);
    }
  };
  // Kuusi rinnakkain (10.12.: kahdeksalla GitHub Pages hylkäsi osan, vastaus ilman CORS-otsaketta), sitten epäonnistuneet uudelleen
  await Promise.all(Array.from({ length: 6 }, work));
  if (failed.length && !signal.aborted && !dead()) { await new Promise((r) => setTimeout(r, 1500)); list = failed; i = 0; await Promise.all([work(), work()]); }
  else fail = failed.length;
  if (dead() && !signal.aborted) fail = Math.max(1, texts.length - ok);  // jäljelle jääneet epäonnistuneiksi
  window.vpWordsDirty?.();
  await omWordAudioLoad(true);
  omCache = null; omSyncHarj();
  return { ok, fail };
}
// Soitettava osoite: ladattu leike välimuistista (blob), muuten verkosta, jos yhteys on
window.omClipUrl = async (src) => {
  if (!String(src).startsWith("dl:")) return src;
  const u = src.slice(3);
  try { const r = await (await omCaches()).match(u); if (r) return URL.createObjectURL(await r.blob()); } catch (e) { /* ei välimuistia */ }
  return navigator.onLine === false ? null : u;
};
async function omHarjInject(all) {
  if (!all) return;
  await omWordAudioLoad();
  try { if (typeof sayIndexReady === "function") await sayIndexReady(); } catch (e) { /* ilman valmiita ääniä tts */ }
  all.lists = all.lists.filter((l) => !l.id.startsWith("oma-"));
  all.lists.unshift(...omHarjLists(all));
}
window.omHarjInject = omHarjInject;
// Valmiit sanastot, joilla ei ole vielä omia harjoitusääniä (luontosanastot 26.12.): samat rivit kuin omilla listoilla, eli valmis ääni,
// jos sanalla on sellainen, muuten laitteen puhe tai teksti hetken näkyvissä. Listan omat äänet (harjoitus.json) ohittavat tämän.
window.omHarjFill = async (all, lists) => {
  const add = lists.filter((l) => l && !all.lists.some((x) => x.id === l.id)); if (!add.length) return;
  await omWordAudioLoad();
  try { if (typeof sayIndexReady === "function") await sayIndexReady(); } catch (e) { /* ilman valmiita ääniä tts */ }
  all.lists.push(...omHarjLists(all, add, false));
};
// Laitteen puhesynteesi käyntiin jo harjoituksen valikossa, jos omia listoja on (ensimmäinen sana ehtii soida)
let omHasStored = false; try { omHasStored = !!localStorage.getItem("satni-omat"); } catch (e) { /* sivuston tiedot estetty (turvatesti 10.12.: kaatoi käynnistyksen) */ }
if (omHasStored) setTimeout(() => { try { window.SatniApp?.sayPrepare?.(); } catch (e) { /* ei siltaa */ } }, 3000);
function omSyncHarj() {
  if (typeof harjAll === "undefined" || !harjAll) return;
  // Etusivun "Jatka"-kortti hakee hakemiston uudelleen (Motorola-testi 16.12.: tähti tai listan muutos piilotti kortin)
  // Hakemisto uusitaan heti eikä tyhjennetä: avoin Harjoitus-sivu ja käynnissä oleva harjoitus käyttävät sitä. Tyhjänä aiheiden
  // napautukset eivät tehneet mitään ennen sivun avaamista uudelleen (B170-383)
  omHarjInject(harjAll).then(() => {
    const own = harjIndex?.own; harjIndex = null; if (own && own === harjOwn()) harjView();
    if (typeof homeHarjAsked !== "undefined") homeHarjAsked = false;
    const el = $("harj"), o = el && !el.hidden && el.dataset.mode === "setup" && el._opts;
    // Poistettu lista pois avoimen sivun valinnoista
    if (o && harjIndex && o.lists.some((id) => !harjIndex.lists.some((l) => l.id === id))) { o.lists = o.lists.filter((id) => harjIndex.lists.some((l) => l.id === id)); if (el.dataset.v2) harjRenderV2(o, harjLast()); }
  });
}

// --- Ikkunat ---
let omLastDlg = null;
// Norjan- ja englanninkielisessä näkymässä puuttuva merkitys suomeksi merkittynä (UI-testi 10.12.: suomea ilman merkintää)
const omFiFb = (v, lang) => (v && lang !== "fi" ? `fi: ${v}` : v || "");
let omClickGuard = 0;
document.addEventListener("click", (e) => {
  if (performance.now() < omClickGuard && !e.target.closest?.("dialog[open]")) { e.stopImmediatePropagation(); e.preventDefault(); }
}, true);
function omDialog(html, cls = "") {
  // Nopea toistonapautus ennen kuin ensimmäinen ikkuna ehti auki (async-avaukset: Sanat ilman äänitettä): ei toista
  // samaa ikkunaa päällekkäin (yötyö 09.12.)
  if (omLastDlg?.d.open && omLastDlg.cls === cls && omLastDlg.html === html && performance.now() - omLastDlg.t < 800) {
    const ghost = document.createElement("dialog");  // irrallinen kopio: kutsujan kuuntelijat eivät tuplaannu näkyvään ikkunaan
    ghost.innerHTML = html;
    return ghost;
  }
  const d = document.createElement("dialog");
  omLastDlg = { d, cls, html, t: performance.now() };
  d.className = "exp-dlg om-dlg " + cls;
  d.innerHTML = html;
  document.body.appendChild(d);
  // Suljetun ikkunan alta paljastuva painike ei saa toista napautusta (UI-testi 10.12.: Poista kahdesti -> Uusi lista aukesi)
  d.addEventListener("close", () => { omClickGuard = performance.now() + 450; setTimeout(() => d.remove(), 0); });
  // Toistetut napautukset: suljetun ikkunan painikkeet eivät enää tee mitään (ei kolmea kopiota, ei kahta poistoa)
  d.addEventListener("click", (e) => { if (!d.open) { e.stopImmediatePropagation(); e.preventDefault(); } }, true);
  // Taustan napautus sulkee, ei kuitenkaan heti avauksen jälkeen (AppImage-testi 18.12.: tuplaklikkaus avasi ja sulki)
  // Painallus alkoi ikkunan sisältä (painike liikkui alta, tekstin maalaus reunan yli): ei sulje (B170-192)
  const t0 = performance.now(); let taustalta = true;
  d.addEventListener("pointerdown", (e) => { taustalta = e.target === d; }, true);
  d.addEventListener("click", (e) => { if (e.target === d && taustalta && performance.now() - t0 > 500) d.close(); });
  d.showModal();
  // showModal kohdistaa ensimmäiseen kenttään: puhelimessa näppäimistö peittäisi Tallenna-painikkeen (Nothing 09.12.).
  // Kohdistus vain, kun ikkuna pyytää sitä itse (uusi nimi, haku).
  // Kohdistus ensimmäiseen painikkeeseen, ettei näppäimistön käyttäjä jää ikkunan ulkopuolelle (AppImage-testi 18.12.)
  if (document.activeElement?.matches?.("input[type=text], input:not([type])") && d.contains(document.activeElement)) { document.activeElement.blur(); d.querySelector("button:not([disabled])")?.focus({ preventScroll: true }); }
  return d;
}
const omBtn = (act, label, cls = "") => `<button type="button" class="chip-btn ${cls}" data-om-act="${act}">${esc(label)}</button>`;
const omSvg = (p) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${p}</svg>`;
const OM_I = {
  plus: omSvg('<path d="M12 5v14M5 12h14"/>'), minus: omSvg('<path d="M5 12h14"/>'), edit: omSvg('<path d="M4 20h4L19 9l-4-4L4 16z"/>'),
  down: omSvg('<path d="M12 4v11M7 10.5l5 5 5-5M5 20h14"/>'), share: omSvg('<circle cx="6" cy="12" r="2.4"/><circle cx="18" cy="6" r="2.4"/><circle cx="18" cy="18" r="2.4"/><path d="M8.2 10.9l7.6-3.8M8.2 13.1l7.6 3.8"/>'),
  mail: omSvg('<rect x="3" y="5.5" width="18" height="13" rx="2"/><path d="M3.5 7l8.5 6.5L20.5 7"/>'), trash: omSvg('<path d="M4 7h16M9 7V4.5h6V7M6.5 7l1 13h9l1-13"/>'),
  gear: omSvg('<path d="M19.01 10.36 L21.46 10.38 L21.46 13.62 L19.01 13.64 L18.12 15.80 L19.84 17.54 L17.54 19.84 L15.80 18.12 L13.64 19.01 L13.62 21.46 L10.38 21.46 L10.36 19.01 L8.20 18.12 L6.46 19.84 L4.16 17.54 L5.88 15.80 L4.99 13.64 L2.54 13.62 L2.54 10.38 L4.99 10.36 L5.88 8.20 L4.16 6.46 L6.46 4.16 L8.20 5.88 L10.36 4.99 L10.38 2.54 L13.62 2.54 L13.64 4.99 L15.80 5.88 L17.54 4.16 L19.84 6.46 L18.12 8.20Z"/><circle cx="12" cy="12" r="3.2"/>'),
  file: omSvg('<path d="M14 3.5H7a1 1 0 0 0-1 1v15a1 1 0 0 0 1 1h10a1 1 0 0 0 1-1V7.5z"/><path d="M14 3.5v4h4"/>'),
  qr: omSvg('<rect x="4" y="4" width="6" height="6"/><rect x="14" y="4" width="6" height="6"/><rect x="4" y="14" width="6" height="6"/><path d="M14 14h2v2h-2zM18 18h2v2h-2zM14 18h2M18 14h2"/>'),
  copy: omSvg('<rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V5.5a1.5 1.5 0 0 0-1.5-1.5h-9A1.5 1.5 0 0 0 4 5.5v9A1.5 1.5 0 0 0 5.5 16H8"/>'),
  speak: omSvg('<path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z"/><path d="M15.5 9a4 4 0 0 1 0 6M18 6.5a7.5 7.5 0 0 1 0 11"/>'),
  play: omSvg('<path d="M8 5.5v13l10.5-6.5z"/>'),
  clock: omSvg('<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>'),
  addList: omSvg('<path d="M6 3.5h9a1 1 0 0 1 1 1V13"/><path d="M6 3.5a1 1 0 0 0-1 1V21l5.5-3.5L13 19"/><path d="M18 15v6M15 18h6"/>'),
};
const omMenuItem = (act, icon, label, cls = "", sub = "") => `<button type="button" class="om-mi ${cls}" data-om-act="${act}">${icon}<span>${esc(label)}${sub ? `<small>${esc(sub)}</small>` : ""}</span></button>`;

// Nimen kysyminen (uusi lista, nimeäminen uudelleen, vastaanotto)
// kuva: uuden listan ikkunassa myös listan kuva (onOk saa sen numeron)
function omAskName(title, value, okLabel, onOk, extra = "", kuva = false) {
  let k = 0;
  const kuvaRivi = () => `${omKuvaImg(k)}<span>${esc(omT("kuvaValitse"))}<small>${esc(omKuvaNimi(k))}</small></span>`;
  const d = omDialog(`<h2>${esc(title)}</h2>${extra}<label class="om-lab">${esc(omT("name"))}<input type="text" class="om-name" maxlength="${OM_NAME_MAX}" placeholder="${esc(omT("nameHint"))}" value="${esc(value)}"></label>` +
    (kuva ? `<button type="button" class="om-mi om-kuva-btn" data-om-act="kuva">${kuvaRivi()}</button>` : "") +
    `<p class="om-err" hidden></p><div class="dialog-actions">${omBtn("cancel", omT("cancel"))}${omBtn("ok", okLabel, "primary")}</div>`);
  const inp = d.querySelector(".om-name"), err = d.querySelector(".om-err");
  inp.addEventListener("input", () => { err.hidden = true; });
  const ok = () => {
    if (!d.open) return;  // Enter ja napautus yhtä aikaa
    const v = omClean(inp.value);
    if (!v) { err.textContent = omT("nameEmpty"); err.hidden = false; inp.focus(); return; }
    d.close();
    onOk(v, k);
  };
  inp.addEventListener("keydown", (e) => { if (e.key === "Enter") { e.preventDefault(); ok(); } });
  d.addEventListener("click", (e) => { const a = e.target.closest("[data-om-act]")?.dataset.omAct; if (a === "cancel") d.close(); else if (a === "ok") ok(); else if (a === "kuva") omKuvaPick(k, omClean(inp.value) || title, (v) => { k = v; d.querySelector(".om-kuva-btn").innerHTML = kuvaRivi(); }); });
  setTimeout(() => { inp.focus(); inp.select(); }, 50);
  return d;
}

// Kuvan valinta: ruudukko, valittu kehystetty; napautus valitsee heti, Valmis sulkee. Nuolinäppäimet kuten valintanapeissa
function omKuvaPick(cur, name, onPick) {
  const d = omDialog(`<h2 id="om-kuva-t">${esc(omT("kuvaValitse"))}</h2><p class="om-sub"><b>${esc(name)}</b></p><div class="om-kuvat" role="radiogroup" aria-labelledby="om-kuva-t">` +
    OM_KUVAT.map((x, i) => `<button type="button" role="radio" data-k="${i}" aria-label="${esc(omKuvaNimi(i))}" title="${esc(omKuvaNimi(i))}">${osioKuva(x[0])}</button>`).join("") +
    `</div><div class="dialog-actions">${omBtn("close", omT("kuvaValmis"), "primary")}</div>`, "om-kuva-dlg");
  const all = [...d.querySelectorAll("[data-k]")], start = OM_KUVAT[cur] ? cur : 0;
  const show = (k) => all.forEach((b, i) => { b.setAttribute("aria-checked", String(i === k)); b.tabIndex = i === k ? 0 : -1; });
  const pick = (k) => { show(k); all[k].focus({ preventScroll: true }); all[k].scrollIntoView({ block: "nearest" }); onPick(k); };
  show(start); all[start].focus({ preventScroll: true }); all[start].scrollIntoView({ block: "nearest" });
  d.addEventListener("click", (e) => {
    const b = e.target.closest("[data-k]");
    if (b) pick(Number(b.dataset.k)); else if (e.target.closest("[data-om-act=close]")) d.close();
  });
  d.addEventListener("keydown", (e) => {
    const i = all.indexOf(document.activeElement);
    if (i < 0) return;
    const row = all.filter((b) => b.offsetTop === all[0].offsetTop).length;
    const n = { ArrowRight: i + 1, ArrowLeft: i - 1, ArrowDown: i + row, ArrowUp: i - row, Home: 0, End: all.length - 1 }[e.key];
    if (n === undefined) return;
    e.preventDefault();
    if (all[n]) pick(n);
  });
  return d;
}
function omNewList(after) {
  const d = omAskName(omT("newList"), "", omT("createList"), (name, k) => { const o = omCreate(name, [], k); if (o && after) after(o); }, `<p class="om-note">${esc(omT("newListHint"))}</p>`, true);
  // Jaetun listan tiedosto samasta ikkunasta
  const foot = document.createElement("p");
  foot.className = "om-note om-file-line";
  foot.innerHTML = `${esc(omT("haveFile"))} <button type="button" class="link-btn" data-om-act="openfile">${esc(omT("openFile"))}</button>`;
  d.querySelector(".dialog-actions").before(foot);
  d.addEventListener("click", (e) => { if (e.target.closest("[data-om-act=openfile]")) { d.close(); omPickFile(); } });
}

// Ratasvalikko
function omGear(uid) {
  const o = omByUid(uid);
  if (!o) return;
  // Ryhmitelty valikko (QoL 11.12., käyttäjä: rattaan valikko paremmaksi): Sanat, Jakaminen, Äänet, Lista; poisto erikseen
  const n = o.w.length, miss = omNoAudio(omId(o))?.length || 0;
  const sec = (h, items) => items.filter(Boolean).length ? `<p class="om-sec">${esc(h)}</p><div class="om-menu">${items.filter(Boolean).join("")}</div>` : "";
  const d = omDialog(`<h2>${esc(o.n)}</h2><p class="om-sub">${esc(omT("words", n))}</p>` +
    sec(omT("gWords"), [omMenuItem("add", OM_I.plus, omT("addWords"), "", omT("addWordsSub")), n ? omMenuItem("remove", OM_I.minus, omT("removeWords"), "", omT("removeWordsSub")) : ""]) +
    sec(omT("gShare"), [n ? omMenuItem("share", OM_I.share, omT("share"), "", omT("shareSub")) : "", n ? omMenuItem("send", OM_I.mail, omT("send"), "", omT("sendSub")) : ""]) +
    sec(omT("gAudio"), [n ? omMenuItem("audio", OM_I.down, omT("audio"), "", omT("audioSub")) : "",
      // Äänitepyyntö vain listan hallinnassa (käyttäjä 09.12.), kun joltain sanalta puuttuu valmis äänite käyttöliittymän kielellä
      miss ? `<button type="button" class="om-mi" data-om-act="noaudio">${OM_I.speak}<span>${esc(omT("noAudioItem", miss))}<small>${esc(omT("noAudioItemSub"))}</small></span></button>` : ""]) +
    sec(omT("gList"), [omMenuItem("rename", OM_I.edit, omT("rename"), "", o.n),
      omMenuItem("kuva", omKuvaImg(o.k), omT("kuvaValitse"), "om-kuva-btn", omKuvaNimi(o.k)),
      omMenuItem("exp", OM_I.clock, omT("expItem") + "…", "", o.x ? omT("expOn", omExpDate(o.x)) : omT("expNone"))]) +
    `<div class="om-menu om-menu-danger">${omMenuItem("del", OM_I.trash, omT("del") + "…", "danger")}</div>` +
    `<div class="dialog-actions">${omBtn("close", omT("close"))}</div>`, "om-sheet");
  d.addEventListener("click", (e) => {
    const a = e.target.closest("[data-om-act]")?.dataset.omAct;
    if (!a) return;
    d.close();
    if (a === "add") omAddWords(uid);
    else if (a === "remove") omRemoveWords(uid);
    else if (a === "rename") omAskName(omT("rename"), o.n, omT("save"), (n) => { o.n = omUniqueName(n, o.u); omSave(); });
    else if (a === "kuva") omKuvaPick(o.k || 0, o.n, (k) => { const x = omByUid(uid); if (x) { x.k = k || undefined; omSave(); } });
    else if (a === "audio") omAudio(uid, { auto: true });
    else if (a === "share") omShare({ uid });
    else if (a === "send") omSendSatni(uid);
    else if (a === "noaudio") omNoAudioDialog(uid);
    else if (a === "exp") omExpDialog(uid);
    else if (a === "del") omDelete(uid);
  });
}

// Listan ladatut äänet, joita mikään muu lista ei käytä (käyttäjä 10.12.: listaa poistettaessa kysytään, poistetaanko ne):
// sanaäänet (satni-words) kaikilla kolmella kielellä ja saamen äänet (satni-tts) kaikilla kolmella äänellä
async function omListClips(uid) {
  const out = [];
  try {
    await omWordAudioLoad();
    const lists = omSanastot(), mine = lists.find((l) => l.uid === uid), rest = lists.filter((l) => l.uid !== uid);
    if (!mine) return out;
    const used = (l) => l.rows.flatMap((r) => [...["fi", "nb", "en"].map((k) => `${k}\u0000${om1(r[k]?.[0])}`), `sme\u0000${r.sme[0].w[0]}`]);
    const keep = new Set(rest.flatMap(used));
    const wc = await omCaches(), tc = typeof caches !== "undefined" ? await caches.open("satni-tts") : null;
    for (const key of new Set(used(mine))) {
      if (keep.has(key)) continue;
      const [k, t] = key.split("\u0000");
      if (k !== "sme") { const a = omWordAudio?.[k]?.[t]; if (a) out.push([wc, a[0].slice(3)]); continue; }
      if (tc) for (const v of new Set(Object.values(VOICES))) { const ck = `tts-cache/${v}/${encodeURIComponent(t)}`; if (await tc.match(ck)) out.push([tc, ck]); }
    }
  } catch (e) { /* ei välimuistia */ }
  return out;
}
function omDelete(uid) {
  const o = omByUid(uid);
  if (!o) return;
  const d = omDialog(`${mvIkRivi("trash", "r vahv-i")}<h2>${esc(omT("delQ", o.n))}</h2><p>${esc(omT("delBody"))}</p>` +
    `<label class="om-check om-del-audio" hidden><input type="checkbox"> <span></span></label><p class="om-note om-del-audio-note" hidden>${esc(omT("delAudioNote"))}</p>` +
    `<div class="dialog-actions">${omBtn("cancel", omT("cancel"))}${omBtn("yes", omT("delYes"), "danger-btn")}</div>`);
  let clips = [];
  omListClips(uid).then((c) => {
    clips = c;
    if (!c.length) return;
    const row = d.querySelector(".om-del-audio");
    row.querySelector("span").textContent = omT("delAudio", c.length); row.hidden = false; d.querySelector(".om-del-audio-note").hidden = false;
  });
  d.addEventListener("click", async (e) => {
    const a = e.target.closest("[data-om-act]")?.dataset.omAct;
    if (a === "cancel") d.close();
    if (a === "yes") {
      const drop = d.querySelector(".om-del-audio input")?.checked;
      d.close();
      if (drop && clips.length) { for (const [c, k] of clips) { try { await c.delete(k); } catch (err) { /* jo poistettu */ } } window.vpWordsDirty?.(); await omWordAudioLoad(true); if (typeof renderTtsStore === "function") renderTtsStore(); }
      omat = omAll().filter((x) => x.u !== uid);
      if (typeof sanastoAuki !== "undefined" && sanastoAuki === "oma-" + uid) sanastoAuki = null;
      omSave();
    }
  });
}

function omRemoveWords(uid) {
  const o = omByUid(uid);
  if (!o) return;
  const lang = omLang();
  const rows = omResolve(o);
  const d = omDialog(`<h2>${esc(omT("removeWords"))}</h2><div class="om-checks">` +
    rows.map((x, i) => `<label class="om-check"><input type="checkbox" data-i="${i}"><b lang="se">${esc(x.w.l)}</b><span>${esc(x[lang] || omFiFb(x.fi, lang))}</span></label>`).join("") +
    `</div><div class="dialog-actions">${omBtn("cancel", omT("cancel"))}${omBtn("ok", omT("removeSel"), "danger-btn")}</div>`);
  d.addEventListener("click", (e) => {
    const a = e.target.closest("[data-om-act]")?.dataset.omAct;
    if (a === "cancel") d.close();
    if (a === "ok") {
      const del = new Set([...d.querySelectorAll("input:checked")].map((c) => Number(c.dataset.i)));
      d.close();
      if (!del.size) return;
      o.w = o.w.filter((_, i) => !del.has(i));
      omSave();
      toast(omT("removed", del.size));
    }
  });
}

// Sanojen lisäys haulla (saame tai käyttöliittymän kieli)
function omSearch(q) {
  q = omClean(q);
  if (!q || typeof db === "undefined" || !db) return [];
  const col = omLang() === "nb" ? "nob_translation" : omLang() === "en" ? "eng_translation" : "finnish_translation";
  const sel = "SELECT sme_lemma, pos, finnish_translation, nob_translation, eng_translation FROM dictionary";
  try {
    const exact = all(`${sel} WHERE sme_lemma = ? COLLATE NOCASE LIMIT 5`, [q]);
    const pre = all(`${sel} WHERE sme_lemma LIKE ? ORDER BY length(sme_lemma), freq DESC LIMIT 12`, [q + "%"]);
    const tr = all(`${sel} WHERE (',' || replace(${col}, ', ', ',') || ',') LIKE ? ORDER BY freq DESC LIMIT 12`, ["%," + q + ",%"]);
    // Ilman saamen näppäimistöä kirjoitettu sana (puhelintesti 11.12.: cahppat ei löytänyt čáhppatia): kuten päähaussa,
    // saamen kirjainten vaihtoehdot (app.js: letterVariants), paloina vanhan SQLiten muuttujarajan vuoksi
    const fx = [];
    if (!exact.length && typeof letterVariants === "function") {
      const vs = letterVariants(q.toLowerCase()).slice(0, 1024);
      for (let i = 0; i < vs.length && fx.length < 10; i += 200) {
        const ch = vs.slice(i, i + 200);
        fx.push(...all(`${sel} WHERE sme_lemma IN (${ch.map(() => "?").join(",")}) ORDER BY freq DESC LIMIT 10`, ch));
      }
    }
    const seen = new Set();
    return [...exact, ...fx, ...tr, ...pre].filter((r) => { const k = r.sme_lemma + "|" + r.pos; if (seen.has(k)) return false; seen.add(k); return true; }).slice(0, 20);
  } catch (e) { return []; }
}
function omAddWords(uid) {
  const o = omByUid(uid);
  if (!o) return;
  const lang = omLang();
  const d = omDialog(`<h2>${esc(omT("addWords"))}</h2><p class="om-sub">${esc(o.n)} · <span class="om-count">${esc(omT("words", o.w.length))}</span></p>` +
    `<input type="search" class="om-q" aria-label="${esc(omT("search"))}" placeholder="${esc(omT("search"))}" autocomplete="off" autocapitalize="off" spellcheck="false" lang="se">` +
    `<div class="om-hits" aria-live="polite"></div><div class="dialog-actions">${omBtn("close", omT("close"), "primary")}</div>`, "om-add");
  const inp = d.querySelector(".om-q"), box = d.querySelector(".om-hits");
  let hits = [];
  const draw = () => {
    const have = new Set(o.w.map(omKey));
    box.innerHTML = hits.map((r, i) => { const on = have.has(r.sme_lemma + "|" + (r.pos || "")); const tr = omTr(lang === "nb" ? r.nob_translation : lang === "en" ? r.eng_translation : r.finnish_translation) || omFiFb(omTr(r.finnish_translation), lang);
      return `<button type="button" class="om-hit${on ? " on" : ""}" data-i="${i}" ${on ? 'aria-disabled="true"' : ""}><b lang="se">${esc(r.sme_lemma)}</b><span>${esc(tr)}</span><em>${on ? esc(omT("already")) : OM_I.plus}</em></button>`; }).join("");
  };
  let tm = null;
  inp.addEventListener("input", () => { clearTimeout(tm); tm = setTimeout(() => { hits = omSearch(inp.value); draw(); }, 180); });
  d.addEventListener("click", (e) => {
    if (e.target.closest("[data-om-act='close']")) { d.close(); return; }
    const h = e.target.closest(".om-hit");
    if (!h || h.classList.contains("on")) return;
    const r = hits[Number(h.dataset.i)];
    if (o.w.length >= OM_MAX_WORDS) { toast(omT("full")); return; }
    if (omPush(o, omFromRow(r))) { omSave(); d.querySelector(".om-count").textContent = omT("words", o.w.length); draw(); }
  });
  setTimeout(() => inp.focus(), 50);
}

// Lisää listaan: sanakortti, sanaston kupla, hakutuloksen pitkä painallus
function omPick(word) {
  if (!word || !word.l) return;
  const lists = omAll();
  // Ei vielä listoja: suoraan nimen kysyminen, ei kahta ikkunaa peräkkäin (verkkotesti 18.12.)
  if (!lists.length) {
    omAskName(omT("addToQ", word.l), "", omT("createAdd"), (name, k) => { const o = omCreate(name, [word], k); if (o) toast(omT("added", word.l, o.n)); }, `<p class="om-note">${esc(omT("noLists"))}</p>`, true);
    return;
  }
  const d = omDialog(`<h2>${esc(omT("addToQ", word.l))}</h2>` + (lists.length ? `<div class="om-menu om-pick">` + lists.map((o) => {
    const on = o.w.some((x) => omKey(x) === omKey(word));
    return `<button type="button" class="om-mi${on ? " on" : ""}" data-u="${esc(o.u)}">${omKuvaImg(o.k)}<span>${esc(o.n)}<small>${esc(on ? omT("already") : omT("words", o.w.length))}</small></span></button>`;
  }).join("") + `</div>` : `<p>${esc(omT("noLists"))}</p>`) +
    `<div class="dialog-actions">${omBtn("cancel", omT("cancel"))}${omBtn("new", "+ " + omT("newList"), lists.length ? "" : "primary")}</div>`);
  d.addEventListener("click", (e) => {
    if (e.target.closest("[data-om-act='cancel']")) { d.close(); return; }
    if (e.target.closest("[data-om-act='new']")) {
      d.close();
      omAskName(omT("newList"), "", omT("createAdd"), (name, k) => { const o = omCreate(name, [word], k); if (o) toast(omT("added", word.l, o.n)); }, "", true);
      return;
    }
    const b = e.target.closest("[data-u]");
    if (!b || b.classList.contains("on")) return;
    const o = omByUid(b.dataset.u);
    d.close();
    if (!o) return;
    if (o.w.length >= OM_MAX_WORDS) { toast(omT("full")); return; }
    if (omPush(o, word)) { omSave(); toast(omT("added", word.l, o.n)); }
  });
}
window.omPick = omPick;
function omPickById(id) {
  try { const r = all("SELECT sme_lemma, pos, finnish_translation, nob_translation, eng_translation FROM dictionary WHERE id = ?", [Number(id)])[0]; if (r) omPick(omFromRow(r)); } catch (e) { /* ei tietokantaa */ }
}

window.omPickById = omPickById;  // kuvan sanapaneelin Tallenna

// --- Äänet laitteelle: valmiit äänet ovat sovelluksessa; muut haetaan Divvunista (ttsBlob tallentaa välimuistiin) ---
// Listan äänet (käyttäjä 10.12.): yksi Lataa äänet -painike hakee heti sekä saamenkieliset (Divvun, valittu ääni) että
// käyttöliittymän kielen sanaäänet (GitHub), kummallekin oma edistymispalkki, lopuksi "Ladattu!". Tuonnin jälkeen
// lista avautuu latauksen jälkeen (openAfter).
async function omTtsHave(voice, text) {
  if (typeof IS_DESKTOP !== "undefined" && IS_DESKTOP) return false;
  try { return !!(await (await caches.open("satni-tts")).match(`tts-cache/${voice}/${encodeURIComponent(text)}`)); } catch (e) { return false; }
}
const omUiLocal = (lang) => { try { return (devVoiceMain() || localStorage.getItem("satni-uivoice-local") === "1") && dvCan(lang); } catch (e) { return false; } };
// Tila: { sme: { total, need[] }, ui: { lang, total, need[] (ladattavissa), none[] (ei ääntä olemassa) } }
async function omVoiceStatus(o, remote) {
  omAudioMaps(); if (omAudioLoading) await omAudioLoading;
  if (typeof sayIndexReady === "function") { try { await sayIndexReady(); } catch (e) { /* ei hakemistoa */ } }
  if (remote) await omRemoteFetch(); else if (!omRemoteAudio) await omWordAudioLoad();
  const idx = (typeof sayIndex !== "undefined" && sayIndex) || {}, voice = VOICES[settings.voice] || "biret";
  const smeW = [...new Set(o.w.map((w) => w.l))], smeNeed = [];
  for (const w of smeW) if (idx.biret?.[w] == null && !(await omTtsHave(voice, w))) smeNeed.push(w);
  const lang = omLang(), l = omSanastot().find((x) => x.id === omId(o));
  const texts = [...new Set((l?.rows || []).map((r) => om1(r[lang]?.[0])).filter(Boolean))];
  const miss = texts.filter((t) => !omHA(lang, t) && !omWordAudio?.[lang]?.[t]);
  // Laitteen ääni latauksen sijaan (käyttäjä 10.12.): puuttuvat sanat puhuu puhelimen tai tietokoneen ääni
  if (omUiLocal(lang)) return { voice, sme: { total: smeW.length, need: smeNeed }, ui: { lang, total: texts.length, need: [], none: [], local: miss.length } };
  return { voice, sme: { total: smeW.length, need: smeNeed }, ui: { lang, total: texts.length, need: miss.filter((t) => omRemoteAudio?.[lang]?.[t]), none: miss.filter((t) => !omRemoteAudio?.[lang]?.[t]) } };
}
const omBar = (k, label) => `<div class="om-bar-row" data-bar="${k}"><div class="om-bar-h"><span>${esc(label)}</span><span class="om-bar-n"></span></div><div class="progress om-bar"><div></div></div></div>`;
function omSetBar(d, k, done, total, extra = "") {
  const r = d.querySelector(`[data-bar="${k}"]`);
  if (!r) return;
  r.classList.toggle("om-bar-done", done >= total);
  r.querySelector(".om-bar-n").textContent = (done >= total ? "✓ " : "") + `${done} / ${total}` + extra;
  r.querySelector(".om-bar > div").style.width = `${total ? Math.round(100 * done / total) : 100}%`;
}
async function omAudio(uid, opts = {}) {
  const o = omByUid(uid);
  if (!o) return;
  const lang = omLang();
  const d = omDialog(`<h2>${esc(omT("audioTitle"))}</h2><p class="om-sub">${esc(o.n)} · ${esc(omT("words", o.w.length))}</p>` +
    omBar("sme", omT("barSme", settings.voice)) + omBar("ui", omT("barUi")) +
    (dvCan(lang) && !devVoiceMain() ? `<label class="om-local"><input type="checkbox" class="om-local-cb"${omUiLocal(lang) ? " checked" : ""}> <span>${esc(omT("uiLocal"))}</span></label>` : "") +
    `<p class="om-note om-prog" aria-live="polite">${esc(omT("wordsChecking"))}</p>` +
    `<div class="dialog-actions">${omBtn("close", omT(opts.openAfter ? "later" : "close"))}${omBtn("go", omT("audio"), "primary")}</div>`, "om-audio");
  const go = d.querySelector("[data-om-act=go]"), note = d.querySelector(".om-prog");
  go.disabled = true;
  let busy = null, st = null, finished = false;
  const done = () => { if (opts.openAfter) omOpenList(omId(o)); };
  // GitHubista puuttuvat sanat: Pyydä äänitteet (sähköposti), vain tarkistuksen jälkeen
  const omAskBtn = () => {
    if (!st?.ui.none.length || d.querySelector("[data-om-act=ask]")) return;
    d.querySelector(".dialog-actions").insertAdjacentHTML("afterbegin", omBtn("ask", omT("askN", st.ui.none.length)));
  };
  d.addEventListener("close", () => { busy?.abort(); done(); });
  // Ennen latausta yhteenveto ilman palkkeja (käyttäjä 10.12.: 13/14 näytti keskeytyneeltä lataukselta); palkit vasta latauksessa
  d.classList.add("om-pre");
  const pre = () => {
    const sn = st.sme.need.length, un = st.ui.need.length, na = st.ui.none.length;
    d.querySelector('[data-bar="sme"] .om-bar-n').textContent = sn ? omT("missN", sn) : "✓ " + omT("allHere");
    d.querySelector('[data-bar="ui"] .om-bar-n').textContent = st.ui.local ? omT("uiLocalN", st.ui.local)
      : [un ? omT("dlN", un) : "✓ " + omT("allHere"), na ? omT("naN", na) : ""].filter(Boolean).join(" · ");
    go.textContent = omT("dlMissing", sn + un);
  };
  const show = () => {
    if (d.classList.contains("om-pre")) { pre(); return; }
    omSetBar(d, "sme", st.sme.total - st.sme.need.length, st.sme.total);
    // Ääntä ei ole saatavilla -sanat eivät kuulu palkkiin (käyttäjä 10.12.: 12/14 näytti jumittuneelta)
    const na = st.ui.none.length;
    omSetBar(d, "ui", st.ui.total - st.ui.need.length - na, st.ui.total - na, na ? " · " + omT("naN", na) : "");
    if (st.ui.local) d.querySelector('[data-bar="ui"] .om-bar-n').textContent = omT("uiLocalN", st.ui.local);
  };
  const run = async () => {
    if (busy) return;
    busy = new AbortController(); go.disabled = true;
    d.classList.remove("om-pre"); show();
    const sig = busy.signal;
    // Suomi (tai norja/englanti) GitHubista ja saame Divvunilta rinnakkain; Divvun rauhallisella tahdilla
    const smeTotal = st.sme.total, smeBase = smeTotal - st.sme.need.length, na = st.ui.none.length, uiTotal = st.ui.total - na, uiBase = uiTotal - st.ui.need.length;
    const naTxt = na ? " · " + omT("naN", na) : "";
    let smeOk = 0, smeFail = 0, uiR = { ok: 0, fail: 0 };
    const sme = (async () => {
      // Verkko poissa (sovellustesti dev.125, B1: 450 sanaa jäi "Ladataan…"-tilaan ~23 min): lopetus heti offline-tilassa tai
      // 3 peräkkäisen epäonnistuneen sanan jälkeen; jäljelle jääneet lasketaan epäonnistuneiksi, kuten omWordsDownloadissa
      let streak = 0;
      const need = st.sme.need;
      for (let j = 0; j < need.length; j++) {
        const w = need[j];
        if (sig.aborted) return;
        if (navigator.onLine === false || streak >= 3) { smeFail += need.length - j; break; }
        const cached = await omTtsHave(st.voice, w);
        // Divvunin palvelu vastaa joskus virheellä (Nothing 10.12.: 1/2, heti perään onnistui): yksi uusi yritys
        let b = null;
        // Divvunin pyyntöjen väli: selaimesta 4,5 s. Palvelun nopeusraja (429, Retry-After 2) laskee myös selaimen
        // CORS-esikyselyn (OPTIONS ennen jokaista POSTia, max-age 0), joten yksi sana = kaksi pyyntöä. Mitattu Nothing
        // 10.12.: 3,8 s:n välillä 2/6 onnistui, 4,5 s:n välillä 5/5. (curl ilman esikyselyä pärjää 2 s:lla.)
        for (let k = 0; k < 2 && !b && !sig.aborted; k++) {
          try { b = await ttsBlob(w, sig, settings.voice); } catch (err) { b = null; }
          if (!b && k === 0 && !cached && navigator.onLine !== false) await new Promise((r) => setTimeout(r, 6000));
        }
        if (b) { smeOk++; streak = 0; } else { smeFail++; streak++; }
        omSetBar(d, "sme", smeBase + smeOk, smeTotal);
        if (!cached && navigator.onLine !== false) await new Promise((r) => setTimeout(r, 4500));
      }
    })();
    const ui = st.ui.need.length ? omWordsDownload(st.ui.need, lang, sig, (i) => omSetBar(d, "ui", uiBase + i, uiTotal, window.audHoldTxt?.() ? " · " + window.audHoldTxt() : naTxt)).then((r) => { uiR = r; }) : Promise.resolve();
    note.textContent = omT("loadingBoth");
    await Promise.all([sme, ui]);
    if (sig.aborted) return;
    busy = null; finished = true;
    const fail = smeFail + uiR.fail;
    note.textContent = fail ? omT("audioFail", fail) : omT("loadedAll") + (st.ui.none.length ? " " + omT("uiNone", st.ui.none.length) : "");
    omCache = null; omSync(); omSyncHarj(); omVoiceLine();
    // Painikkeen määrä päivittyy (Windows-testi beta.8: "Lataa puuttuvat (19)" laski jo ladatut suomen sanat)
    if (fail) { go.disabled = false; finished = false; st = await omVoiceStatus(o, false); show(); go.textContent = omT("dlMissing", st.sme.need.length + st.ui.need.length); return; }
    go.hidden = true;
    omAskBtn();
    d.querySelector("[data-om-act=close]").textContent = omT(opts.openAfter ? "openList" : "close");
    if (opts.openAfter) setTimeout(() => { if (d.open) d.close(); }, 1400);
  };
  d.querySelector(".om-local-cb")?.addEventListener("change", async (e) => {
    try { localStorage.setItem("satni-uivoice-local", e.target.checked ? "1" : "0"); } catch (err) { /* ei tallennusta */ }
    if (busy) return;
    st = await omVoiceStatus(o, false); show(); omVoiceLine();
    const n = st.sme.need.length + st.ui.need.length;
    go.hidden = !n; go.disabled = !n;
    note.textContent = n ? omT("toLoad", n, st.sme.need.length * 40 + st.ui.need.length * 5) : omT("voiceAll");
  });
  d.addEventListener("click", (e) => {
    const a = e.target.closest("[data-om-act]")?.dataset.omAct;
    if (a === "close") d.close();
    if (a === "go") run();
    if (a === "ask") omAskAudio(uid);
  });
  st = await omVoiceStatus(o, navigator.onLine !== false);
  if (!d.open) return;
  show();
  const n = st.sme.need.length + st.ui.need.length;
  if (!n) {
    // Mitään ei ladattu: ei "Ladattu!" vaan tieto, että äänet olivat jo laitteella (puhelintesti 10.12.)
    note.textContent = omT("allThere") + (st.ui.none.length ? " " + omT("uiNone", st.ui.none.length) : ""); go.hidden = true; finished = true; omAskBtn();
    if (opts.openAfter) { d.querySelector("[data-om-act=close]").textContent = omT("openList"); setTimeout(() => { if (d.open) d.close(); }, 1400); }
    return;
  }
  if (navigator.onLine === false) { note.textContent = omT("wordsOffline"); return; }
  note.textContent = omT("toLoad", n, st.sme.need.length * 40 + st.ui.need.length * 5);
  go.disabled = false;
  if (opts.auto) run();
}
// Listan yläreunan äänirivi (käyttäjä 10.12.): montako sanaa ilman ääntä laitteella, Lataa äänet; sanat merkitään
async function omVoiceLine() {
  const el = document.querySelector("#sanasto-body .om-voice-line");
  if (!el) return;
  const o = omById(el.dataset.list);
  if (!o || !o.w.length) { el.hidden = true; return; }
  const st = await omVoiceStatus(o, false);
  // Rivi ei käy verkossa (sovellus on ensisijaisesti ilman verkkoa, käyttäjä 10.12.): GitHubin luettelo on laitteella vasta
  // ensimmäisen latauksen jälkeen. Ilman sitä kokoa ei tiedetä; Lataa hakee luettelon ja puuttuvat äänet samalla napautuksella.
  const checked = !!omRemoteAudio;
  if (!checked) { st.ui.need = st.ui.need.concat(st.ui.none); st.ui.none = []; }
  const smeMiss = new Set(st.sme.need), uiMiss = new Set([...st.ui.need, ...st.ui.none]), n = st.sme.need.length + st.ui.need.length;
  let sanat = 0;  // sanat (rivit), joilta puuttuu ladattavissa oleva ääni
  const lad = new Set(st.ui.need);
  for (const sw of document.querySelectorAll("#sanasto-body .sanasto-row")) {
    const say = sw.querySelector(".sw")?.dataset.say, ui = om1(sw.querySelector(".sg-ui")?.textContent || "");
    if (say && smeMiss.has(say) || ui && lad.has(ui)) sanat++;
    sw.classList.toggle("om-nv-sme", !!say && smeMiss.has(say));
    sw.classList.toggle("om-nv-ui", !!ui && uiMiss.has(ui));
  }
  el.hidden = false;
  const ask = st.ui.none.length ? omBtn("ask", omT("askN", st.ui.none.length), "om-vl-btn") : "";
  el.innerHTML = n ? `<span>${esc(omT("voiceMiss", sanat || n))}</span><span class="om-vl-acts">${ask}${omBtn("audio", checked || !st.ui.need.length ? laT("load", vpFmt(st.sme.need.length * 40e3 + st.ui.need.length * 5e3)) : vpT("load"), "primary om-vl-btn")}</span>`
    : `<span>${esc(omT("voiceAll"))}${st.ui.none.length ? " " + esc(omT("uiNone", st.ui.none.length)) : ""}</span>${ask}`;
}
window.omVoiceLine = omVoiceLine;

// --- Jakaminen ---
// Linkin muoto: #/lista/1.<base64url(deflate-raw(nimi\nperusmuoto\tsanaluokka\n…))>; "0." pakkaamaton varatapa
const omB64 = (bytes) => { let s = ""; for (let i = 0; i < bytes.length; i += 0x8000) s += String.fromCharCode(...bytes.subarray(i, i + 0x8000)); return btoa(s).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, ""); };
const omUnB64 = (s) => { const b = atob(s.replace(/-/g, "+").replace(/_/g, "/") + "===".slice((s.length + 3) % 4)); return Uint8Array.from(b, (c) => c.charCodeAt(0)); };
async function omPipe(bytes, stream) { return new Uint8Array(await new Response(new Blob([bytes]).stream().pipeThrough(stream)).arrayBuffer()); }
// Ensimmäisellä rivillä nimi ja sanamäärä: viestissä katkennut linkki ei tuo puolikasta listaa; kolmantena listan kuvan
// numero, jos kuva on valittu (versiot ennen 1.7.0-beta.9:ää ohittavat sen)
const omPlain = (name, words, k) => [`${omClean(name)}\t${words.length}${omKuvaNro(k) ? "\t" + k : ""}`, ...words.map((w) => { const h = omHomHint(w); return `${w.l}\t${w.p || ""}${h ? "\t" + omClean(h) : ""}`; })].join("\n");
async function omEncode(name, words, k = 0) {
  const raw = new TextEncoder().encode(omPlain(name, words, k));
  if (typeof CompressionStream === "function") { try { return "1." + omB64(await omPipe(raw, new CompressionStream("deflate-raw"))); } catch (e) { /* varatapa */ } }
  return "0." + omB64(raw);
}
// Purku paloina ja katkaisu rajalla: pieni linkki voi purkautua gigatavuiksi (turvatesti 10.12.: 1,4 Mt:n linkki -> 2,4 Gt muistia)
const OM_CODE_MAX = 200000;
async function omInflate(bytes, max) {
  const rd = new Blob([bytes]).stream().pipeThrough(new DecompressionStream("deflate-raw")).getReader(), parts = [];
  let n = 0;
  for (;;) {
    const { done, value } = await rd.read();
    if (done) break;
    n += value.length;
    if (n > max) { try { await rd.cancel(); } catch (e) { /* jo suljettu */ } throw new Error("size"); }
    parts.push(value);
  }
  const out = new Uint8Array(n); let o = 0;
  for (const p of parts) { out.set(p, o); o += p.length; }
  return out;
}
async function omDecode(code) {
  const m = String(code).match(/^([01])\.([A-Za-z0-9_-]+)$/);
  if (!m || m[2].length > 400000) throw new Error("format");
  let bytes = omUnB64(m[2]);
  if (m[1] === "1") {
    if (typeof DecompressionStream !== "function") throw new Error("deflate");
    bytes = await omInflate(bytes, OM_CODE_MAX);
  }
  if (bytes.length > OM_CODE_MAX) throw new Error("size");
  const [head, ...lines] = new TextDecoder("utf-8", { fatal: true }).decode(bytes).split("\n");
  const [name, count, kuva] = head.split("\t");
  const words = lines.map((x) => { const [l, p, h] = x.split("\t"); return { l: omClean(l).slice(0, 120), p: omClean(p).slice(0, 40), ...(h ? { h: omClean(h).slice(0, 80) } : {}) }; }).filter((w) => w.l);
  if (count !== undefined && Number(count) !== words.length) throw new Error("truncated");
  return { n: omClean(name).slice(0, OM_NAME_MAX), w: words.slice(0, OM_MAX_WORDS), k: /^\d{1,4}$/.test(kuva || "") ? omKuvaNro(Number(kuva)) : 0 };
}
// Jaettava osoite: julkaistu verkkosovellus; DEV- ja BETA-palvelimella oma osoite (testattavissa ennen julkaisua)
// BETA- ja DEV-sovellukset (Android, työpöytä) jakavat julkisen BETA-verkon osoitteen: vakaassa verkkoversiossa ei vielä
// ole kaikkia jaettavia harjoituksia (käyttäjä 10.12.: opettajat testaavat satni-beta.somby.fi:ssä)
// Sisäisen DEV-palvelimen nimi ei ole koodissa (yötesti 11.12.): DEV-sovellus kertoo sen itse (SatniApp.devUrl,
// koonnin aikainen asetus), muuten DEV jakaa julkisen BETA-verkon osoitteen.
const OM_BETA_URL = "https://satni-beta.somby.fi/";
function omDevUrl() {
  try { const u = window.SatniApp && SatniApp.devUrl && SatniApp.devUrl(); if (u && /^https:\/\/[a-z0-9.-]+\/$/.test(u)) return u; } catch (e) {}
  return OM_BETA_URL;
}
function omBaseUrl() {
  if (location.protocol === "https:" && !IS_ANDROID && /satni-(dev|beta)\./.test(location.hostname)) return location.origin + location.pathname;
  // Sovellukset (Android, työpöytä): DEV jakaa sisäisen DEV-verkon osoitteen, jos koonti sen antoi (vain kotiverkon testeihin),
  // BETA julkisen beta-sivun
  const ch = typeof channelTag === "function" ? channelTag(window.SATNI_VERSION) : "";
  if (ch === "DEV") return omDevUrl();
  if (ch === "BETA") return OM_BETA_URL;
  return PUBLIC_APP_URL;
}
// Harjoituksen ja pelin asetukset linkissä: "~" + base64url(JSON) (lyhyt, ei erikoismerkkejä osoitteessa)
const omCfgEnc = (o) => "~" + omB64(new TextEncoder().encode(JSON.stringify(o)));
function omCfgDec(s) {
  try {
    const o = JSON.parse(new TextDecoder().decode(omUnB64(s.slice(1))));
    return o && typeof o === "object" && !Array.isArray(o) ? o : null;
  } catch (e) { return null; }
}
window.omCfgEnc = omCfgEnc;
// Pelin ja harjoituksen jako (minipeli.js, harjoitus.js)
// Oma lista pelin tai harjoituksen linkissä (käyttäjä 10.12.: jaettu peli omalla listalla ei toiminut toisella laitteella,
// koska linkissä oli vain listan tunniste). Listan sanat mukaan samana koodina kuin listan linkissä:
// peli <tila>~...~L<koodi>, harjoitus { u: { oma-...: koodi } }
async function omEmbedLists(kind, id) {
  try {
    if (kind === "peli") {
      const [mode, ...opt] = String(id).split("~");
      const o = mode.startsWith("oma-") ? omByUid(mode.slice(4)) : null;
      return o && o.w.length ? [mode, ...opt.filter((x) => !x.startsWith("L")), "L" + await omEncode(o.n, o.w, o.k)].join("~") : id;
    }
    if (kind === "harjoittele" && String(id).startsWith("~")) {
      const c = omCfgDec(id), u = {};
      if (!c || !Array.isArray(c.l)) return id;
      for (const l of c.l) { const o = String(l).startsWith("oma-") ? omByUid(l.slice(4)) : null; if (o && o.w.length) u[l] = await omEncode(o.n, o.w, o.k); }
      return Object.keys(u).length ? omCfgEnc({ ...c, u }) : id;
    }
  } catch (e) { /* ilman listaa */ }
  return id;
}
window.omShareBuiltin = async (kind, id, title, head) => omShare({ kind, id: await omEmbedLists(kind, id), title, head, raw: true });
// Linkin oma lista tälle laitteelle: sama tunniste tai samat sanat jo tallessa -> se; muuten tallennusikkuna.
// Palauttaa listan tunnisteen (oma-...) tai null (peruttu tai rikkinäinen koodi).
async function omEnsureList(id, code, kind = "") {
  if (!String(id).startsWith("oma-") || omByUid(id.slice(4))) return id;
  if (typeof code !== "string") return null;
  let data;
  try { data = await omDecode(code); } catch (e) { toast(omT("badLink")); return null; }
  return new Promise((res) => omReceive(data, res, () => res(null), kind));
}
window.omT = omT;
const omListHash = (code) => "#/lista/" + code;
// Valmiin listan, harjoituksen tai pelin linkki (jäädytetty tunniste)
const omBuiltinLink = (kind, id) => omBaseUrl() + `#/${kind}/${encodeURIComponent(id)}`;

// Teksti oppilaiden asiakirjaan: nimi, sanaparit ja linkki
function omAsText(name, rows, link) {
  const lang = omLang();
  return `${name} (${omT("words", rows.length)})\n` + rows.map((x) => `${x.w.l} – ${x[lang] || omFiFb(x.fi, lang)}`.replace(/ – $/, "")).join("\n") + (link ? `\n\n${omT("openIn")}: ${link}` : "");
}
const omFileJson = (o, rows) => JSON.stringify({ satni: "lista", v: 1, n: o.n, k: o.k || undefined, w: rows.map((x) => ({ l: x.w.l, p: x.w.p, fi: x.fi || undefined, nb: x.nb || undefined, en: x.en || undefined })) }, null, 1);
const omFileName = (n) => (omClean(n).replace(/[\\/:*?"<>|]+/g, "").replace(/\s+/g, "-").slice(0, 40) || "lista") + ".satni";
// Tyyppi octet-stream: application/json sai Androidin Firefoxin lisäämään nimeen .json (käyttäjä 10.12.: .satnibackup(2).json)
// Työpöytä: ilmoitus, kun Tallenna nimellä -ikkuna on tallentanut tiedoston (Windows-kierros 18.12.: listan tiedosto ja
// QR-kuva ilman ilmoitusta, varmuuskopio ja äänitiedosto ilmoittivat). Varmuuskopio asettaa oman odottajansa itse.
function omSavedToast(name) {
  if (typeof IS_DESKTOP === "undefined" || !IS_DESKTOP || typeof bkDlWait === "undefined" || bkDlWait[name]) return;
  bkDlWait[name] = (ok) => { if (ok && typeof toast === "function") toast(omT("fileSaved")); };
}
function omDownload(name, text, type = "application/octet-stream") {
  // Android: tiedosto jakovalikkoon (MainActivity.shareFile); muuten selaimen lataus
  if (window.SatniApp && typeof window.SatniApp.shareFile === "function") { try { if (window.SatniApp.shareFile(name, text)) return; } catch (e) { /* lataus */ } }
  omSavedToast(name);
  const url = URL.createObjectURL(new Blob([text], { type }));
  const a = document.createElement("a");
  a.href = url; a.download = name; document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 4000);
}
function omSendText(text) {
  if (window.SatniApp && typeof window.SatniApp.shareText === "function") { try { if (window.SatniApp.shareText(text)) return true; } catch (e) { /* ei jakoa */ } }
  if (navigator.share && !IS_DESKTOP) { navigator.share({ text }).catch(() => {}); return true; }
  return false;
}
// QR-kortti (qr.js): sama kuva jakoikkunassa, isona ja tallennettuna; null = linkki ei mahdu koodiin
const omQrCard = (link, title, n, pic) => (typeof satniQrCard === "function" ? satniQrCard(link, title, n ? `Sátni FST · ${omT("words", n)}` : "Sátni FST", pic) : null);
// Kortin kuva valmiiksi ladattuna ennen piirtoa. Haetaan blobina: muuten canvas lukittuisi joissakin sovelluksissa eikä
// kuvaa voisi tallentaa. Ei kuvaa tai haku ei onnistu 2 sekunnissa: null (kortissa aurinko)
function omQrPic(file) {
  if (!file) return null;
  const load = fetch(`kuvat/osiot/${file}.webp`).then((r) => (r.ok ? r.blob() : Promise.reject(new Error("kuva")))).then((b) => new Promise((ok, fail) => {
    const i = new Image(), u = URL.createObjectURL(b);
    i.onload = () => { ok(i); setTimeout(() => URL.revokeObjectURL(u), 5000); }; i.onerror = () => { URL.revokeObjectURL(u); fail(new Error("kuva")); }; i.src = u;
  })).catch(() => null);
  return Promise.race([load, new Promise((ok) => setTimeout(() => ok(null), 2000))]);
}
// Jaettavan kohteen kuva: oman listan valittu kuva, muuten aiheen kuva (harjoituksesta ensimmäinen aihe); "" = ei kuvaa
function omShareKuva(target) {
  const one = (id) => { const o = omById(id); return o ? (OM_KUVAT[o.k] && o.k ? omKuvaFile(o.k) : "") : AIHE_KUVAT[id] || ""; };
  if (target.uid) return one("oma-" + target.uid);
  const id = String(target.id);
  if (target.kind === "peli") { const m = id.split("~")[0]; return typeof peliIsPic === "function" && peliIsPic(m) ? PELI_PIC_ICO[m] || "kuvat" : one(m); }
  if (target.kind === "harjoittele" && id.startsWith("~")) { const l = omCfgDec(id)?.l; return Array.isArray(l) && l.length ? one(String(l[0])) || AIHE_KUVAT[harjBase(String(l[0]))] || "" : ""; }
  return one(id);
}

// Jako-ikkuna: oma lista ({ uid }) tai valmis lista/harjoitus/peli ({ kind, id, title })
// Valmis lista omaksi listaksi muokattavaksi (UI-viritys 09.12.): listan omat, käsin tarkistetut käännökset; sanaluokka sanakirjasta
function omBuiltinWords(listId) {
  const l = sanastoLists().find((x) => x.id === listId);
  const words = [], seen = new Set();
  if (!l) return words;
  for (const r of l.rows || []) for (const s of r.sme || []) {
    if (!s || s.id == null || !s.w?.[0]) continue;
    let pos = "", lemma = "";
    try { ({ pos = "", sme_lemma: lemma = "" } = all("SELECT pos, sme_lemma FROM dictionary WHERE id = ?", [Number(s.id)])[0] || {}); } catch (e) { /* ei tietokantaa */ }
    // Vain perusmuotorivit: taivutettu muoto tai lauseke (juovlaruohta, fuolkkit, fiidnát gárvodan) ei löytyisi omasta listasta
    if (!lemma || lemma !== s.w[0]) continue;
    const w = { l: s.w[0], p: pos, fi: omTr(s.fi || r.fi?.[0] || ""), nb: omTr(s.nb || r.nb?.[0] || ""), en: omTr(s.en || r.en?.[0] || "") };
    if (seen.has(omKey(w))) continue;
    seen.add(omKey(w)); words.push(w);
  }
  return words;
}
function omCopyBuiltin(listId, title) {
  const words = omBuiltinWords(listId);
  if (!words.length) return;
  const o = omCreate(title, words.slice(0, OM_MAX_WORDS), OM_KUVAT.findIndex((x) => x[0] === AIHE_KUVAT[listId]));
  if (!o) return;
  toast(omT("copiedOwn", o.n, o.w.length));
  omOpenList(omId(o));
}
async function omShare(target) {
  let link, text, rows = null, o = null, title;
  if (target.uid) {
    o = omByUid(target.uid);
    if (!o || !o.w.length) return;
    rows = omResolve(o);
    title = o.n;
    link = omBaseUrl() + omListHash(await omEncode(o.n, o.w, o.k));
    text = omAsText(o.n, rows, link);
  } else {
    title = target.title;
    link = omBaseUrl() + `#/${target.kind}/${target.raw ? target.id : encodeURIComponent(target.id)}`;
    text = `${title}\n${omT("openIn")}: ${link}`;
  }
  const long = rows && (rows.length > OM_FILE_WORDS || link.length > OM_LINK_MAX);
  const qr = omQrCard(link, title, rows?.length, await omQrPic(omShareKuva(target)));
  const d = omDialog(`<h2>${esc(target.head || omT("shareTitle"))}</h2><p class="om-sub"><b>${esc(title)}</b>${rows ? " · " + esc(omT("words", rows.length)) : ""}</p>` +
    (long ? `<p class="om-warn">${esc(omT("fileFirst"))}</p>` : "") +
    (long ? `<div class="om-share-grid">${omMenuItem("file", OM_I.file, omT("file"), "big")}</div>` : "") +
    (qr ? `<div class="om-qr" data-om-act="qrbig" role="button" aria-label="${esc(omT("qrBig"))}"></div>` : `<p class="om-sub">${esc(omT("qrTooLong"))}</p>`) +
    `<div class="om-link"><span class="om-link-lab">${esc(omT("shareLink"))}</span><input type="text" readonly value="${esc(link)}" class="om-link-in" aria-label="${esc(omT("shareLink"))}"></div>` +
    `<div class="om-share-grid">` + omMenuItem("copy", OM_I.copy, omT("copyLink")) + omMenuItem("send", OM_I.share, omT("sendLink")) +
    (rows ? omMenuItem("text", OM_I.copy, omT("copyText")) : "") + (qr ? omMenuItem("qrsave", OM_I.qr, omT("qrSave")) : "") +
    (rows && !long ? omMenuItem("file", OM_I.file, omT("file")) : "") +
    // Luvut, kellonajat, tervehdykset, leat, omistus: rivit ovat muotoja tai lausekkeita, ei kopioitavaa
    (target.kind === "sanasto" && omBuiltinWords(target.id).length ? omMenuItem("copyown", OM_I.addList || OM_I.plus, omT("copyOwn"), "", omT("words", omBuiltinWords(target.id).length)) : "") + `</div>` +
    `<p class="om-note">${esc(omT(target.kind && target.kind !== "lista" ? "shareNoteSel" : "shareNote"))}</p><div class="dialog-actions">${omBtn("close", omT("close"), "primary")}</div>`, "om-share");
  if (qr) d.querySelector(".om-qr").append(qr);
  d.querySelector(".om-link-in").addEventListener("focus", (e) => e.target.select());
  d.addEventListener("click", async (e) => {
    const a = e.target.closest("[data-om-act]")?.dataset.omAct;
    if (!a) return;
    if (a === "close") d.close();
    else if (a === "copy") { await copyText(link); toast(omT("copied")); }
    else if (a === "text") { await copyText(text); toast(omT("copied")); }
    else if (a === "send") { if (!omSendText(text)) { await copyText(text); toast(omT("copied")); } }
    else if (a === "file") omDownload(omFileName(o.n), omFileJson(o, rows));
    else if (a === "copyown") { d.close(); omCopyBuiltin(target.id, title); }
    else if (a === "qrsave") ((b, c) => {
      if (window.SatniApp && typeof window.SatniApp.shareImage === "function") {
        try { if (window.SatniApp.shareImage(c.toDataURL("image/png").split(",")[1], title)) return; } catch (err) { /* lataus */ }
      }
      const url = URL.createObjectURL(b), x = document.createElement("a"), qn = omFileName(title).replace(/\.satni$/, "-qr.png");
      omSavedToast(qn);
      x.href = url; x.download = qn; document.body.appendChild(x); x.click(); x.remove();
      setTimeout(() => URL.revokeObjectURL(url), 4000);
    })(canvasPng(qr), qr);
    else if (a === "qrbig") {
      const big = omDialog(`<div class="om-qr big" role="img" aria-label="${esc(`${omT("qr")}: ${title}`)}"></div><p class="om-sub"><b>${esc(title)}</b></p><p class="om-link-small">${esc(link)}</p><div class="dialog-actions">${omBtn("close", omT("close"), "primary")}</div>`, "om-qr-dlg");
      // Sama piirros toiseen canvasiin: --q pitää moduulin vähintään entisen kokoisena, vaikka kortti ei mahtuisi kokonaan näkyviin
      const box = big.querySelector(".om-qr"), k = document.createElement("canvas");
      if (box && !box.firstChild) { k.width = qr.width; k.height = qr.height; k.getContext("2d").drawImage(qr, 0, 0); k.style.setProperty("--q", qr.dataset.q); box.append(k); 
        // Matala näyttö: vieritys niin, että koodi on keskellä Sulje-painikkeen yläpuolista tilaa
        const r = k.getBoundingClientRect(), D = big.getBoundingClientRect(), z = r.height / k.offsetHeight || 1, vis = big.querySelector(".dialog-actions").getBoundingClientRect().top - D.top;
        if (r.top - D.top + r.height * 0.79 > vis) big.scrollTop = Math.max(0, (r.top - D.top + r.height * 0.477 - vis / 2) / z); }
      big.addEventListener("click", (ev) => { if (ev.target.closest("[data-om-act='close']")) big.close(); });
    }
  });
}
window.omShare = omShare;

// Ehdota pysyväksi listaksi: sähköposti osoitteeseen satni@somby.fi (sama lomake kuin virheilmoituksissa)
async function omSendSatni(uid) {
  const o = omByUid(uid);
  if (!o) return;
  const rows = omResolve(o);
  const link = omBaseUrl() + omListHash(await omEncode(o.n, o.w, o.k));
  const body = `${omT("sendIntro")}\n\n${o.n} (${omT("words", rows.length)})\n` +
    rows.map((x) => `${x.w.l} (${x.w.p || "?"}) – fi: ${x.fi || "-"} · nb: ${x.nb || "-"} · en: ${x.en || "-"}`).join("\n") + `\n\n${link}\n`;
  openMail(omT("sendSubject", o.n), body);
}

// --- Vastaanotto: linkki, tiedosto tai jaettu teksti -> esikatselu, nimi ja Tallenna omiin listoihin ---
// kind: "peli" tai "harjoittele", kun lista tulee pelin tai harjoituksen linkistä (otsikko ja tallennuspainike sen mukaan)
function omReceive(data, after = null, onCancel = null, kind = "") {
  const K = kind === "peli" ? "Peli" : kind === "harjoittele" ? "Harjoittele" : "";
  const words = (data.w || []).filter((w) => w && w.l).slice(0, OM_MAX_WORDS);
  if (!words.length) { toast(omT("badLink")); if (onCancel) onCancel(); return; }
  // Vertailu omiin listoihin sanojen perusmuodoilla, järjestyksestä välittämättä (käyttäjä 13.12.):
  // samat sanat -> olemassa oleva lista; kaikki jo listassa -> se lista; osa sanoista ja lisää -> lisää puuttuvat tai uusi lista;
  // sama nimi ilman yhteisiä sanoja -> uusi nimi
  const S = new Set(words.map((w) => omClean(w.l)));
  const cmp = omAll().map((o) => { const own = new Set(o.w.map((w) => w.l)); let common = 0; for (const l of S) if (own.has(l)) common++; return { o, common, size: own.size }; });
  const sameSet = cmp.find((c) => c.common === S.size && c.size === S.size);
  // Pelin tai harjoituksen linkki: samat sanat jo omana listana -> suoraan peliin (ei toista kopiota)
  if (after && sameSet) { after(omId(sameSet.o)); return; }
  const name0 = omClean(data.n), sameName = (o) => !!name0 && o.n.toLowerCase() === name0.toLowerCase();
  if (!after && sameSet) { toast(sameName(sameSet.o) ? omT("alreadyHave") : omT("sameWords", sameSet.o.n)); omOpenList(omId(sameSet.o)); return; }
  // Kaikki sanat jo omassa listassa: se lista (pelin ja harjoituksen linkki suoraan peliin sillä, käyttäjä 18.12.)
  const sup = cmp.find((c) => c.common === S.size && sameName(c.o)) || cmp.find((c) => c.common === S.size);
  if (sup) { toast(omT("allIn", sup.o.n)); if (after) after(omId(sup.o)); else omOpenList(omId(sup.o)); return; }
  // Päivitettävä lista (käyttäjä 18.12.): sama nimi ja yhteisiä sanoja, tai vähintään puolet linkin sanoista on jo
  // listassa (ennen: puolet oman listan sanoista, jolloin pieni lista tarjoutui vieraallekin linkille). Ikkuna tarjoaa
  // aina kummankin: puuttuvat sanat listaan tai uusi lista. Myös pelin ja harjoituksen linkeille.
  const mergeC = cmp.find((c) => sameName(c.o) && c.common > 0) ||
    cmp.filter((c) => c.common >= 2 && c.common * 2 >= S.size).sort((a, b) => b.common - a.common)[0];
  const fake = { w: words };
  const rows = omResolve(fake);
  const found = rows.filter((x) => x.ok).length, lang = omLang();
  const sugg = omUniqueName(data.n || omT("newList"));
  const taken = omClean(data.n) && sugg !== omClean(data.n);
  // Täyteen listaan ei tarjota lisäystä (verkkotesti 18.12.: "Kaikki sanat ovat jo listassa", vaikka mitään ei lisätty)
  const missing = mergeC && mergeC.o.w.length < OM_MAX_WORDS ? rows.filter((x) => !mergeC.o.w.some((w) => w.l === x.w.l)) : [];
  // Lista lähes täynnä: nappi kertoo, montako mahtuu, ja raja näkyy jo ikkunassa (Motorola 18.12.: "Lisää 3", lisättiin 2)
  const mergeRoom = mergeC ? Math.max(0, OM_MAX_WORDS - mergeC.o.w.length) : 0;
  // Pelin tai harjoituksen linkki: otsikko kertoo, mitä avattiin (verkkotesti 18.12.: "Jaettu lista" pelin linkille)
  const RN = 6, solu = (x) => `<div class="om-recv-row${x.ok ? "" : " om-recv-miss"}">${x.ok ? `<span>${esc(x[lang] ? omTr(x[lang]) : omFiFb(omTr(x.fi), lang))}</span>` : `<span class="om-miss">${esc(omT("missing"))}</span>`}<b lang="se">${esc(x.w.l)}</b></div>`;
  // Yläosa kuin QR-kortissa (käyttäjä 1.1.2027): maisema, listan kuva, nimi ja sanamäärä
  const d = omDialog(`<div class="om-recv-head"><svg viewBox="0 150 390 150" preserveAspectRatio="none" aria-hidden="true"><path fill="#6f93c4" d="M0 190C50 150 90 142 140 170S230 130 290 150 360 180 390 165V300H0Z"/><path fill="#47709f" d="M0 250C90 214 170 238 240 240S340 220 390 236V300H0Z"/></svg>${omKuvaImg(data.k)}` +
    `<div><em>${esc(omT(K ? "recv" + K : "recvTitle"))}</em><h2 tabindex="-1">${esc(data.n || omT("newList"))}</h2><small>${esc(omT("words", rows.length))}${found < rows.length ? " · " + esc(omT("recvMiss", rows.length - found)) : ""}</small></div></div>` +
    (K ? `<p class="om-note">${esc(omT("recvNote" + K))}</p>` : "") +
    // Esikatselu samanlaisina ruutuina kuin listan näkymä (käyttäjä 10.12.: siistimmäksi): merkitys pienellä, saame alla
    `<div class="om-recv-rows">${rows.slice(0, RN).map(solu).join("")}${rows.length > RN ? `<button type="button" class="om-recv-more" data-om-act="all">${esc(omT("recvAll", rows.length))}</button>` : ""}</div>` +
    (mergeC && missing.length ? `<div class="om-merge"><p>${esc(omT("mergeTitle", mergeC.o.n, mergeC.common))}${mergeRoom < missing.length ? " " + esc(omT("full")) : ""}</p>${omBtn("merge", omT("mergeAdd", Math.min(missing.length, mergeRoom), mergeC.o.n), "primary")}</div><div class="ol-or"><span>${esc(omT("saveNew"))}</span></div>` : "") +
    `<label class="om-lab">${esc(omT("name"))}<input type="text" class="om-name" maxlength="${OM_NAME_MAX}" value="${esc(sugg)}"></label>` +
    (taken && !(mergeC && sameName(mergeC.o)) ? `<p class="om-sub">${esc(omT("nameAsk", omClean(data.n)))}</p>` : "") +
    `<label class="om-lab">${esc(omT("expire"))}${omExpSelect()}</label><p class="om-err" hidden></p>` +
    `<div class="dialog-actions om-even">${omBtn("cancel", omT("cancel"))}${omBtn("save", K ? omT("save" + K) : omT("saveShort"), mergeC && missing.length ? "" : "primary")}</div>`, "om-recv ol-dlg");
  d.querySelector("h2").focus({ preventScroll: true }); d.scrollTop = 0;  // yläosa näkyviin, ei ensimmäiseen painikkeeseen
  const inp = d.querySelector(".om-name"), err = d.querySelector(".om-err");
  let saved = false;
  if (onCancel) d.addEventListener("close", () => { if (!saved) onCancel(); }, { once: true });
  inp.addEventListener("input", () => { err.hidden = true; });
  d.addEventListener("click", (e) => {
    const a = e.target.closest("[data-om-act]")?.dataset.omAct;
    if (a === "cancel") d.close();
    if (a === "all") { const g = d.querySelector(".om-recv-rows"); g.innerHTML = rows.map(solu).join(""); g.tabIndex = -1; g.focus({ preventScroll: true }); return; }
    if (a === "merge" && mergeC) {
      const o = omByUid(mergeC.o.u);
      if (!o) return;
      let n = 0;
      for (const x of missing) if (omPush(o, { l: x.w.l, p: x.w.p, fi: x.fi || x.w.fi, nb: x.nb || x.w.nb, en: x.en || x.w.en })) n++;
      omSave(); saved = true; d.close();
      const full = n < missing.length && o.w.length >= OM_MAX_WORDS;  // osa ei mahtunut
      toast(full ? (n ? omT("merged", n, o.n) + " " : "") + omT("full") : n ? omT("merged", n, o.n) : omT("allIn", o.n));
      if (after) after(omId(o)); else omOpenList(omId(o));
      return;
    }
    if (a !== "save") return;
    const name = omClean(inp.value);
    if (!name) { err.textContent = omT("nameEmpty"); err.hidden = false; return; }
    // Varattu nimi: pyydetään uusi (käyttäjä 13.12.), ei hiljaista "(2)"-päätettä
    if (omAll().some((o) => o.n.toLowerCase() === name.toLowerCase())) { err.textContent = omT("nameUsed"); err.hidden = false; inp.focus(); inp.select(); return; }
    const o = omCreate(name, rows.map((x) => ({ l: x.w.l, p: x.w.p, fi: x.fi || x.w.fi, nb: x.nb || x.w.nb, en: x.en || x.w.en })), data.k);
    const x = omExpFrom(d.querySelector(".om-exp").value);
    if (o && x) { o.x = x; omSave(); }
    saved = !!o;
    d.close();
    if (!o) return;
    toast(omT("saved"));
    // Pelin tai harjoituksen linkki jatkaa peliin; muuten lista auki heti (käyttäjä 10.12.)
    if (after) after(omId(o)); else omOpenList(omId(o));
  });
}
function omSaved(o) {
  const idx = (typeof sayIndex !== "undefined" && sayIndex) || {}, voice = window.vpVoice ? window.vpVoice() : VOICES[settings.voice] || "biret";
  const need = o.w.filter((w) => !(idx[voice] && idx[voice][w.l] != null)).length;
  // Tuodun listan äänet aina tarjolla (käyttäjä 10.12.): saamen sanat ja käyttöliittymän kielen sanaäänet samasta ikkunasta
  const d = omDialog(`<h2>${esc(omT("saved"))}</h2><p><b>${esc(o.n)}</b> · ${esc(omT("words", o.w.length))}</p><p>${esc(omT("savedBody"))}</p>` +
    `<div class="dialog-actions">${omBtn("audio", omT("listAudio"))}${omBtn("open", omT("openList"), "primary")}</div>`);
  d.addEventListener("click", (e) => {
    const a = e.target.closest("[data-om-act]")?.dataset.omAct;
    if (a === "audio") { d.close(); omAudio(o.u, { auto: true, openAfter: true }); }
    if (a === "open") { d.close(); omOpenList(omId(o)); }
  });
}
function omOpenList(id) {
  if (typeof closeAllViews === "function") closeAllViews();
  sanastoAuki = id;
  openSanastot();
}

// Tiedoston luku (.satni tai jaettu JSON)
function omParseFile(text) {
  let j;
  try { j = JSON.parse(text); } catch (e) { return null; }
  if (!j || j.satni !== "lista" || !Array.isArray(j.w)) return null;
  return { n: omClean(j.n).slice(0, OM_NAME_MAX), k: omKuvaNro(j.k), w: j.w.filter((w) => w && typeof w.l === "string").map((w) => ({ l: omClean(w.l), p: omClean(w.p), fi: omClean(w.fi), nb: omClean(w.nb), en: omClean(w.en) })) };
}
function omOpenFileText(text, name) {
  if (text === "") { toast(omT("notSatniFile")); return false; }  // Android: muu tiedosto Avaa sovelluksella -valikosta
  if (window.bkIsBackup?.(text)) { omWhenReady(() => window.bkOpenText(String(text))); return true; }  // .satnibackup (varmuuskopio.js)
  // Työpöytä: tiedoston nimi mukana; rikkinäinen .satnibackup saa varmuuskopion viestin, ei sanalistan (Windows-testi 19.12.)
  if (/\.satnibackup$/i.test(String(name || "")) && typeof bkT === "function") { toast(bkT("bad"), 6000); return false; }
  const d = omParseFile(String(text || "").slice(0, 400000));
  if (!d) { toast(omT("badFile")); return false; }
  // Tyhjä lista ei ole rikkinäinen linkki; liian pitkästä kerrotaan raja (B170-344)
  const n = d.w.filter((w) => w.l).length;
  if (!n) { toast(omT("badFile")); return false; }
  omWhenReady(() => { omReceive(d); if (n > OM_MAX_WORDS) toast(omT("full"), 6000); });
  return true;
}
window.omOpenFileText = omOpenFileText;
// Avattua tiedostoa ei voitu käyttää (työpöytä, Android): "big" yli 20 Mt, muuten lukuvirhe (sovellustesti 19.12.: viestiä ei
// ollut, tai yli 20 Mt:n varmuuskopio sanoi "ei Sátni FST:n tiedosto")
function omOpenFileFail(kind) {
  if (typeof bkT === "function") toast(bkT(kind === "big" ? "big" : "readFail"), 6000);
}
window.omOpenFileFail = omOpenFileFail;
function omPickFile() {
  const inp = document.createElement("input");
  inp.type = "file"; inp.accept = ".satni,.satnibackup,.satnivoices,application/json,text/plain";
  inp.onchange = () => { const f = inp.files && inp.files[0]; if (f) omReadFile(f); };
  inp.click();
}
function omReadFile(f) {
  if (/\.(satnibackup|satnivoices)$/i.test(f.name || "") && window.bkReadFile) { window.bkReadFile(f); return; }
  if (f.size > 400000) { toast(omT("badFile")); return; }
  const r = new FileReader();
  r.onload = () => omOpenFileText(r.result);
  r.readAsText(f);
}

// --- Reitit: #/lista/<koodi>, #/sanasto/<id>, #/harjoittele/<id>, #/peli/<tila> ---
// Valmis: sanakirja auki ja ensikäynnistyksen kielen valinta tehty (käyttäjä 10.12.: jaettu linkki uudessa selaimessa
// avasi tuonnin suomeksi kielivalinnan päälle; nyt ensin kieli, sitten tuonti valitulla kielellä)
const omWhenReady = (fn) => { if (typeof db !== "undefined" && db && !document.getElementById("first-run")?.open) fn(); else setTimeout(() => omWhenReady(fn), 300); };
function omRoute(hash) {
  const m = String(hash || "").match(/^#\/(lista|sanasto|harjoittele|peli|siirto)\/([^/?#\s]+)/);
  if (!m) return false;
  const kind = m[1];
  let id;
  try { id = decodeURIComponent(m[2]); } catch (e) { id = m[2]; }
  id = Object.hasOwn(OM_ALIAS, id) ? OM_ALIAS[id] : id;  // __proto__, toString (turvatesti 10.12.)
  // Osoite pois, ettei uudelleenlataus avaa samaa uudelleen
  if (location.hash.startsWith("#/" + kind + "/")) history.replaceState(null, "", location.pathname + location.search);
  // Sama popstate avaa harjoituksen ja (seuraava kuuntelija) sulkisi sen heti: merkki saman tapahtuman ajaksi
  // (verkkotesti 17.12., O37: jaettu harjoituslinkki jo auki olevassa välilehdessä sulkeutui heti)
  window.omRouteBusy = true; setTimeout(() => { window.omRouteBusy = false; }, 0);
  omWhenReady(async () => {
    if (kind === "siirto") {
      // Tietojen siirto vanhasta osoitteesta (varmuuskopio.js: bkMove, käyttäjä 13.12.)
      try { await window.bkReceive(id); } catch (e) { toast(omT("badLink")); }
    } else if (kind === "lista") {
      try { omReceive(await omDecode(id)); } catch (e) { toast(omT("badLink")); }
    } else if (kind === "sanasto") {
      // Avoin harjoitus kiinni ensin, muuten lista jäi sen alle (Samsung-testi 16.12.: linkki Harjoituksen ollessa auki)
      if (typeof closeHarj === "function") closeHarj();
      await loadSanastot().catch(() => {});
      if (sanastoLists().some((l) => l.id === id)) omOpenList(id); else openSanastot();
    } else if (kind === "harjoittele") {
      if (typeof closeAllViews === "function") closeAllViews();
      // Jaettu harjoitus asetuksineen (~...) tai pelkkä lista
      const cfg = id.startsWith("~") ? omCfgDec(id) : null;
      // Linkin omat listat ensin tälle laitteelle (omEmbedLists); tallennetun listan tunniste korvaa lähettäjän
      if (cfg && Array.isArray(cfg.l) && cfg.u && typeof cfg.u === "object") {
        const l = [], s = {};
        for (const x of cfg.l) {
          const nid = String(x).startsWith("oma-") ? await omEnsureList(x, cfg.u[x], "harjoittele") : x;
          if (!nid) continue;
          l.push(nid);
          if (cfg.s && cfg.s[x]) s[nid] = cfg.s[x];
        }
        // Peruttu: ilmoitus ja Harjoitus auki, ei hiljaista Kotiin jäämistä (verkkotesti 18.12.)
        if (!l.length) { toast(omT("cancelHarjoittele")); await loadSanastot().catch(() => {}); if (typeof openHarjAlone === "function" && typeof harjAvailable === "function" && harjAvailable()) openHarjAlone(); return; }
        cfg.l = l; if (cfg.s) cfg.s = s; delete cfg.u;
      }
      // Harjoitus on pohjoissaamea: inarinsaame vaihtuu pois kuten pelin linkissä (B170-382)
      if (typeof sanastoSami === "function" && sanastoSami() === "smn") { try { localStorage.setItem("satni-peli-sami", JSON.stringify("sme")); } catch (e) { /* yksityinen tila */ } if (typeof syncBottomNav === "function") syncBottomNav(); }
      // Sanastot ladattuina ennen harjoitusta: uudella laitteella harjoituksen näkymä kaatui niitä odottamatta (testi 10.12.)
      await loadSanastot().catch(() => {});
      if (typeof harjAvailable === "function" && harjAvailable()) { openSanastot(); if (cfg) openHarjShared(cfg); else openHarj(id); }
      else if (!cfg) omOpenList(id); else toast(omT("harjNA"));
    } else if (kind === "peli") {
      if (typeof closeAllViews === "function") closeAllViews();
      // pelitapa~asetukset: c = monivalinta, w = kirjoitus, l = kuuntelu, m = muistipeli (zN = parien määrä);
      // t = 60 s, d = sanelu; i = inarinsaame, s = pohjoissaame
      const [mode0, ...opt0] = id.split("~");
      const lp = opt0.find((x) => x.startsWith("L")), opt = opt0.filter((x) => !x.startsWith("L"));
      const mode = mode0.startsWith("oma-") && lp ? await omEnsureList(mode0, lp.slice(1), "peli") : mode0;
      // Tallennus peruttu: ilmoitus ja Pelit-valikko auki (verkkotesti 18.12.: jäi Kotiin ilman viestiä)
      if (!mode) { toast(omT("cancelPeli")); if (typeof openPeli === "function") openPeli(); return; }
      if (typeof peliOpenShared === "function") peliOpenShared(mode, opt);
      else { if (typeof peliApplyShared === "function") peliApplyShared(opt); peliOpenMode(mode); }
    }
  });
  return true;
}
window.omRoute = omRoute;

// --- Sanastot-näkymän lisät (sanastot.js kutsuu) ---
// Ruudukon Omat listat -ryhmän loppuun: Uusi lista ja Avaa tiedosto
// Uusi lista -laatta; Avaa tiedosto on Uusi lista -ikkunassa (harvoin käytetty, ei omaa laattaa). Ensimmäisellä kerralla
// laatassa lyhyt selitys (UI-viritys 09.12.)
window.omGridExtra = () => sanastoLaatta({ attr: 'data-om-act="new"', cls: " pl-uusi om-tile-new", kuva: `<span class="pl-kuva" aria-hidden="true">${OM_I.plus}</span>`, nimi: omT("newList") }) +
  (omAll().length ? "" : `<p class="om-vihje">${esc(omT("newListHint"))}</p>`);
// Listan yläreunan painikkeet: omalle listalle ratas ja jako, valmiille listalle linkin jako
// Ei-tyhjän oman listan loppuun: + Lisää sanoja (aiemmin vain rattaan valikossa)
window.omAddRow = () => typeof sanastoAuki !== "undefined" && sanastoAuki === OM_FAV ? "" : `<button type="button" class="chip-btn om-add-row" data-om-act="add">${OM_I.plus}<span>${esc(omT("addWords"))}</span></button>`;
window.omListActions = (listId) => {
  if (listId === OM_FAV) return "";  // suosikit: ★ sanakortissa, ei ratasta eikä jakoa
  const o = omById(listId);
  // Tyhjä lista: Lisää sanoja -painike samalle riville rattaan kanssa
  if (o && !o.w.length) return `<button type="button" class="chip-btn primary om-add-btn" data-om-act="add">${OM_I.plus}<span>${esc(omT("addWords"))}</span></button>` +
    `<button type="button" class="om-gear-btn" data-om-act="gear" data-u="${esc(o.u)}" aria-label="${esc(omT("gear"))}" title="${esc(omT("gear"))}">${OM_I.gear}</button>`;
  if (o) return `<button type="button" class="om-gear-btn" data-om-act="gear" data-u="${esc(o.u)}" aria-label="${esc(omT("gear"))}" title="${esc(omT("gear"))}">${OM_I.gear}</button>` +
    (o.w.length ? `<button type="button" class="om-share-btn" data-om-act="share" data-u="${esc(o.u)}" aria-label="${esc(omT("share"))}" title="${esc(omT("share"))}">${OM_I.share}</button>` : "");
  return `<button type="button" class="om-share-btn" data-om-act="link" data-list="${esc(listId)}" aria-label="${esc(omT("linkList"))}" title="${esc(omT("linkList"))}">${OM_I.share}</button>`;
};
// Valmiita äänitteitä vailla olevat sanat käyttöliittymän kielellä (käyttäjä 09.12.: ilmoitus ja äänitepyyntö)
let omAudioLoading = null;
function omAudioMaps() {
  if (omHarjAudio && omWordAudio) return true;
  omAudioLoading ||= (async () => {
    try {
      const all = (typeof harjAll !== "undefined" && harjAll) || await (await fetch("audio/w/harjoitus.json")).json();
      await omHarjAudioWarm(all); omHarjAudioMap(all); await omWordAudioLoad();
      for (const b of document.querySelectorAll(".tr-say[data-wait]")) if (omTrRec(b.dataset.l, b.dataset.t)) { b.hidden = false; b.removeAttribute("data-wait"); }  // B170-100
      omCache = null; if (typeof sanastoAuki !== "undefined" && sanastoAuki?.startsWith("oma-")) omSync();
    } catch (e) { /* ei ääniluetteloa: ei ilmoitusta */ }
  })();
  return false;
}
function omNoAudio(listId) {
  if (!omAudioMaps()) return null;
  const lang = omLang(), l = omSanastot().find((x) => x.id === listId);
  if (!l) return [];
  return l.rows.map((r) => [r.sme[0].w[0], om1(r[lang]?.[0])]).filter(([, t]) => t && !omHA(lang, t) && !omWordAudio?.[lang]?.[t]);
}
// Pyyntö vain sanoista, joille GitHubissakaan ei ole ääntä (käyttäjä 10.12.); edellyttää tarkistusta (luettelo laitteella)
function omNoRemote(listId) {
  const miss = omNoAudio(listId), lang = omLang();
  return miss && omRemoteAudio ? miss.filter(([, t]) => !omRemoteAudio[lang]?.[t]) : [];
}
function omAskAudio(uid) {
  const o = omByUid(uid), miss = o && omNoRemote(omId(o));
  if (!miss?.length) return;
  const lang = omLang();
  openMail(omT("askAudioSubject", o.n), `${omT("askAudioIntro")}\n\n${o.n}\n` + miss.map(([sme, t]) => `${t} (${lang}) – ${sme}`).join("\n") + "\n");
}
// Sanat ilman sovelluksen äänitettä (käyttäjä 09.12.): selitys, kunkin sanan kokeilu laitteen äänellä, äänitepyyntö
function omDeviceVoice(lang) {
  // "wait": äänilista latautuu vielä. Painike näkyviin, soitto odottaa listaa (omSayTest); ilman tätä norjan sanalta puuttui
  // kuuntelupainike (käyttäjä 10.12.)
  return typeof devVoiceOn === "function" && devVoiceOn() && !!dvInfo(lang);
}
try { window.speechSynthesis?.getVoices(); } catch (e) { /* ei puhesynteesiä: lataus alkaa */ }
const OM_VOICE_SAMPLES = {
  fi: ["Hyvää huomenta!", "Kissa istuu ikkunalaudalla.", "Tänään sataa lunta.", "Mennään huomenna kalaan.", "Kahvi on valmista."],
  nb: ["God morgen!", "Katten sitter i vinduet.", "I dag snør det.", "Vi drar på fisketur i morgen.", "Kaffen er klar."],
  en: ["Good morning!", "The cat is sitting by the window.", "It's snowing today.", "Let's go fishing tomorrow.", "The coffee is ready."],
};
async function omSayTest(lang, text, force) {
  if (!(force || devVoiceOn()) || !(await dvReady(lang))) { toast(omT("noVoice")); return false; }
  text = dvText(text); dvEnd = null;
  if (dvAndroid()) {
    let ok = false; try { ok = !!window.SatniApp.sayLocal(lang, text); } catch (e) { ok = false; }
    if (!ok) toast(omT("noVoice"));
    return ok;
  }
  const v = harjSayVoice(lang, true); if (!v) { toast(omT("noVoice")); return false; }
  const u = new SpeechSynthesisUtterance(text); u.voice = v; u.lang = v.lang; u.rate = 0.9;
  speechSynthesis.cancel(); speechSynthesis.speak(u);
  return true;
}
// Selaimen äänilista latautuu viiveellä (Android Chrome: getVoices() aluksi tyhjä): odotetaan voiceschanged, enintään 2 s
function omVoicesReady() {
  const ss = window.speechSynthesis;
  if (!ss || ss.getVoices().length) return Promise.resolve();
  return new Promise((res) => {
    const done = () => { ss.removeEventListener?.("voiceschanged", done); res(); };
    ss.addEventListener?.("voiceschanged", done);
    setTimeout(done, 2000);
  });
}
async function omNoAudioDialog(uid) {
  const o = omByUid(uid), miss = o && omNoAudio(omId(o));
  if (!miss?.length) return;
  await omVoicesReady();
  const lang = omLang(), dv = omDeviceVoice(lang);
  try { window.SatniApp?.sayPrepare?.(); } catch (e) { /* ei siltaa */ }
  const d = omDialog(`<h2>${esc(omT("noAudioTitle"))}</h2><p class="om-sub">${esc(o.n)} · ${esc(omT("words", miss.length))}</p>` +
    `<p class="om-note">${esc(omT(dv ? "noAudioDevice" : "noAudioText"))}</p><div class="om-checks">` +
    miss.map(([sme, t], i) => `<div class="om-check om-na-row"><b>${esc(t)}</b><span>${esc(sme)}</span>` +
      (dv ? `<button type="button" class="icon-btn om-na-play" data-i="${i}" aria-label="${esc(omT("tryVoice"))}" title="${esc(omT("tryVoice"))}">${OM_I.play}</button>` : "") + `</div>`).join("") +
    `</div><p class="om-note">${esc(omT("noAudioShort", miss.length))}</p>` +
    `<div class="dialog-actions">${omBtn("close", omT("close"))}${omBtn("dl", omT("audio"), omNoRemote(omId(o)).length ? "" : "primary")}${omNoRemote(omId(o)).length ? omBtn("ask", omT("askN", omNoRemote(omId(o)).length), "primary") : ""}</div>`);
  d.addEventListener("click", (e) => {
    if (e.target.closest("[data-om-act=dl]")) { d.close(); omAudio(uid, { auto: true }); return; }
    const p = e.target.closest(".om-na-play");
    if (p) { omSayTest(lang, miss[Number(p.dataset.i)][1]); return; }
    const a = e.target.closest("[data-om-act]")?.dataset.omAct;
    if (a === "close") d.close();
    if (a === "ask") { d.close(); omAskAudio(uid); }
  });
  d.addEventListener("close", () => { try { window.SatniApp?.sayStop?.(); window.speechSynthesis?.cancel(); } catch (e) { /* ei ääntä */ } });
}
// Sanakortti: merkityksen kuuntelu suomeksi, norjaksi tai englanniksi (käyttäjä 09.12.): ensin sovelluksen oma äänite,
// muuten laitteen ääni; nappia ei näytetä, jos kumpaakaan ei ole (esim. Linux-työpöytä ilman äänitettä)
const OM_TR_LANG = { fin: "fi", nob: "nb", eng: "en" };
const omTrSpoken = (s) => om1(s).replace(/\([^)]*\)/g, " ").replace(/\s+/g, " ").trim();
function omTrRec(lang, text) {
  const a = omHA(lang, text) || omWordAudio?.[lang]?.[text];
  return a ? (Array.isArray(a) ? a[0] : a) : null;
}
window.omTrSayBtn = (mlang, translations) => {
  const lang = OM_TR_LANG[mlang], text = om1(translations);
  let wait = "";
  if (!lang || !omTrSpoken(text)) return "";
  omAudioMaps();
  // Yksittäinen sana GitHubista napautuksella, jos luettelo on jo haettu (käyttäjä 10.12.)
  // Yhdistetyillä tiedostoilla (DEV) painike näkyy myös ennen luettelon hakua: yksi sana haetaan ilman koko ääntä
  if (!omTrRec(lang, text) && !omDeviceVoice(lang) && !(omRemoteAudio ? omRemoteAudio[lang]?.[text] : PK_BASE && navigator.onLine !== false)) {
    if (omHarjAudio && omWordAudio) return "";
    wait = " hidden data-wait";  // ääniluettelot vielä latautumassa: painike esiin, kun ne ovat valmiit (B170-100)
  }
  return ` <button type="button"${wait} class="icon-btn tr-say" data-l="${lang}" data-t="${esc(text)}" aria-label="${esc(omT("tryVoiceTr"))}" title="${esc(omT("tryVoiceTr"))}">${OM_I.speak}</button>`;
};
let omTrPlayer = null;
window.omTrStop = () => { try { omTrPlayer?.pause(); } catch (e) { /* ei ääntä */ } };
document.addEventListener("click", async (e) => {
  const b = e.target.closest?.(".tr-say");
  if (!b) return;
  e.preventDefault(); e.stopPropagation();
  const lang = b.dataset.l, text = b.dataset.t, rec = omTrRec(lang, text);
  try { omTrPlayer?.pause(); if (typeof stopTts === "function") stopTts(); window.SatniApp?.sayStop?.(); window.speechSynthesis?.cancel(); } catch (err) { /* ei ääntä */ }
  // Käyttäjä valitsi laitteen oman äänen (Asetukset): äänitettä ei haeta
  if (devVoiceMain() && dvCan(lang)) { omSayTest(lang, omTrSpoken(text)); return; }
  // Ääni vain verkosta eikä laitteen ääntä: kerrotaan verkon tarve, ei "ei ääntä" (Windows-testi 18.12.)
  const needNet = () => { if (!omDeviceVoice(lang)) toast(omT("trNeedNet")); else omSayTest(lang, omTrSpoken(text)); };
  if (!rec && navigator.onLine === false && omRemoteAudio?.[lang]?.[text]) { needNet(); return; }
  if (!rec && !omRemoteAudio && PK_BASE && navigator.onLine !== false) { b.disabled = true; try { await omRemoteFetch(); } finally { b.disabled = false; } if (!b.isConnected) return; }
  const remote = !rec && navigator.onLine !== false && omRemoteAudio?.[lang]?.[text];
  if (remote) {
    omWordsDownload([text], lang, new AbortController().signal, () => {}).then((r) => {
      const got = r.ok && omTrRec(lang, text);
      if (!got) { if (r.fail) needNet(); else omSayTest(lang, omTrSpoken(text)); return; }
      window.omClipUrl(got).then((u) => { omTrPlayer = new Audio(u); omTrPlayer.play().catch((e) => { if (e?.name !== "AbortError") omSayTest(lang, omTrSpoken(text)); }); });
    });
  } else if (rec) {
    window.omClipUrl(rec).then((u) => {
      if (!u) { omSayTest(lang, omTrSpoken(text)); return; }
      omTrPlayer = new Audio(u); omTrPlayer.play().catch((e) => { if (e?.name !== "AbortError") omSayTest(lang, omTrSpoken(text)); });
    });
  } else omSayTest(lang, omTrSpoken(text));
});
setTimeout(() => { try { omAudioMaps(); } catch (e) { /* myöhemmin */ } }, 4000);
window.omListIntro = (listId) => {
  const o = omById(listId);
  if (!o) return "";
  if (!o.w.length) return `<p class="sanasto-intro om-empty">${esc(omT("emptyList"))}</p>`;
  const miss = omSanastot().find((l) => l.id === listId)?.rows.filter((r) => r.note).length || 0;
  const few = omGameWords(omSanastot().find((l) => l.id === listId) || { rows: [] }).length;
  omAudioMaps();  // ääniluettelot valmiiksi rattaan äänitepyyntöä varten
  setTimeout(() => omVoiceLine().catch(() => {}), 0);
  return `<div class="om-voice-line" data-list="${esc(listId)}" hidden></div>` + (miss ? `<p class="sanasto-intro om-miss-line">${esc(omT("missingN", miss))}</p>` : "") + (few < OM_GAME_MIN ? `<p class="sanasto-intro">${esc(omT("gameTooFew", few))}</p>` : "") +
    "";
};
window.omPopButton = (w) => (w.dataset.id && sanastoSami() !== "smn" ? `<button class="b-addlist" aria-label="${esc(omT("addTo"))}" title="${esc(omT("addTo"))}">${OM_I.addList}</button>` : "");

function omBindSanastot() {
  const body = $("sanasto-body");
  if (!body) return;
  body.addEventListener("click", (e) => {
    const b = e.target.closest("[data-om-act]");
    if (!b || b.closest("dialog")) return;
    const a = b.dataset.omAct;
    e.stopPropagation();
    if (a === "new") omNewList((o) => omOpenList(omId(o)));
    else if (a === "file") omPickFile();
    else if (a === "gear") omGear(b.dataset.u);
    else if (a === "share") omShare({ uid: b.dataset.u });
    else if (a === "add") omAddWords(sanastoAuki.slice(4));
    else if (a === "ask" && b.closest(".om-voice-line")) { const o = omById(b.closest(".om-voice-line").dataset.list); if (o) omAskAudio(o.u); }
    // Ennen ensimmäistä tarkistusta vain tarkistus: ikkuna näyttää saatavat äänet, lataus tai laitteen ääni valitaan siinä
    else if (a === "audio" && b.closest(".om-voice-line")) { const o = omById(b.closest(".om-voice-line").dataset.list); if (o) omAudio(o.u, { auto: true }); }
    else if (a === "link") {
      const id = b.dataset.list, l = sanastoLists().find((x) => x.id === id);
      omShare({ kind: "sanasto", id, title: l ? l.title[omLang()] || l.title.fi : id });
    }
  }, true);
  // Kuplan Lisää listaan
  $("form-pop").addEventListener("click", (e) => {
    if (!e.target.closest(".b-addlist")) return;
    const w = formPopTarget;
    closeFormPop();
    if (w && w.dataset.id) omPickById(w.dataset.id);
  });
  // Tiedoston pudotus Sanastoihin (työpöytä)
  const view = $("sanasto-view");
  view.addEventListener("dragover", (e) => { if ([...(e.dataTransfer?.items || [])].some((i) => i.kind === "file")) { e.preventDefault(); view.classList.add("om-drop"); } });
  view.addEventListener("dragleave", (e) => { if (e.target === view) view.classList.remove("om-drop"); });
  view.addEventListener("drop", (e) => { view.classList.remove("om-drop"); const f = e.dataTransfer?.files?.[0]; if (f) { e.preventDefault(); omReadFile(f); } });
}

// Sanakortin Lisää listaan -painike tähden viereen
function omBindCard() {
  const fav = $("fav-btn");
  if (!fav || $("addlist-btn")) return;
  const b = document.createElement("button");
  b.type = "button"; b.id = "addlist-btn"; b.className = "wt"; b.innerHTML = `<span class="wt-i">${OM_I.addList}</span><span class="wt-t"></span>`;
  fav.after(b);
  const label = () => { b.title = omT("addTo"); b.lastChild.textContent = t("wtList"); window.omCardSync?.(); };
  label();
  // Myös kielen vaihto (suosikkitähden otsikko vaihtuu): otsikko uudelle kielelle (UI-testi 10.12.)
  new MutationObserver(() => { b.hidden = fav.hidden; label(); }).observe(fav, { attributes: true, attributeFilter: ["hidden", "title", "aria-label", "class"] });
  b.hidden = fav.hidden;
  b.onclick = () => { const w = typeof state !== "undefined" && state.word; if (w) omPick(omFromRow(w)); };
  // Täytetty, kun sana on jo jollakin omalla listalla (QoL 18.12.: kirjanmerkki ei koskaan näyttänyt sitä)
  const sync = () => {
    let on = false;
    try { const w = typeof state !== "undefined" && state.word; if (w) { const k = omKey(omFromRow(w)); on = omAll().some((o) => o.w.some((x) => omKey(x) === k)); } } catch (e) { /* ei tilaa */ }
    // Ei aria-pressed: painike avaa listavalinnan eikä ole kytkin (QoL 18.12.); tila nimessä
    b.classList.toggle("on", on);
    const lab = `${t("wtList")} (${omT("already")})`;
    if (!on) b.removeAttribute("aria-label"); else if (b.getAttribute("aria-label") !== lab) b.setAttribute("aria-label", lab);
  };
  window.omCardSync = sync;
  new MutationObserver(sync).observe($("lemma"), { childList: true, characterData: true, subtree: true });
  sync();
  // Hakutuloksen pitkä painallus (puhelin): Lisää listaan
  const box = $("results");
  let tm = null, done = false;
  box.addEventListener("pointerdown", (e) => {
    const r = e.target.closest("button[data-i]");
    done = false;
    if (!r) return;
    tm = setTimeout(() => { done = true; const x = state.results[Number(r.dataset.i)]; if (x) omPick(omFromRow(x)); }, 600);
  });
  const stop = () => { clearTimeout(tm); tm = null; };
  ["pointerup", "pointerleave", "pointercancel", "scroll"].forEach((t) => box.addEventListener(t, stop));
  box.addEventListener("click", (e) => { if (done) { e.preventDefault(); e.stopPropagation(); done = false; } }, true);
  box.addEventListener("contextmenu", (e) => { if (e.target.closest("button[data-i]")) e.preventDefault(); });
}

// --- Asetukset: Omat listat -sivu ---
// Asetukset: ladatut sanaäänet (määrä, koko, poisto)
async function omRenderWordsDl() {
  const info = $("words-dl-info");
  if (!info) return;
  $("words-dl-head").textContent = omT("dlHead"); $("words-dl-note").textContent = omT("dlNote"); $("words-dl-clear").textContent = omT("dlClear");
  let n = 0, bytes = 0;
  try {
    const c = await omCaches();
    for (const req of await c.keys()) {
      if (req.url === OM_WORDS_INDEX) continue;
      n++; const r = await c.match(req); bytes += Number(r?.headers.get("content-length")) || 7000;
    }
  } catch (e) { /* ei välimuistia */ }
  info.textContent = n ? omT("dlInfo", n, typeof fmtBytes === "function" ? fmtBytes(bytes) : Math.round(bytes / 1024) + " kB") : omT("dlNone");
  $("words-dl-clear").disabled = !n;
}
document.addEventListener("click", (e) => {
  if (!e.target.closest?.("#words-dl-clear")) return;
  const d = omDialog(`${mvIkRivi("trash", "r vahv-i")}<h2>${esc(omT("dlClearQ"))}</h2><p>${esc(omT("dlClearBody"))}</p><div class="dialog-actions">${omBtn("cancel", omT("cancel"))}${omBtn("yes", omT("dlClear"), "danger-btn")}</div>`);
  d.addEventListener("click", async (ev) => {
    const a = ev.target.closest("[data-om-act]")?.dataset.omAct;
    if (a === "cancel") d.close();
    if (a !== "yes") return;
    d.close();
    try { await cacheDelete(OM_WORDS_CACHE); } catch (err) { /* ei välimuistia */ }
    window.vpWordsDirty?.();
    omRemoteAudio = omIdxTyo = null; await omWordAudioLoad(true); omCache = null; omSyncHarj();
    if (typeof toast === "function") toast(omT("dlCleared"));
    omRenderWordsDl();
  });
});
function omRenderSettings() {
  omRenderWordsDl();
  const sum = $("sum-omat");
  if (sum) sum.textContent = omT("manageSub", omAll().length);
  const box = $("om-settings");
  if (!box) return;
  const lists = omAll();
  box.innerHTML = `<p class="set-hint">${esc(omT("manageIntro"))}</p>` + lists.map((o) => `<div class="om-set-row"><span class="om-set-name"><b>${esc(o.n)}</b><small>${esc(omT("words", o.w.length) + (o.x ? " · " + omT("expOn", omExpDate(o.x)) : ""))}</small></span>` +
    `<button type="button" class="chip-btn" data-om-set="open" data-u="${esc(o.u)}">${esc(omT("openSanastot"))}</button>` +
    `<button type="button" class="icon-btn" data-om-set="gear" data-u="${esc(o.u)}" aria-label="${esc(omT("gear"))}" title="${esc(omT("gear"))}">${OM_I.gear}</button></div>`).join("") +
    `<div class="om-set-acts">${omBtn("new", "+ " + omT("newList"))}${omBtn("file", omT("openFile"))}</div>`;
}
window.omRenderSettings = omRenderSettings;
function omBindSettings() {
  const box = $("om-settings");
  if (!box) return;
  box.addEventListener("click", (e) => {
    const b = e.target.closest("[data-om-set],[data-om-act]");
    if (!b) return;
    const a = b.dataset.omSet || b.dataset.omAct;
    if (a === "open") { if (typeof closeSettings === "function") closeSettings(); omOpenList("oma-" + b.dataset.u); }
    else if (a === "gear") omGear(b.dataset.u);
    else if (a === "new") omNewList();
    else if (a === "file") omPickFile();
  });
}

// Asennettu verkkosovellus (PWA, Chrome ja Edge työpöydällä): .satni-tiedoston avaus kaksoisnapsautuksella (manifest file_handlers)
if ("launchQueue" in window) {
  window.launchQueue.setConsumer(async (p) => { for (const h of p.files || []) { try { omReadFile(await h.getFile()); } catch (e) { /* ei tiedostoa */ } } });
}

// --- Avaa linkki (valikko): jakolinkin liittäminen, QR-koodin kuva tai .satni-tiedosto. Windowsin ja Linuxin
// sovellus eivät saa linkkejä selaimesta eivätkä lue QR-koodia kameralla (käyttäjä 10.12.); toimii myös webissä ja Androidissa.
let omJsQr = null;
function omLoadJsQr() {
  if (window.jsQR) return Promise.resolve(window.jsQR);
  if (!omJsQr) omJsQr = new Promise((ok, fail) => {
    const sc = document.createElement("script");
    sc.src = "vendor/jsQR.js";
    sc.onload = () => (window.jsQR ? ok(window.jsQR) : fail(new Error("jsQR")));
    sc.onerror = () => { omJsQr = null; fail(new Error("jsQR")); };
    document.head.appendChild(sc);
  });
  return omJsQr;
}
async function omQrFromImage(file, quick = false) {
  const jsQR = await omLoadJsQr();
  const url = URL.createObjectURL(file);
  try {
    const img = await new Promise((ok, fail) => { const i = new Image(); i.onload = () => ok(i); i.onerror = fail; i.src = url; });
    // Suuri kuva pienennetään (nopeus, muisti); pieni koodi isossa valokuvassa: kokeillaan useampaa kokoa
    for (const max of quick ? [1600, 900] : [1600, 900, 2600]) {
      const k = Math.min(1, max / Math.max(img.naturalWidth, img.naturalHeight));
      const w = Math.max(1, Math.round(img.naturalWidth * k)), h = Math.max(1, Math.round(img.naturalHeight * k));
      const c = document.createElement("canvas"); c.width = w; c.height = h;
      const ctx = c.getContext("2d", { willReadFrequently: true });
      ctx.fillStyle = "#fff"; ctx.fillRect(0, 0, w, h);  // läpinäkyvä PNG: tausta valkoiseksi
      ctx.drawImage(img, 0, 0, w, h);
      const r = jsQR(ctx.getImageData(0, 0, w, h).data, w, h, { inversionAttempts: "attemptBoth" });
      if (r && r.data) return r.data;
      if (k === 1) break;  // alkuperäinen koko jo kokeiltu
    }
    if (quick) return null;  // kuva toisesta sovelluksesta: ei viivytetä tekstin lukua
    // Vinossa oleva tai hyvin pieni koodi (B170-343): käännetään hieman ja suurennetaan
    const big = Math.max(img.naturalWidth, img.naturalHeight), k2 = big < 700 ? Math.min(3, 1200 / big) : Math.min(1, 1100 / big);
    for (const deg of [0, 5, -5, 10, -10, 15, -15, 22, -22]) {
      if (!deg && k2 === 1) continue;
      await new Promise((ok) => setTimeout(ok, 0));
      const a = deg * Math.PI / 180, iw = img.naturalWidth * k2, ih = img.naturalHeight * k2;
      const w = Math.round(Math.abs(iw * Math.cos(a)) + Math.abs(ih * Math.sin(a))) + 20, h = Math.round(Math.abs(iw * Math.sin(a)) + Math.abs(ih * Math.cos(a))) + 20;
      const c = document.createElement("canvas"); c.width = w; c.height = h;
      const ctx = c.getContext("2d", { willReadFrequently: true });
      ctx.fillStyle = "#fff"; ctx.fillRect(0, 0, w, h); ctx.translate(w / 2, h / 2); ctx.rotate(a);
      ctx.drawImage(img, -iw / 2, -ih / 2, iw, ih);
      const r = jsQR(ctx.getImageData(0, 0, w, h).data, w, h, { inversionAttempts: "dontInvert" });
      if (r && r.data) return r.data;
    }
    return null;
  } finally { URL.revokeObjectURL(url); }
}
// Jakolinkin osoite (turvatesti 10.12. #11): vain sovelluksen omat osoitteet tai pelkkä #/…-osa; muut isännät ja
// skeemat (javascript:, data:, file:) hylätään, vaikka linkin sisältö on itsenäinen eikä niistä haeta mitään
function omOwnLinkHost(text) {
  const m = String(text).match(/(\S*?)#\/(?:lista|sanasto|harjoittele|peli|sana)\//);
  if (!m || !m[1]) return true;
  let u; try { u = new URL(m[1]); } catch (e) { return false; }
  if (!/^https?:$/.test(u.protocol)) return false;
  const own = new Set([location.host, "sombyduodji.github.io", "satni.somby.fi"]);
  try { if (typeof omDevUrl === "function" && omDevUrl()) own.add(new URL(omDevUrl()).host); } catch (e) { /* ei DEV-osoitetta */ }
  return own.has(u.host) || /(^|\.)somby\.fi$/.test(u.hostname);
}
function omOpenLinkText(text) {
  text = String(text || "").trim();
  if (!omOwnLinkHost(text)) return false;
  // Sanakortin jakolinkki (#/sana/beana; turvatesti 10.12.: Avaa linkki hylkäsi sen): sana avataan tämän sovelluksen haussa
  const sw = text.match(/#\/sana\/([^?#\s]{1,300})/);
  if (sw && !/#\/(lista|sanasto|harjoittele|peli)\//.test(text)) {
    let w; try { w = decodeURIComponent(sw[1]); } catch (e) { return false; }
    w = omClean(w).slice(0, 100);
    if (!w || typeof search !== "function") return false;
    while (typeof closeOpenDialog === "function" && closeOpenDialog(true)) { /* sanakortti edelle */ }
    if (typeof closeAllViews === "function") closeAllViews();
    setTimeout(() => search(w), 350);  // näkymien sulkeminen palaa historiassa taaksepäin: haku vasta sen jälkeen
    return true;
  }
  if (!/#\/(lista|sanasto|harjoittele|peli)\/[A-Za-z0-9._~%-]+/.test(text) && !/^\s*\{\s*"satni"\s*:\s*"lista"/.test(text)) return false;
  return typeof openShared === "function" && openShared(text) !== false;
}
function omOpenLinkDialog() {
  if (typeof closeDrawer === "function") closeDrawer();
  // Alalevy (1.7.0, mallit/pelisivu/ohje-valikko.md): linkki ja Avaa ensin, alla kaksi laattaa
  const opt = (act, ic, bg, c, title, sub) => `<button type="button" class="sv-laatta" style="--t: var(--${bg})" data-om-act="${act}">${mvIkRivi(ic, c)}<span class="ark-t"><b>${esc(title)}</b><small>${esc(sub)}</small></span></button>`;
  // Android-sovelluksen WebView kieltää leikepöydän lukemisen (Nothing-testi 16.12.: Liitä ei tehnyt mitään): ei painiketta,
  // kentän pitkä painallus liittää
  // Työpöytäversiossa (Qt) readText ei valmistu koskaan (AppImage-testi 18.12.): Ctrl+V kenttään
  const canPaste = !!(navigator.clipboard && navigator.clipboard.readText) && !(typeof IS_ANDROID !== "undefined" && IS_ANDROID) &&
    !(typeof IS_DESKTOP !== "undefined" && IS_DESKTOP);
  const d = omDialog(`<div class="ark-y"><h2>${esc(omT("olTitle"))}</h2><button type="button" class="chip-btn" data-om-act="cancel" aria-label="${esc(t("close"))}" title="${esc(t("close"))}">✕</button></div>` +
    `<div class="ark-s"><p class="muted">${esc(omT("olIntro"))}</p>` +
    `<div class="ol-field"><input id="ol-link-in" type="text" class="ol-link" inputmode="url" autocomplete="off" spellcheck="false" placeholder="https://…" aria-label="${esc(omT("olLabel"))}">` +
    (canPaste ? `<button type="button" class="ol-paste" data-om-act="paste">${esc(omT("olPaste"))}</button>` : "") + `</div>` +
    `<p class="om-err" role="alert" hidden></p>` +
    `<button type="button" class="sv-paa ol-go" data-om-act="ok">${esc(omT("olOpen"))}</button>` +
    `<div class="sv-laatat">${opt("qr", "qr", "t4", "v", omT("olQr"), omT("olQrSub"))}${opt("file", "file", "t1", "y", omT("olFile"), omT("olFileSub"))}</div><p class="muted small ol-drop">${esc(omT("olDrop"))}</p></div>`, "ark-dlg pl-varit ol-dlg");
  const inp = d.querySelector(".ol-link"), err = d.querySelector(".om-err");
  const fail = (k) => { err.textContent = omT(k); err.hidden = false; };
  inp.addEventListener("input", () => { err.hidden = true; });
  const go = (text) => {
    if (!d.open) return;
    if (!String(text || "").trim()) { fail("olEmpty"); inp.focus(); return; }
    d.close();
    if (!omOpenLinkText(text)) { omOpenLinkDialog(); const n = omLastDlg?.d; if (n) { n.querySelector(".ol-link").value = String(text).slice(0, 4000); n.querySelector(".om-err").textContent = omT("olNotSatni"); n.querySelector(".om-err").hidden = false; } }
  };
  const fromFile = async (f) => {
    if (!f) return;
    if (/^image\//.test(f.type) || /\.(png|jpe?g|gif|webp|bmp)$/i.test(f.name)) {
      if (f.size > 25e6) { fail("olNoQr"); return; }
      err.textContent = omT("olReading"); err.hidden = false;
      let txt = null;
      try { txt = await omQrFromImage(f); } catch (e) { txt = null; }
      if (!txt) { fail("olNoQr"); return; }
      inp.value = txt;
      go(txt);
    } else { d.close(); omReadFile(f); }
  };
  const pick = (accept) => {
    const fi = document.createElement("input");
    fi.type = "file"; fi.accept = accept;
    fi.onchange = () => fromFile(fi.files && fi.files[0]);
    fi.click();
  };
  inp.addEventListener("keydown", (e) => { if (e.key === "Enter") { e.preventDefault(); go(inp.value); } });
  // Liitetty kuva (kuvakaappaus leikepöydältä): QR-koodi luetaan suoraan
  d.addEventListener("paste", (e) => {
    const it = [...(e.clipboardData?.items || [])].find((i) => i.kind === "file" && /^image\//.test(i.type));
    if (it) { e.preventDefault(); fromFile(it.getAsFile()); }
  });
  d.addEventListener("dragover", (e) => { e.preventDefault(); d.classList.add("ol-over"); });
  d.addEventListener("dragleave", () => d.classList.remove("ol-over"));
  d.addEventListener("drop", (e) => {
    e.preventDefault(); d.classList.remove("ol-over");
    const f = e.dataTransfer?.files?.[0];
    if (f) fromFile(f); else { const t = e.dataTransfer?.getData("text/plain"); if (t) { inp.value = t; go(t); } }
  });
  d.addEventListener("click", (e) => {
    const a = e.target.closest("[data-om-act]")?.dataset.omAct;
    if (a === "cancel") d.close();
    else if (a === "ok") go(inp.value);
    else if (a === "paste") navigator.clipboard.readText().then((t) => { if (t) { inp.value = t.trim(); err.hidden = true; } else inp.focus(); }).catch(() => inp.focus());
    else if (a === "qr") pick("image/*");
    else if (a === "file") pick(".satni,application/json,text/plain");
  });
  // Kohdistus vain hiirellä käytettäessä: puhelimen näppäimistö peittäisi painikkeet
  if (matchMedia("(pointer: fine)").matches) setTimeout(() => inp.focus(), 50);
  return d;
}
window.omOpenLinkDialog = omOpenLinkDialog;

function omInit() {
  document.getElementById("openlink-btn")?.addEventListener("click", omOpenLinkDialog);
  omAll();
  omSync();
  omBindSanastot();
  omBindCard();
  omBindSettings();
  omRenderSettings();
  window.addEventListener("storage", (e) => { if (e.key === OM_KEY) { omat = null; omSync(); } });
  window.addEventListener("satni-db-ready", () => omSync());
}
if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", omInit); else omInit();
