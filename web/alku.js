// Koti paikoillaan ensimmäisestä kuvasta alkaen (B170-198, 30.12.2026). Ilman tätä sivu näkyi ensin ilman maisemaa, haku ylhäällä
// ja alapalkissa viisi painiketta, kunnes noin 40 skriptiä oli ladattu (0,8 s). Ajetaan <head>-osassa heti boot.js:n jälkeen:
// täyttää sivun osat sitä mukaa kuin selain lukee ne, ennen piirtämistä. Vain lukee asetuksia, ei tallenna mitään. Sovellus
// (aloitus.js: kotiTila, app.js: applyStaticTexts, syncBottomNav) kirjoittaa samat arvot uudelleen, joten virhe täällä ei haittaa.
// Tekstit ovat samat kuin i18n.js:ssä ja app.js:ssä (renderToday); testi vertaa niitä.
(function () {
  var s = null;
  // Vanha selain (boot.js kertoo syyn) ja ensimmäinen käynnistys (kielen valinta): kuten ennen
  if (!Array.prototype.findLast || !window.MutationObserver) return;
  try {
    if (localStorage.getItem("satni-first-run") === "1") return;
    s = JSON.parse(localStorage.getItem("satni-settings") || "null");
  } catch (e) { return; }
  if (!s || typeof s !== "object") return;
  var T = {
    fi: { nav: { home: "Koti", sanasto: "Sanastot", harj: "Harjoitus", peli: "Pelit", lause: "Lause", ocr: "Kuva", more: "Lisää" }, tr: ["Hyvää huomenta!", "Hyvää päivää!", "Hyvää iltaa!", "Hyvää yötä!"], on: "Tänään on ", lataa: "Ladataan sanakirjaa…", loc: "fi-FI" },
    nb: { nav: { home: "Hjem", sanasto: "Ordlister", harj: "Øving", peli: "Spill", lause: "Setning", ocr: "Bilde", more: "Mer" }, tr: ["God morgen!", "God dag!", "God kveld!", "God natt!"], on: "I dag er det ", lataa: "Laster ordboken…", loc: "nb-NO" },
    en: { nav: { home: "Home", sanasto: "Word lists", harj: "Practice", peli: "Games", lause: "Sentence", ocr: "Photo", more: "More" }, tr: ["Good morning!", "Good day!", "Good evening!", "Good night!"], on: "Today is ", lataa: "Loading the dictionary…", loc: "en-GB" },
  };
  var t = T[s.uiLang === "nb" || s.uiLang === "en" ? s.uiLang : "fi"], exp = s.exp && typeof s.exp === "object" ? s.exp : {};
  var local = location.hostname === "appassets.androidplatform.net" || location.protocol === "satni:", ok = {};
  var osoite = location.search;  // app.js poistaa ?avaus ja ?text käynnistyksessä
  function el(id) { return document.getElementById(id); }
  var tehtavat = {
    koko: function () {  // sovelluksen oma tekstikoko (Androidissa natiivi)
      var z = Number(s.textSize) / 100;
      if (!document.body) return false;
      if (z > 0 && z !== 1 && !(window.SatniApp && SatniApp.setTextZoom)) document.documentElement.style.zoom = String(z);
    },
    maisema: function () {
      var h = el("home-hero"), d = new Date(), k = d.getHours(), o = k >= 5 && k < 10 ? 0 : k >= 10 && k < 17 ? 1 : k >= 17 && k < 22 ? 2 : 3, m, c;
      if (!h || !document.querySelector(".searchbar")) return false;
      if (location.hash) return;  // jaettu linkki: ei aloitussivua
      m = /-(dev|beta)(?:\.\d+)?(?=\s|$)/i.exec(window.SATNI_VERSION || "");
      if (m && !document.querySelector(".channel-strip")) {
        c = document.createElement("div"); c.textContent = m[1].toUpperCase(); c.className = "channel-strip" + (c.textContent === "BETA" ? " beta" : "");
        document.querySelector("body > .stripe").parentNode.insertBefore(c, document.querySelector("body > .stripe"));
      }
      el("welcome-title").textContent = ["Buorre iđit!", "Buorre beaivi!", "Buorre eahket!", "Buorre idja!"][o];
      el("today").textContent = "Odne lea " + ["sotnabeaivi", "vuossárga", "maŋŋebárga", "gaskavahkku", "duorastat", "bearjadat", "lávvordat"][d.getDay()] + ", " +
        ["ođđajagemánu", "guovvamánu", "njukčamánu", "cuoŋománu", "miessemánu", "geassemánu", "suoidnemánu", "borgemánu", "čakčamánu", "golggotmánu", "skábmamánu", "juovlamánu"][d.getMonth()] + " " + d.getDate() + ". beaivi.";
      el("today-tr").textContent = t.tr[o] + " " + t.on + d.toLocaleDateString(t.loc, { weekday: "long", day: "numeric", month: "long" }) + ".";
      h.hidden = false; document.body.classList.add("koti");
      el("search").placeholder = "";  // sovellus valitsee kenttään mahtuvan tekstin
      // Android: tilarivi heti taivaan värillä (app.js: tilarivi)
      m = document.querySelector(".topbar");  // leveällä näytöllä yläpalkki on maiseman yläpuolella
      m = window.SatniApp && SatniApp.setBarColor && !(m && m.offsetHeight) && /rgb\((\d+), (\d+), (\d+)\)/.exec(getComputedStyle(h.firstElementChild).backgroundImage);
      // Samaan aikaan maiseman kanssa, ei ennen sitä
      if (m) requestAnimationFrame(function () { SatniApp.setBarColor("#" + m.slice(1).map(function (n) { return ("0" + (+n).toString(16)).slice(-2); }).join("")); });
    },
    lataus: function () {  // sanakirja on jo laitteella: ei tekstiä lataamisesta, ja kortti näkyy vasta puolen sekunnin päästä
      var l = el("loading"), p = el("loading-text"), teksti;
      if (!l || !el("progress-bar")) return false;
      l.querySelector("h2").textContent = t.lataa;
      function hiljaa() { l.classList.add("odota"); teksti = p.textContent; p.removeAttribute("data-i18n"); p.textContent = ""; }
      hiljaa();
      if (local) return;
      function puuttuu() {  // verkosta ladattava: teksti heti takaisin
        l.classList.remove("odota");
        if (!/[?&]avaus\b/.test(osoite)) setTimeout(function () { odotaLinkkia = false; }, 3000);  // lataus voi kestää minuutteja: alapalkki toimii myös jaetun linkin jälkeen
        if (document.querySelector('#loading [data-i18n="loadFailedTitle"]') || p.textContent) return;
        p.setAttribute("data-i18n", "loadingText"); p.textContent = typeof window.t === "function" ? window.t("loadingText") : teksti;
      }
      if (!window.caches) { puuttuu(); return; }
      caches.match("data/satni-web.db.gz").then(function (r) { if (!r) puuttuu(); }, puuttuu);
    },
    alapalkki: function () {
      var n = el("bottom-nav"), b, i, k, nakyy = 0;
      if (!n) return false;
      if (!n.querySelector('[data-nav="more"] span')) { n.style.visibility = "hidden"; return false; }  // ei puolikasta riviä
      n.style.visibility = "";
      b = n.querySelectorAll("[data-nav]");
      for (i = 0; i < b.length; i++) {
        k = b[i].getAttribute("data-nav");
        if (k === "lause") b[i].hidden = exp.lause === false;
        if (k === "ocr") b[i].hidden = !window.SatniOcr || exp.ocr === false;
        if (k === "home" && !location.hash) b[i].classList.add("active");
        b[i].querySelector("span").textContent = t.nav[k];
        if (!b[i].hidden) nakyy++;
      }
      if (nakyy >= 6) n.classList.add("many");
      if (document.body.classList.contains("koti")) document.body.style.setProperty("--kh", document.querySelector(".searchbar").offsetHeight + "px");
    },
  };
  // Napautus ennen kuin sovellus on valmis (B170-200): painikkeet näkyvät jo, joten viimeisin napautus (k) ja näppäimistöllä
  // kirjoitettu haku (t) muistetaan, ja app.js (varhainenNapautus) avaa ne. Sovellus nollaa muistin, kun se on valmis.
  // Linkki, jaettu teksti, kuva tai tiedosto (?avaus, MainActivity) menee edelle: silloin alapalkki odottaa. Palautettu tai
  // uudelleen ladattu sivu (#/sana/...) ei ole uusi linkki.
  var nav = performance.getEntriesByType && performance.getEntriesByType("navigation")[0];
  var linkki = /[?&](text|avaus)\b/.test(location.search) || !!location.hash && !(nav && nav.type !== "navigate");
  // Alapalkki odottaa linkkiä vain hetken: ei silloin, kun sanakirja on ladattava verkosta, eikä koskaan yli 10 sekuntia
  var odotaLinkkia = linkki;
  if (linkki) setTimeout(function () { odotaLinkkia = false; }, 10000);
  window.satniNapautus = { k: "", t: "", e: false };
  document.addEventListener("click", function muista(e) {
    var m = window.satniNapautus, c = e.target.closest ? function (s) { return e.target.closest(s); } : function () {}, b, n;
    if (!m) { document.removeEventListener("click", muista, true); return; }
    b = c("#bottom-nav [data-nav]");
    if (odotaLinkkia) { if (b) { e.preventDefault(); e.stopPropagation(); } return; }
    m.k = b ? b.getAttribute("data-nav") : c(".searchbar") ? "search" : c("#home-guide") ? "guide" : "";
    c = document.querySelector(".searchbar");
    if (c) c.classList.toggle("odottaa", m.k === "search");
    n = b && !window.satniStarted && document.querySelector("#bottom-nav .active");
    if (n) { n.classList.remove("active"); b.classList.add("active"); }
  }, true);
  document.addEventListener("keydown", function kirjoita(e) {
    var m = window.satniNapautus, f = el("search"), a = document.activeElement, r, p;
    if (!m) { document.removeEventListener("keydown", kirjoita, true); return; }
    // Muistetaan siihen asti, kun sovellus siirtää tekstin kenttään ja nollaa muistin, myös kun kenttä on jo käytössä tai
    // kohdistettu: muuten siirto kirjoittaisi viimeisen kirjaimen yli (B170-201)
    if (linkki || !f || e.ctrlKey || e.metaKey || e.altKey || e.isComposing || !e.key) return;
    if (a && a !== f && /^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName) || e.key === " " && !m.t) return;
    if (e.key === "Enter" && !m.t || e.key !== "Backspace" && e.key !== "Enter" && e.key.length !== 1) return;
    r = f.getBoundingClientRect();
    p = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2);  // näkymä tai ikkuna kentän päällä: ei hakua
    if (!p || !p.closest(".searchbar")) return;
    e.preventDefault();
    m.e = e.key === "Enter";  // haku tehdään, kun sanakirja on auki
    if (m.e) return;
    m.t = e.key === "Backspace" ? m.t.slice(0, -1) : (m.t + e.key).slice(0, 100);
    m.k = "search";
    f.value = m.t;
  }, true);
  var o = new MutationObserver(aja);
  function aja() {
    var jaljella = 0;
    Object.keys(tehtavat).forEach(function (k) {
      if (ok[k]) return;
      try { if (tehtavat[k]() === false) { jaljella++; return; } } catch (e) { /* sovellus piirtää tämän osan itse */ }
      ok[k] = true;
    });
    if (!jaljella) o.disconnect();
  }
  o.observe(document.documentElement, { childList: true, subtree: true });
  document.addEventListener("DOMContentLoaded", function () { o.disconnect(); if (el("bottom-nav")) el("bottom-nav").style.visibility = ""; });
})();
