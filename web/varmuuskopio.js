// Varmuuskopio (.satnibackup, käyttäjä 10.12.): omat asetukset, sanalistat, suosikit, historia, harjoittelun
// edistyminen, pelien ennätykset ja muut valinnat yhteen tiedostoon, ja takaisin millä tahansa laitteella
// (Android, Windows, Linux, selain). Tiedosto on JSON: { satni: "backup", v: 1, app, created, data: { avain: arvo } },
// jossa arvo on localStoragen merkkijono sellaisenaan. Mukana vain sallitut avaimet: ei välimuisteja, ladattuja
// äänipaketteja, kesken olevaa peliä eikä laitteen omia vihjeiden ja versioiden merkintöjä.
// Tuonti: Yhdistä (oletus; mitään ei poisteta: listat, suosikit, ennätykset ja kerrattavat yhdistetään, valinnat
// varmuuskopiosta) tai Korvaa (laitteen tiedot varmuuskopion tiedoiksi). Lopuksi sivu ladataan uudelleen.

const BK_KEYS = [
  "satni-settings", "satni-omat", "satni-harj", "satni-harj-srs", "satni-harj-mark", "satni-harj-awake", "satni-harj-siirto",
  "satni-peli-top", "satni-peli-pokaalit", "satni-peli-aihe", "satni-peli-games", "satni-peli-sami", "satni-peli-write", "satni-peli-timed", "satni-peli-memory",
  "satni-peli-listen", "satni-peli-kbd", "satni-peli-dict", "satni-peli-review", "satni-peli-lives", "satni-karttapeli", "satni-kartta", "satni-peli-keys",
  "satni-peli-help", "satni-p2-pairs", "satni-p2-size", "satni-arvadus", "satni-arvadus-smn", "satni-arv-keys",
  "satni-puuttuvat", "satni-tarkistus", "satni-lause-dir", "satni-lause-picks", "satni-uivoice-local", "satni-devvoice", "satni-aani",
  "satni-audio-wish",  // ladattujen äänten valinta (ei ääniä; aanipaketit.js awCurrent, käyttäjä 17.12.)
];
// Tiedostomuodon versio (käyttäjä 10.12.): kasvaa, kun avainten rakenne muuttuu. Vanhempi tiedosto päivitetään
// BK_MIGRATE-askelilla (1 -> 2 -> ...) ennen tuontia; uudemman version tiedostosta tuodaan tunnetut avaimet ja
// käyttäjä saa varoituksen. Asetukset täydentyvät oletuksilla joka tapauksessa (app.js: loadSettings).
const BK_FORMAT = 1;
const BK_MIGRATE = {
  // esim. 1: (data) => { /* muunna satni-omat uuteen muotoon */ return data; },  -> tulos on muotoa 2
};
// Rajat kattavat suurimman mahdollisen varmuuskopion (sovellustesti 19.12.: 200 listaa × 500 sanaa = 4,3 milj. merkin
// satni-omat ja 7,9 milj. merkin tiedosto; vanhat rajat 5 milj. / 3 milj. hylkäsivät sovelluksen oman varmuuskopion)
const BK_MAX = 16_000_000;       // koko tiedosto (merkkiä)
const BK_VAL_MAX = 8_000_000;    // yksi arvo (localStorage on itse enintään ~5 milj. merkkiä)
const BK_DONE = "satni-backup-done";  // sessionStorage: ilmoitus uudelleenlatauksen jälkeen
const BK_LAST = "satni-backup-last";  // viimeisin vienti (päivämäärä), vain tämän laitteen tieto

const BK_TEXTS = {
  fi: {
    title: "Varmuuskopio", sum: (d) => (d ? `Viimeksi ${d}` : "Siirrä tiedot toiseen laitteeseen"),
    intro: "Tallenna asetukset, omat sanalistat, suosikit, historia, harjoittelun edistyminen ja pelien ennätykset yhteen tiedostoon (.satnibackup). Tiedoston voi avata Sátni FST:llä millä tahansa laitteella: Androidissa, Windowsissa, Linuxissa ja selaimessa.",
    exportB: "Tallenna varmuuskopio", exportD: "Tiedosto .satnibackup", shareB: "Jaa varmuuskopio", shareD: "Lähetä esim. sähköpostiin tai pilvipalveluun",
    importB: "Palauta varmuuskopio", importD: "Avaa .satnibackup-tiedosto", regB: "Avaa tiedostot Sátni FST:llä", regD: "Sátni FST:n tiedostot (.satni, .satnibackup, .satnivoices) aukeavat tällä ohjelmalla",
    regOk: "Tiedostotyypit rekisteröity. Tiedostot aukeavat nyt kaksoisnapsautuksella.", regFail: "Rekisteröinti ei onnistunut.",
    note: "Ladatut äänet eivät ole varmuuskopiossa: ne siirretään omana tiedostonaan (Asetukset → Äänet ja lataukset → Lataukset → Siirrä äänet toiselle laitteelle) tai ladataan uudelleen. Tiedostossa ei ole salasanoja eikä muita henkilötietoja kuin omat valintasi.",
    saved: "Varmuuskopio tallennettu", bad: "Tiedosto ei ole Sátni FST:n varmuuskopio tai se on vioittunut.", big: "Tiedosto on liian suuri.",
    askTitle: "Palauta varmuuskopio", from: (d, v) => `Tehty ${d}${v ? ` · versio ${v}` : ""}`,
    lists: (n) => (n === 1 ? "1 oma lista" : `${n} omaa listaa`), favs: (n) => (n === 1 ? "1 suosikki" : `${n} suosikkia`), hist: (n) => (n === 1 ? "1 haku historiassa" : `${n} hakua historiassa`), srs: (n) => (n === 1 ? "1 kerrattava sana" : `${n} kerrattavaa sanaa`), tops: (n) => `ennätykset ${n} pelistä`,
    settingsI: "asetukset", mergeB: "Yhdistä", replaceB: "Korvaa", vxStopped: "Äänten tallennus peruttiin", vxRStopped: "Palautus keskeytettiin. Jo palautetut äänet jäivät laitteelle.", cancel: "Peruuta",
    mergeD: "Yhdistä: mitään ei poisteta. Listat, suosikit, historia, ennätykset ja kerrattavat yhdistetään; asetukset tulevat varmuuskopiosta.",
    replaceD: "Korvaa: tämän laitteen asetukset, listat ja edistyminen korvataan varmuuskopion tiedoilla.",
    linkWarn: "Tiedot tulevat linkistä. Avaa vain siirtolinkkejä, jotka teit itse: Korvaa poistaisi tämän laitteen listat ja edistymisen.",
    replaceAsk: "Korvataanko tämän laitteen tiedot? Nykyiset omat listat, suosikit ja ennätykset poistuvat.", replaceYes: "Korvaa tiedot",
    vxB: "Tallenna äänet tiedostoon", vxD: (x) => x || "Ei ladattuja ääniä", vxShare: "Jaa äänitiedosto", vxIn: "Palauta äänet", vxInD: "Avaa .satnivoices-tiedosto",
    vxLa: "Sanastojen ja harjoitusten äänet eivät ole tiedostossa: lataa ne uudella laitteella (Asetukset → Äänet ja lataukset → Suomi, norja ja englanti).", vxNote: "Tallenna ladatut äänet (Máhtte, Sunná, sanaäänet ja tallennetut ääntämiset) omaan tiedostoonsa (.satnivoices) ja palauta ne toisella laitteella ilman uutta latausta. Äänet eivät ole varmuuskopiossa.",
    vxNone: "Laitteella ei ole ladattuja ääniä.", vxBuilding: (n) => `Kootaan ääniä… ${n}`, vxWriting: (p) => `Tallennetaan… ${p} %`, vxSaved: "Äänitiedosto tallennettu",
    vxBad: "Tiedosto ei ole Sátni FST:n äänitiedosto tai se on vioittunut.", vxTitle: "Palauta äänet", vxFrom: (d, n, sz) => `Tehty ${d} · ${n} ${n === "1" ? "äänite" : "äänitettä"} · ${sz}`,
    vxGo: "Palauta", vxRestoring: (a, b) => `Palautetaan… ${a} / ${b}`, vxDone: "Äänet palautettu", vxEmpty: "Tiedostossa ei ole palautettavia ääniä.", readFail: "Tiedostoa ei voitu lukea.",
    vxWords: (l, n) => `sanaäänet ${l}${n ? ` (${n})` : ""}`, vxLangs: { fi: "suomi", nb: "norja", en: "englanti" }, vxTts: (n) => (n === 1 ? "1 tallennettu ääntäminen" : `${n} tallennettua ääntämistä`),
    moveT: "Sátni FST on muuttanut: satni.somby.fi", moveD: "Siirry uuteen osoitteeseen. Suosikit, historia, omat listat ja muut tiedot tulevat mukana.",
    moveBig: "Tiedot ovat liian suuret linkkiin. Tallenna varmuuskopio ja avaa se uudessa osoitteessa (Asetukset → Varmuuskopio).",
    done: "Varmuuskopio palautettu", doneCut: "Varmuuskopio palautettu. Kaikki listat tai sanat eivät mahtuneet: enintään 200 listaa ja 500 sanaa listassa.", newer: "Varmuuskopio on tehty uudemmalla versiolla. Kaikki valinnat eivät ehkä toimi tässä versiossa.",
  },
  nb: {
    title: "Sikkerhetskopi", sum: (d) => (d ? `Sist ${d}` : "Flytt dataene til en annen enhet"),
    intro: "Lagre innstillinger, egne ordlister, favoritter, historikk, øvingsfremdrift og spillrekorder i én fil (.satnibackup). Filen kan åpnes med Sátni FST på alle enheter: Android, Windows, Linux og i nettleseren.",
    exportB: "Lagre sikkerhetskopi", exportD: "Fil .satnibackup", shareB: "Del sikkerhetskopi", shareD: "Send f.eks. til e-post eller en skytjeneste",
    importB: "Gjenopprett sikkerhetskopi", importD: "Åpne en .satnibackup-fil", regB: "Åpne filer med Sátni FST", regD: "Sátni FST-filer (.satni, .satnibackup, .satnivoices) åpnes med dette programmet",
    regOk: "Filtypene er registrert. Filene åpnes nå med dobbeltklikk.", regFail: "Registreringen mislyktes.",
    note: "Nedlastede lyder er ikke med i sikkerhetskopien: de flyttes som en egen fil (Innstillinger → Lyd og nedlastinger → Nedlastinger → Flytt lydene til en annen enhet) eller lastes ned på nytt. Filen inneholder ingen passord eller andre personopplysninger enn dine egne valg.",
    saved: "Sikkerhetskopien er lagret", bad: "Filen er ikke en sikkerhetskopi fra Sátni FST, eller den er skadet.", big: "Filen er for stor.",
    askTitle: "Gjenopprett sikkerhetskopi", from: (d, v) => `Laget ${d}${v ? ` · versjon ${v}` : ""}`,
    lists: (n) => (n === 1 ? "1 egen liste" : `${n} egne lister`), favs: (n) => (n === 1 ? "1 favoritt" : `${n} favoritter`), hist: (n) => `${n} søk i historikken`, srs: (n) => `${n} ord til repetisjon`, tops: (n) => `rekorder i ${n} spill`,
    settingsI: "innstillinger", mergeB: "Slå sammen", replaceB: "Erstatt", vxStopped: "Lagringen av stemmer ble avbrutt", vxRStopped: "Gjenopprettingen ble avbrutt. Lydene som rakk å bli gjenopprettet, er beholdt.", cancel: "Avbryt",
    mergeD: "Slå sammen: ingenting slettes. Lister, favoritter, historikk, rekorder og repetisjonsord slås sammen; innstillingene hentes fra sikkerhetskopien.",
    replaceD: "Erstatt: innstillinger, lister og fremdrift på denne enheten erstattes med dataene i sikkerhetskopien.",
    linkWarn: "Dataene kommer fra en lenke. Åpne bare flyttelenker du har laget selv: Erstatt ville slette listene og fremdriften på denne enheten.",
    replaceAsk: "Vil du erstatte dataene på denne enheten? Nåværende egne lister, favoritter og rekorder slettes.", replaceYes: "Erstatt dataene",
    vxB: "Lagre lydene i en fil", vxD: (x) => x || "Ingen nedlastede lyder", vxShare: "Del lydfilen", vxIn: "Gjenopprett lyder", vxInD: "Åpne en .satnivoices-fil",
    vxLa: "Lydene til ordlister og øvelser er ikke med i filen: last dem ned på den nye enheten (Innstillinger → Lyd og nedlastinger → Finsk, norsk og engelsk).", vxNote: "Lagre de nedlastede lydene (Máhtte, Sunná, ordlyder og lagrede uttaler) i en egen fil (.satnivoices) og gjenopprett dem på en annen enhet uten ny nedlasting. Lydene er ikke med i sikkerhetskopien.",
    vxNone: "Det er ingen nedlastede lyder på enheten.", vxBuilding: (n) => `Samler lyder … ${n}`, vxWriting: (p) => `Lagrer … ${p} %`, vxSaved: "Lydfilen er lagret",
    vxBad: "Filen er ikke en lydfil fra Sátni FST, eller den er skadet.", vxTitle: "Gjen\u00adopprett lyder", vxFrom: (d, n, sz) => `Laget ${d} · ${n} opptak · ${sz}`,
    vxGo: "Gjenopprett", vxRestoring: (a, b) => `Gjenoppretter … ${a} / ${b}`, vxDone: "Lydene er gjenopprettet", vxEmpty: "Filen har ingen lyder å gjenopprette.", readFail: "Filen kunne ikke leses.",
    vxWords: (l, n) => `ordlyder ${l}${n ? ` (${n})` : ""}`, vxLangs: { fi: "finsk", nb: "norsk", en: "engelsk" }, vxTts: (n) => (n === 1 ? "1 lagret uttale" : `${n} lagrede uttaler`),
    moveT: "Sátni FST har flyttet: satni.somby.fi", moveD: "Gå til den nye adressen. Favoritter, historikk, egne lister og andre data blir med.",
    moveBig: "Dataene er for store for en lenke. Lagre en sikkerhetskopi og åpne den på den nye adressen (Innstillinger → Sikkerhetskopi).",
    done: "Sikkerhetskopien er gjenopprettet", doneCut: "Sikkerhetskopien er gjenopprettet. Ikke alle lister eller ord fikk plass: høyst 200 lister og 500 ord per liste.", newer: "Sikkerhetskopien er laget med en nyere versjon. Ikke alle valg fungerer kanskje i denne versjonen.",
  },
  en: {
    title: "Backup", sum: (d) => (d ? `Last ${d}` : "Move your data to another device"),
    intro: "Save your settings, own word lists, favourites, history, practice progress and game records in one file (.satnibackup). The file opens in Sátni FST on any device: Android, Windows, Linux and in the browser.",
    exportB: "Save backup", exportD: ".satnibackup file", shareB: "Share backup", shareD: "Send it to e-mail or cloud storage, for example",
    importB: "Restore backup", importD: "Open a .satnibackup file", regB: "Open files with Sátni FST", regD: "Sátni FST files (.satni, .satnibackup, .satnivoices) open in this program",
    regOk: "File types registered. The files now open with a double-click.", regFail: "Registration failed.",
    note: "Downloaded voices aren't in the backup: move them as a file of their own (Settings → Sounds and downloads → Downloads → Move sounds to another device) or download them again. The file holds no passwords and no personal data other than your own choices.",
    saved: "Backup saved", bad: "This file isn't a Sátni FST backup, or it is damaged.", big: "The file is too large.",
    askTitle: "Restore backup", from: (d, v) => `Made ${d}${v ? ` · version ${v}` : ""}`,
    lists: (n) => (n === 1 ? "1 own list" : `${n} own lists`), favs: (n) => (n === 1 ? "1 favourite" : `${n} favourites`), hist: (n) => (n === 1 ? "1 search in history" : `${n} searches in history`), srs: (n) => (n === 1 ? "1 word to review" : `${n} words to review`), tops: (n) => (n === 1 ? "records in 1 game" : `records in ${n} games`),
    settingsI: "settings", mergeB: "Merge", replaceB: "Replace", vxStopped: "Saving the voices was cancelled", vxRStopped: "Restoring was cancelled. The voices restored so far were kept.", cancel: "Cancel",
    mergeD: "Merge: nothing is deleted. Lists, favourites, history, records and review words are combined; settings come from the backup.",
    replaceD: "Replace: the settings, lists and progress on this device are replaced with the backup.",
    linkWarn: "This data comes from a link. Only open move links you made yourself: Replace would delete the lists and progress on this device.",
    replaceAsk: "Replace the data on this device? Your current own lists, favourites and records will be deleted.", replaceYes: "Replace data",
    vxB: "Save voices to a file", vxD: (x) => x || "No downloaded voices", vxShare: "Share voice file", vxIn: "Restore voices", vxInD: "Open a .satnivoices file",
    vxLa: "The sounds for word lists and practice aren't in the file: download them on the new device (Settings → Sounds and downloads → Finnish, Norwegian and English).", vxNote: "Save the downloaded voices (Máhtte, Sunná, word sounds and saved pronunciations) to a file of their own (.satnivoices) and restore them on another device without downloading again. Voices aren't part of the backup.",
    vxNone: "There are no downloaded voices on this device.", vxBuilding: (n) => `Collecting voices… ${n}`, vxWriting: (p) => `Saving… ${p} %`, vxSaved: "Voice file saved",
    vxBad: "This file isn't a Sátni FST voice file, or it is damaged.", vxTitle: "Restore voices", vxFrom: (d, n, sz) => `Made ${d} · ${n} ${n === "1" ? "recording" : "recordings"} · ${sz}`,
    vxGo: "Restore", vxRestoring: (a, b) => `Restoring… ${a} / ${b}`, vxDone: "Voices restored", vxEmpty: "This file has no voices to restore.", readFail: "The file couldn't be read.",
    vxWords: (l, n) => `word sounds ${l}${n ? ` (${n})` : ""}`, vxLangs: { fi: "Finnish", nb: "Norwegian", en: "English" }, vxTts: (n) => (n === 1 ? "1 saved pronunciation" : `${n} saved pronunciations`),
    moveT: "Sátni FST has moved: satni.somby.fi", moveD: "Go to the new address. Your favourites, history, own lists and other data come along.",
    moveBig: "Your data is too large for a link. Save a backup and open it at the new address (Settings → Backup).",
    done: "Backup restored", doneCut: "Backup restored. Not all lists or words fitted: at most 200 lists and 500 words per list.", newer: "This backup was made with a newer version. Some choices may not work in this version.",
  },
};
const bkT = (k, ...a) => { const L = BK_TEXTS[typeof sanastoLang === "function" ? sanastoLang() : "fi"] || BK_TEXTS.fi; const v = L[k] ?? BK_TEXTS.fi[k]; return typeof v === "function" ? v(...a) : v; };

// --- Uusi osoite (käyttäjä 13.12.): satni.somby.fi ---
// Vanhassa osoitteessa (sombyduodji.github.io/satni-fst/) aloitussivulla kortti, joka vie tämän selaimen tiedot (sama
// sisältö kuin varmuuskopiossa, pakattuna) linkin osassa #/siirto/… uuteen osoitteeseen. Osoitteen #-osa ei lähde
// palvelimelle. Uudessa osoitteessa avautuu tavallinen varmuuskopion tuonti (Yhdistä / Korvaa).
const BK_NEW_APP = "https://satni.somby.fi/app/", BK_MOVE_MAX = 1_500_000;
const bkOldSite = () => location.hostname === "sombyduodji.github.io" && location.pathname.startsWith("/satni-fst/");
window.bkOldSite = bkOldSite;
async function bkMove() {
  let url = BK_NEW_APP;
  if (typeof CompressionStream === "function") {
    try {
      const code = "1." + omB64(await omPipe(new TextEncoder().encode(bkBuild()), new CompressionStream("deflate-raw")));
      if (code.length > BK_MOVE_MAX) { toast(bkT("moveBig"), 9000); bkExport(); return; }
      url += "#/siirto/" + code;
    } catch (e) { /* uuteen osoitteeseen ilman tietoja */ }
  }
  location.href = url;
}
window.bkMove = bkMove;
async function bkReceive(code) {
  const m = String(code).match(/^1\.([A-Za-z0-9_-]+)$/);
  if (!m || m[1].length > BK_MOVE_MAX || typeof DecompressionStream !== "function") throw new Error("format");
  const text = new TextDecoder("utf-8", { fatal: true }).decode(await omInflate(omUnB64(m[1]), BK_MAX));
  if (!bkOpenText(text, true)) throw new Error("bad");
}
window.bkReceive = bkReceive;

const bkGet = (k) => { try { return localStorage.getItem(k); } catch (e) { return null; } };
const bkJson = (s, d) => { try { const v = JSON.parse(s); return v ?? d; } catch (e) { return d; } };
const bkObj = (v) => v && typeof v === "object" && !Array.isArray(v);
// Avaimet, joiden arvo on JSON-taulukko (a) tai -olio (o); muut ovat lukuja tai merkkijonoja
const BK_SHAPE = { "satni-settings": "o", "satni-omat": "a", "satni-harj-srs": "o", "satni-p2-pairs": "o", "satni-peli-top": "o", "satni-peli-pokaalit": "o", "satni-puuttuvat": "o", "satni-tarkistus": "o" };
const bkLoc = () => ({ fi: "fi-FI", nb: "nb-NO", en: "en-GB" }[typeof sanastoLang === "function" ? sanastoLang() : "fi"] || "fi-FI");
const bkShow = (iso) => { const d = iso ? new Date(iso + "T12:00:00") : null; return d && !isNaN(d) ? d.toLocaleDateString(bkLoc()) : iso; };
const bkDate = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;

// --- Vienti ---
function bkBuild() {
  if (typeof saveSettings === "function") saveSettings();  // muistissa olevat asetukset ensin talteen
  const data = {};
  for (const k of BK_KEYS) { const v = bkGet(k); if (v != null) data[k] = v; }
  // Äänten valinta lasketaan laitteen nykytilasta (ei vanhaa palautuksesta jäänyttä arvoa)
  delete data["satni-audio-wish"];
  try { const w = typeof window.awCurrent === "function" ? window.awCurrent() : null; if (w) data["satni-audio-wish"] = JSON.stringify(w); } catch (e) { /* ilman äänten valintaa */ }
  return JSON.stringify({ satni: "backup", v: BK_FORMAT, app: window.SATNI_VERSION || "", platform: window.SATNI_PLATFORM || (IS_DESKTOP ? "desktop" : "web"), created: new Date().toISOString(), data });
}
const bkFileName = () => `satni-fst-${bkDate()}.satnibackup`;
function bkMarkSaved() {
  try { localStorage.setItem(BK_LAST, bkDate()); } catch (e) { /* ei tallennusta */ }
  bkRender();
}
async function bkExport(share = false) {
  const name = bkFileName(), text = bkBuild();
  // Android: tallennus valittuun paikkaan (SAF) tai jakovalikko
  const A = window.SatniApp;
  if (A && typeof A.saveFile === "function" && !share) { try { if (A.saveFile(name, text)) return; } catch (e) { /* lataus */ } }
  if (A && typeof A.shareFile === "function" && share) { try { if (A.shareFile(name, text)) { bkMarkSaved(); return; } } catch (e) { /* lataus */ } }
  // Selain puhelimessa: jako tiedostona, jos selain osaa
  if (share && navigator.canShare) {
    try {
      const f = new File([text], name, { type: "application/octet-stream" });
      if (navigator.canShare({ files: [f] })) { await navigator.share({ files: [f] }); bkMarkSaved(); return; }
    } catch (e) { if (e && e.name === "AbortError") return; }
  }
  // Työpöytä: tallennusikkuna voidaan perua, joten ilmoitus vasta kun tiedosto on kirjoitettu (AppImage-testi 18.12.)
  if (IS_DESKTOP) { bkDlWait[name] = (ok) => { if (ok) { bkMarkSaved(); toast(bkT("saved")); } }; omDownload(name, text); return; }
  omDownload(name, text);
  bkMarkSaved();
  toast(bkT("saved"));
}
// Uudelleenlataus vasta, kun suljetun ikkunan historiamerkinnän poisto (history.go) on valmis: muuten history.go
// saattoi perua latauksen, ja palautus jäi näkymättä (AppImage-testi 18.12., Yhdistä)
function bkReload() { setTimeout(() => whenOverlayHistoryIdle(() => location.reload()), 0); }
// Työpöytäversion lataus valmis tai peruttu (satni_desktop.py save_download kutsuu ehdotetulla tiedostonimellä)
const bkDlWait = {};
window.satniDownloadDone = (name, ok) => { const f = bkDlWait[name]; delete bkDlWait[name]; if (f) f(!!ok); };
// Android: SAF-tallennus valmis (MainActivity kutsuu)
window.bkSaved = (ok) => { if (ok) { bkMarkSaved(); toast(bkT("saved")); } };

// --- Tuonti ---
function bkParse(text) {
  if (typeof text !== "string" || text.length > BK_MAX) return null;
  const j = bkJson(text, null);
  if (!bkObj(j) || j.satni !== "backup" || !bkObj(j.data)) return null;
  const fmt = Number.isInteger(j.v) && j.v > 0 ? j.v : 1;
  let src = { ...j.data };
  for (let v = fmt; v < BK_FORMAT; v++) { try { src = BK_MIGRATE[v] ? BK_MIGRATE[v](src) || src : src; } catch (e) { return null; } }
  const data = {};
  for (const k of BK_KEYS) {
    const v = src[k];
    if (typeof v !== "string" || v.length > BK_VAL_MAX) continue;
    // Vioittunut JSON-arvo hylkää koko tiedoston (verkkotesti 17.12.: Korvaa kirjoitti omiksi listoiksi "[[[[" ja listat katosivat)
    const shape = BK_SHAPE[k];
    if (shape) { const j = bkJson(v, undefined); if (shape === "a" ? !Array.isArray(j) : !bkObj(j)) return null; }
    data[k] = v;
  }
  if (!Object.keys(data).length) return null;
  return { format: fmt, app: typeof j.app === "string" ? j.app.slice(0, 40) : "", created: typeof j.created === "string" ? j.created.slice(0, 30) : "", data };
}
const bkIsBackup = (text) => /^\s*\{\s*"satni"\s*:\s*"backup"/.test(String(text || "").slice(0, 200));

// Yhdistäminen: mitään ei poisteta. Avainkohtaiset säännöt; muut (valinnat) varmuuskopiosta.
const bkUnion = (a, b, max) => { const out = [...(Array.isArray(a) ? a : [])]; for (const x of Array.isArray(b) ? b : []) if (!out.includes(x)) out.push(x); return max ? out.slice(0, max) : out; };
let bkCut = false;  // yhdistämisessä jäi listoja tai sanoja pois (ilmoitus palautuksen jälkeen)
const BK_MERGE = {
  "satni-settings": (cur, b) => {
    const c = bkJson(cur, {}), n = bkJson(b, {});
    if (!bkObj(n)) return cur;
    const out = { ...(bkObj(c) ? c : {}), ...n };
    // Vanhan varmuuskopion merkintätapa on vanha oletus, ei valinta (app.js: ocrStyleV): laitteen oma jää
    for (const k of ["mainLang", "autoLang"]) if (n[k] == null) delete out[k];  // hakukielet kokonaan varmuuskopiosta (kielet.js)
    if (n.deu == null) delete out.deu;  // vanhassa varmuuskopiossa saksa on exp.deuMt-kytkimessä (kielet.js: deuOn)
    if (n.ocrStyleV == null && bkObj(c) && c.ocrStyle) out.ocrStyle = c.ocrStyle;
    for (const k of ["favourites", "history"]) out[k] = bkUnion(c && c[k], n[k], k === "history" ? 200 : 0).filter((w) => typeof w === "string");
    return JSON.stringify(out);
  },
  "satni-omat": (cur, b) => {
    const c = bkJson(cur, []), n = bkJson(b, []);
    const out = Array.isArray(c) ? c.filter((o) => o && typeof o.u === "string") : [];
    for (let o of Array.isArray(n) ? n : []) {
      if (!o || typeof o.u !== "string" || !Array.isArray(o.w)) continue;
      const have = out.find((x) => x.u === o.u);
      if (!have) {
        // Sama nimi ja samat sanat jo laitteella omalla tunnuksellaan (tuotu tiedostosta tai QR-koodista): ei kopiota "(2)" (B170-376)
        const sama = (x) => Array.isArray(x.w) && x.w.length === o.w.length && String(x.n || "").trim().toLowerCase() === String(o.n || "").trim().toLowerCase() &&
          o.w.every((w, i) => bkObj(w) && bkObj(x.w[i]) && Object.keys(w).every((k) => JSON.stringify(w[k]) === JSON.stringify(x.w[i][k])));
        if (out.some(sama)) continue;
        // Enintään OM_MAX_LISTS listaa ja OM_MAX_WORDS sanaa (AppImage-testi 19.12.: yhdistäminen vei yli 200 listan)
        if (out.length >= OM_MAX_LISTS) { bkCut = true; continue; }
        if (o.w.length > OM_MAX_WORDS) { o = { ...o, w: o.w.slice(0, OM_MAX_WORDS) }; bkCut = true; }
        // Eri lista samalla nimellä: varmuuskopion lista saa numeron (testi 10.12.: kaksi "Yhteinen"-listaa)
        const names = new Set(out.map((x) => String(x.n || "").toLowerCase())), base = String(o.n || "").slice(0, 60);
        let nm = base;
        for (let i = 2; names.has(nm.toLowerCase()); i++) { const suf = ` (${i})`; nm = base.slice(0, 60 - suf.length).trimEnd() + suf; }
        out.push({ ...o, n: nm }); continue;
      }
      // Sama lista molemmissa: puuttuvat sanat varmuuskopiosta perään
      have.w = Array.isArray(have.w) ? have.w : [];
      const key = (w) => `${w && w.l}|${w && w.p}`, seen = new Set(have.w.map(key));
      for (const w of o.w) if (w && !seen.has(key(w))) { if (have.w.length >= OM_MAX_WORDS) { bkCut = true; break; } have.w.push(w); seen.add(key(w)); }
    }
    return JSON.stringify(out);
  },
  "satni-harj-srs": (cur, b) => JSON.stringify({ ...bkJson(b, {}), ...bkJson(cur, {}) }),
  "satni-p2-pairs": (cur, b) => JSON.stringify({ ...bkJson(b, {}), ...bkJson(cur, {}) }),
  // Karttapeli: kullekin elämien määrälle parempi ennätys (B170-120)
  "satni-karttapeli": (cur, b) => {
    const c = bkJson(cur, {}), n = bkJson(b, {}); if (!bkObj(n)) return cur;
    const o = bkObj(c) ? c : {}, paras = {};
    for (const p of [o.paras, n.paras]) for (const [k, v] of Object.entries(bkObj(p) ? p : {})) if (typeof v === "number" && v >= 0) paras[k] = Math.max(paras[k] || 0, v);
    return JSON.stringify({ ...o, ...n, paras });
  },
  "satni-peli-top": (cur, b) => {
    const c = bkJson(cur, {}), n = bkJson(b, {}), out = bkObj(c) ? { ...c } : {};
    for (const [k, list] of Object.entries(bkObj(n) ? n : {})) {
      if (!Array.isArray(list)) continue;
      const all = [...(Array.isArray(out[k]) ? out[k] : []), ...list].filter((x) => x && typeof x.score === "number");
      const seen = new Set();
      out[k] = all.sort((a, b2) => b2.score - a.score).filter((x) => { const id = `${x.score}|${x.date}`; if (seen.has(id)) return false; seen.add(id); return true; }).slice(0, 3);
    }
    return JSON.stringify(out);
  },
  "satni-peli-pokaalit": (cur, b) => JSON.stringify(pokMerge(bkJson(cur, {}), bkJson(b, {}))),
  "satni-peli-games": (cur, b) => String(Math.max(+bkJson(cur, 0) || 0, +bkJson(b, 0) || 0)),
  "satni-harj-siirto": (cur, b) => String(Math.max(+cur || 0, +b || 0)),
  "satni-puuttuvat": (cur, b) => {
    const c = bkJson(cur, {}), n = bkJson(b, {}), out = bkObj(c) ? { ...c } : {};
    // Sanakohtaisesti vahvempi tila voittaa: lähetetty > luonnos > ohitettu (1.6.0, käyttäjä 13.12.: laitteen luonnos ei saa peittää
    // varmuuskopion lähetettyä vastausta, ettei jo lähetettyä sanaa ehdoteta uudelleen); tasatilanteessa laitteen oma
    const rank = (m) => ({ sent: 3, draft: 2, skip: 1 })[bkObj(m) ? m.st : ""] || 0;
    for (const [lang, marks] of Object.entries(bkObj(n) ? n : {})) {
      if (!bkObj(marks)) continue;
      const mine = bkObj(out[lang]) ? out[lang] : {}, merged = { ...mine };
      for (const [k, m] of Object.entries(marks)) if (!(k in mine) || rank(m) > rank(mine[k])) merged[k] = m;
      out[lang] = merged;
    }
    return JSON.stringify(out);
  },
  "satni-tarkistus": (cur, b) => BK_MERGE["satni-puuttuvat"](cur, b),  // sama rakenne: { sana: { "lemma|pos": merkintä } }
  // Päivän Árvit: laitteen oma tila, jos sellainen on (saman päivän arvaukset)
  "satni-arvadus": (cur, b) => cur ?? b,
  "satni-arvadus-smn": (cur, b) => cur ?? b,
};
function bkSummary(d) {
  const s = bkJson(d["satni-settings"], {}), lists = bkJson(d["satni-omat"], []), srs = bkJson(d["satni-harj-srs"], {}), top = bkJson(d["satni-peli-top"], {});
  const items = [];
  if (Array.isArray(lists) && lists.length) items.push(bkT("lists", lists.length));
  if (bkObj(s) && Array.isArray(s.favourites) && s.favourites.length) items.push(bkT("favs", s.favourites.length));
  if (bkObj(s) && Array.isArray(s.history) && s.history.length) items.push(bkT("hist", s.history.length));
  const nSrs = bkObj(srs) ? Object.values(srs).filter(Array.isArray).length : 0;
  if (nSrs) items.push(bkT("srs", nSrs));
  const nTop = bkObj(top) ? Object.keys(top).length : 0;
  if (nTop) items.push(bkT("tops", nTop));
  if (d["satni-settings"]) items.push(bkT("settingsI"));
  return items;
}
const bkVer = (v) => String(v || "").split(/[.-]/).slice(0, 3).map((x) => +x || 0);
const bkNewer = (v) => { const a = bkVer(v), b = bkVer(window.SATNI_VERSION); for (let i = 0; i < 3; i++) if (a[i] !== b[i]) return a[i] > b[i]; return false; };

function bkApply(b, mode) {
  // Ennen muutoksia talteen: jos tallennus epäonnistuu kesken (tila täynnä), laitteen tiedot palautetaan eikä
  // Korvaa-tila jätä niitä poistetuiksi (Windows-testi 19.12.: 6 Mt:n tiedosto näytti selaimen englanninkielisen virheen)
  bkCut = false;
  const keys = [...new Set([...BK_KEYS, ...Object.keys(b.data)])], before = {};
  for (const k of keys) before[k] = bkGet(k);
  try {
    // Korvaa: laitteen asetukset jäävät, jos varmuuskopiossa ei ole asetuksia (muuten kielen valinta kysyttäisiin uudelleen)
    if (mode === "replace") for (const k of BK_KEYS) if (k !== "satni-settings" || b.data[k]) localStorage.removeItem(k);
    for (const [k, v] of Object.entries(b.data)) {
      const cur = mode === "replace" ? null : localStorage.getItem(k);
      const m = BK_MERGE[k];
      // Korvaa: omat listat silti 200 listan ja 500 sanan rajoihin (AppImage-testi 19.12.: muokattu tiedosto toi 210 listaa)
      localStorage.setItem(k, cur != null && m ? m(cur, v) : k === "satni-omat" && m ? m("[]", v) : v);
    }
    sessionStorage.setItem(BK_DONE, bkCut ? "cut" : "1");
  } catch (e) {
    // Ensin pois kaikki kesken jäänyt: muuten uudet isot arvot vievät tilan ja vanhat omat listat eivät enää mahdu (B170-401)
    for (const k of keys) { try { if (bkGet(k) !== before[k]) localStorage.removeItem(k); } catch (e2) { /* ei tallennusta */ } }
    for (const k of keys) { try { if (before[k] != null && bkGet(k) !== before[k]) localStorage.setItem(k, before[k]); } catch (e2) { /* ei tallennusta */ } }
    const full = e && (e.name === "QuotaExceededError" || e.code === 22 || /quota/i.test(String(e.message)));
    toast(bkT(full ? "big" : "bad"), 6000);
    return;
  }
  bkReload();
}
function bkAskReplace(b) {
  const d = omDialog(`<h2>${esc(bkT("replaceB"))}</h2><p>${esc(bkT("replaceAsk"))}</p>` +
    `<div class="dialog-actions">${omBtn("no", bkT("cancel"))}${omBtn("yes", bkT("replaceYes"), "danger-btn")}</div>`);
  d.addEventListener("click", (e) => {
    const a = e.target.closest("[data-om-act]")?.dataset.omAct;
    if (!a) return;
    d.close();
    if (a === "yes") bkApply(b, "replace");
  });
  if (!d.open) d.showModal();
}
// fromLink: siirtolinkistä tulleet tiedot (yötesti 14.12., käyttäjä 14.12.): kuka tahansa voi lähettää #/siirto/-linkin, joten
// ikkuna kertoo sen; Yhdistä on yhä ensisijainen ja Korvaa kysyy erikseen
function bkOpenText(text, fromLink = false) {
  if (typeof text === "string" && text.length > BK_MAX) { toast(bkT("big")); return false; }
  const b = bkParse(text);
  if (!b) { toast(bkT("bad"), 6000); return false; }
  const when = b.created ? new Date(b.created) : null;
  const items = bkSummary(b.data);
  const d = omDialog(`<h2>${esc(bkT("askTitle"))}</h2>` +
    `<p>${esc(bkT("from", when && !isNaN(when) ? when.toLocaleDateString(bkLoc()) : "?", b.app))}</p>` +
    (items.length ? `<ul class="bk-sum">${items.map((x) => `<li>${esc(x)}</li>`).join("")}</ul>` : "") +
    (b.format > BK_FORMAT || bkNewer(b.app) ? `<p class="bk-warn">${esc(bkT("newer"))}</p>` : "") +
    (fromLink ? `<p class="bk-warn">${esc(bkT("linkWarn"))}</p>` : "") +
    `<p class="set-note">${esc(bkT("mergeD"))}</p><p class="set-note">${esc(bkT("replaceD"))}</p>` +
    `<div class="dialog-actions">${omBtn("cancel", bkT("cancel"))}${omBtn("replace", bkT("replaceB"))}${omBtn("merge", bkT("mergeB"), "primary")}</div>`);
  d.addEventListener("click", (e) => {
    const a = e.target.closest("[data-om-act]")?.dataset.omAct;
    if (!a) return;
    d.close();
    if (a === "merge") bkApply(b, "merge");
    else if (a === "replace") bkAskReplace(b);
  });
  if (!d.open) d.showModal();
  return true;
}
window.bkOpenText = bkOpenText;
window.bkIsBackup = bkIsBackup;
function bkReadFile(f) {
  if (!f) return;
  if (vxIsName(f.name)) { vxRestoreBlob(f); return; }
  if (f.size > BK_MAX) { toast(bkT("big")); return; }
  const r = new FileReader();
  r.onload = () => bkOpenText(String(r.result || ""));
  r.readAsText(f);
}
window.bkReadFile = bkReadFile;
function bkPick() {
  const inp = document.createElement("input");
  inp.type = "file"; inp.accept = ".satnibackup,application/json";
  inp.onchange = () => bkReadFile(inp.files && inp.files[0]);
  inp.click();
}

// --- Työpöytä: tiedostotyyppien rekisteröinti (satni_desktop.py: satni-register-files) ---
async function bkRegister() {
  try {
    const r = await fetch("satni-register-files", { method: "POST" });
    toast(bkT(r.ok ? "regOk" : "regFail"), 6000);
  } catch (e) { toast(bkT("regFail"), 6000); }
}

// --- Asetussivu ---
// Selain jakaa vain sallittuja tiedostotyyppejä (Chrome: .txt, kuvat jne.); muuten Jaa vain latasi tiedoston (käyttäjä 10.12.)
const bkWebShare = (ext) => { try { return !IS_DESKTOP && !!navigator.canShare && navigator.canShare({ files: [new File(["x"], "satni" + ext, { type: "application/octet-stream" })] }); } catch (e) { return false; } };
function bkRender() {
  const box = document.getElementById("bk-settings");
  const last = bkGet(BK_LAST);
  const sum = document.getElementById("sum-backup");
  if (sum) sum.textContent = bkT("sum", last && bkShow(last));
  if (!box) return;
  const nav = (act, ico, b, d) => `<button type="button" class="set-nav" data-bk-act="${act}">${bkIco(ico)}` +
    `<span class="set-txt"><b>${esc(b)}</b><small>${esc(d)}</small></span></button>`;
  const canShare = !!(window.SatniApp && window.SatniApp.shareFile) || bkWebShare(".satnibackup");
  box.innerHTML = `<p class="set-intro">${esc(bkT("intro"))}</p><div class="set-card">` +
    nav("export", "💾", bkT("exportB"), last ? bkT("sum", bkShow(last)) : bkT("exportD")) +
    (canShare ? nav("share", "📤", bkT("shareB"), bkT("shareD")) : "") +
    nav("import", "📂", bkT("importB"), bkT("importD")) +
    (IS_DESKTOP ? nav("register", "🔗", bkT("regB"), bkT("regD")) : "") +
    `</div><p class="set-note">${esc(bkT("note"))}</p>` +
    // Äänet eivät kuulu varmuuskopioon: linkki Äänet ja lataukset -sivulle (QoL 11.12.)
    `<div class="set-card"><button type="button" class="set-nav" data-go="sound">${bkIco("🔊")}<span class="set-txt"><b>${esc(t("setSound"))}</b><small>${esc(t("soundLinkD"))}</small></span>${MV_NUOLI}</button></div>`;
}

window.bkRender = bkRender;
document.addEventListener("click", (e) => {
  const a = e.target.closest("[data-bk-act]")?.dataset.bkAct;
  if (!a) return;
  if (a === "export") bkExport(false);
  else if (a === "share") bkExport(true);
  else if (a === "import") bkPick();
  else if (a === "register") bkRegister();
  else if (a === "vx-export") vxExport(false);
  else if (a === "vx-share") vxExport(true);
  else if (a === "vx-import") vxPick();
});
// Ilmoitus palautuksen jälkeen (sivu ladattiin uudelleen)
setTimeout(() => { try {
  if (sessionStorage.getItem(BK_DONE)) {
    const kind = sessionStorage.getItem(BK_DONE);
    sessionStorage.removeItem(BK_DONE);
    setTimeout(() => toast(bkT(kind === "voices" ? "vxDone" : kind === "cut" ? "doneCut" : "done"), kind === "cut" ? 8000 : 5000), 1200);
    // Varmuuskopion äänten valinta: kysytään, ladataanko puuttuvat (käyttäjä 17.12.); arvo pois laitteelta käsittelyn jälkeen
    if (kind !== "voices") {
      const w = bkJson(bkGet("satni-audio-wish"), null);
      try { localStorage.removeItem("satni-audio-wish"); } catch (e) { /* ei tallennusta */ }
      if (w && typeof window.awAfterRestore === "function") setTimeout(() => { try { window.awAfterRestore(w); } catch (e) { /* ei kysymystä */ } }, 2500);
    }
  }
} catch (e) { /* ei sessionStoragea */ } }, 0);
setTimeout(bkRender, 0);

// ===================== Äänet omassa tiedostossaan (.satnivoices, käyttäjä 10.12.) =====================
// Rakenne: "SATNIVOICES\n" (12 tavua), otsakkeen pituus (uint32, little-endian), otsake JSON (UTF-8):
// { satni: "voices", v: 1, app, created, state: { avain: arvo }, entries: [{ c: välimuisti, u: osoite, t: tyyppi, n: koko }] },
// sitten äänitteet peräkkäin entries-järjestyksessä. Välimuistit: satni-voice-<paketti>, satni-words (osoitteet
// GitHubissa) ja satni-tts (tallennetut ääntämiset, suhteellinen tts-cache/… tai tts-meta/…; ei työpöydällä, jossa ne
// ovat ohjelman omassa kansiossa). Tila: ladatut paketit, sanaäänten tasot ja versiot.
const VX_MAGIC = "SATNIVOICES\n", VX_FORMAT = 1;
const VX_HEAD_MAX = 40_000_000, VX_ENTRIES_MAX = 400_000, VX_STATE = [VP_KEY, VP_WKEY, VP_VKEY, SW_KEY];
const vxCaches = () => [...VP_PACKS.map((v) => "satni-voice-" + v), "satni-words", SW_CACHE, ...(IS_DESKTOP ? [] : ["satni-tts"])];
const vxIsName = (n) => /\.satnivoices$/i.test(String(n || ""));
const vxFmt = (b) => vpFmt(b);

// --- Tallennus ---
async function vxCollect(prog) {
  const entries = [], blobs = [];
  let total = 0;
  for (const name of vxCaches()) {
    if (vxCancel) throw vxAbortErr();
    let c;
    try { if (!(await cacheHas(name))) continue; c = await cacheOpen(name); } catch (e) { continue; }
    for (const req of await c.keys()) {
      let u = req.url;
      if (name === "satni-tts") { const i = Math.max(u.indexOf("tts-cache/"), u.indexOf("tts-meta/")); if (i < 0) continue; u = u.slice(i); }
      const r = await c.match(req);
      if (!r) continue;
      const b = await r.blob();
      // Vain äänet (käyttäjä 18.12.: hakemistot s/words.json ja sanaäänten luettelo olivat ~7,6 Mt tiedostosta, mutta
      // palautus ohittaa kaiken muun kuin äänen; luettelot haetaan uudelleen verkosta tarvittaessa)
      if (!vxIsAudio(new Uint8Array(await b.slice(0, 4).arrayBuffer()))) continue;
      entries.push({ c: name, u, t: r.headers.get("content-type") || b.type || "", n: b.size });
      blobs.push(b); total += b.size;
      if (entries.length % 100 === 0) { prog(entries.length); if (vxCancel) throw vxAbortErr(); }
    }
  }
  return { entries, blobs, total };
}
async function vxBuild(prog) {
  const { entries, blobs, total } = await vxCollect(prog);
  if (!entries.length) return null;
  const state = {};
  for (const k of VX_STATE) { const v = bkGet(k); if (v != null) state[k] = v; }
  const head = new TextEncoder().encode(JSON.stringify({ satni: "voices", v: VX_FORMAT, app: window.SATNI_VERSION || "", created: new Date().toISOString(), state, entries }));
  const len = new Uint8Array(4); new DataView(len.buffer).setUint32(0, head.length, true);
  return { blob: new Blob([VX_MAGIC, len, head, ...blobs], { type: "application/octet-stream" }), n: entries.length, total };
}
// Neutraali nimi kuten varmuuskopiossa (Windows-kierros 18.12.: "aanet" kaikilla kielillä); tiedostopääte kertoo sisällön
const vxFileName = () => `satni-fst-${bkDate()}.satnivoices`;
// Android: iso tiedosto ei mahdu tekstinä siltaan, joten se kirjoitetaan 1 Mt:n paloina (MainActivity: binBegin/binChunk/binEnd)
const vxB64 = (blob) => new Promise((ok, fail) => { const r = new FileReader(); r.onload = () => ok(String(r.result).split(",")[1] || ""); r.onerror = fail; r.readAsDataURL(blob); });
async function vxAndroidWrite(blob, name, share, prog) {
  const A = window.SatniApp;
  if (!A || typeof A.binBegin !== "function" || !A.binBegin(name)) return false;
  const CH = 1 << 20;
  for (let o = 0; o < blob.size; o += CH) {
    if (vxCancel) { A.binEnd(false, true); throw vxAbortErr(); }
    if (!A.binChunk(await vxB64(blob.slice(o, o + CH)))) { A.binEnd(false, true); return false; }
    prog(Math.round(100 * Math.min(blob.size, o + CH) / blob.size));
  }
  return A.binEnd(!!share, false);
}
let vxBusy = false, vxCancel = false;
const vxAbortErr = () => Object.assign(new Error("cancel"), { name: "AbortError" });
async function vxExport(share = false) {
  if (vxBusy) return;
  vxBusy = true; vxCancel = false;
  const st = document.getElementById("vx-status");
  // Tallennus kestää isolla äänimäärällä ~20 s (käyttäjä 18.12.): pyörivä merkki, teksti ja Peruuta
  const say = (t) => {
    if (!st) return;
    if (!t) { st.textContent = ""; return; }
    if (!st.querySelector(".vx-busy")) {
      st.innerHTML = `<span class="vx-busy"><span class="sugg-ring" aria-hidden="true"></span><span class="vx-txt"></span> <button type="button" class="link-btn vx-cancel">${esc(bkT("cancel"))}</button></span>`;
      st.querySelector(".vx-cancel").onclick = () => { vxCancel = true; };
    }
    st.querySelector(".vx-txt").textContent = t;
  };
  say(bkT("vxBuilding", 0));
  try {
    const r = await vxBuild((n) => say(bkT("vxBuilding", n)));
    if (!r) { say(""); toast(bkT("vxNone")); return; }
    const name = vxFileName();
    if (window.SatniApp && typeof window.SatniApp.binBegin === "function") {
      const ok = await vxAndroidWrite(r.blob, name, share, (p) => say(bkT("vxWriting", p)));
      say("");
      if (!ok) toast(bkT("vxBad"));
      return;  // tallennus valmis -> vxSaved (MainActivity)
    }
    if (share && navigator.canShare && !IS_DESKTOP) {
      try {
        const f = new File([r.blob], name, { type: "application/octet-stream" });
        if (navigator.canShare({ files: [f] })) { await navigator.share({ files: [f] }); say(""); return; }
      } catch (e) { if (e && e.name === "AbortError") { say(""); return; } }
    }
    const url = URL.createObjectURL(r.blob), a = document.createElement("a");
    if (IS_DESKTOP) bkDlWait[name] = (ok) => { if (ok) toast(bkT("vxSaved")); };
    a.href = url; a.download = name; document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 60000);
    say(""); if (!IS_DESKTOP) toast(bkT("vxSaved"));
  } catch (e) {
    say("");
    if (e && e.name === "AbortError") toast(bkT("vxStopped")); else toast(String(e && e.message || e), 6000);
  } finally { vxBusy = false; vxCancel = false; }
}
window.vxSaved = (ok) => { if (ok) toast(bkT("vxSaved")); };

// --- Palautus ---
async function vxHeader(blob) {
  if (!blob || blob.size < 16) return null;
  const pre = new Uint8Array(await blob.slice(0, 16).arrayBuffer());
  if (new TextDecoder().decode(pre.slice(0, 12)) !== VX_MAGIC) return null;
  const hl = new DataView(pre.buffer).getUint32(12, true);
  if (!hl || hl > VX_HEAD_MAX || 16 + hl > blob.size) return null;
  const h = bkJson(new TextDecoder().decode(await blob.slice(16, 16 + hl).arrayBuffer()), null);
  if (!bkObj(h) || h.satni !== "voices" || !Array.isArray(h.entries) || h.entries.length > VX_ENTRIES_MAX) return null;
  const allowed = new Set([...VP_PACKS.map((v) => "satni-voice-" + v), "satni-words", SW_CACHE, "satni-tts"]);
  let off = 16 + hl;
  const list = [];
  for (const e of h.entries) {
    if (!bkObj(e) || !allowed.has(e.c) || typeof e.u !== "string" || e.u.length > 2000 || !Number.isInteger(e.n) || e.n < 0) return null;
    // Ei polun ohitusta (testi 10.12.: tts-cache/../index.html olisi tallentunut sovelluksen tiedostoksi): ratkaistu osoite tarkistetaan
    let ok = false;
    try {
      if (e.c === "satni-tts") {
        const r = new URL(e.u, location.href), base = new URL(".", location.href).href;
        ok = /^tts-(cache|meta)\/[^\s\\]+$/.test(e.u) && !/\.\.|%2e/i.test(e.u) && (r.href.startsWith(base + "tts-cache/") || r.href.startsWith(base + "tts-meta/"));
      } else {
        // Saamen äänet omassa reposta 1.6.0:sta (17.12.): vanhan osoitteen (1.5.x, satni-audio/s/) leikkeet uuteen osoitteeseen
        if (e.c !== "satni-words" && e.u.startsWith(VP_OLD_S)) e.u = VP_SBASE + "s/" + e.u.slice(VP_OLD_S.length);
        const B = e.c === "satni-words" ? VP_BASE : VP_SBASE;
        ok = e.u.startsWith(B) && !/\.\.|%2e|\\/i.test(e.u.slice(B.length)) && new URL(e.u).href.startsWith(B);
      }
    } catch (x) { ok = false; }
    if (ok) list.push({ c: e.c, u: e.u, t: /^(audio\/[\w.+-]+|application\/json)$/.test(e.t) ? e.t : "application/octet-stream", off, n: e.n });
    off += e.n;
  }
  if (off > blob.size) return null;
  const state = {};
  if (bkObj(h.state)) for (const k of VX_STATE) if (typeof h.state[k] === "string" && h.state[k].length < 2_000_000) state[k] = h.state[k];
  return { v: h.v, app: String(h.app || "").slice(0, 40), created: String(h.created || "").slice(0, 30), list, state, total: off - 16 - hl };
}
// Tila: paketit yhdistetään, sanaäänten taso suurempi, versiot paketeittain
function vxMergeState(st) {
  const cur = (k, d) => bkJson(bkGet(k), d);
  const packs = { ...cur(VP_KEY, {}) };
  for (const [v, x] of Object.entries(bkJson(st[VP_KEY], {}))) if (VP_PACKS.includes(v) && x) packs[v] = 1;
  const tiers = { ...cur(VP_WKEY, {}) };
  for (const [l, t] of Object.entries(bkJson(st[VP_WKEY], {}))) if (vpWLangs.includes(l) && VP_TIERS.includes(+t)) tiers[l] = Math.max(+tiers[l] || 0, +t);
  const sw = { ...cur(SW_KEY, {}) };  // saamen sanojen tasot: suurempi voittaa
  // Saamen sanojen tasot ovat SW_TIERS (5 000 / 10 000 / 20 000), ei sanaäänten VP_TIERS: ennen vain 10 000 palautui (äänichatti 17.12.)
  for (const [v, t] of Object.entries(bkJson(st[SW_KEY], {}))) { const n = swTierOf(t); if (SW_VOICES.includes(v) && n) sw[v] = Math.max(swTierOf(sw[v]), n); }
  try { localStorage.setItem(SW_KEY, JSON.stringify(sw)); } catch (e) { /* täynnä */ }
  const ver = cur(VP_VKEY, {});
  for (const [v, x] of Object.entries(bkJson(st[VP_VKEY], {}))) if (VP_PACKS.includes(v) && bkObj(x)) ver[v] = { ...x, ...(bkObj(ver[v]) ? ver[v] : {}) };
  try { localStorage.setItem(VP_KEY, JSON.stringify(packs)); localStorage.setItem(VP_WKEY, JSON.stringify(tiers)); localStorage.setItem(VP_VKEY, JSON.stringify(ver)); } catch (e) { /* täynnä */ }
}
const vxIsAudio = (b) => b.length === 4 && (String.fromCharCode(...b) === "OggS" || String.fromCharCode(...b) === "RIFF" ||
  String.fromCharCode(...b) === "fLaC" || String.fromCharCode(b[0], b[1], b[2]) === "ID3" || (b[0] === 0xff && (b[1] & 0xe0) === 0xe0));
// Tiedosto luetaan 4 Mt:n paloina: Androidin tiedostovalitsimen tiedostossa jokainen pieni luku on hidas (Máhtten 4 830 ääntä
// kesti Motorolalla noin puoli tuntia, B170-284). Kohdat ovat tiedostossa järjestyksessä, joten yksi pala riittää muistiin
function vxReader(blob, size = 4 << 20) {
  let a = 0, buf = new Uint8Array(0);
  return async (off, n) => {
    if (off < a || off + n > a + buf.length) { buf = new Uint8Array(0); const b = await blob.slice(off, Math.min(blob.size, off + Math.max(size, n))).arrayBuffer(); a = off; buf = new Uint8Array(b); }
    return buf.slice(off - a, off - a + n);
  };
}
let vxDlg = null;
async function vxRestoreBlob(blob) {
  // Sama tiedosto avattiin uudelleen: yksi ikkuna riittää, eikä käynnissä olevaa palautusta keskeytetä (B170-367)
  if (vxDlg?.open && vxDlg.dataset.vxRun) return;
  // Lukuvirhe (tiedosto poistettu, ei lupaa) eri viestillä kuin väärä sisältö (Windows-testi 19.12., O2)
  const h = await vxHeader(blob).catch((e) => e && /NotReadable|NotFound|Security/.test(e.name || "") ? "read" : null);
  if (h === "read") { toast(bkT("readFail"), 6000); return; }
  if (!h) { toast(bkT("vxBad"), 6000); return; }
  // Ei yhtään äänitettä: viesti heti eikä "0 äänitettä" -ikkunaa (Windows-testi 19.12.)
  if (!h.list.length) { toast(bkT("vxEmpty"), 6000); return; }
  // Vanha ikkuna kiinni ennen uutta: muuten omDialog palauttaa nopealla toistolla irrallisen kopion (B170-372)
  if (vxDlg?.open) { if (vxDlg.dataset.vxRun) return; vxDlg.close(); }
  const when = h.created ? new Date(h.created) : null;
  const d = omDialog(`<h2>${esc(bkT("vxTitle"))}</h2><p>${esc(bkT("vxFrom", when && !isNaN(when) ? when.toLocaleDateString(bkLoc()) : "?", h.list.length.toLocaleString(bkLoc()), vxFmt(h.total)))}</p>` +
    (h.v > VX_FORMAT ? `<p class="bk-warn">${esc(bkT("newer"))}</p>` : "") +
    `<div class="vx-prog" hidden><div class="progress om-bar"><div></div></div><p class="small muted vx-progtxt"></p></div>` +
    `<div class="dialog-actions">${omBtn("cancel", bkT("cancel"))}${omBtn("go", bkT("vxGo"), "primary")}</div>`);
  vxDlg = d;
  // Peruuta, Esc ja Takaisin keskeyttävät palautuksen; jo palautetut äänet jäävät (ääni näkyy osittain ladattuna)
  let running = false, stop = false, t0 = 0;
  d.addEventListener("close", () => { if (running) stop = true; });
  d.addEventListener("click", async (e) => {
    const a = e.target.closest("[data-om-act]")?.dataset.omAct;
    if (!a) return;
    if (a === "cancel") { if (!running || performance.now() - t0 > 600) d.close(); return; }  // Palauta-tuplanapautus ei peru
    if (running) return;
    running = true; t0 = performance.now(); d.dataset.vxRun = "1";
    { const go = d.querySelector("[data-om-act=go]"), ei = d.querySelector("[data-om-act=cancel]"); if (go.offsetTop === ei.offsetTop) go.style.visibility = "hidden"; else go.hidden = true; ei.focus({ preventScroll: true }); }
    d.querySelector(".vx-prog").hidden = false;
    const bar = d.querySelector(".om-bar > div"), txt = d.querySelector(".vx-progtxt");
    const open = {}, noVer = {}, keyMap = {};
    let i = 0, put = 0, shown = 0;
    const lue = vxReader(blob);
    const nayta = () => { const now = performance.now(); if (shown && now - shown < 250 && i !== h.list.length) return; shown = now; bar.style.width = `${Math.round(100 * i / h.list.length)}%`; txt.textContent = bkT("vxRestoring", i.toLocaleString(bkLoc()), h.list.length.toLocaleString(bkLoc())); };
    // Versioton leike (vanha tiedosto): sen versiotieto pois, jotta päivitysten tarkistus tutkii sen
    const versiot = () => { if (Object.keys(noVer).length) { const ver = bkJson(bkGet(VP_VKEY), {}); for (const [v, fs] of Object.entries(noVer)) if (ver[v]) for (const f of fs) delete ver[v][f]; try { localStorage.setItem(VP_VKEY, JSON.stringify(ver)); } catch (e) { /* täynnä */ } } };
    const kesken = async () => { versiot(); await atRefresh().catch(() => {}); vpRender(); bkRender?.(); };
    nayta();
    try {
      for (const x of h.list) {
        if (stop) break;
        nayta();
        if (x.c === "satni-tts" && IS_DESKTOP) { i++; continue; }
        const c = open[x.c] || (open[x.c] = await cacheOpen(x.c));
        const url = x.c === "satni-tts" ? new URL(x.u, location.href).href : x.u;
        // Vain oikeaa ääntä (tietoturvakatsaus 11.12.: tiedoston sisältö menee selaimen äänidekooderille): enintään 10 Mt,
        // alussa Ogg-, WAV-, MP3- tai FLAC-tunniste; muut kohdat ohitetaan
        const part = x.n > 0 && x.n <= 10e6 ? await lue(x.off, x.n) : null;
        if (!part || !vxIsAudio(part.subarray(0, 4))) { i++; continue; }
        // Sama leike toisena versiona pois (käyttäjä 12.12.: muuten vanha ja uusi jäävät rinnakkain, ja Tarkista päivitykset
        // ei tiedä kumpi soi); paketin leike ilman versiota (vanha tiedosto) tarkistetaan seuraavalla kerralla MD5:llä
        if (x.c !== "satni-tts") {
          // Avaimet kerran välimuistia kohden (ignoreSearch-poisto kävisi koko välimuistin läpi jokaiselle leikkeelle)
          const km = keyMap[x.c] || (keyMap[x.c] = new Map((await c.keys()).map((r) => [r.url.split("?")[0], r.url])));
          const b0 = url.split("?")[0], old = km.get(b0);
          if (old && old !== url) await c.delete(old);
          km.set(b0, url);
        }
        if (x.c.startsWith("satni-voice-") && !/\?v=[0-9a-f]{6}$/.test(url)) { const m = url.match(/\/([^/?]+)\.ogg/); if (m) (noVer[x.c.slice(12)] ||= []).push(m[1]); }
        put++;
        await c.put(url, new Response(part, { headers: { "Content-Type": /^audio\/[a-z0-9.+-]+$/.test(x.t) ? x.t : "application/octet-stream" } }));
        i++;
      }
      if (stop) { running = false; await kesken(); toast(bkT("vxRStopped"), 6000); return; }
      nayta();
      // Ei yhtään ääntä (Windows-testi 19.12.: tyhjä tai muokattu tiedosto sanoi "Äänet palautettu")
      if (!put) { running = false; d.close(); toast(bkT("vxEmpty"), 6000); return; }
      vxMergeState(h.state);
      versiot();
      sessionStorage.setItem(BK_DONE, "voices");
      bkReload();
    } catch (err) {
      running = false; d.close(); await kesken();
      // Käännetty viesti selaimen englanninkielisen virheen sijaan (tila täynnä tai muu tallennusvirhe)
      const full = err && (err.name === "QuotaExceededError" || /quota/i.test(String(err.message)));
      toast(bkT(full ? "big" : /NotReadable|NotFound/.test(err?.name || "") ? "readFail" : "vxBad"), 8000);
    }
  });
  if (!d.open) d.showModal();
}
window.vxRestoreBlob = vxRestoreBlob;
function vxPick() {
  const inp = document.createElement("input");
  inp.type = "file"; inp.accept = ".satnivoices";
  inp.onchange = () => { const f = inp.files && inp.files[0]; if (f) vxRestoreBlob(f); };
  inp.click();
}
// Sovellukseen avattu äänitiedosto (Android: Avaa sovelluksella, työpöytä: kaksoisnapsautus): sovellus tarjoaa sen
// osoitteessa satni-opened-voices
window.vxOpenNative = () => omWhenReady(async () => {
  let blob;
  try { const r = await fetch("satni-opened-voices", { cache: "no-store" }); if (!r.ok) throw new Error(r.status); blob = await r.blob(); }
  catch (e) { toast(bkT("readFail"), 6000); return; }  // sovellus ei saanut tiedostoa luettua (O2)
  vxRestoreBlob(blob);
});

// --- Asetussivun kortti (bkRender kutsuu) ---
async function vxSummary() {
  const parts = [];
  let bytes = 0;
  for (const v of VP_PACKS) {
    if (!vpState[v]) continue;
    parts.push(VP_NAME[v]);
    // Koko laitteella olevien tiedostojen osuutena paketista (kuten Äänipaketit-luettelossa)
    try { const have = await vpHave(v), all = vpFiles(v).length; bytes += all ? VP_SIZE[v] * have.size / all : have.size * 6000; } catch (e) { bytes += VP_SIZE[v]; }
  }
  try {
    const have = await vpWordsHave();
    for (const l of vpWLangs) if (have[l].n) { parts.push(bkT("vxWords", bkT("vxLangs")[l], "")); bytes += have[l].bytes; }
  } catch (e) { /* ei välimuistia */ }
  try {
    const sh = await swHave();
    for (const v of SW_VOICES) if (sh[v].size) { parts.push(vpT("smeOf", SW_NAME[v])); bytes += sh[v].size * SW_CLIP; }
  } catch (e) { /* ei välimuistia */ }
  if (!IS_DESKTOP && typeof ttsStoreStats === "function") {
    try { const t = await ttsStoreStats(); if (t && t.n) { parts.push(bkT("vxTts", t.n)); bytes += t.bytes; } } catch (e) { /* ei */ }
  }
  return parts.length ? `${parts.join(", ")} · ~${vxFmt(bytes)}` : "";
}

// --- Asetukset → Sanakortti: äänet tiedostoon ja tiedostosta (varmuuskopiosta erillään, käyttäjä 10.12.) ---
const bkIco = (ico) => mvIkRivi(...({ "💾": ["box", "y"], "🔊": ["snd", "g"], "📤": ["share", "b"], "📂": ["file", "v"], "🔗": ["link", "c"] })[ico]);
let vxRenderSeq = 0;
function vxRender() {
  const box = document.getElementById("vx-settings");
  if (!box) return;
  const nav = (act, ico, b, d) => `<button type="button" class="set-nav" data-bk-act="${act}">${bkIco(ico)}` +
    `<span class="set-txt"><b>${esc(b)}</b><small>${esc(d)}</small></span></button>`;
  const canShare = !!(window.SatniApp && window.SatniApp.binBegin) || bkWebShare(".satnivoices");
  box.innerHTML = `<div class="set-card">` +
    nav("vx-export", "🔊", bkT("vxB"), "…") +
    (canShare ? nav("vx-share", "📤", bkT("vxShare"), "") : "") +
    nav("vx-import", "📂", bkT("vxIn"), bkT("vxInD")) +
    `</div><p class="small muted" id="vx-status" aria-live="polite"></p><p class="set-note">${esc(bkT("vxNote"))}${window.laStep?.() ? " " + esc(bkT("vxLa")) : ""}</p>`;
  const seq = ++vxRenderSeq;
  vxSummary().then((x) => {
    if (seq !== vxRenderSeq) return;
    const sm = box.querySelector('[data-bk-act="vx-export"] small');
    if (sm) sm.textContent = bkT("vxD", x);
    for (const b of box.querySelectorAll('[data-bk-act="vx-export"], [data-bk-act="vx-share"]')) b.disabled = !x;
  });
}
window.vxRender = vxRender;
