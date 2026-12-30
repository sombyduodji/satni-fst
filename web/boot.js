// Android ja työpöytä: täynnä oleva tallennustila hävitti omat tiedot (B170-145). WebView luo localStoragen tietokannan
// tyhjänä uudelleen, kun kirjoitus epäonnistuu. Siksi sovelluksen omassa kansiossa on kopio (MainActivity.saveDataCopy,
// satni_desktop.py DataCopy: window.SatniCopy), ja siitä palautetaan puuttuvat avaimet ennen kuin mikään muu lukee niitä.
// Olemassa olevaa avainta ei muuteta. Yksi merkkiavain ei riitä: osa avaimista voi säilyä. Sovelluksen itse poistama avain
// ei palaa, vaikka kopio olisi ehtinyt jäädä vanhaksi (heti poiston jälkeen suljettu työpöytäohjelma, B170-167): poistetut
// avaimet ovat muistissa samassa tallennustilassa (satni-poistetut). Jos tallennustila katoaa, muistiokin katoaa, ja kaikki
// palautetaan. Jos palautus ei onnistu, kopiota ei kirjoiteta yli.
// Täyden levyn jälkeen tallennustila voi jäädä rikki niin, että vanhat tiedot näkyvät mutta uusia muutoksia katoaa, myös
// keskeltä (B170-168). Siksi jokaisella kopiolla on järjestysnumero ja tarkistussumma, jotka kirjoitetaan myös
// tallennustilaan (satni-kopionro, "numero:summa"; kopion jälkeen muutettu = "numero:*"). Käynnistyksessä kopio korvaa
// tallennustilan, jos kopion numero on suurempi tai tallennustilan sisältö ei vastaa summaansa. Työpöytäohjelma rakentaa
// rikkinäisen tallennustilan uudelleen seuraavassa käynnistyksessä (satni-rikki, satni_desktop.py: rebuild_storage).
// Vanhempi ohjelmaversio ei tunne numeroa: jos sellaista on käytetty välissä (SatniCopy.older), kopio on tallennustilaa
// vanhempi, ja siitä otetaan vain puuttuvat avaimet.
(function () {
  var A = window.SatniCopy || window.SatniApp, last = "", failed = "", told = 0, timer = 0, GONE = "satni-poistetut", gone = {}, NRO = "satni-kopionro", BAD = "satni-rikki", nro = 0, broken = false, dirty = false;
  if (!A || !A.dataCopy || !A.saveDataCopy) return;
  function all() {  // omat tiedot aina samassa järjestyksessä
    var o = {}, ks = Object.keys(localStorage).sort(), i, k;
    for (i = 0; i < ks.length; i++) { k = ks[i]; if (k !== GONE && k !== NRO && k !== BAD) o[k] = localStorage.getItem(k); }
    return o;
  }
  function sum(j) {
    for (var a = 5381, b = 52711, i = 0, c; i < j.length; i++) { c = j.charCodeAt(i); a = (a * 33) ^ c; b = (b * 31 + c) | 0; }
    return j.length.toString(36) + "." + (a >>> 0).toString(36) + "." + (b >>> 0).toString(36);
  }
  try { gone = JSON.parse(localStorage.getItem(GONE) || "{}") || {}; } catch (e) { gone = {}; }
  try {
    var c = A.dataCopy(), o = {};
    if (c === null || c === undefined) return;  // kopio on, mutta sitä ei saatu luettua: ei kirjoiteta yli
    try { o = JSON.parse(c || "{}") || {}; } catch (e) { /* vioittunut kopio: aloitetaan uusi */ }
    var st = String(localStorage.getItem(NRO) || "").split(":"), sn = Number(st[0]) || 0, cn = Number(o[NRO]) || 0;
    nro = Math.max(sn, cn);
    if (!A.older && (cn > sn || cn && cn === sn && st[1] !== "*" && st[1] !== sum(JSON.stringify(all())))) {
      broken = !A.rebuilt;
      Object.keys(o).forEach(function (k) {
        if (typeof o[k] !== "string" || k === GONE || k === NRO || k === BAD) return;
        delete gone[k];
        if (localStorage.getItem(k) !== o[k]) { localStorage.setItem(k, o[k]); window.SATNI_RESTORED = (window.SATNI_RESTORED || 0) + 1; }
      });
      Object.keys(localStorage).forEach(function (k) { if (!(k in o) && k !== GONE && k !== NRO) localStorage.removeItem(k); });  // poistettu ennen kopiota
    } else Object.keys(o).forEach(function (k) {
      if (typeof o[k] === "string" && k !== GONE && k !== NRO && k !== BAD && !gone[k] && localStorage.getItem(k) === null) { localStorage.setItem(k, o[k]); window.SATNI_RESTORED = (window.SATNI_RESTORED || 0) + 1; }
    });
  } catch (e) { return; }
  // Tallennustila täynnä (B170-147): ilmoitus jokaisesta uudesta muutoksesta, enintään kerran 20 sekunnissa
  function full(j) {
    last = "";
    if (j === failed || Date.now() - told < 20000 || document.hidden || typeof toast !== "function" || typeof t !== "function") return;
    failed = j; told = Date.now(); toast(t("storageFull"), 8000);
  }
  window.satniCopyNow = function () { save(); };  // työpöytä: ennen sulkemista
  window.satniCopyFail = function () { full(last); };  // työpöytä: kirjoitus epäonnistui jälkikäteen
  function save() {
    try {
      var o = all(), j = JSON.stringify(o);
      if (j === last) return;
      nro++; dirty = false;
      try { set.call(localStorage, NRO, nro + ":" + sum(j)); } catch (e) { /* tila täynnä: kopio on silloin uudempi */ }
      o[NRO] = String(nro);
      if (broken) o[BAD] = "1";
      if (A.saveDataCopy(JSON.stringify(o))) last = j; else full(j);
    } catch (e) { /* seuraava yritys minuutin päästä */ }
  }
  // Kopio 2 s muutoksen jälkeen (poiston jälkeen heti), enintään yksi odottamassa
  function later(ms) { if (ms === 0 || !timer) { clearTimeout(timer); timer = setTimeout(function () { timer = 0; save(); }, ms); } }
  var remove = Storage.prototype.removeItem, set = Storage.prototype.setItem;
  function touch() {  // muutos, jota kopiossa ei vielä ole
    if (dirty) return;
    nro = Math.max(nro, parseInt(window.localStorage.getItem(NRO), 10) || 0);
    try { set.call(window.localStorage, NRO, nro + ":*"); dirty = true; } catch (e) { /* tila täynnä */ }
  }
  function mark(k, on) {  // on: sovellus poisti avaimen itse; uusi arvo kumoaa merkinnän
    if (!!gone[k] === on || k === GONE) return;
    if (on) gone[k] = 1; else delete gone[k];
    try { set.call(window.localStorage, GONE, JSON.stringify(gone)); } catch (e) { /* tila täynnä: kopio uusitaan silti */ }
  }
  Storage.prototype.removeItem = function (k) {
    var had = this === window.localStorage && this.getItem(k) !== null;
    if (had) touch();  // merkintä ennen muutosta: välissä katkennut kirjoitus ei saa näyttää vioittuneelta
    remove.call(this, k);
    if (had) { touch(); mark(String(k), true); later(0); }  // touch uudelleen: täydessä tilassa merkintä mahtuu vasta poiston jälkeen
  };
  Storage.prototype.setItem = function (k, v) {
    if (this === window.localStorage) touch();
    set.call(this, k, v);
    if (this === window.localStorage) { mark(String(k), false); later(2000); }
  };
  document.addEventListener("visibilitychange", save);
  window.addEventListener("pagehide", save);  // uudelleenlataus (varmuuskopion Korvaa)
  window.addEventListener("load", function () { setTimeout(save, 3000); setInterval(save, 60000); });
})();
// Ladataan heti <head>-osassa (index.html), ennen piirtämistä. Erillisenä tiedostona eikä sivun sisällä, jotta
// sisällön suojauskäytäntö (CSP) voi kieltää sivun sisäiset skriptit.
// Teema ja kieli heti ennen piirtämistä, ettei sivu välähdä väärän värisenä
try {
  const s = JSON.parse(localStorage.getItem("satni-settings") || "{}");
  if (s.theme === "light" || s.theme === "dark") document.documentElement.dataset.theme = s.theme;
  if (s.uiLang === "nb" || s.uiLang === "en") document.documentElement.lang = s.uiLang;
} catch (e) {}
// Android-sovellus jättää tilarivin tilan itse (MainActivity): yläpalkki ei lisää sitä toista kertaa
if (location.hostname === "appassets.androidplatform.net") document.documentElement.classList.add("android-app");
// Versionumero Android-sovellukselta heti, ennen ensimmäistä piirtoa (kanava DEV/BETA ja Tietoa-teksti). Aiemmin se tuli
// vasta sivun latauduttua, ja tekstien uudelleenpiirto pyyhki jo lisätyn sisällön (yötesti 04.12.).
try {
  if (window.SatniApp && SatniApp.version) {
    var v = SatniApp.version();
    if (v) { window.SATNI_VERSION = v; window.SATNI_PLATFORM = "android"; }
  }
} catch (e) {}
// Liian vanha selainmoottori (esim. Android 7–9:n alkuperäinen Android System WebView 69; tarvitaan Chrome/WebView 97+):
// app.js ei jäsenny, ja sivu jäisi ikuisesti "Ladataan sanakirjaa…" -tilaan ilman syytä (yötesti 2026-11-21, Android 9
// -emulaattori). Kerrotaan syy ja keino. Tämä tiedosto on tarkoituksella vanhaa JavaScriptiä (ES5), jotta se toimii siellä.
(function () {
  var shown = false;
  function show() {
    if (shown) return;
    var h = document.querySelector("#loading h2"), p = document.getElementById("loading-text");
    if (!h || !p) return;
    shown = true;
    h.removeAttribute("data-i18n"); p.removeAttribute("data-i18n");
    var lang = document.documentElement.lang;
    // Ensimmäinen käynnistys (kieltä ei vielä valittu): laitteen kieli, ettei englannin- tai norjankielinen puhelin saa
    // ilmoitusta suomeksi (yötesti 2026-11-24, Android 9 -emulaattori en-US); suomi ja saame kuten ennen suomeksi
    try {
      if (!JSON.parse(localStorage.getItem("satni-settings") || "{}").uiLang) {
        var nl = String(navigator.language || "").toLowerCase();
        lang = /^(nb|nn|no)\b/.test(nl) ? "nb" : /^(fi|se|smn|sms)\b/.test(nl) || !nl ? "fi" : "en";
      }
    } catch (e) {}
    // Android 7–9:ssä sovellusten selainmoottorin antaa Chrome, ei Android System WebView (yötesti 18.12.): mainitaan molemmat
    var nb = lang === "nb", en = lang === "en", app = location.hostname === "appassets.androidplatform.net";
    h.textContent = nb ? "Nettleseren er for gammel" : en ? "Your browser is too old" : "Selain on liian vanha";
    p.textContent = nb
      ? (app ? "Oppdater Chrome eller «Android System WebView» i Google Play og åpne appen på nytt." : "Oppdater nettleseren til nyeste versjon og åpne siden på nytt.")
      : en
      ? (app ? "Update Chrome or \u201cAndroid System WebView\u201d in Google Play and open the app again." : "Update your browser to the latest version and open the page again.")
      : (app ? "Päivitä Chrome tai ”Android System WebView” Google Playssa ja avaa sovellus uudelleen." : "Päivitä selain uusimpaan versioon ja avaa sivu uudelleen.");
    // Muu käyttöliittymä (hakukenttä, valikko, alapalkki, painikkeet) ei toimi ilman app.js:ää ja jäisi suomeksi,
    // koska i18n.js ei myöskään aja: piilotetaan, jolloin näkyy vain nimi ja tämä ilmoitus (käyttäjä 2026-11-28)
    var hide = document.querySelectorAll("#sidebar-toggle, .header-tools, .brand-sub, .searchbar, #search-busy, #sidebar, #drawer-scrim, #menu-tip, #bottom-nav, #loading .progress");
    for (var i = 0; i < hide.length; i++) hide[i].style.display = "none";
    var main = document.getElementById("main");
    for (var c = main ? main.firstElementChild : null; c; c = c.nextElementSibling) if (c.id !== "loading") c.style.display = "none";
  }
  window.addEventListener("error", function (e) {
    // Vain sivun latauksen aikana (skriptin jäsennysvirhe), ei myöhempiä virheitä kuten JSON.parse käyttäjän toimista
    if (document.readyState === "complete" || !/SyntaxError/.test(String((e && e.message) || ""))) return;
    // Oikeasti vanha selain (findLast tuli Chrome 97:ään): käynnistyksen vahti ei korvaa ilmoitusta "Tarkista yhteys" -tekstillä.
    // Uudessa selaimessa jäsennysvirhe on katkennut tiedosto, ja vahti yrittää latausta uudelleen.
    window.satniOld = !Array.prototype.findLast;
    // "load": vasta kun i18n.js on kirjoittanut käännöksensä (data-i18n), muuten se kirjoittaisi tämän yli
    if (document.readyState !== "complete") window.addEventListener("load", show); else show();
  });
})();
// Verkko katkesi sivun omien tiedostojen latauksessa (esim. app.js jäi hakematta): sivu jäi "Ladataan sanakirjaa…" -tilaan
// ilman painiketta (Firefox-testi 25.12.). Yritetään kerran itse uudelleen, sitten kerrotaan syy ja annetaan painike.
(function () {
  var failed = false, core = false, KEY = "satni-start-retry", tried = "1";
  // Sivu lataa itsensä uudelleen enintään kerran, syystä riippumatta: merkki luetaan ja poistetaan heti (pääkanava 27.12.)
  try { tried = sessionStorage.getItem(KEY); sessionStorage.removeItem(KEY); } catch (e) {}
  window.addEventListener("error", function (e) {
    var el = e && e.target;
    if (el && el.tagName === "SCRIPT" && el.src && document.readyState !== "complete") { failed = true; if (/\/(app|i18n|sql-wasm)\.js/.test(el.src)) core = true; }
  }, true);
  window.addEventListener("load", function () {
    if (failed && !done) { done = true; report(); }
  });
  // Käynnistys pysähtyi ennen sanakirjan latausta (Nothing-testi 26.12.: toinen välilehti jäi heti päivityksen jälkeen yli
  // 6 minuutiksi "Ladataan sanakirjaa…" -tilaan): pyyntö, joka ei koskaan vastaa, tai virhe main():ssa. app.js asettaa
  // satniStarted, kun sanakirjan lataus alkaa; siitä eteenpäin vahtii loadDatabaseWithRetry. Aikaa kuluu vain sivun
  // näkyessä, ja jokainen saapunut tiedosto aloittaa sen alusta (hidas yhteys ei ole vika). Selain ei kerro, eteneekö kesken
  // oleva tiedosto: niin kauan kuin jotain voi olla latautumassa, sivu ei lataa itseään uudelleen, vaan näyttää painikkeen.
  var idle = 0, seen = -1, done = false;
  window.satniStartFail = function () {
    if (done || window.satniStarted) return;
    done = true; clearInterval(timer); core = true;
    if (document.getElementById("boot-retry")) return;
    report();
  };
  var timer = setInterval(function () {
    if (window.satniStarted || window.satniOld) { clearInterval(timer); softOff(); return; }
    // Myös kun jokin skripti epäonnistui (failed): "load" ei tule koskaan, jos toinen on samalla jumissa (B170-101)
    if (done || document.visibilityState === "hidden") return;
    var n = 0;
    try { n = performance.getEntriesByType("resource").length; } catch (e) {}
    if (n !== seen) { seen = n; idle = 0; return; }
    if (idle === 19) soft();  // 20 s ilman uutta tiedostoa: painike jo nyt, mutta lataus saa jatkua (hidas yhteys)
    // Kaikki on saapunut, mutta sovellus ei käynnistynyt 12 s:ssa
    if (++idle >= 12 && document.readyState === "complete") window.satniStartFail();
  }, 1000);
  function startLang() {
    var l = "";
    // Ensimmäinen käynnistys (kieltä ei vielä valittu): laitteen kieli, ja valinnan jälkeen valittu kieli
    try { if (localStorage.getItem("satni-first-run") !== "1") l = JSON.parse(localStorage.getItem("satni-settings") || "{}").uiLang || ""; } catch (e) {}
    if (!l) { var nl = String(navigator.language || "").toLowerCase(); l = /^(nb|nn|no)\b/.test(nl) ? "nb" : /^(fi|se|smn|sms)\b/.test(nl) || !nl ? "fi" : "en"; }
    return l;
  }
  function softOff() { var x = document.getElementById("boot-soft"); if (x) x.parentNode.removeChild(x); }
  function soft() {
    var p = document.getElementById("loading-text"), l = startLang(), b = document.createElement("button");
    if (!p || document.getElementById("boot-soft")) return;
    b.type = "button"; b.className = "chip-btn"; b.id = "boot-soft"; b.textContent = l === "nb" ? "Prøv igjen" : l === "en" ? "Try again" : "Yritä uudelleen";
    b.addEventListener("click", function () { location.reload(); });
    p.parentNode.insertBefore(b, p.nextSibling);
  }
  function report() {
    softOff();
    if (window.satniOld) return;
    // Sivun lisäosa puuttuu, mutta sovellus toimii ja sanakirja voi olla latautumassa: ei uudelleenlatausta, vain kortti ja painike
    if (!tried && (core || !window.satniStarted) && navigator.onLine !== false) {
      try { sessionStorage.setItem(KEY, "1"); if (sessionStorage.getItem(KEY) === "1") { setTimeout(function () { location.reload(); }, 1500); return; } } catch (e) {}
    }
    var h = document.querySelector("#loading h2"), p = document.getElementById("loading-text"), b = document.createElement("button"), lang = "";
    if (!h || !p) return;
    if (!core) {  // sovellus toimii, mutta osa toiminnoista puuttuu: ilmoitus sivun alkuun
      var s = document.createElement("section"), main = document.getElementById("main");
      s.className = "card"; s.id = "boot-part"; h = document.createElement("h2"); p = document.createElement("p"); s.appendChild(h); s.appendChild(p);
      main.insertBefore(s, main.firstChild);
    }
    h.removeAttribute("data-i18n"); p.removeAttribute("data-i18n");
    b.type = "button"; b.className = "chip-btn primary"; b.id = "boot-retry";
    var own = core && document.getElementById("load-retry"); if (own) own.parentNode.parentNode.removeChild(own.parentNode);  // ei kahta painiketta
    b.addEventListener("click", function () { location.reload(); });
    p.parentNode.insertBefore(b, p.nextSibling);
    function texts() {
      var nb = lang === "nb", en = lang === "en";
      h.textContent = !core ? (nb ? "En del av appen ble ikke lastet" : en ? "Part of the app did not load" : "Osa sovelluksesta jäi lataamatta") : nb ? "Lastingen ble avbrutt" : en ? "Loading was interrupted" : "Lataus keskeytyi";
      p.textContent = nb ? "Sjekk nettforbindelsen og prøv igjen." : en ? "Check your connection and try again." : "Tarkista verkkoyhteys ja yritä uudelleen.";
      b.textContent = nb ? "Prøv igjen" : en ? "Try again" : "Yritä uudelleen";
    }
    lang = startLang();
    texts();
    if (core) document.documentElement.lang = lang;  // ruudunlukijan kieli
    if (!core) {
      if (window.MutationObserver) new MutationObserver(function () { lang = document.documentElement.lang; texts(); }).observe(document.documentElement, { attributes: true, attributeFilter: ["lang"] });
      return;
    }
    var hide = document.querySelectorAll("#loading .progress, #first-run, #bottom-nav, .searchbar, .header-tools, #sidebar-toggle, #sidebar, #drawer-scrim");
    for (var i = 0; i < hide.length; i++) hide[i].style.display = "none";
  }
})();
