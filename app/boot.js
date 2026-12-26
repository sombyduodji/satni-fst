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
    // "load": vasta kun i18n.js on kirjoittanut käännöksensä (data-i18n), muuten se kirjoittaisi tämän yli
    if (document.readyState !== "complete") window.addEventListener("load", show); else show();
  });
})();
// Verkko katkesi sivun omien tiedostojen latauksessa (esim. app.js jäi hakematta): sivu jäi "Ladataan sanakirjaa…" -tilaan
// ilman painiketta (Firefox-testi 25.12.). Yritetään kerran itse uudelleen, sitten kerrotaan syy ja annetaan painike.
(function () {
  var failed = false, core = false, KEY = "satni-script-retry";
  window.addEventListener("error", function (e) {
    var el = e && e.target;
    if (el && el.tagName === "SCRIPT" && el.src && document.readyState !== "complete") { failed = true; if (/\/(app|i18n|sql-wasm)\.js/.test(el.src)) core = true; }
  }, true);
  window.addEventListener("load", function () {
    var tried = null;
    try { tried = sessionStorage.getItem(KEY); sessionStorage.removeItem(KEY); } catch (e) { tried = "1"; }
    if (!failed) return;
    if (!tried && navigator.onLine !== false) {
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
    b.addEventListener("click", function () { location.reload(); });
    p.parentNode.insertBefore(b, p.nextSibling);
    function texts() {
      var nb = lang === "nb", en = lang === "en";
      h.textContent = !core ? (nb ? "En del av appen ble ikke lastet" : en ? "Part of the app did not load" : "Osa sovelluksesta jäi lataamatta") : nb ? "Lastingen ble avbrutt" : en ? "Loading was interrupted" : "Lataus keskeytyi";
      p.textContent = nb ? "Sjekk nettforbindelsen og prøv igjen." : en ? "Check your connection and try again." : "Tarkista verkkoyhteys ja yritä uudelleen.";
      b.textContent = nb ? "Prøv igjen" : en ? "Try again" : "Yritä uudelleen";
    }
    // Ensimmäinen käynnistys (kieltä ei vielä valittu): laitteen kieli, ja valinnan jälkeen valittu kieli
    try { if (localStorage.getItem("satni-first-run") !== "1") lang = JSON.parse(localStorage.getItem("satni-settings") || "{}").uiLang || ""; } catch (e) {}
    if (!lang) { var nl = String(navigator.language || "").toLowerCase(); lang = /^(nb|nn|no)\b/.test(nl) ? "nb" : /^(fi|se|smn|sms)\b/.test(nl) || !nl ? "fi" : "en"; }
    texts();
    if (!core) {
      if (window.MutationObserver) new MutationObserver(function () { lang = document.documentElement.lang; texts(); }).observe(document.documentElement, { attributes: true, attributeFilter: ["lang"] });
      return;
    }
    var hide = document.querySelectorAll("#loading .progress, #first-run, #bottom-nav, .searchbar, .header-tools, #sidebar-toggle, #sidebar, #drawer-scrim");
    for (var i = 0; i < hide.length; i++) hide[i].style.display = "none";
  });
})();
