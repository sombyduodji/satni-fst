"use strict";
/* Käyttöliittymän tekstit: suomi (oletus) ja norja (bokmål). Avaimet ovat samat molemmissa kielissä.
   Funktiona annettu teksti saa parametrit, esim. t("noHits", "dahkat"). index.html:ssä elementit
   merkitään data-i18n-attribuuteilla (ks. applyStaticTexts app.js:ssä). */

const UI_LANGUAGES = {
  fi: { name: "Suomi", translationLang: "fin" },
  nb: { name: "Norsk", translationLang: "nob" },
  en: { name: "English", translationLang: "eng" },
};

const UI_TEXTS = {
  fi: {
    title: "Sátni FST – pohjoissaamen sanakirja ja taivutin",
    brandSub: "Pohjoissaamen avoin sanakirja ja taivutusgeneraattori",
    uiLanguage: "Käyttöliittymän kieli", language: "Kieli",
    sidebar: "Historia ja suosikit",
    theme: "Teema", themeAuto: "Auto\u00ADmaatti\u00ADnen", themeLight: "Vaalea", themeDark: "Tumma",
    about: "Tietoa",
    searchPlaceholder: "Hae saameksi, käännöksellä tai taivutusmuodolla",
    // Kapealle kentälle lyhyemmät (app.js: fitSearchPlaceholder valitsee pisimmän, joka mahtuu)
    searchPlaceholderMid: "Hae saameksi tai suomeksi", searchPlaceholderShort: "Hae sanaa",
    search: "Hae",
    ocrTitle: "Hae sanaa valokuvasta", ocrCamera: "📷 Ota kuva", ocrGallery: "🖼️ Valitse kuva",
    ocrShootSub: "kirjasta, kyltistä tai lehdestä", ocrGallerySub: "laitteen kuvista", ocrTipTr: "Näytä käännös", ocrTipTrSub: "sanojen päälle kuvaan", ocrTipPick: "Poimi lause", ocrTipPickSub: "lue ja käännä kokonaisena", ocrTipSafe: "Kuva ei lähde laitteelta", ocrTipSafeSub: "teksti luetaan puhelimessa", ocrReading: "Luetaan kuvaa…", ocrTrShort: "Käännös", ocrRotSect: "Käännä kuvaa", ocrLangSect: "Kuvan kieli ja käännöskieli", ocrColorSect: "Merkinnän väri", ocrWordCard: "Sanakortti", ocrWordCardSub: "kaikki muodot", ocrSaveList: "Listaan", ocrSaveListSub: "omiin sanoihin", ocrColors: ["punainen", "keltainen", "sininen", "vihreä"],
    ocrWorking: "Tunnistetaan tekstiä…", ocrFinding: "Haetaan sanoja…", ocrSecond: "tarkistetaan epävarmoja sanoja…", ocrPaddle: "luetaan tarkemmin…",
    ocrStepLoad: "Ladataan sanakirjaa…", ocrStepRead: "Teksti tunnistettu", ocrStepMore: "Tarkempi luku (jatkuu taustalla)", ocrTrBuilding: "Käännetään sanoja…", ocrTrTip: "Pidä pohjassa: käännös näkyy niin kauan. Napauta: jää näkyviin.",
    ocrFound: (n) => `${n === 1 ? "1 sana" : n + " sanaa"} löytyi · napauta sanaa`,
    ocrSami: "Saame", ocrUiLang: "Suomi", ocrDirTitle: "Kuvan kieli ja käännös",
    ocrLangs: { sme: "Pohjoissaame", smn: "Inarinsaame", sms: "Koltansaame", fin: "Suomi", nob: "Norja", eng: "Englanti" }, ocrOffer: { smn: "Kuvassa on inarinsaamea. Otetaanko inarinsaame käyttöön?", sms: "Kuvassa on koltansaamea. Otetaanko koltansaame käyttöön?" }, ocrViaFinShort: "suomen kautta, likimääräinen", ocrFromLabel: "Kuvan kieli", sentPick: "Poimi lause", variantSpelling: "toinen kirjoitusasu", variantCmp: "yhdyssanan alkuosa", sentPickHint: "Napauta lauseen ensimmäistä sanaa (tai samaa sanaa kahdesti: koko lause)", sentPickEnd: "Napauta nyt lauseen viimeistä sanaa", sentTitle: "Lause kuvasta", sentWords: "Sanat kuvasta · napauta muuttaaksesi", sentCopy: "Kopioi", sentMoreOpts: (n) => n === 1 ? "1 muu merkitys: napauta" : `${n} muuta merkitystä: napauta`, sentCopied: "Kopioitu", sentGist: "Sana sanalta koottu, suuntaa antava.", sentUnknown: "tunnistamaton", sentCmpHint: "Yhdyssana koottu osista; napauta sanaa nähdäksesi osat", sentName: "nimi", sentInPhoto: "Kuvassa:", sentWhat: "Mikä sana se on?", sentKeep: "Jätä kääntämättä", sentDone: "Valmis", sentMeaning: "merkitys", sentEditWord: "Muokkaa", sentOpen: "Sanakirja", sentTapWord: "Napauta lauseen sanaa", sentSplit: "Jaa osiin", sentSplitShort: "yhdyssanan osat itse", sentSplitHint: "Napauta kirjainten väliin, mistä sana jakautuu", ocrLangsTitle: "Kuvan kielet", ocrTargetsTitle: "Käännöskielet", ocrLangsNote: "Inarin- ja koltansaamen sanasto otetaan muistiin vasta, kun kieli valitaan.", ocrHint: { nob: "Teksti näyttää norjalta. Norjankielisen kuvan sanat käännetään saameksi, kun sovelluksen kieli on norja.", eng: "Teksti näyttää englannilta. Englanninkielisen kuvan sanat käännetään saameksi, kun sovelluksen kieli on englanti.", smn: "Kuvassa voi olla inarinsaamea. Sen voi ottaa kuvan kieleksi asetuksista.", sms: "Kuvassa voi olla koltansaamea. Sen voi ottaa kuvan kieleksi asetuksista." }, ocrHintSettings: "Asetukset", ocrSwap: "Vaihda suunta", ocrViaSmeShort: "pohjoissaamen kautta, likimääräinen", ocrSmnOffer: "Kuvassa on inarinsaamea. Otetaanko inarinsaame käyttöön?", ocrNotNow: "Ei nyt", ocrEnable: "Ota käyttöön", ocrSkolt: "kuvassa on ilmeisesti koltansaamea, jota kuvahaku ei vielä tue", ocrToLabel: "Käännös", ocrViaSme: "Norja pohjoissaamen kautta, likimääräinen",
    ocrStyle: "Merkintätapa ja väri", ocrFrame: "Kehys", ocrUnderline: "Alleviivaus",
    ocrNoText: "Kuvasta ei löytynyt tekstiä. Kokeile ottaa kuva lähempää ja suoraan edestä.",
    ocrNoWords: "Tekstiä löytyi, mutta ei sanakirjan sanoja.",
    ocrDirSwitched: "suunta vaihdettu", ocrAlso: "tai", ocrUnknown: "ei löytynyt", ocrNearest: "ei löytynyt, lähimmät:", ocrParts: "ei löytynyt, yhdyssanan osat:", ocrNearestOrParts: "ei löytynyt, lähin tai osat:", ocrEdit: "Muokkaa hakua", ocrRotateLeft: "Käännä kuvaa vasemmalle", ocrRotateRight: "Käännä kuvaa oikealle",
    ocrMore: "Kuva-asetukset", ocrGalleryShort: "Valitse kuva", ocrShoot: "Ota kuva", ocrMarkSect: "Sanojen merkintä",
    ocrRotL: "Vasemmalle", ocrRotR: "Oikealle", ocrBaseForm: "perusmuoto", ocrMeant: "Tarkoititko?",
    ocrNoMatch: "Ei löytynyt sanakirjasta sellaisenaan.", ocrTypeSelf: "Kirjoita sana itse", ocrSplitSelf: "Jaa osiin itse",
    ocrFix: "Korjaa", ocrSave: "Tallenna", ocrReportShort: "Ilmoita", ocrBackToSugs: "Takaisin ehdotuksiin", sentSelectShort: "Valitse itse", sentSelect: "Valitse sanat itse", selHint: "Maalaa sanat sormella tai piirrä ympyrä niiden ympäri · kaksi sormea siirtää", selCount: (n) => (n === 1 ? "1 sana valittu" : `${n} sanaa valittu`), ocrTargetAdded: (n) => `${n} lisätty käännöskieliin`, ocrSourceAdded: (n) => `${n} lisätty kuvan kieliin`, ocrNoSugs: "Ei ehdotuksia.",
    experimental: "Kokeelliset käännökset", experimentalOn: "Käytössä", experimentalOff: "Pois käytöstä",
    experimentalHint: "Konekäännöksiä ja ehdotuksia sanoille, joilla ei ole käännöstä sanakirjoissa. Ne ovat vielä kehitteillä, ja niissä voi olla virheitä. Palaute auttaa!",
    // Lausekääntäjä (test-lauseet, lauseet.js)
    lauseTitle: "Lausekääntäjä", lauseShort: "Lause", ocrShort: "Kuva", expLauseDesc: "Lyhyt lause suomesta saameksi tai saamesta suomeksi. Avataan Lause-painikkeesta.", lauseDirLabel: "Käännöksen suunta", lauseDirFi: "suomi → saame", lauseNbAlts: (n) => `+${n}`, lauseNbPick: (w) => `Saamen sana sanalle ${w}:`, lauseDirSme: "saame → suomi", lauseHintSme: "Kirjoita pohjoissaamenkielinen lause. Napauta sanaa nähdäksesi merkitykset tai korjataksesi sanan.", lausePlaceholderSme: "Mun boađán ihttin.", lauseTry: "Kokeile näitä", lauseApprox: "tarkista", lauseSwap: (a, b) => `Vaihda suunta: nyt ${a} → ${b}`, lauseCardAll: "kaikki muodot", lauseWordsSme: "Sanat · napauta muuttaaksesi",
    expKg: "Kielioppi: taivutus", expKgDesc: "Taivutus ryhmittäin Sanastojen Kieliopissa", expKgInfo: `<p>Sanastojen Kielioppiin tulee Taivutus: substantiivien, verbien, adjektiivien, pronominien ja lukusanojen taivutusryhmät sääntöineen ja esimerkkeineen. (Astevaihtelun taulukko on Kieliopissa aina.) Voit myös kokeilla, mihin ryhmään oma sana kuuluu.</p><p>Selitykset odottavat vielä saamen opettajan tarkistusta, joten niissä voi olla virheitä. Palaute auttaa!</p>`,
    expLauseInfo: `<p>Alapalkkiin (leveällä näytöllä yläpalkkiin) tulee <svg class="tip-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 5h16v10H9l-5 4z"/><path d="M8 10h6"/><path d="M12 7.5l2.5 2.5-2.5 2.5"/></svg> Lause-painike, joka avaa lausekääntäjän: kirjoita lyhyt suomenkielinen lause, niin sovellus
      tekee siitä pohjoissaamenkielisen lauseen sanakirjan sanoista ja taivutusmuodoista.</p>
      <p>Jokainen sana näkyy omana laatikkonaan; napauttamalla voit vaihtaa tulkinnan tai saamen sanan. Lause on
      likimääräinen: se sopii lyhyisiin arkilauseisiin, ei pitkiin tai vaikeisiin.</p>
      <p>Suunnan voi vaihtaa: saame → suomi kääntää pohjoissaamenkielisen lauseen suomeksi samoilla säännöillä kuin kuvahaku
      (sana sanalta, suuntaa antava). Myös ilman saamen näppäimistöä kirjoitettu sana löytyy (cahci = čáhci).</p>`,
    lauseHint: "Kirjoita lyhyt suomenkielinen lause. Napauta sanaa nähdäksesi tulkinnan tai vaihtaaksesi saamen sanan. Lause kootaan sanakirjan sanoista ja on suuntaa antava.",
    lauseGo: "Käännä", lauseGoBusy: "Käännetään…", lauseGoBusyN: (p) => `Käännetään… ${p} %`, lauseCancelled: "Käännös keskeytetty.", lauseStalled: "Käännös pysähtyi. Yritä uudelleen.", lauseGoNote: "Pitkä teksti: käännä napautuksella.", lausePlaceholder: "saisinko yhden kahvin ja voileivän?", lauseLimit: (n) => `Enintään ${n} merkkiä kerralla. Oletusraja on 300 merkkiä, mutta sen voi nostaa 2 000 merkkiin asetuksista (Työkalut → Lausekääntäjä).`, lauseMaxTitle: "Tekstin enimmäispituus", lauseBench: "Testaa tämän laitteen nopeus", lauseBenchBusy: "Mitataan…", lauseBenchResult: (x) => `Arvioitu käännösaika saamesta tällä laitteella: ${x}.`, secondsShort: (n) => `${n} s`, lauseMaxChars: (n) => `${n} merkkiä`, lauseMaxNote: "Oletuksena 300 merkkiä (noin 40 sanaa); 2 000 merkkiä on noin 250–300 sanaa. Pitkän saamenkielisen tekstin kääntäminen voi viedä hitaalla puhelimella kymmeniä sekunteja.", lauseUnknown: "tuntematon", lauseLooksSme: "Teksti näyttää saamelta.", lauseSwitchSme: "Käännä saamesta suomeksi", lauseLooksFi: "Teksti näyttää suomelta.", lauseSwitchFi: "Käännä suomesta saameksi", lauseDidYouMean: "tarkoititko",
    lauseSkip: "Ohita sana", lauseResult: "Saameksi (likimääräinen, tarkista sanat)",
    lauseSearchWord: (w) => `Hae sanakirjasta: ${w}`,
    lauseReading: "Tulkinta", lauseSamiWord: "Saamen sana", lauseForm: "Muoto", lauseSmeForm: "Saamen taivutusmuoto", lauseAuto: "automaattinen",
    lauseForm_place_Ade: "paikassa (missä?)", lauseForm_means_Ade: "keinona (millä?)", lauseForm_top_Ade: "päällä",
    lauseForm_place_Abl: "paikasta (mistä?)", lauseForm_top_Abl: "päältä",
    lauseForm_place_All: "paikkaan (mihin?)", lauseForm_top_All: "päälle",
    sanastot: "Sanastot", sanastoTopics: (n) => `${n} ${n === 1 ? "aihe" : "aihetta"}`, back: "Takaisin", stop: "Pysäytä", sanastoIntro: (n, w) => `${n} aihetta, ${w} sanaa ääntämyksineen`, sanastoIntroSmn: (n, w) => `${n} aihetta, ${w} sanaa inarinsaameksi (perusmuodot, ilman ääntämystä)`, sanastoGroup_perus: "Perussanat", sanastoGroup_aika: "Aika", sanastoGroup_ihmiset: "Ihmiset", sanastoGroup_luonto: "Luonto", sanastoGroup_arki: "Arki", sanastoGroup_koti: "Koti", sanastoGroup_juhlat: "Juhlat", sanastoGroup_omat: "Omat listat", setOmat: "Omat listat", sanastoGroup_ruoka: "Ruoka", sanastoGroup_lauseet: "Sanat lauseisiin", sanastoGroup_porot: "Porot ja poronhoito", sanastoGroup_perinteet: "Työ ja perinteet", sanastoGroup_koulu: "Koulu", sanastoGroup_sapmi: "Sápmi", sanastoHelp: "Napauta sanaa: kuuntele, kopioi tai avaa sanakortti.", sanastoHelpSmn: "Napauta sanaa kopioidaksesi sen.", sanastoCard: "Avaa sanakortti", sanastoListenAll: "Kuuntele keskustelu", sanastoListenHint: "saameksi", sanastoCardinal: "Perusluku", sanastoCardinalEx: "yksi, kaksi, kolme", sanastoOrdinal: "Järjestysluku", sanastoOrdinalEx: "ensimmäinen, toinen",
    ttsStoreHead: "Tallennetut ääntämiset", ttsStoreInfo: (n, size, limit) => `${n} ${n === 1 ? "sana" : "sanaa"} · ${size} / ${limit}`, ttsNone: "Ei tallennettuja ääntämisiä", ttsLimit: "Enimmäiskoko", ttsStoreNote: "Kuunnellut sanat tallentuvat laitteelle, joten ne soivat heti myös ilman verkkoa. Kun raja täyttyy, pisimpään kuuntelematta olleet poistetaan.", ttsClear: "Tyhjennä tallennetut ääntämiset", ttsClearTitle: "Tyhjennetäänkö tallennetut ääntämiset?", ttsClearBody: "Sanat haetaan seuraavalla kuuntelukerralla taas verkosta. Sanastojen, harjoituksen ja pelin äänitteet, suosikit ja historia säilyvät.", ttsCleared: "Tallennetut ääntämiset tyhjennetty",
    sanastoPlay: "Pelaa", sanastoAgain: "Kuuntele uudelleen",
    apuExNote: "Esimerkkilauseet ovat sanakirjoista; osa käännöksistä on uusia. Jos huomaat virheen, ilmoita siitä.",
    harjClockTip: "Saameksi minuutit 20–40 lasketaan puolesta tunnista: beal vihtta = puoli viisi (4.30), logi badjel beal vihtta = kymmenen yli puoli viisi (4.40).", harjClock: "Kellonajat", harjClockLv: "Kellonajat", harjClockLvs: ["tasan", "puoli", "vartit", "5 min välein"],
    harjStartMix: (w, c) => (w ? `Aloita · ${w} ${w === 1 ? "kortti" : "korttia"} + ${c} ${c === 1 ? "kellonaika" : "kellonaikaa"}` : `Aloita · ${c} ${c === 1 ? "kellonaika" : "kellonaikaa"}`), harjTimes: (n) => `${n} ${n === 1 ? "kellonaika" : "kellonaikaa"}`,
    harjOhje: {"lista": ["Valitse listat", "Avaa osio, napauta yhtä tai useampaa listaa ja paina Aloita."], "kuul": ["Kuuntele ja mieti", "Kuulet sanan ja mietit vastausta. Sitten kuulet ja näet sen. Harjoitus jatkuu, kunnes pysäytät sen."], "aset": ["Suunta, ajat ja järjestys", "Vaihda ne harjoituksen asetuksista, myös kesken harjoituksen."], "merkki": ["Vaikeat sanat uudelleen", "Kytke asetuksista ”Merkitse kerrattavia sanoja”. Silloin harjoituksessa on kirjanmerkki, ja järjestys ”heikot ensin” tuo merkityt sanat ensin."], "tauko": ["Tauko ja lopetus", "Harjoituksen painikkeista voit pitää tauon, siirtyä seuraavaan sanaan tai lopettaa. Voit jatkaa myöhemmin samasta kohdasta."], "jaa": ["Jaa harjoitus", "Valitse listat ja lähetä linkki: se avaa saman harjoituksen."], "naytto": "Näyttö sammuksissa"}, ssOhje: {"h": ["Harjoittele", "Listan yläosan painikkeesta voit harjoitella listan sanoja kuunnellen."], "o": "Sanastot", "r": [["Avaa osio ja lista", "Napauta osiota, niin sen listat tulevat näkyviin. Lista avautuu napauttamalla."], ["Napauta sanaa", "Kuuntele, kopioi tai avaa sanakortti."], ["Harjoittele tai pelaa", "Listan yläosan painikkeista voit harjoitella listan sanoja kuunnellen tai pelata niillä."], ["Omat listat", "Tee osiossa Omat listat oma lista. Sanoja voit lisätä myös sanakortilta."]]}, sapmiOhje: {"o": "Kartta", "r": [["Liikuta ja zoomaa", "Vedä karttaa sormella ja zoomaa kahdella sormella tai painikkeilla + ja −."], ["Napauta paikkaa", "Näet paikan nimet eri kielillä ja joistakin paikoista lyhyen tarinan."], ["Etsi paikka", "Kirjoita hakuun paikan nimi saameksi tai muulla kielellä."], ["Valitse, mitä kartta näyttää", "Tasot-painikkeesta valitset, millaiset paikat näkyvät ja kuinka monta nimeä kartalla on."], ["Karttapeli", "Pelaa-painikkeesta harjoittelet, missä paikat ovat."]]},
    harjHead: "Harjoitus", harjAset: { vaihda: "Vaihda", ennen: "ennen vastausta", tauko: "Tauko", jalkeen: "vastauksen jälkeen", vahemman: "lyhyempi", enemman: "pidempi", seuraava: "seuraava", awake: "ei sammu harjoituksen aikana", mark: "kirjanmerkki sanan vieressä" }, harjTasta: "Jatka tästä", harjJatka: "Jatka", harjEka: "Valitse listat ja aloita.", harjValittu: (n) => `${n} valittu`, harjBroken: "Harjoitusta ei voitu avata. Valitse aiheet uudelleen.", harjNoCards: "Valinnoissa ei ole yhtään sanaa tällä kielellä. Valitse toinen aihe.", harjHelpBtn: "Ohje", harjSetTitle: "Harjoituksen asetukset", harjSetDone: "Valmis", harjVerbPrs: "Verbit: preesens", harjVerbNeg: "Verbit: kielto", harjVerbPrt: "Verbit: imperfekti", harjVerbPrtNeg: "Verbit: kielteinen imperfekti", harjVerbImp: "Verbit: käskymuoto", harjNumLabel: "Luku", harjTopicLabel: "Aihe", harjNums: ["yksikkö", "kaksikko", "monikko"], harjLast: "Jatka siitä, mihin jäit", harjParts: (x) => `${x}: osat`, harjAllParts: "kaikki osat", harjPartsOf: (a, b) => `${a} / ${b} osaa`, harjMore: (n) => (n === 1 ? " ja 1 muu" : ` ja ${n} muuta`), harjPick: "Valitse aihe", harjClear: "Poista", harjTitle: "Harjoittele kuunnellen", harjTileSub: "Sana suomeksi, hetki miettimisaikaa, vastaus saameksi", harjHelp: "Kuule sana, mieti vastaus, kuule ja näe oikea. Jatkuu, kunnes pysäytät.", harjTopics: "Aiheet", harjRange: "Lukualue", harjAll: "Valitse kaikki", harjNone: "Tyhjennä", harjStartN: (n) => `Aloita · ${n} ${n === 1 ? "kortti" : "korttia"}`, harjHearFi: "suomeksi", harjHearSme: "saameksi", harjLists: "Listat", harjWords: (n) => `${n} ${n === 1 ? "kortti" : "korttia"}`, harjDir: "Suunta", harjDirFi: "suomi → saame", harjDirSme: "saame → suomi", harjThink: "Miettimisaika", harjOrder: "Järjestys", harjShuffle: "sekoitettu", harjInOrder: "listan järjestys", harjWeakFirst: "heikot ensin", harjWeakNote: "Heikot ensin: kerrattaviksi merkityt sanat ensin, sitten muut. Merkitse sana harjoituksen kirjanmerkkipainikkeella.", harjSaved: "Kerrattavat sanat", harjSavedN: (n) => `Kerrattavat sanat (${n})`, harjPractiseThese: (n) => `Harjoittele nämä · ${n}`, harjSavedNote: "Kirjanmerkillä kerrattaviksi merkityt sanat. Ne tulevat ensin, kun järjestys on heikot ensin, ja Kertauksessa. Poista palauttaa sanan tavalliseen vuoroon.", harjSavedEmpty: "Ei kerrattavia sanoja. Merkitse sana harjoituksessa kirjanmerkkipainikkeella, kun et osaa sitä. ⏮ palaa edelliseen sanaan.", harjDel: "Poista", harjMark: "Lisää kerrattaviin", harjMarked: "Kerrattavissa · poista", harjUnmark: "Poista kerrattavista sanoista", harjGap: "Tauko vastauksen jälkeen", harjPrev: "Edellinen sana", harjMarkMode: "Merkitse kerrattavia sanoja", harjPrevWord: (w) => `Edellinen: ${w}`, harjClearAll: "Tyhjennä kaikki", harjClearAsk: (n) => n === 1 ? "Poistetaanko 1 tallennettu sana?" : `Poistetaanko kaikki ${n} tallennettua sanaa?`, harjClearOk: "Poista kaikki", harjMissed: (n) => `Uudelleen ×${n}`, harjAgain: "Uudelleen", harjKnew: "Osasin", harjReview: "Kertaus", harjReviewSub: (n) => n === 1 ? "1 kerrattava kaikista aiheista" : `${n} kerrattavaa kaikista aiheista`, harjDue: (n) => n === 1 ? "1 kerrattava" : `${n} kerrattavaa`, harjAwake: "Pidä näyttö päällä", harjScreenOff: "Näytön voi sammuttaa: harjoitus jatkuu, ja sen voi pysäyttää ilmoituksesta.", harjPickList: "Valitse ainakin yksi lista.", harjStart: "Aloita", harjAskSme: "Mikä se on saameksi?", harjAskFi: "Mikä se on suomeksi?", harjRound: (n) => `${n}. kierros`, harjPause: "Tauko", harjResume: "Jatka", harjNext: "Seuraava", harjNotifTitle: "Sátni FST · harjoitus", harjNumbers: "Luvut", harjOrdinals: "Järjestysluvut",
    lauseClear: "Tyhjennä lause", lausePrev: "Palauta edellinen lause", lauseCheckWord: "Näytä sanan tiedot", lauseInSentence: "Tässä lauseessa", lauseChoose: "Valitse tämä", lauseFullCard: "Koko sanakortti",
    expOcr: "Valokuvahaku", expOcrDesc: "Tunnistaa valokuvan tekstistä sanakirjan sanat ja kääntää sanoja ja lauseita. Avataan Kuva-painikkeesta.",
    expOcrInfo: `<p>Alapalkkiin (leveällä näytöllä yläpalkkiin) tulee <svg class="tip-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 8h3l2-3h6l2 3h3a1 1 0 0 1 1 1v9a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V9a1 1 0 0 1 1-1z"/><circle cx="12" cy="13" r="3.5"/></svg> Kuva-painike. Ota kuva tekstistä tai valitse
      kuva, ja sanakirjan sanat merkitään kuvaan. Napauta sanaa, niin näet käännöksen. <b>Poimi lause</b> kääntää koko
      lauseen: paina sitä ja napauta lauseen ensimmäistä ja viimeistä sanaa (tai samaa sanaa kahdesti, niin lause valitaan automaattisesti). Ja <b>Valitse sanat itse</b> -toiminnolla voit maalata tai ympyröidä sormella haluamasi sanat.</p>
      <p>Kuvan kieli valitaan kielipainikkeesta: pohjoissaame, käännöskieli (suomi tai norja; sanat käännetään saameksi) sekä inarin- ja
      koltansaame, jos ne on otettu käyttöön asetuksista.</p>
      <p>Teksti tunnistetaan puhelimessa Googlen ML Kitillä. Tuntemattomat saamen sanat luetaan vielä toiseen kertaan
      Norjan kansalliskirjaston saamen tekstintunnistusmallilla (Tesseract), myös puhelimessa. Kuva ei lähde
      laitteelta, ja ML Kitin käyttötilastojen lähetys Googlelle on poistettu käytöstä.</p>`,
    expTableTr: "Taivutusmuotojen käännökset", expTableTrDesc: "Konekäännös jokaisen muodon alla taivutustaulukossa.",
    positionOn: "päällä", positionUnder: "alla",
    expTableTrInfo: `<p>Taivutustaulukon muotojen alle tulee konekäännös pienellä: <i>mun lean – minä olen</i>. Duaali merkitään
      numerolla: <i>moai letne – me (2) olemme</i>.</p>
      <p>Käännökset muodostetaan automaattisesti sanan ensimmäisestä käännöksestä, joten ne eivät ole aina oikein.
      Muodolla, jolle käännöstä ei saada, ei näytetä mitään.</p>`,
    tableTrNote: "Käännökset on muodostettu automaattisesti.",
    expApertium: "Norjannokset Apertiumista", expApertiumDesc: "Konekäännetyt norjannokset Apertium-konekääntimen sanastosta sanoille, joita sanakirjassa ei ole käännetty norjaksi (voivat olla vääriä). Varmimmat, joista kolme lähdettä on samaa mieltä, näkyvät aina.",
    expApertiumInfo: `<p>Kun käännöskielenä on norja ja sanalta puuttuu käännös, sanakortissa näytetään ehdotus.
      Ensisijaisesti se on konekäännös, joka hyväksytään vain, jos vähintään kolme toisistaan riippumatonta reittiä antaa
      saman norjan sanan: saamesta käännösmallilla, sanan suomennoksesta (avoimet sanakirjat, myös ruotsin kautta), etelä-
      tai luulajansaamen kautta GiellaLT:n sanakirjoilla tai sanan englannista. Testissä noin 93 % oli oikein. Nämä näkyvät aina,
      merkittyinä, ja niitä voi hakea norjaksi sanakirjan omien käännösten jälkeen.</p>
      <p>Kun tämä on päällä, muille sanoille näytetään käännös Apertium-konekääntimen sanastosta (apertium-sme-nob). Se on tehty
      konekääntämistä varten, ei sanakirjaksi, ja voi olla karkea tai väärä. Ehdotuksia ei ole tarkistettu.</p>`,
    apertiumNote: "Apertium, tarkistamaton",
    expPivotFin: "Suomennosehdotukset", expPivotFinDesc: "Konekäännetyt suomennokset muiden kielten kautta sanoille, joita sanakirjassa ei ole suomennettu (noin 2 000 sanaa, voivat olla vääriä). Varmimmat, joista kolme lähdettä on samaa mieltä, näkyvät aina.",
    expPivotFinInfo: `<p>Kun sanalta puuttuu suomennos, sanakortissa näytetään ehdotus. Ensisijaisesti se on konekäännös
      (noin 2 000 sanaa), joka hyväksytään vain, jos vähintään kaksi toisistaan riippumatonta reittiä antaa saman suomen
      sanan: saamesta käännösmallilla, sanan norjannoksesta (käännösmalli ja avoimet sanakirjat), inarin- tai
      eteläsaamen kautta GiellaLT:n sanakirjoilla tai sanan englannista. Voikko tarkistaa, että sana on suomen perusmuoto.
      Testissä noin 75–80 % oli oikein kahden reitin ja 85–98 % kolmen tai useamman reitin ollessa samaa mieltä.
      Kolmen tai useamman reitin ehdotukset näkyvät aina, merkittyinä; kahden reitin ehdotukset vain, kun tämä on päällä.
      Näitä sanoja voi myös hakea suomeksi sanakirjan omien käännösten jälkeen.</p>
      <p>Muille sanoille näytetään kuten ennenkin ehdotus inarinsaamen kautta tai suomennos, joka muilla sanoilla on
      samalle norjan sanalle (pistokokeissa noin neljä viidestä oikein). Ehdotuksia ei ole tarkistettu.</p>`,
    pivotFinNote: { smn: "inarinsaamen kautta, tarkistamaton", nob: "norjan kautta, tarkistamaton", eng: "englannin kautta, tarkistamaton", fin: "suomen kautta, tarkistamaton" }, expPivotNob: "Norjannosehdotukset", expPivotNobDesc: "Norjannos englannin tai suomen kautta sanoille, joilla ei ole norjaa sanakirjassa (Wiktionaryn käännöstaulukot, noin 5 000 sanaa, voivat olla vääriä).", derFinNote: "johdettu", cmpFinNote: "osista", cmpAutoNote: "osista, tarkistamaton", cmpPartsMeaning: "osien merkitykset",
    expEngMt: "Englannin konekäännökset", expEngMtDesc: "Sanoille, joilla ei ole englantia sanakirjoissa: kolmen reitin ehdotukset näkyvät aina, tämä lisää kahden reitin ehdotukset.",
    expEngMtInfo: `<p>Sanakirjoissa englanninkielinen käännös on vain noin 20 800 pohjoissaamen sanalla. Noin 15 000 sanalle
      tämä näyttää konekäännöksenä tehdyn englannin sanan. Jokainen sana käännettiin kolmea reittiä: saamesta, sanan
      suomennoksesta ja sen norjannoksesta, kahdella käännösmallilla ja avoimilla sanakirjoilla (WordNet, Wiktionary,
      Apertium). Sana näytetään vain, jos vähintään kaksi reittiä antaa saman englannin sanan.</p>
      <p>Testissä sanoilla, joilla englanti on, noin 97 % oli oikein, kun kaikki kolme reittiä olivat samaa mieltä, ja noin
      85–90 %, kun kaksi oli. Ne ovat silti konekäännöksiä. Sanoja voi myös hakea englanniksi sanakirjan omien käännösten jälkeen.</p>`,
    engMtNote: (level) => level === 0 ? "ihmisten tekemä lähde: NorthEuraLex, YSO, Lapponica, LAJISTO tai Wikidata" : level % 1 ? "konekäännös" : `konekäännös, ${Math.max(2, level || 2)} lähdettä samaa mieltä`,
    expEngMtShort: "+ konekäännökset", expEngMtSub: "Noin 15 000 sanaa lisää, kun vähintään 2 lähdettä on samaa mieltä",
    expSpaMtShort: "+ konekäännökset", expSpaMtSub: "Noin 8 000 sanaa lisää, kun vähintään 3 lähdettä on samaa mieltä",
    expSpaMt: "Espanjan konekäännökset", expSpaMtDesc: "Sanoille, joilla ei ole espanjaa sanakirjassa, kun vähintään kolme lähdettä on samaa mieltä.",
    expSpaMtInfo: `<p>Espanjan sanakirjassa (Ángel Díaz de Rada ja Kjell Kemi) on noin 7 700 pohjoissaamen sanaa. Noin 8 000
      sanalle tämä näyttää konekäännöksenä tehdyn espanjan sanan, kun vähintään kolme lähdettä antaa saman sanan: käännösmallit
      sanan suomennoksesta, norjannoksesta ja englannista sekä saamesta, Wiktionary ja espanjan wordnet (MCR).</p>
      <p>Testissä sanakirjan omia käännöksiä vasten kolmen lähteen sanoista noin 74 % ja neljän tai useamman 85–97 % oli
      sama tai synonyymi. Ne ovat silti konekäännöksiä. Sanakirjaan ei kosketa, ja sanoja voi hakea espanjaksi sanakirjan
      omien käännösten jälkeen.</p>`,
    wiktEngNote: "Wiktionary suomen ja norjan kautta, tarkistamaton",
    register: { vulgar: "alatyylinen", derogatory: "halventava", offensive: "loukkaava" },
    registerNote: "Wiktionaryn mukaan sanaa pidetään alatyylisenä, halventavana tai loukkaavana",
    expEnable: "Ota käyttöön", cancel: "Peruuta", smsVia: "suomen kautta, likimääräinen",
    // Koltansaame Muut kielet -kohdassa: varoitus päälle kytkettäessä ja valinta pohjoissaamen sanakorteille
    // Virheilmoitus sanakortista (app.js: openReport, sendReport)
    wtFav: "Suosikki", wtList: "Listaan", wtShare: "Jaa", wtReport: "Ilmoita", cardTabs: "Sanakortin välilehdet", shareWord: "Jaa sana", copyResult: "Kopioi", copiedT: "Kopioitu", reportError: "Ilmoita virheestä", reportWhat: "Mikä on väärin?", reportKindTrans: "Käännös on väärä tai huono", reportKindMissing: "Käännös puuttuu", reportMissingTrans: "Ilmoita puuttuvasta käännöksestä", fallbackLang: "varakieli", derOf: "johdos sanasta",
    reportKindWord: "Haku toi kokonaan väärän sanan", reportKindForm: "Taivutusmuoto on väärin", reportKindOther: "Muu",
    reportFix: "Mikä olisi oikein? (valinnainen)", reportSend: "Valmistele sähköposti", reportSubject: "Sátni FST: virheilmoitus",
    reportSubjectKind: { trans: "käännös", word: "väärä sana", form: "taivutus", sme: "saamen sana", audio: "äänite", inappropriate: "sopimaton", other: "muu" },
    // Virheilmoitus sanastolistasta (sanastot.js)
    reportKindSme: "Saamen sana tai muoto on väärin", reportKindAudio: "Äänitteessä on virhe",
    reportWhichWord: "Mikä sana? (valinnainen)", reportList: "Sanasto",
    // Minipeli (minipeli.js)
    minipeli: "Pelit", gameSmn: "Inarinsaame peleissä ja sanastoissa", gameSmnShort: "+ peleissä ja sanastoissa", gameSmnNote: "", reportKindBad: "Sana on sopimaton",
    reportDetails: "Tiedot ilmoituksesta",
    reportLabels: { error: "Virhe", word: "Sana", shown: "Näytetty käännös", search: "Hakusana", ui: "Käyttöliittymä",
      other: "muut kielet", version: "Versio", link: "Linkki", place: "Näkymä", lang: "Kieli", base: "Perusmuoto",
      via: "Välikieli", sentence: "Lause", words: "Sanat", form: "Muoto lauseessa", list: "Lista", voice: "Ääni", read: "Kuvan luku", dir: "Hakusuunta" },
    reportPlaces: { photo: "Kuvahaku", sent: "Lausenäkymä", lause: "Lausekääntäjä", harj: "Kuunteluharjoitus", taivutus: "Kielioppi: Taivutus", aste: "Kielioppi: Astevaihtelu", missing: "Haku: puuttuva sana" },
    reportMissing: "Ilmoita puuttuvasta sanasta", lauseOffer: "Käännä lauseena ›", missingCardTitle: "Puuttuuko sana sanakirjasta?", missingCardSub: "Kerro siitä, niin se voidaan lisätä.", missingCardBtn: "Ilmoita sana", missingTitle: "Ilmoita puuttuva sana", missingIntro: "Viesti menee osoitteeseen satni@somby.fi. Kaikki kentät paitsi sana ovat vapaaehtoisia.", missingWord: "Sana", missingMeaning: "Mitä se tarkoittaa?", missingMeaningPh: "esim. kynttilä", missingWhere: "Missä näit tai kuulit sen?", missingWherePh: "esim. kirja, radio, isoäiti", missingNote: "Lisätietoa", missingNotePh: "esimerkkilause, murre, taivutusmuoto …", missingSend: "Lähetä", reportMissingSubject: "Sátni FST: puuttuva sana",
    reportMissingFix: "Mitä sana tarkoittaa tai missä näit sen? (valinnainen)", missingDir: (l) => `pohjoissaame ↔ ${l}`,
    viaSme: (w) => `pohjoissaamen kautta: ${w}`, viaFin: (w) => `suomen kautta: ${w}`,
    smsUnchecked: "tarkistamaton", skoltDlgTitle: "Otetaanko koltansaame käyttöön?",
    skoltDlgBody: `<p>Koltansaamen sanat tulevat GiellaLT:n suomi–koltansaame- ja norja–koltansaame-sanakirjoista.
      Pohjoissaamen ja koltansaamen välillä ei ole sanakirjaa, joten yhteys kulkee suomen (tai norjan) kautta.</p>
      <p>Päällä ollessa:</p><ul><li>sanakortti näyttää koltansaamen sanan, myös saameksi haetuille sanoille (sanan
      suomennoksen kautta)</li><li>voit hakea koltansaamen sanalla: <span lang="sms">põrtt</span> → <span lang="fi">talo</span> → <span lang="se">dállu</span></li></ul>
      <p>Koltansaamen puhuja ei ole vielä tarkistanut sanoja, ja suomen kautta kulkeva yhteys on likimääräinen: noin
      joka kolmas voi olla väärä. Siksi ominaisuus on kokeellinen (BETA).</p>`,
    skoltViaLabel: "Näytä koltansaame myös pohjoissaamen sanakortissa",
    skoltViaDesc: "Suomennoksen kautta, likimääräinen: noin joka kolmas voi olla väärä.",
    skoltViaShort: "+ myös pohjoissaamen sanakorteille",
    ocrSharedBad: "Jaettu tiedosto ei ole kuva, tai se on vioittunut.", ocrSharedBig: "Jaettu kuva on liian suuri. Jaa pienempi kuva.", ocrSharedGone: "Jaettua kuvaa ei saatu avattua. Tallenna se puhelimeen ja valitse se täältä.", ocrSharedFirst: "Useasta kuvasta luetaan ensimmäinen.", ocrSharedOff: "Valokuvahaku on pois päältä. Kytke se päälle: Asetukset → Työkalut.",
    ocrError: "Kuvan käsittely ei onnistunut.", ocrTooSmall: "Kuva on liian pieni luettavaksi. Valitse isompi kuva.", ocrNoApp: "Kamerasovellusta ei löytynyt.",
    showGrade: "Näytä astevaihtelu",
    settings: "Asetukset", otherLanguages: "Muut kielet", extraViewTitle: "Näin muut kielet näkyvät sanakortilla", extraViewFull: "Allekkain", extraViewCompact: "Samalla rivillä", extraViewFullD: "Jokainen kieli omalla rivillään, useampi merkitys", extraViewCompactD: "Vain ensimmäinen merkitys", langShort: { smn: "inari", smj: "luulaja", sma: "etelä", sms: "koltta", eng: "englanti", spa: "espanja", deu: "saksa", swe: "ruotsi", est: "viro", fin: "suomi", nob: "norja" },
    extraLangsHint: "Valittujen kielten käännökset näkyvät sanakortissa suomennoksen lisäksi, ja niillä voi myös hakea (norja vain sanakortilla).",
    voice: "Ääni",
    // Asetukset omana näkymänään (2026-11-14)
    setGeneral: "Yleiset", setHome: "Aloitussivu", setMore: "Lisää", lueLisaa: "Lue lisää", sSme: "Pohjoissaame", sSmeD: "Käytetään sanastoissa, harjoituksissa, peleissä ja sanakortilla.", sFnb: "Suomi, norja ja englanti", sDl: "Latauk\u00adset", sWords: "Lisää sanoja", sWordsD: "Ääniä yleisimmille sanoille", sMove: "Siirrä äänet toiselle laitteelle", sMoveD: "Tallenna tiedostoon tai avaa tiedosto", onDevN: "Laitteella", dlN: "Lataa", lists: "Sanastot ja harjoitukset", web: "Äänet haetaan verkosta, kun kuuntelet. Mitään ei tarvitse ladata.", unused: "ei käytössä", sAppi: "Mukana sovelluksessa", soundNone: "Ei ladattuja ääniä", lauseMaxShort: "300 merkkiä on noin 40 sanaa.", svAutaSub: "tarkista ja ehdota", svPalSub: "ideat ja toiveet", svVirheSub: "jos jokin ei toimi", svGitSub: "lähdekoodi", svKahviSub: "tuki on vapaaehtoista", svTavat: "Viisi tapaa auttaa", svVirheIntro: "Kerro, mitä teit, mitä tapahtui ja millä laitteella. Jos virhe on yhdessä sanassa, nopein tapa on sanakortin Ilmoita virheestä -painike.", menuSetSub: "kieli, teema, äänet", menuGuideSub: "pikaopas", menuOpenSub: "lista, peli tai QR", menuSupportSub: "auta ja anna palautetta", setLook: "Teema ja tekstin koko", setCard: "Sanakortti", setSound: "Äänet ja lataukset", soundLinkD: "Ääni, äänipaketit ja ladatut äänet",
    klAskSearch: "Millä kielillä haluat hakea?", klLeadSearch: "Valitse yksi tai useampi. Voit hakea niillä kaikilla, ja ne näkyvät sanakortilla.", klUiBadge: "Sovelluksen kieli", klKept: (l) => `Hakukielet: ${l.join(", ")}. Voit muuttaa niitä: Asetukset → Kielet.`, klAskSami: "Haluatko nähdä myös muita saamen kieliä?", klLeadSami: "Ne näkyvät sanakortilla muiden kielten lisäksi, ja niillä voi myös hakea. Voit myös jättää kaikki valitsematta.",
    klAlways: "Aina käytössä", klMtNote: "Enimmäkseen konekäännöksiä", klMtShort: "Kone­käännös", klUnchecked: "Tarkistamaton (BETA)", klWords: (n) => `${n} sanaa`, klMt: "Konekäännökset", klUi: "Valikot ja painikkeet", klUiNote: "Myös Sanastot, Harjoitus ja Pelit käyttävät tätä kieltä.", klMtAlso: "Näytä myös konekäännökset", foundIn: { deu: "Löytyi saksaksi", swe: "Löytyi ruotsiksi", est: "Löytyi viroksi", fin: "Löytyi suomeksi", nob: "Löytyi norjaksi", eng: "Löytyi englanniksi", smn: "Löytyi inarinsaameksi", sms: "Löytyi koltansaameksi", smj: "Löytyi luulajansaameksi", sma: "Löytyi eteläsaameksi", spa: "Löytyi espanjaksi" }, klMtSub: "Enemmän sanoja, mutta voi olla virheitä", klMtCard: "Merkitään sanakortille. Voi olla virheitä.", klMtMixed: "Osa on käytössä. Merkitään sanakortille, voi olla virheitä.",
    klGo: "Jatka", klLater: "Voit muuttaa näitä myöhemmin asetuksissa.", klMainSub: "Näkyy ensimmäisenä sanakortilla", klChange: "Vaihda", klYour: "Haku- ja käännöskielet", klSami: "Saamen kielet", klMoreTr: "Lisää käännöksiä",
    setLangs: "Kielet", setTools: "Työkalut", setBackup: "Varmuuskopio", storageFull: "Tallennustila on täynnä, joten muutos ei tallentunut. Vapauta tilaa tai tallenna varmuuskopio (Asetukset → Varmuuskopio).", storageBlocked: "Selain ei salli tallennusta (esimerkiksi yksityinen ikkuna): suosikit ja omat listat katoavat, kun suljet sivun.", setHistory: "Historia ja suosikit", setAbout: "Tietoa sovelluksesta",
    themeNote: "Automaattinen seuraa laitteen asetusta.",
    textSize: "Tekstin koko", textSizeSystem: "Laitteen", textSizeNote: "Sama kuin laitteen omissa asetuksissa.",
    previewHouse: "talo", previewInHouse: "talossa",
    showGradeDesc: "Vahva ja heikko aste väreinä", voiceHead: "Ääntämisen ääni",
    toolsIntro: "Päälle kytketyn työkalun painike näkyy alapalkissa. BETA-merkityt ovat vielä kehitteillä.",
    linkitT: "Avaa jaetut linkit tässä sovelluksessa", linkitS: "Listat, pelit ja harjoitukset, joita muut lähettävät sinulle. Muuten ne avautuvat selaimessa.", letterRow: "Saamen kirjainrivi", letterRowDesc: "Á Č Đ Ŋ Š Ŧ Ž kirjoitettavan kentän alla (haku, Lause, omien listojen haku), jos laitteessa ei ole saamen näppäimistöä.", toolGameDesc: "Sanapelit (valitse, kirjoita, kuuntele, muistipeli) ja päivän Árvit valmiilla ja omilla listoilla.", toolWordlistsDesc: "Aihekohtaiset sanalistat ääntämyksineen ja kuunteluharjoitus.",
    toolAlways: "Aina", toolSmnDesc: "Sanat myös inarinsaameksi; osa vielä tarkistamatta.",
    langSource: { eng: "Wiktionary, Giellatekno, Google SMOL, YSO ja Wikidata", smn: "Giellatekno ja Wikidata", smj: "Giellatekno ja Wikidata", sma: "Giellatekno ja Wikidata", spa: "dict-sme-spa (UNED), NorthEuraLex ja Wikidata", sms: "suomennosten kautta", fin: "Giellatekno, Kotus, YSO, Lapponica, LAJISTO, Maanmittauslaitos ja Wikidata", nob: "Giellatekno, Artsdatabanken ja Wikidata" },
    historyNote: "Suosikit ja historia näkyvät Lisää-valikossa ja aloitussivulla.",
    sumGradeOn: "Astevaihtelu näkyy", sumGradeOff: "Astevaihtelu piilossa", sumNone: "Ei valittuja", sumOff: "Ei painikkeita",
    sumExp: (n) => (n ? `${n} käytössä` : "Ei käytössä"), sumHistory: (n) => `${n} ${n === 1 ? "haku" : "hakua"} historiassa`,
    sumTextSystem: "laitteen tekstikoko", sumText: (n) => `tekstikoko ${n} %`, sumTheme: { auto: "automaattinen teema", light: "vaalea teema", dark: "tumma teema" },
    gradeStyleHead: "Astevaihtelun merkintä", gradeGdColor: "Vahva aste (GD)", gradeHdColor: "Heikko aste (HD)",
    gradeUnderline: "Alleviivaus", gradeUnderlineDesc: "Vahva aste yhtenäisellä viivalla, heikko katkoviivalla: erottuu ilman värejäkin.",
    gradeCvd: "Värisokeille sopiva: sininen ja oranssi", gradeSample: "esimerkki",
    gradeColors: { green: "vihreä", orange: "oranssi", blue: "sininen", purple: "violetti", red: "punainen", brown: "ruskea", none: "ei väriä" },
    sumUnderline: "alleviivaus",
    saveHistory: "Tallenna hakuhistoria", saveHistoryDesc: "Pois päältä avatut sanat eivät jää historiaan. Aiempi historia säilyy, kunnes tyhjennät sen.", clearSearch: "Tyhjennä haku", historyRemoved: (w) => `Poistettu historiasta: ${w}`, historyHint: "Pitkä painallus poistaa sanan historiasta.",
    navLabel: "Päävalikko", navSearch: "Koti", navGame: "Pelit", navPractice: "Harjoitus", navGameTitle: "Pelit", navSentence: "Lause", navPhoto: "Kuva", navMore: "Lisää",
    sanastoPrev: "edellinen", sanastoNext: "seuraava", menuAbout: "Tietoa ja lisenssit", historyAll: (n) => `Näytä kaikki (${n})`, sanastoTileN: (n) => `${n} ${n === 1 ? "sana" : "sanaa"}`, sanastoTileClock: (n) => `${n} kellonaikaa`, sanastoCount: (n, w) => `${n} aihetta · ${w} sanaa`,
    expTools: "Uudet työkalut", expMore: "Lisää käännöksiä",
    favourites: "★ Suosikit", history: "Historia", searchingForms: "Haetaan muotoja…", typoSearching: "Etsitään samankaltaisia sanoja…", wildSearching: (q) => `Jokerihaku ${q}…`, wildHint: "jokerihaku: paina Enter tai napauta", wildShort: (n) => `Jokerihaku tarvitsee vähintään ${n} kirjainta`, clearHistory: "Tyhjennä historia", clearHistoryTitle: "Tyhjennetäänkö historia?",
    clearHistoryBody: "Kaikki hakuhistoria poistetaan. Suosikit säilyvät.", clearHistoryOk: "Tyhjennä", historyMore: "Lisää…",
    supportStory: `<p><strong>Buorre beaivi! Olen Juha Somby.</strong></p>
      <p>UNESCO luokittelee kaikki saamen kielet uhanalaisiksi, ja puhujia on kaikkiaan arviolta alle 30 000. Pienille
         kieliyhteisöille ja alkuperäiskansoille saavutettavat digitaaliset työkalut, kuten oikolukijat, morfologiset
         jäsentimet (FST), sanakirjat ja oppimisvälineet, ovat tärkeitä, jotta kieli pysyy elävänä nykyajan arjessa.</p>
      <p>Teen maksuttomia ja avoimen lähdekoodin sovelluksia ja työkaluja pohjoissaamelle ja muille saamen kielille.</p>`,
    supportHelpTitle: "Näin voit auttaa",
    supportCoffeeTitle: "Miksi tukea?",
    supportCoffee: `<p>Avoimen kieliteknologian kehittäminen ja ylläpito vie aikaa ja vaatii aineiston ja koodin jatkuvaa hoitoa.
         Tarjoamalla kahvit tuet suoraan tätä työtä:</p>
      <ul class="support-ways">
        <li>työkalut pysyvät maksuttomina ja avoimina oppijoille, äidinkielisille puhujille ja tutkijoille</li>
        <li>uhanalaisille kielille rakentuu nykyaikaista digitaalista infrastruktuuria</li>
        <li>yhteisölle syntyy uusia työkaluja, jäsentimiä ja vuorovaikutteisia sovelluksia</li>
      </ul>`,
    supportNote: `Tuki on vapaaehtoista eikä avaa mitään lisäominaisuuksia: sovellus ja sanakirja pysyvät kaikille maksuttomina.
      Tuki menee sovelluksen kehittäjälle, ei sanakirjojen tekijöille. Sanakirja-aineisto on GiellaLT:n, Divvunin,
      Giellateknon ja muiden tekijöiden työtä.`,
    kiitosSub: "Kiitos kaikille, jotka ovat auttaneet", kiitosIntro: "Sátni FST on syntynyt monen ihmisen avulla. Kiitos jokaiselle, joka on testannut sovellusta, kääntänyt sanoja tai antanut palautetta.", kiitosSpecial: "Erityiskiitos avusta ja tuesta", kiitosForgot: "Puuttuuko nimesi? Ilmoita siitä osoitteeseen",
    kiitosAllOf: ["Sovelluksen ensimmäiset testaajat", "Suljetun testin osallistujat", "Käännösten ja palautteen lähettäjät"],
    kiitosData: "Aineistojen tekijät ovat kohdassa Tietoa ja lisenssit.",
    supportThanks: "Giitu olu! Kiitos, että tuet saamen kieliteknologiaa!",
    supportWays: `<li><strong>Korjaa käännöksiä ja sanoja:</strong> kerro virheellisestä käännöksestä tai puuttuvasta sanasta.</li>
      <li><strong>Ilmoita virheistä:</strong> kerro, jos jokin ei toimi tai näyttää oudolta.</li>
      <li><strong>Ehdota ideoita:</strong> uusia ominaisuuksia, teemoja tai käyttöliittymän muutoksia.</li>
      <li><strong>Saavutettavuus:</strong> kerro, mikä helpottaisi käyttöä, jos sinulla on esimerkiksi näkö- tai liikuntavamma tai lukivaikeus.</li>
      <li><strong>Osallistu kehitykseen:</strong> lähdekoodi on avointa, ja korjaukset ovat tervetulleita.</li>`,
    importMain: "Tuo suosikit ja historia Play-versiosta", importMainDesc: "Lisää Play-version sanat tämän BETA-version omien perään. Mitään ei poisteta, eikä Play-versioon kirjoiteta.",
    importMainDone: (f, h) => `Tuotu ${f} ${f === 1 ? "suosikki" : "suosikkia"} ja ${h} ${h === 1 ? "haku" : "hakua"}`, importMainNone: "Play-versiosta ei saatu tietoja. Päivitä Play-versio uusimpaan ja avaa se kerran.",
    betaOnTitle: "Tämä on testiversio (BETA)", betaOnOk: "Selvä",
    betaOnBody: `<p>Tässä BETA-versiossa uudet ominaisuudet ovat valmiiksi päällä, jotta voit testata ne:</p>
      <ul><li>englannin ja espanjan konekäännökset (englanti ja espanja käännöskielinä)</li><li>suomennosehdotukset</li>
      <li>koltansaame sanakorteilla ja haussa</li><li>saksa (konekäännös, BETA)</li><li>Kieliopin Taivutus Sanastoissa (Työkalut; selitykset vielä tarkistamatta)</li></ul>
      <p>Ne ovat konekäännöksiä ja voivat olla vääriä. Voit kytkeä ne pois kohdasta Asetukset → Kielet, niin näet
      sovelluksen kuten tavallinen käyttäjä. Palaute auttaa!</p>`,
    expDeuMt: "Saksa", expDeuMtDesc: "Noin 750 tavallista sanaa ihmisten tekemästä sanalistasta (NorthEuraLex) ja noin 1 300 lajinimeä (Wikidata), lisäksi konekäännös noin 8 000 sanalle, kun vähintään 3 lähdettä on samaa mieltä.",
    expDeuMtInfo: `<p>Pohjoissaamen ja saksan välillä ei ole kattavaa avointa sanakirjaa. Noin 750 tavallista sanaa on ihmisten tekemästä NorthEuraLex-sanalistasta (CC BY-SA 4.0) ja noin 1 300 eläimen ja kasvin nimeä Wikidatasta (CC0); muut saksan sanat ovat konekäännöksiä.
      Konekäännös näytetään vain, jos vähintään kolme kuudesta toisistaan riippumattomasta lähteestä antaa saman saksan sanan:
      käännösmalli saamesta, sanan suomennoksesta, norjannoksesta ja sanakirjan englannista, Wiktionary sekä Apertiumin pieni
      saame–saksa-sanalista. Noin 8 000 sanaa,
      enimmäkseen yleisiä sanoja.</p>
      <p>Testissä Wiktionaryn saame–saksa-sanoja vasten noin 80 % kolmen lähteen ja noin 94 % neljän tai useamman lähteen sanoista
      oli sama tai synonyymi. Testisanoja oli vain noin 800, joten luku on suuntaa antava. Sanakortissa näkyy saksa (≈) ja
      lähteiden määrä, ja saksan sanalla voi hakea.</p>`,
    noFavourites: "Ei vielä suosikkeja", noHistory: "Ei hakuja", noHistoryHint: "Hakemasi sanat näkyvät tässä.", noFavouritesHint: "Lisää sana suosikiksi sanakortin tähdellä.",
    addFavourite: "Lisää suosikkeihin", removeFavourite: "Poista suosikeista",
    loadingTitle: "Ladataan sanakirjaa…", loadFailedTitle: "Sanakirjan lataus ei onnistunut",
    loadingText: "Ensimmäisellä kerralla ladataan sanakirja, noin 55 Mt. Sen jälkeen se toimii myös ilman verkkoyhteyttä. Wi-Fi-yhteydellä myös taivutusmuodot ja äänet ladataan taustalla (yhteensä noin 150 Mt).",
    loadingLocal: "Sanakirja on mukana sovelluksessa, joten mitään ei ladata verkosta. Avaaminen kestää muutaman sekunnin.",
    unpacking: "Puretaan…", mtTag: "kone", moreHits: (n) => `+${n} ${n === 1 ? "muu osuma" : "muuta osumaa"}`, tabGrade: "Aste", tabFamilyShort: "Perhe", tabRawShort: "Kaikki", loadRetrying: "Lataus pysähtyi, yritetään uudelleen…", loadStalled: "Sanakirjan avaaminen pysähtyi. Sulje sovellus kokonaan ja avaa se uudelleen.",
    loadFailed: (status) => `Sanakirjan lataus epäonnistui (${status})`,
    loadRetryBtn: "Yritä uudelleen", gamesLoadFailed: "Pelejä ei saatu avattua. Tarkista verkkoyhteys ja yritä uudelleen.", loadRetryNote: "Tarkistaa, onko uusi sanakirja saatavilla, ja lataa sen.",
    pxAutoH: "Sanakirja", pxAutoT: "Lataa kaikki sanamuodot", pxAutoD: "Omistusliitemuodot ja vertailuasteiden sijamuodot (32 Mt) ladataan taustalla sanakirjan jälkeen ja päivitysten jälkeen, myös mobiiliverkossa. Kytke pois, jos haluat säästää mobiilidataa.",
    pxCardT: "Lataa loput sanamuodot", pxCardD: (s) => `Omistusliitemuodot ja vertailuasteiden sijamuodot (${s}). Sen jälkeen ne löytyvät haulla myös ilman verkkoa.`,
    pxCardBtn: (s) => `Lataa (${s})`, pxCardProg: (p) => `Ladataan… ${p} %`, pxCardFail: "Lataus keskeytyi. Yritä uudelleen.",
    loadNoNet: "Sanakirjaa ei voitu ladata: verkkoyhteys katkesi. Tarkista yhteys ja yritä uudelleen.",
    loadBad: "Verkosta tuli jotain muuta kuin sanakirja. Tarkista verkkoyhteys (esimerkiksi julkisen verkon kirjautuminen) ja yritä uudelleen.",
    loadFailedLong: (msg) => `Sanakirjan lataus epäonnistui: ${msg}`,
    welcomeTitle: "Bures boahtin! – Tervetuloa",
    welcomeLead: "Pohjoissaamen sanakirja, jossa on sanojen koko taivutus. Käännökset suomeksi ja norjaksi, " +
      "osalle sanoista myös englanniksi (noin 20 800), espanjaksi sekä inarin-, luulajan- ja eteläsaameksi. " +
      "Lisäksi saksa, ruotsi (BETA) ja viro (BETA), jotka ovat enimmäkseen konekäännöstä, ja koltansaame, jota ei ole vielä tarkistettu (BETA).",
    homeGuide: "Ohjeet", homeJuhlaSanat: "Juhlan sanat", homeGuideTitle: "Näin käytät Sátnia", uuttaT: "Mitä uutta versiossa 1.7.0", homeWod: "Päivän sana", homeRecent: "Viimeksi haetut", homeHarj: "Harjoitus", homeContinue: "Jatka siitä, mihin jäit", homeOpenCard: "Avaa sanakortti", homeGamesName: "Sanapelit ja Árvit", homeKg: "Taivutus", homeAutaSub: "Vahvista ehdotuksia ja käännä puuttuvia sanoja",
    guideHtml: `<section class="gd-sec"><h3>Aloitussivu</h3><div class="gd-item"><span class="gd-ic gd-blue"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 11.5 12 4l8 7.500V20h-5.500v-5.500h-5V20H4z"/></svg></span><p><b>Päivän sana</b> vaihtuu joka päivä. Napauta sanaa, niin sanakortti avautuu, tai kuuntele se kaiuttimesta.</p></div><div class="gd-item"><span class="gd-ic gd-green"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="4" y="4" width="16" height="16" rx="3"/><path d="M9 16l3-8 3 8M10 13.500h4"/></svg></span><p><b>Päivän arvoitus</b> avaa päivän Árvit-pelin: arvaa viiden kirjaimen saamenkielinen sana. Kortti näyttää, onko arvoitus kesken tai ratkaistu, ja putken pituuden.</p></div><div class="gd-item"><span class="gd-ic gd-violet"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 9h14M5 15h14"/></svg></span><p><b>Oma järjestys</b> valitse, mitkä osat ja painikkeet näkyvät ja missä järjestyksessä. Löydät valinnat myös kohdasta Lisää → Asetukset → Aloitussivu.</p></div><div class="oh-acts"><button type="button" class="chip-btn" data-koti-muokkaa>Muokkaa aloitussivua ›</button></div></section><section class="gd-sec"><h3>Haku ja sanakortti</h3><div class="gd-item"><span class="gd-ic gd-blue"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14z"/><path d="m20 20-4-4"/></svg></span><p><b>Hae</b> saameksi (dahkat), suomeksi (tehdä) tai taivutetulla muodolla (dagan). Ilman saamen näppäimistöä kirjoitettu sana löytyy (cahci = čáhci), ja saamen kirjainrivin hakukentän alle saa asetuksista (Työkalut); * ja ? toimivat jokerimerkkeinä. Voit hakea myös 2–3 sanan ilmauksella (mu namma ≈ minun nimeni); pidempi lause avautuu Lauseessa.</p></div><div class="gd-item"><span class="gd-ic gd-blue"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="4" y="3" width="16" height="18" rx="2.5"/><path d="M8 8h8M8 12h8M8 16h5"/></svg></span><p><b>Sanakortti</b> käännös, merkitykset ja muut kielet. Välilehdet: Taivutus, Aste (astevaihtelu), Merkitykset, Perhe ja Kaikki.</p></div><div class="gd-item"><span class="gd-ic gd-blue"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 6h7M4 12h7M4 18h7M15 6h5M15 12h5M15 18h5"/></svg></span><p><b>Taivutus</b> verbeillä kaikki tapaluokat, nomineilla sijamuodot (ol. ja ml.) ja omistusliitteet. Vahva aste <b class="gd">GD</b> ja heikko <b class="hd">HD</b> omilla väreillään.</p></div><div class="gd-item"><span class="gd-ic gd-blue"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M11 5 6 9H3v6h3l5 4z"/><path d="M15.5 8.5a5 5 0 0 1 0 7"/><path d="M18.5 5.5a9 9 0 0 1 0 13"/></svg></span><p><b>Ääntäminen</b> 🔈 sanan vieressä; napauta taulukon muotoa, niin voit kuunnella tai kopioida sen.</p></div><div class="gd-item"><span class="gd-ic gd-blue"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="5.5" r="2.5"/><circle cx="5.5" cy="18" r="2.5"/><circle cx="18.5" cy="18" r="2.5"/><path d="M12 8v4M12 12l-5 3.5M12 12l5 3.5"/></svg></span><p><b>Sanaperhe</b> johdokset ja yhdyssanat, joissa sana esiintyy.</p></div><div class="gd-item"><span class="gd-ic gd-yellow"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m12 3 2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z"/></svg></span><p><b>Suosikit</b> ★ tallentaa sanan; suosikit ja viimeksi haetut näkyvät aloitussivulla ja Lisää-valikossa.</p></div><div class="gd-item"><span class="gd-ic gd-blue"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M9.5 9.5a2.5 2.5 0 1 1 3.5 2.3c-.6.3-1 .9-1 1.6v.6"/><path d="M12 17h.01"/></svg></span><p><b>Sivun ohje</b> ?-painike sivun yläosassa kertoo, mitä sivulla voi tehdä.</p></div></section><section class="gd-sec"><h3>Opi</h3><div class="gd-item"><span class="gd-ic gd-green"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 5.5C5.6 4 9 4 12 6c3-2 6.4-2 9-.5V19c-2.6-1.5-6-1.5-9 .5-3-2-6.4-2-9-.5z"/><path d="M12 6v13.5"/></svg></span><p><b>Sanastot</b> aihekohtaiset sanalistat ääntämyksineen (luvut, perhe, ruoka, verbit …) ja Kielioppi (astevaihtelu). Jokaisella listalla on oma Harjoitus- ja Pelaa-painike.</p></div><div class="gd-item"><span class="gd-ic gd-violet"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 14v-2a8 8 0 0 1 16 0v2"/><rect x="3" y="14" width="4.5" height="6" rx="1.5"/><rect x="16.5" y="14" width="4.5" height="6" rx="1.5"/></svg></span><p><b>Harjoitus</b> kuulet sanan suomeksi, mietit vastauksen ja kuulet ja näet oikean saameksi. Aiheet, suunta ja miettimisaika ⚙-painikkeesta; aloitussivun Harjoitus-painike jatkaa viimeisimmästä. Kytke asetuksista kirjanmerkki, niin voit merkitä sanat, joita et osaa: ne tulevat Kerrattaviin sanoihin.</p></div><div class="gd-item"><span class="gd-ic gd-red"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="4" y="4" width="16" height="16" rx="3.5"/><path d="M8.6 8.6h.01M15.4 8.6h.01M12 12h.01M8.6 15.4h.01M15.4 15.4h.01" stroke-width="2.6"/></svg></span><p><b>Pelit</b> Vállje (valitse oikea), Čále (kirjoita), Guldal (kuuntele) ja Muitte (muistipeli) aiheittain sekä päivittäinen Árvit-arvoitus. Pelitavan ja 60 sekunnin haasteen valitset pelin avatessasi, elämät ja kielen ⚙-painikkeesta.</p></div></section><section class="gd-sec"><h3>Työkalut</h3><div class="gd-item"><span class="gd-ic gd-blue"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 5h16v10H9l-5 4z"/><path d="M8 10h8"/></svg></span><p><b>Lause</b> kääntää lyhyen suomenkielisen lauseen pohjoissaameksi ja saamenkielisen suomeksi sanakirjan sanoilla. Suuntaa antava, sopii lyhyisiin arkilauseisiin.</p></div><div class="gd-item"><span class="gd-ic gd-orange"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 8h3l2-3h6l2 3h3a1 1 0 0 1 1 1v9a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V9a1 1 0 0 1 1-1z"/><circle cx="12" cy="13" r="3.5"/></svg></span><p><b>Kuva</b> Android-sovelluksessa: ota kuva tekstistä, ja sovellus hakee ja kääntää sen sanat. Napauta sanaa, niin näet sen käännöksen ja voit tallentaa sen omaan listaan, tai näytä käännökset kuvan päällä.</p></div></section><section class="gd-sec"><h3>Asetukset ja apu</h3><div class="gd-item"><span class="gd-ic gd-gray"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 7h16M4 12h16M4 17h16"/></svg></span><p><b>Lisää</b> (alapalkissa): asetukset, käyttöohje, linkin avaaminen, historia, suosikit ja Sápmi, kartta paikkojen saamenkielisistä nimistä.</p></div><div class="gd-item"><span class="gd-ic gd-gray"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2 9a15 15 0 0 1 20 0"/><path d="M5.5 12.5a10 10 0 0 1 13 0"/><path d="M9 16a5 5 0 0 1 6 0"/><path d="M12 19.5h.01"/></svg></span><p><b>Ilman verkkoa</b> sanakirja, taulukot, sanastot ja niiden äänet toimivat ilman verkkoyhteyttä ensimmäisen latauksen jälkeen.</p></div><div class="gd-item"><span class="gd-ic gd-red"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z"/></svg></span><p><b>Auta käännöksissä</b> vahvista ehdotuksia, käännä puuttuvia sanoja ja ilmoita virheistä: aloitussivulta tai Lisää → Osallistu ja tue.</p></div></section>`,
    menuTip: "Kieli ja asetukset löytyvät kohdasta Lisää.",
    tryThese: "Kokeile:", randomWord: "Satunnainen sana",
    listen: "Kuuntele", fetching: "Haetaan…", listenTo: (text) => `Kuuntele: ${text}`,
    copy: "Kopioi", copied: (text) => `Kopioitu: ${text}`,
    betaGuideT: "Uutta: ilmoitus uudesta BETAsta", betaGuideB: ["Sovellus voi kertoa, kun uudempi BETA-versio on julkaistu. Uusi versio näkyy aloitussivun ylimpänä korttina, ja napautus avaa latauksen selaimessa.", "Tarkistus on oletuksena pois. Päällä ollessaan sovellus katsoo joka käynnistyksellä satni-beta.somby.fi-sivulta (GitHub Pages), onko uudempi versio; GitHub näkee IP-osoitteen.", "Voit muuttaa valintaa milloin tahansa: Asetukset → BETA → Tarkista uusi BETA."], betaGuideOn: "Kytke päälle", betaGuideNo: "Ei nyt", betaGuideDone: "BETA-päivitysten tarkistus päällä",
    betaUpdTitle: "Tarkista uusi BETA", betaUpdDesc: "Aina kun sovellus avataan, se katsoo satni-beta.somby.fi-sivulta (GitHub Pages), onko uudempi BETA-versio. GitHub näkee IP-osoitteen. Uusi versio näkyy aloitussivulla.", betaUpdNew: (v) => `Uusi BETA ${v} on saatavilla`, betaUpdGet: "Lataa selaimessa",
    puuCatAsk: "Mitkä sanat tunnet hyvin?", puuOther: "Muut tehtävät", puuCat: { linnut: "Linnut", kasvit: "Kasvit", hyonteiset: "Hyönteiset", sienet: "Sienet ja jäkälät", kalat: "Kalat ja meri", nisakkaat: "Nisäkkäät", arki: "Arjen sanat" }, puuCatN: (n) => (n === "1" ? "1 sana" : `${n} sanaa`),
    puuCatQ: "Onko saamen sana oikein?", puuCatQTr: "Onko käännös oikein?", puuCatYes: "Kyllä, käytän tätä sanaa", puuCatYesTr: "Kyllä, käännös on oikein", puuCatAlt: "Sanoisin:", puuCatOther: "Ymmärrän, mutta sanoisin toisin", puuCatNo: "Ei, sana on väärä", puuCatNoTr: "Ei, käännös on väärä", puuCatOwn: "Miten sanoisit sen itse?",
    puuCatHead: "Sanojen tarkistus", puuCatMail: { yes: "oikein", other: "sanoisin toisin", wrong: "väärin" }, puuLine: "Ei vielä tarkistettu.", puuLineAsk: "Onko tämä oikein?", puuLineHide: "Piilota kysymys",
    puuHelp: "Auta käännöksissä", puuAsk: "Mitä saamen kieltä haluat auttaa?", puuSami: { sme: ["Pohjoissaame", "pohjoissaameksi"], smn: ["Inarinsaame", "inarinsaameksi"], sms: ["Koltansaame", "koltansaameksi"] },
    puuNow: "Autat nyt", puuChange: "Vaihda", puuWhat: "Mitä haluat tehdä?", puuToName: { fin: "suomeksi", nob: "norjaksi", eng: "englanniksi" }, puuInto: (l) => `Käännä ${l}`, puuChangeTo: "Vaihda kieli", puuToTitle: "Mille kielelle käännät?",
    puuTask: { con: ["Vahvista ehdotus", "Koneellinen ehdotus on valmiina. Napauta, jos se on oikein."], wri: ["Käännä sana", "Käännös puuttuu. Kirjoita se itse."], chk: ["Tarkista epäilyttävä", "Jokin ei näytä täsmäävän. Kerro, mikä on oikein."] },
    puuMissing: (n) => `Yleisiä sanoja ilman käännöstä: ${n}`, puuTenNote: "Kymmenen sanaa kerrallaan. Voit lopettaa milloin vain.", puuMachine: "Koneellinen ehdotus, voi olla väärä", puuWhatIs: (l) => `Mitä tämä on ${l}?`, puuWrite: "Kirjoita käännös", puuOwn: "Tai kirjoita oma", puuComment: "Muu vastaus tai kommentti",
    puuIsRight: (l) => `Onko käännös oikein? (${l})`, puuNowIs: (l) => `Nyt: ${l}`, puuRight: "Oikein", puuWrong: "Väärin", puuWhatRight: "Mikä olisi oikein?", puuBoth: "molemmat käyvät", puuNext: "Seuraava", puuThanks: "Kiitos avusta!", puuNoAns: "Ei vastauksia tällä kertaa", puuAllDone: "Kaikki on käyty läpi",
    puuSkipNote: "Ohitetut sanat voivat tulla myöhemmin uudelleen.", puuAgain: "Lisää sanoja", puuSend: "Lähetä", puuReview: "Tarkista ja lähetä", puuReviewNote: (n) => (n === 1 ? "Tämä vastaus lähetetään. Poista se, jos se meni väärin; poistettua sanaa ei kysytä uudelleen." : `Nämä ${n} vastausta lähetetään. Poista ne, jotka menivät väärin; poistettua sanaa ei kysytä uudelleen.`), puuRemove: "Poista", puuRestore: "Palauta", puuRemoved: "Poistettu lähetyksestä", puuStop: (n) => `Lähetä tarkistetut (${n})`, puuSendN: (n) => `Lähetä (${n})`,
    puuSkip: "Ohita", puuPrev: "Edellinen sana", puuDoneBtn: "Valmis", puuPos: (i, n) => `sana ${i} / ${n}`, puuInputLabel: (w) => `Vastaus sanalle ${w}`, puuAccepted: "ehdotuksista", puuWaiting: (n) => (n === 1 ? "1 vastaus odottaa lähetystä" : `${n} vastausta odottaa lähetystä`),
    puuSendNote: "Näet viestin ennen lähetystä. Vastaukset ovat vain tällä laitteella, kunnes lähetät ne.", puuSendNone: "Ei lähetettävää", puuMailSubject: (n) => `Sátni FST: apua käännöksiin (${n})`, puuMailHead: "Vastaukset sanakirjan käännöksiin:", puuMorePart: "Viesti oli pitkä, joten se jaettiin osiin: lähetä tämä ja paina sitten Lähetä uudelleen.",
    puuCloseWarn: (n) => (n === 1 ? "1 vastaus odottaa lähetystä. Se on vain tällä laitteella." : `${n} vastausta odottaa lähetystä. Ne ovat vain tällä laitteella.`),
    puuCredit: "Yleisyys ja esimerkkilauseet: SIKOR-korpus (UiT Norjan arktinen yliopisto ja Norjan saamelaiskäräjät, CC BY 3.0).", puuHowTitle: "Ohjeita",
    puuHow: `<li>Kirjoita perusmuoto: verbi perusmuodossa (<i>sopeutua</i>), substantiivi yksikössä (<i>maaoikeus</i>).</li><li>Erota useampi merkitys pilkulla.</li><li>Vastaa vain, jos olet varma. Muuten paina <b>Ohita</b>.</li><li>Älä käytä konekäännöstä. Vastaukset tarkistetaan ennen kuin ne lisätään sanakirjaan.</li>`,
    puuCopied: (a) => `Viesti kopioitu. Liitä se sähköpostiin osoitteeseen ${a}.`,
    mailSendTitle: "Lähetä viesti", mailSendBody: "Lähetä viesti sähköpostiohjelmallasi, tai jos käytät verkkopostia (esim. Gmail selaimessa) tai ohjelma ei avaudu, kopioi se näin:", mailSendApp: "Lähetä sähköpostiohjelmalla",
    mailSteps: (a) => `<li>Paina <b>Kopioi viesti</b>.</li><li>Avaa sähköposti ja kirjoita vastaanottajaksi <b>${a}</b> (tai paina Kopioi osoite).</li><li>Liitä viesti (Ctrl+V tai pitkä painallus → Liitä) ja lähetä.</li>`,
    mailCopyAddr: "Kopioi osoite", mailAddrCopied: "Osoite kopioitu",
    pairBadge: "sanapari · BETA", pairNote: "BETA: koottu sanoista, ei sanakirjasta. Luotettavimmin haet yksi sana kerrallaan; tarkista sanojen omilta korteilta.", pairWords: "Sanoista", pairAlts: "Muut merkitykset", pairSwap: (n) => `vaihda (${n} merkitystä) ›`,
    pairFix: (x, q) => `Tarkoititko <b lang="se">${x}</b>? Käännös on tehty tästä muodosta (haettu: <span lang="se">${q}</span>).`, pairOne: (b) => `Myös yhdellä sanalla: ${b}`, pairLause: "Käännä Lauseessa ›",
    expPair: "Sanaparit haussa", expPairDesc: "Kahden tai kolmen sanan haku kokoaa käännöksen sanoista, kun sanakirjassa ei ole valmista (mu namma = minun nimeni).",
    expPairInfo: `<p>Kun haet kahta tai kolmea sanaa (<i>mu namma</i>, <i>stuorra viessu</i>, <i>minun nimeni</i>), eikä sanakirjassa ole niitä yhdessä, sovellus kokoaa käännöksen sanoista samalla tavalla kuin Lause: <i>≈ minun nimeni</i>. Jokainen sana näkyy omana sirunaan, josta pääset sanan omalle kortille.</p><p>Käännös on koneen tekemä ja merkitty ≈:llä. Jos muoto näyttää väärältä (<i>mun namma</i>), sovellus ehdottaa oikeaa (<i>mu namma</i>) vain varmoissa tapauksissa.</p>`,
    noMailTitle: "Sähköpostisovellusta ei löytynyt", noMailBody: "Puhelimesta ei löytynyt sähköpostisovellusta. Voit kopioida viestin ja lähettää sen muulla tavalla osoitteeseen satni@somby.fi.", noMailCopy: "Kopioi viesti", noMailCopied: "Viesti kopioitu leikepöydälle", noMailTo: "Vastaanottaja", noMailSubject: "Aihe",
    tabTable: "Taivutus", tabRaw: "Kaikki muodot",
    tabMeanings: "Merkitykset",
    tabFamily: "Sanaperhe", famBase: "Pohjasana", famParts: "Osat", famDerived: "Johdokset", famCompounds: "Yhdyssanat",
    famSiblings: (b) => `Muut johdokset sanasta ${b}`, famShowAll: (n) => `Näytä kaikki (${n})`, derFrom: "sanasta", famPartsLine: "yhdyssana:",
    famNote: "Vain sanakirjan sanoja, jotka GiellaLT:n analysaattori yhdistää johdokseksi tai yhdyssanaksi.",
    noHits: (q) => `Ei osumia haulle ”${q}”`,
    wildTooShort: (n) => `Jokerihakuun (* tai ?) tarvitaan vähintään ${n} kirjainta: á?bmogis, *ortnega.`, noHitsHint: "Kokeile toista kirjoitusasua, perusmuotoa tai käännöstä. Epäselvän kirjaimen tilalle ? ja useamman kirjaimen tilalle *: á?bmogis, *ortnega.",
    noTranslation: "(ei käännöstä)",
    noTranslationIn: { fin: "(ei suomennosta)", nob: "(ei norjankielistä käännöstä)", eng: "(ei englanninkielistä käännöstä)",
                       smn: "(ei inarinsaamenkielistä käännöstä)", smj: "(ei luulajansaamenkielistä käännöstä)",
                       sma: "(ei eteläsaamenkielistä käännöstä)" },
    morePrefix: (n, q) => (n === 1 ? `+1 muu sana, joka alkaa ”${q}”` : `+${n} muuta sanaa, jotka alkavat ”${q}”`), fewerPrefix: "Näytä vähemmän",
    moreMeanings: (n) => `+${n} ${n === 1 ? "merkitys" : "merkitystä"}`, otherLangs: "muut kielet",
    searchedForm: (q, tags) => `Haettu muoto ${q}: ${tags}`,
    helpBtn: "Ohje tälle sivulle", helpClose: "Napauta mitä tahansa tai paina Takaisin sulkeaksesi.", helpNext: "Seuraava", helpPrev: "Edellinen", helpDone: "Valmis", helpCloseBtn: "Sulje opas", helpTapTip: "Voit myös napauttaa kohtaa sivulla. Napautus muualle sulkee oppaan.",
    ocrGuide: "Ohje: näin Kuva toimii",
    helpNayta: "Näytä kohdat sivulla", helpNimi: {"lause": {"dir": "Suunta", "input": "Kirjoita lause", "result": "Käännös", "speak": "Kuuntele", "copy": "Kopioi", "chips": "Lauseen sanat", "smeui": "Käännös ja sanat"}, "ocr": {"dir": "Kielet", "gallery": "Valitse kuva", "camera": "Ota kuva", "photo": "Napauta sanaa", "trans": "Käännökset kuvan päällä", "pick": "Poimi lause", "selfsel": "Valitse itse", "more": "Lisää"}, "word": {"lemma": "Sana", "px": "Omistusliitteet", "cmp": "Vertailuasteet sijamuodoissa", "speak": "Kuuntele", "fav": "Suosikki", "addlist": "Lisää listaan", "share": "Jaa sana", "report": "Ilmoita virheestä", "forms": "Pääsanamuodot", "trans": "Käännös", "more": "Lisää ›", "extra": "Muut kielet", "fam": "Sanaperhe", "tabs": "Välilehdet"}},
    help: { lause: { title: "Lause", items: {
      dir: "Suunta: käännä pohjoissaameksi tai pohjoissaamesta.",
      input: "Kirjoita lyhyt arkilause. Käännös päivittyy kirjoittaessa; × tyhjentää kentän.",
      result: "Käännös. Se on koottu sanakirjan sanoista ja on suuntaa antava: tarkista tärkeä teksti saamen puhujalta.",
      speak: "Kuuntele lause saameksi (tarvitsee verkkoyhteyden).",
      copy: "Kopioi käännös.",
      chips: "Lauseen sanat. Napauta sanaa nähdäksesi, miten se tulkittiin, tai vaihtaaksesi sen toiseen.",
      smeui: "Käännös ja lauseen sanat. Napauta sanaa nähdäksesi merkitykset, vaihtaaksesi käännöksen tai avataksesi sanakortin.",
    } }, ocr: { title: "Kuva", items: {
      dir: "Kielet: vasemmalla kuvan kieli, oikealla kieli, jolle sanat käännetään. Napauta vaihtaaksesi.",
      gallery: "Valitse kuva puhelimesta tai jaa se toisesta sovelluksesta: Jaa → Sátni FST. Kuva luetaan laitteessa, eikä sitä lähetetä minnekään.",
      camera: "Ota kuva tekstistä. Suora, tarkka ja hyvin valaistu kuva luetaan parhaiten.",
      photo: "Napauta kuvassa sanaa: näet käännöksen ja voit kuunnella, kopioida tai tallentaa sanan. Zoomaa kahdella sormella.",
      trans: "Käännökset kuvan päällä: pidä painettuna, niin ne näkyvät hetken, tai napauta, niin ne jäävät näkyviin.",
      pick: "Poimi lause: napauta kuvassa lauseen ensimmäistä ja viimeistä sanaa, niin sovellus kääntää sen kokonaan.",
      selfsel: "Valitse itse: valitse sormella juuri ne sanat, jotka haluat kääntää yhdessä.",
      more: "Lisää: kuvan kääntäminen oikein päin, sanojen merkintätapa ja kielet.",
    } }, word: { title: "Sanakortti", items: {
      lemma: "Sana. Napauta sitä, niin se kopioituu leikepöydälle.",
      px: "Omistusliitteet: avaa ja valitse persoona (mun, don, son …), niin taulukko näyttää muodot omistusliitteen kanssa (eadnán = äitini). Haettu omistusliitemuoto avaa osion valmiiksi ja korostuu.",
      cmp: "Vertailuasteet sijamuodoissa: komparatiivi ja superlatiivi kaikissa sijoissa (buorebus = paremmassa).",
      speak: "Kuuntele sana. Ääni tulee Divvunin saamen puhesynteesistä; äänen (Biret, Máhtte tai Sunná) voi vaihtaa Asetuksista. Osa sanoista on tallennettu sovellukseen, ja ne soivat ilman verkkoa.",
      fav: "Lisää sana suosikkeihin. Suosikit ja hakuhistoria löytyvät Lisää-valikosta, ja ★ Suosikit näkyy myös omana listana Sanastoissa, harjoituksessa ja peleissä.",
      addlist: "Lisää sana omaan listaan (tai luo uusi lista). Omia listoja voi harjoitella, pelata ja jakaa.",
      share: "Jaa sana: linkki avaa saman sanakortin sovelluksessa tai selaimessa.",
      report: "Ilmoita virheestä tai puuttuvasta käännöksestä. Sovellus valmistelee sähköpostin; mitään ei lähetetä ilman sinua.",
      forms: "Pääsanamuodot: substantiivilla perusmuoto ja genetiivi, adjektiivilla myös attribuuttimuoto, verbillä infinitiivi ja yksikön 1. persoona. Astevaihtelun konsonantit: vahva aste vihreällä, heikko oranssilla. Linkki avaa selityksen.",
      trans: "Käännös. Sanan tärkeimmät merkitykset pilkuilla erotettuina, niin monta kuin laatikkoon mahtuu. Jos hait taivutettua muotoa, sen likimääräinen suomennos ja kielioppi näkyvät samassa laatikossa.",
      more: "Lisää ›: avaa Merkitykset-välilehden, jossa ovat kaikki merkitykset numeroituina ja esimerkkilauseet.",
      extra: "Muut kielet, jotka olet valinnut Asetuksista. \"kone\" tarkoittaa konekäännöstä; napauta sitä nähdäksesi lähteet.",
      fam: "Sanaperhe: tästä sanasta johdetut sanat ja yhdyssanat, joissa se on osana.",
      tabs: "Välilehdet: Taivutus (kaikki muodot taulukkona, napauta muotoa kuunnellaksesi), Aste (astevaihtelun selitys), Merkitykset, Perhe ja Kaikki muodot." } } },
    searchedFormShort: "hakemasi muoto", allegroForm: "lyhyt puhekielinen muoto", allegroShort: "puhek.", formOf: (b, d) => `${b}-sanan ${d}`, openWord: (b, g) => `Avaa ${b}${g ? " · " + g : ""} ›`, otherMeanings: "Muut merkitykset", moreBtn: "Lisää ›", pxTitle: "Omistusliitteet", rawPlain: "Taivutusmuodot", formsCount: (n) => `${n.toLocaleString("fi-FI")} ${n === 1 ? "muoto" : "muotoa"}`, pxOffer: "Hae myös omistusliitemuodoista (lataus 33 Mt)", pxLoading: "Ladataan omistusliitemuotoja…", pxLoadFailed: "Omistusliitemuotojen lataus epäonnistui", pxHint: "Muodot omistusliitteen kanssa: valitse persoona (eadnán = äitini, eadnát = äitisi).", pxPositive: "perusaste", pxGerTitle: "Gerundi omistusliitteellä", pxGerHint: "Kun minä teen …: barggadettiinan = työskennellessäni.", cmpCasesTitle: "Vertailuasteet sijamuodoissa", copyWord: "Kopioi sana",
    tagWords: { joinNum: true, SgOf: "yksikön", DuOf: "duaalin", PlOf: "monikon", Nom: "nominatiivi", Gen: "genetiivi", Acc: "akkusatiivi",
      Ill: "illatiivi", Loc: "lokatiivi", Com: "komitatiivi", Ess: "essiivi", Attr: "attribuuttimuoto", Inf: "infinitiivi", Prs: "preesens",
      Prt: "preteriti", Cond: "konditionaali", Pot: "potentiaali", Imprt: "imperatiivi", ConNeg: "kieltomuoto", PrfPrc: "perfektipartisiippi",
      PrsPrc: "preesenspartisiippi", Ger: "gerundi", Actio: "aktio", VGen: "verbigenetiivi", VAbess: "verbiabessiivi", Sup: "supiini",
      Comp: "komparatiivi", Superl: "superlatiivi", Pss: "passiivi", Geahtes: "-keahtes-adjektiivi (-maton)",
      person: (n, p) => `${{ Sg: "yks.", Du: "duaalin", Pl: "mon." }[n]} ${p}. persoona`,
      px: (p) => `omistusliite: ${{ Sg1: "minun", Sg2: "sinun", Sg3: "hänen", Du1: "meidän kahden", Du2: "teidän kahden", Du3: "heidän kahden", Pl1: "meidän", Pl2: "teidän", Pl3: "heidän" }[p]}` },
    cliticInfo: (q, stem, parts) => `${q} = ${stem} + ${parts}`,
    finCliticInfo: (q, stem, c, sme) => `${q} = ${stem} + -${c} (saameksi ${sme})`,
    didYouMean: "Tarkoititko:", greetTr: ["Hyvää huomenta!", "Hyvää päivää!", "Hyvää iltaa!", "Hyvää yötä!"], todayIs: (d) => `Tänään on ${d}.`, searchedFor: "Näytetään tulokset haulle:",
    // Liitepartikkelien merkitykset: GiellaLT dict-sme-fin / dict-sme-nob ja oppikirja (tarkistettu 2026-10-31)
    cliticChips: "Kysymys- ja korostusliitteet", cliticNone: "ilman liitepartikkelia", cliticPick: "Valitse liite, niin taulukko näyttää muodot sen kanssa.", cliticSearched: (q, stem, c) => `Hakemasi ${q} = ${stem} + -${c}`, cliticGoOrder: "kysymyksessä verbi ensin", cliticHanOrder: "liite tulee lauseen ensimmäiseen sanaan (inhan mun mana tai munhan in mana)",
    cliticMeaning: { go: "kysymys: -ko, -kö", ge: "-kin, kieltolauseessa -kaan, -kään", nai: "-kin (länsimurteessa myönteisessä lauseessa; kieltolauseessa -ge)",
                     son: "kysymys: -kohan, -köhän (mahtaako)", han: "-han, -hän" },
    formIn: (q, forms, lang) => `<b>${q}</b> ≈ ${forms} <span class="muted small">(${lang === "fin" ? "suomeksi" : "norjaksi"}, likimäärin)</span>`,
    viaForm: (q, base, sme, tag, wait) => `<b>${q}</b> = ${base}` + (sme ? ` ≈ <b>${sme}</b> <span class="muted small">(${tag}, likimäärin)</span>` : ` <span class="muted small">${wait ? "(perusmuoto)" : "(perusmuoto: vastaavaa saamen muotoa ei löytynyt)"}</span>`),
    gradation: "Astevaihtelu", noGradation: "ei näkyvää astevaihtelua",
    gradeStrong: "vahva aste", gradeWeak: "heikko aste", tenses: "Aikamuodot ja tapaluokat", gradClusters: "Konsonantit", gradGrades: "Asteet", gradGroup: "Astevaihteluryhmä",
    nomClass: "Nominiluokka", verbClass: "Verbiluokka",
    verbClassNames: { I: "I · parillistavuinen", II: "II · paritontavuinen", III: "III · supistumaverbi" },
    nomClassNames: { I: "I · parillistavuinen", II: "II · paritontavuinen", III: "III · supistumanomini" },
    nomClassRules: { I: "<b class=\"gd\">Vahva:</b> yks. nominatiivi, yks. illatiivi, essiivi · <b class=\"hd\">Heikko:</b> muut muodot",
                     II: "<b class=\"hd\">Heikko:</b> yks. nominatiivi, essiivi · <b class=\"gd\">Vahva:</b> muut muodot",
                     III: "<b class=\"hd\">Heikko:</b> yks. nominatiivi, essiivi · <b class=\"gd\">Vahva:</b> muut muodot" },
    gradeLegend: `Aste: <b class="gd">GD</b> vahva aste &nbsp;&nbsp; <b class="hd">HD</b> heikko aste`,
    noForms: "FST-generaattori ei tuottanut tälle sanalle taivutusmuotoja.",
    tapHint: "Napauta muotoa: kuuntele tai kopioi.",
    noMeanings: "Ei merkitystietoja.", noExampleTranslation: "(ei käännöstä lähteessä)",
    usedIn: (place, code) => `käytössä ${place} (${code})`,
    dialEast: "it", dialWest: "lä", dialCompare: "vrt.", dialLegend: "it = itäinen, lä = läntinen", spellingVariant: "Myös:",
    geo: { N: "Norjassa", S: "Suomessa", R: "Ruotsissa" },
    ttsFailed: (msg) => `Ääntämistä ei saatu: ${msg}.`,
    ttsTapAgain: "Ääni on valmis – napauta uudelleen kuunnellaksesi.",
    ttsOffline: "puhepalveluun ei saatu yhteyttä. Ensimmäinen kuuntelu vaatii verkkoyhteyden",
    ttsSlow: "puhepalvelu ei vastannut 15 sekunnissa. Yritä uudelleen",
    ttsStatus: (status) => `puhepalvelu vastasi ${status}`,
    // Taivutustaulukko
    indicative: "Indikatiivi", present: "preesens", preterite: "preteriti", conditional: "Konditionaali",
    potential: "Potentiaali", imperative: "Imperatiivi", nonFinite: "Nominaalimuodot",
    affirmative: "Myönteinen", negative: "Kielteinen", baseForm: "Perusmuoto", uninflected: "Taipumaton", indeclPlural: "Monikko (monet)",
    caseCol: "Sijamuoto", formCol: "Muoto", singular: "yksikkö", plural: "monikko",
    comparison: "Vertailumuodot", predicative: "predikatiivi", attributive: "attribuutti",
    comparative: "Komparatiivi", superlative: "Superlatiivi",
    nonFiniteRows: ["Infinitiivi", "Perfektipartisiippi", "Preesenspartisiippi", "Gerundi", "Verbigenetiivi",
                    "Verbiabessiivi", "Supiini", "Aktio (Nom)", "Aktio (Loc)", "Aktio (Com)", "Aktio (Ess)"],
    pos: {
      V: "Verbi", N: "Substantiivi", A: "Adjektiivi", ADV: "Adverbi", PRON: "Pronomini", NUM: "Numeraali",
      CC: "Rinnastuskonjunktio", CS: "Alistuskonjunktio", PCLE: "Partikkeli", INTERJ: "Interjektio",
      PO: "Postpositio", PR: "Prepositio", CMP: "Yhdyssanan alkuosa", MWE: "Monisanainen ilmaus",
      PHRASE: "Fraasi", ABBR: "Lyhenne",
    },
    subtype: {
      Prop: "Erisnimi", NomAg: "Tekijännimi", Pers: "Persoonapronomini", Dem: "Demonstratiivipronomini",
      Indef: "Indefiniittipronomini", Interr: "Interrogatiivipronomini", Refl: "Refleksiivipronomini",
      Rel: "Relatiivipronomini", Ord: "Järjestysluku", Coll: "Kollektiivi",
    },
    elsewhere: "Sanasta muualla",
    gtTitle: "Sana Giellateknon Neahttadigisánit-sanakirjassa (käännökset, sanahistoria, esimerkit teksteistä)", satniTitle: "Sana sátni.org-sanakirjoissa",
    langName: { sme: "pohjoissaame", deu: "saksa", swe: "ruotsi", est: "viro", fin: "suomi", nob: "norja", eng: "englanti", smn: "inarinsaame", smj: "luulajansaame", sma: "eteläsaame", sms: "koltansaame", spa: "espanja" },
    relatedSami: "Sukulaissanat muissa saamen kielissä", relatedNote: "Sama alkuperä, merkitys voi poiketa. Lähde: Álgu (Kotimaisten kielten keskus).",
    placeName: "Paikannimi", placeSource: "© Kartverket",
    placeTypes: { by: "kaupunki", tettsted: "taajama", tettbebyggelse: "taajama", bygdelagBygd: "kylä", grend: "kylä", kommune: "kunta",
      fjell: "tunturi", vann: "järvi", tjern: "lampi", elv: "joki", bekk: "puro", fjord: "vuono", "øy": "saari", "øyISjø": "saari",
      dal: "laakso", nesISjø: "niemi", nes: "niemi", vikISjø: "lahti", vik: "lahti", "ås": "harju", gard: "talo", bruk: "tila",
      haug: "kumpu", myr: "suo", li: "rinne", foss: "koski", sund: "salmi", sundISjø: "salmi", "halvøy": "niemimaa", fylke: "lääni" },
    inLists: "Sanastoissa:", inListsSource: "Sátnin valmiiden sanastojen tarkistettu käännös", alsoFin: "Myös:", alsoFinSource: "Suomi–saame-sanakirjan hakusanat, joiden saamennos tämä sana on",
    langIn: { deu: "Saksaksi", swe: "Ruotsiksi", est: "Viroksi", fin: "Suomeksi", nob: "Norjaksi", eng: "Englanniksi", smn: "Inarinsaameksi", sms: "Koltansaameksi", smj: "Luulajansaameksi", sma: "Eteläsaameksi", spa: "Espanjaksi" },
    // Tietoa-ikkuna. Ääntämisen kuvaus on sovittu Divvunin kanssa (2026-10-29), älä muuta sisältöä.
    aboutWeb: (v) => (v ? `Versio ${v} (web)` : "Web-versio"), aboutDesktop: (v) => `Versio ${v} (työpöytä)`,
    aboutAndroid: (v) => `Versio ${v} (Android)`,
    home: "Aloitussivulle", madeBy: "Tekijä:", openLinkMenu: "Avaa linkki", guideMenu: "Käyttöohje", guideMenuTitle: "Käyttöohje", sendFeedback: "Lähetä palautetta", feedbackIntro: "Virheet, puuttuvat sanat, käännöskorjaukset ja ideat ovat tervetulleita.", feedbackOpenMail: "Avaa sähköposti", feedbackGithub: "Tee ilmoitus GitHubissa", feedbackSubject: "Sátni FST -palaute", support: "Osallistu ja tue",
    aboutBody: `<p class="about-tagline">Pohjoissaamen taivutin ja sanakirja, joka perustuu avoimeen lähdekoodiin.</p>
      <h3>Tekijä</h3>
      <p><strong>Juha Somby</strong><br>
         <a href="mailto:satni@somby.fi">satni@somby.fi</a> ·
         <a href="https://github.com/sombyduodji/satni-fst" target="_blank" rel="noopener">GitHub</a></p>
      <h3>Sátni FST mediassa</h3>
      <div class="media-card"><span class="media-src"><span>Anarâš aavis</span><span aria-hidden="true">·</span><span>4.12.2026</span><span aria-hidden="true">·</span><span>Valtteri Valkeapolku</span></span>
        <b lang="smn">Kielâoppâm tuárjum digitaallij pargopiergâsijguin – Magareh muulsâiävtuh anarâškielâ uáppest láá?</b><a href="https://www.anarasaavis.fi/2026/12/04/kielaoppam-tuarjum-digitaallij-pargopiergasijguin-magareh-muulsaiavtuh-anaraskiela-uappest-laa/" target="_blank" rel="noopener">Lue juttu ↗</a></div>
      <h3>Kielidata ja kieliteknologia</h3>
      <p>Sanakirjat ovat GiellaLT-yhteisön avoimia sanakirjoja (CC BY 4.0), joita ylläpitävät Giellatekno ja Divvun
         (UiT Norjan arktinen yliopisto). Niiden tekijöitä ovat muun muassa Nils Jernsletten (pohjoissaame–norja ja osa
         pohjoissaame–suomesta), Kotimaisten kielten keskus (suomi–pohjoissaame ja pohjoissaame–suomi), Marja-Liisa
         Olthuis ja Taarna Valtonen (inarinsaame–suomi), Ángel Díaz de Rada ja Kjell Kemi (pohjoissaame–espanja),
         AKU ja Koneen Säätiö (koltansaame) sekä kieliyhteisöjen jäsenet.</p>
      <p>Taivutusmuodot on laskettu GiellaLT:n avoimilla kielimalleilla (pohjoissaame lang-sme, suomi lang-fin,
         inarinsaame lang-smn ja koltansaame lang-sms), norjan taivutus Norsk ordbankista (Språkbanken).</p>
      <p>Ääntäminen: Divvunin ja Giellateknon puhesynteesi (UiT Norjan arktinen yliopisto), äänet Biret,
         Máhtte ja Sunná. Äänet haetaan palvelusta api-giellalt.uit.no samaan tapaan kuin sátni.org-sivustolla.
         Sanastojen ja kuunteluharjoituksen suomenkielinen ääni: Chatterbox Finnish (Finnish-NLP, MIT), äänenä
         Harri Tapani Ylilammin LibriVox-luenta (public domain). Omien listojen suomen-, norjan- ja englanninkieliset
         sanaäänet ladataan vain pyydettäessä (listan ratas → Lataa äänet) osoitteesta sombyduodji.github.io (GitHub Pages).
         Sovelluksissa sanastojen ja harjoitusten suomen, norjan ja englannin äänet ladataan samasta osoitteesta, vain kun painat latauspainiketta.</p>
      <h3>Palaute</h3>
      <p>Jos huomaat ongelman, ota yhteyttä sähköpostitse <a href="mailto:satni@somby.fi">satni@somby.fi</a>
         tai tee ilmoitus GitHubissa: <a href="https://github.com/sombyduodji/satni-fst/issues" target="_blank" rel="noopener">github.com/sombyduodji/satni-fst/issues</a>.
         Palaute ja ehdotukset ovat tervetulleita sähköpostitse.</p>
      <details><summary>Lähteet, lisenssit ja tietosuoja</summary>
      <p>Lisenssit: sanakirjat © GiellaLT (CC BY 4.0, yhdistetty ja täydennetty taivutusmuodoilla),
         taivutus GiellaLT lang-sme (GPL-3.0), käännösten taivutus GiellaLT lang-fin (GPL-3.0) ja Norsk ordbank
         (Språkbanken / Nasjonalbiblioteket, CC BY 4.0), koltansaame (kokeellinen) GiellaLT dict-sms-mul, dict-fin-sms ja
         dict-nob-sms (CC BY 4.0 / 3.0), norjannosehdotukset (kokeellinen) GiellaLT dict-fin-nob, dict-swe-nob, dict-nob-sma ja dict-nob-smj sekä Lexin ruotsi–suomi (CC BY 4.0) ja Apertium apertium-sme-nob (GPL-2.0-or-later), suomennosehdotukset (kokeellinen) GiellaLT dict-smn-sme, dict-smn-fin ja dict-fin-smn (CC BY 4.0), espanjan käännökset GiellaLT dict-sme-spa ja dict-spa-sme (Ángel, CC BY 4.0), osa englannin käännöksistä Wiktionary (CC BY-SA 4.0, kaikki.org) ja Google SMOL (CC BY 4.0; saamenkielinen ei ole tarkistanut), konekäännökset ja -ehdotukset (kokeellinen; englanti, suomi, espanja, saksa, ruotsi, viro) smi-mt eli TartuNLP Smugri -malli (CC BY 4.0; pohjamalli NLLB-200, CC BY-NC 4.0), Helsinki-NLP opus-mt (Apache-2.0; opus-mt-en-de CC BY 4.0), FinnWordNet (CC BY 3.0), espanjan wordnet MCR 3.0 (CC BY 3.0), saksan wordnet OdeNet (CC BY-SA 4.0) ja CILI (CC BY 4.0), Wiktionary ja WikDict (CC BY-SA), GiellaLT-sanakirjat (CC BY), Lexin ruotsi–suomi (CC BY 4.0), GiellaLT dict-est-nob (CC BY 4.0) ja Apertium apertium-fin-eng, apertium-swe-nor ja apertium-sme-est (GPL-3.0), ruotsin ja viron ihmisten tekemät sanat NorthEuraLex 0.9 (Dellert ym. 2020, CC BY-SA 4.0) ja Wikidata (CC0), osa suomen, englannin ja ruotsin sanoista ja uusia hakusanoja YSO ja Lapponica (Kansalliskirjasto, Finto) ja LAJISTO (Suomen Lajitietokeskus) (CC BY 4.0; valittu ja muokattu, saamenkielinen ei ole tarkistanut), suomenkielisiä paikannimiä Maanmittauslaitoksen nimistö 9/2026 (CC BY 4.0), sql.js (MIT). Android-sovelluksen kokeellinen
         tekstintunnistus: Google ML Kit (Googlen käyttöehdot). Kuva käsitellään puhelimessa eikä lähde laitteelta,
         ja ML Kitin käyttötilastojen lähetys Googlelle on poistettu käytöstä. Tuntemattomien saamen sanojen toinen luku:
         Tesseract (Apache-2.0) ja Norjan kansalliskirjaston saamen malli (Nasjonalbiblioteket, CC BY 4.0; Enstad ym. 2025). Kuvan inarin- ja koltansaamen
         taivutusmuodot: GiellaLT lang-smn ja lang-sms (GPL-3.0). Kuvan lausenäkymän suomen ja norjan sanaparit:
         Leipzig Corpora Collection (Wortschatz Leipzig, CC BY; vain sanaparien ja sanojen määrät, ei lauseita). Sukulaissanat muissa saamen kielissä: Álgu (Kotimaisten kielten keskus, CC BY 4.0). Paikannimet: Kartverket Stedsnavn (© Kartverket, CC BY 4.0) ja Maanmittauslaitoksen Paikannimet 9/2026 (© Maanmittauslaitos, CC BY 4.0). Kartan pohja: Kartverket N250 Kartdata (© Kartverket, CC BY 4.0) ja Maanmittauslaitoksen Yleiskartta 1:250 000, 2025 (© Maanmittauslaitos, CC BY 4.0), yleistettyinä, sekä Natural Earth; Ruotsin paikkojen sijainnit ja nähtävyydet: Wikidata (CC0); perinteiset paikat: Museovirasto, RKY (CC BY 4.0) ja Riksantikvaren (NLOD 2.0), valikoitu. Korpusfrekvenssit: SIKOR (UiT, CC BY 3.0). Sátni FST on vapaa ohjelma (GPL-3.0).
         Astevaihtelun ryhmät: Oahpa (Giellatekno). Kaikki lähteet, lisenssit ja tehdyt muutokset: Lisenssit-painike alla.
         Lähdekoodi: <a href="https://github.com/sombyduodji/satni-fst" target="_blank" rel="noopener">github.com/sombyduodji/satni-fst</a>.</p>
      <p><b>Androidin selainkomponentti:</b> sovellus näyttää sivunsa Androidin WebView-komponentilla. Kun sovellus avautuu, WebView voi käynnistää puhelimessa Google Play -palveluiden Safe Browsing -palvelun. Sovelluksessa Safe Browsing ja WebView:n käyttötilastot on kytketty pois, eikä sovellus lähetä Googlelle mitään; testeissä tästä ei lähtenyt verkkoliikennettä.</p>
      <p>Koko tietosuojaseloste: <a href="https://satni.somby.fi/privacy.html" target="_blank" rel="noopener">satni.somby.fi/privacy.html</a>.</p>
      </details>`,
    close: "Sulje", licenses: "Lisenssit", licensesTitle: "Lisenssit ja tekijänoikeudet",
  },

  nb: {
    title: "Sátni FST – nordsamisk ordbok og bøyingsverktøy",
    brandSub: "Åpen nordsamisk ordbok og bøyingsgenerator",
    uiLanguage: "Språk i brukergrensesnittet", language: "Språk",
    sidebar: "Historikk og favoritter",
    theme: "Tema", themeAuto: "Automatisk", themeLight: "Lyst", themeDark: "Mørkt",
    about: "Om",
    searchPlaceholder: "Søk på samisk, med oversettelse eller bøyd form",
    searchPlaceholderMid: "Søk på samisk eller norsk", searchPlaceholderShort: "Søk etter ord",
    search: "Søk",
    ocrTitle: "Søk etter ord i et bilde", ocrCamera: "📷 Ta bilde", ocrGallery: "🖼️ Velg bilde",
    ocrShootSub: "fra en bok, et skilt eller en avis", ocrGallerySub: "fra bildene på enheten", ocrTipTr: "Vis oversettelse", ocrTipTrSub: "oppå ordene i bildet", ocrTipPick: "Hent setning", ocrTipPickSub: "les og oversett hele setningen", ocrTipSafe: "Bildet forlater ikke enheten", ocrTipSafeSub: "teksten leses på telefonen", ocrReading: "Leser bildet…", ocrTrShort: "Oversett", ocrRotSect: "Roter bildet", ocrLangSect: "Språket i bildet og oversettelsesspråket", ocrColorSect: "Farge på merkingen", ocrWordCard: "Ordkort", ocrWordCardSub: "alle former", ocrSaveList: "Til liste", ocrSaveListSub: "i dine egne ord", ocrColors: ["rød", "gul", "blå", "grønn"],
    ocrWorking: "Gjenkjenner tekst…", ocrFinding: "Søker etter ord…", ocrSecond: "kontrollerer usikre ord…", ocrPaddle: "leser nøyere…",
    ocrStepLoad: "Laster ordboka…", ocrStepRead: "Tekst gjenkjent", ocrStepMore: "Nøyere lesing (fortsetter i bakgrunnen)", ocrTrBuilding: "Oversetter ordene…", ocrTrTip: "Hold inne: oversettelsen vises så lenge. Trykk: den blir stående.",
    ocrFound: (n) => `${n} ord funnet · trykk på et ord`,
    ocrSami: "Samisk", ocrUiLang: "Norsk", ocrDirTitle: "Språk i bildet og oversettelse",
    ocrLangs: { sme: "Nordsamisk", smn: "Enaresamisk", sms: "Skoltesamisk", fin: "Finsk", nob: "Norsk", eng: "Engelsk" }, ocrOffer: { smn: "Bildet ser ut til å ha enaresamisk. Vil du slå på enaresamisk?", sms: "Bildet ser ut til å ha skoltesamisk. Vil du slå på skoltesamisk?" }, ocrViaFinShort: "via finsk, omtrentlig", ocrFromLabel: "Språk i bildet", sentPick: "Hent setning", variantSpelling: "annen skrivemåte", variantCmp: "forledd i sammensatt ord", sentPickHint: "Trykk på første ord i setningen (eller samme ord to ganger: hele setningen)", sentPickEnd: "Trykk nå på siste ord i setningen", sentTitle: "Setning fra bildet", sentWords: "Ord fra bildet · trykk for å endre", sentCopy: "Kopier", sentMoreOpts: (n) => n === 1 ? "1 annen betydning: trykk" : `${n} andre betydninger: trykk`, sentCopied: "Kopiert", sentGist: "Satt sammen ord for ord, veiledende.", sentUnknown: "ukjent", sentCmpHint: "Sammensatt ord satt sammen av delene; trykk på ordet for å se delene", sentName: "navn", sentInPhoto: "I bildet:", sentWhat: "Hvilket ord er det?", sentKeep: "La stå uoversatt", sentDone: "Ferdig", sentMeaning: "betydning", sentEditWord: "Rediger", sentOpen: "Ordbok", sentTapWord: "Trykk på et ord i setningen", sentSplit: "Del opp", sentSplitShort: "del sammensatt ord selv", sentSplitHint: "Trykk mellom bokstavene der ordet deles", ocrLangsTitle: "Språk i bilder", ocrTargetsTitle: "Oversettelsesspråk", ocrLangsNote: "Ordlisten for enaresamisk og skoltesamisk lastes først når språket velges.", ocrHint: { fin: "Teksten ser ut til å være finsk. Ordene i et finsk bilde oversettes til samisk når appspråket er finsk.", eng: "Teksten ser ut til å være engelsk. Ordene i et engelsk bilde oversettes til samisk når appspråket er engelsk.", smn: "Bildet kan ha enaresamisk. Du kan velge det som bildespråk i innstillingene.", sms: "Bildet kan ha skoltesamisk. Du kan velge det som bildespråk i innstillingene." }, ocrHintSettings: "Innstillinger", ocrSwap: "Bytt retning", ocrViaSmeShort: "via nordsamisk, omtrentlig", ocrSmnOffer: "Bildet ser ut til å ha enaresamisk. Vil du slå på enaresamisk?", ocrNotNow: "Ikke nå", ocrEnable: "Slå på", ocrSkolt: "bildet ser ut til å ha skoltesamisk, som bildesøket ikke støtter ennå", ocrToLabel: "Oversettelse", ocrViaSme: "Norsk via nordsamisk, omtrentlig",
    ocrStyle: "Merking og farge", ocrFrame: "Ramme", ocrUnderline: "Understreking",
    ocrNoText: "Fant ingen tekst i bildet. Prøv å ta bildet nærmere og rett forfra.",
    ocrNoWords: "Fant tekst, men ingen ord fra ordboka.",
    ocrDirSwitched: "retning byttet", ocrAlso: "eller", ocrUnknown: "ikke funnet", ocrNearest: "ikke funnet, nærmeste:", ocrParts: "ikke funnet, deler av sammensatt ord:", ocrNearestOrParts: "ikke funnet, nærmeste eller deler:", ocrEdit: "Rediger søket", ocrRotateLeft: "Roter bildet mot venstre", ocrRotateRight: "Roter bildet mot høyre",
    ocrMore: "Bildeinnstillinger", ocrGalleryShort: "Velg bilde", ocrShoot: "Ta bilde", ocrMarkSect: "Merking av ord",
    ocrRotL: "Mot venstre", ocrRotR: "Mot høyre", ocrBaseForm: "grunnform", ocrMeant: "Mente du?",
    ocrNoMatch: "Ikke funnet i ordboka slik det står.", ocrTypeSelf: "Skriv ordet selv", ocrSplitSelf: "Del opp selv",
    ocrFix: "Rett", ocrSave: "Lagre", ocrReportShort: "Meld feil", ocrBackToSugs: "Tilbake til forslag", sentSelectShort: "Velg selv", sentSelect: "Velg ordene selv", selHint: "Mal over ordene med fingeren eller tegn en ring rundt dem · to fingre flytter", selCount: (n) => `${n} ord valgt`, ocrTargetAdded: (n) => `${n} lagt til som oversettelsesspråk`, ocrSourceAdded: (n) => `${n} lagt til som bildespråk`, ocrNoSugs: "Ingen forslag.",
    experimental: "Eksperimentelle oversettelser", experimentalOn: "På", experimentalOff: "Av",
    experimentalHint: "Maskinoversettelser og forslag for ord som ikke har oversettelse i ordbøkene. De er fortsatt under utvikling og kan inneholde feil. Tilbakemeldinger hjelper!",
    lauseTitle: "Setningsoversetter", lauseShort: "Setning", ocrShort: "Bilde", expLauseDesc: "Kort setning fra norsk til nordsamisk eller fra nordsamisk til norsk. Åpnes med Setning-knappen.", lauseDirLabel: "Retning", lauseDirFi: "norsk → samisk", lauseNbAlts: (n) => `+${n}`, lauseNbPick: (w) => `Samisk ord for «${w}»:`, lauseDirSme: "samisk → norsk", lauseHintSme: "Skriv en nordsamisk setning. Trykk på et ord for å se betydningene eller rette ordet.", lausePlaceholderSme: "Mun boađán ihttin.", lauseTry: "Prøv disse", lauseApprox: "sjekk", lauseSwap: (a, b) => `Bytt retning: nå ${a} → ${b}`, lauseCardAll: "alle former", lauseWordsSme: "Ordene · trykk for å endre",
    expKg: "Grammatikk: bøying", expKgDesc: "Bøying etter grupper i Grammatikk i Ordlister", expKgInfo: `<p>Grammatikk i Ordlister får Bøying: hvordan substantiv, verb, adjektiv, pronomen og tallord bøyes, gruppe for gruppe, med regler og eksempler. (Tabellen over stadieveksling er alltid med i Grammatikk.) Du kan også prøve hvilken gruppe et eget ord hører til.</p><p>Forklaringene er ennå ikke kontrollert av en samisklærer, så de kan inneholde feil. Tilbakemeldinger hjelper!</p>`,
    expLauseInfo: `<p>I bunnlinjen kommer en <svg class="tip-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 5h16v10H9l-5 4z"/><path d="M8 10h6"/><path d="M12 7.5l2.5 2.5-2.5 2.5"/></svg> Setning-knapp som åpner setningsoversetteren: skriv en kort norsk setning, så lager appen en nordsamisk setning av ordboksordene og bøyningsformene, eller skriv en nordsamisk setning for å få en norsk oversettelse. Setningen er omtrentlig: den passer for korte hverdagssetninger, ikke lange eller vanskelige.</p>
      <p>Hvert ord vises i sin egen boks; trykk for å se betydningene eller rette ordet. Setningen er omtrentlig: den passer
      for korte hverdagssetninger, ikke lange eller vanskelige.</p>`,
    lauseHint: "Skriv en kort setning på norsk. Trykk på et ord for å bytte det samiske ordet. Setningen er satt sammen av ordbokas ord og er veiledende.",
    lauseGo: "Oversett", lauseGoBusy: "Oversetter…", lauseGoBusyN: (p) => `Oversetter… ${p} %`, lauseCancelled: "Oversettelsen ble avbrutt.", lauseStalled: "Oversettelsen stoppet opp. Prøv igjen.", lauseGoNote: "Lang tekst: trykk for å oversette.", lausePlaceholder: "Jeg bor i Kautokeino.", lauseLimit: (n) => `Høyst ${n} tegn om gangen. Standardgrensen er 300 tegn, men den kan økes til 2 000 tegn i innstillingene (Verktøy → Setningsoversetter).`, lauseMaxTitle: "Maksimal tekstlengde", lauseBench: "Test hastigheten på denne enheten", lauseBenchBusy: "Måler…", lauseBenchResult: (x) => `Anslått oversettelsestid fra samisk på denne enheten: ${x}.`, secondsShort: (n) => `${n} s`, lauseMaxChars: (n) => `${n} tegn`, lauseMaxNote: "Standard er 300 tegn (omtrent 40 ord); 2 000 tegn er omtrent 250–300 ord. Å oversette lang samisk tekst kan ta flere titalls sekunder på en treg telefon.", lauseUnknown: "ukjent", lauseLooksSme: "Teksten ser ut som samisk.", lauseSwitchSme: "Oversett fra samisk", lauseLooksFi: "Teksten ser ut som norsk.", lauseSwitchFi: "Oversett fra norsk til samisk", lauseDidYouMean: "mente du",
    lauseSkip: "Hopp over ordet", lauseResult: "På samisk (omtrentlig, sjekk ordene)",
    lauseSearchWord: (w) => `Søk i ordboken: ${w}`,
    lauseReading: "Tolkning", lauseSamiWord: "Samisk ord", lauseForm: "Form", lauseSmeForm: "Samisk bøyningsform", lauseAuto: "automatisk",
    lauseForm_place_Ade: "sted (hvor?)", lauseForm_means_Ade: "middel (med hva?)", lauseForm_top_Ade: "oppå",
    lauseForm_place_Abl: "fra sted (hvorfra?)", lauseForm_top_Abl: "ned fra",
    lauseForm_place_All: "til sted (hvor hen?)", lauseForm_top_All: "opp på",
    sanastot: "Ordlister", sanastoTopics: (n) => `${n} ${n === 1 ? "emne" : "emner"}`, back: "Tilbake", stop: "Stopp", sanastoIntro: (n, w) => `${n} emner, ${w} ord med uttale`, sanastoIntroSmn: (n, w) => `${n} emner, ${w} ord på enaresamisk (grunnformer, uten uttale)`, sanastoGroup_perus: "Grunnord", sanastoGroup_aika: "Tid", sanastoGroup_ihmiset: "Mennesker", sanastoGroup_luonto: "Natur", sanastoGroup_arki: "Hverdag", sanastoGroup_koti: "Hjemme", sanastoGroup_juhlat: "Høytider", sanastoGroup_omat: "Egne lister", setOmat: "Egne lister", sanastoGroup_ruoka: "Mat", sanastoGroup_lauseet: "Ord i setninger", sanastoGroup_porot: "Rein og reindrift", sanastoGroup_perinteet: "Arbeid og tradisjoner", sanastoGroup_koulu: "Skole", sanastoGroup_sapmi: "Sápmi", sanastoHelp: "Trykk på et ord: lytt, kopier eller åpne ordkortet.", sanastoHelpSmn: "Trykk på et ord for å kopiere det.", sanastoCard: "Åpne ordkortet", sanastoListenAll: "Lytt til samtalen", sanastoListenHint: "på samisk", sanastoCardinal: "Grunntall", sanastoCardinalEx: "en, to, tre", sanastoOrdinal: "Ordenstall", sanastoOrdinalEx: "første, andre",
    ttsStoreHead: "Lagrede uttaler", ttsStoreInfo: (n, size, limit) => `${n} ord · ${size} / ${limit}`, ttsNone: "Ingen lagrede uttaler", ttsLimit: "Maks. størrelse", ttsStoreNote: "Ord du har lyttet til, lagres på enheten, så de spilles straks også uten nett. Når grensen er nådd, fjernes de som har vært lengst ubrukt.", ttsClear: "Tøm lagrede uttaler", ttsClearTitle: "Tømme lagrede uttaler?", ttsClearBody: "Ordene hentes fra nettet igjen neste gang du lytter. Lydene i ordlistene, øvingen og spillet, favoritter og historikk beholdes.", ttsCleared: "Lagrede uttaler er tømt",
    sanastoPlay: "Spill", sanastoAgain: "Lytt igjen",
    apuExNote: "Eksempelsetningene er fra ordbøkene; noen av oversettelsene er nye. Si fra hvis du ser en feil.",
    harjClockTip: "På samisk regnes minuttene 20–40 fra halvtimen, som på norsk: beal vihtta = halv fem (4.30), logi badjel beal vihtta = ti over halv fem (4.40).", harjClock: "Klokkeslett", harjClockLv: "Klokkeslett", harjClockLvs: ["hel", "halv", "kvarter", "hvert 5. min"],
    harjStartMix: (w, c) => (w ? `Start · ${w} kort + ${c} klokkeslett` : `Start · ${c} klokkeslett`), harjTimes: (n) => `${n} klokkeslett`,
    harjOhje: {"lista": ["Velg lister", "Åpne en del, trykk på én eller flere lister og trykk på Start."], "kuul": ["Lytt og tenk", "Du hører ordet og tenker på svaret. Så hører og ser du det. Øvingen fortsetter til du stopper den."], "aset": ["Retning, tider og rekkefølge", "Endre dem i innstillingene for øvingen, også midt i en øving."], "merkki": ["Vanskelige ord på nytt", "Slå på «Merk ord til repetisjon» i innstillingene. Da får øvingen et bokmerke, og rekkefølgen «svake først» tar de merkede ordene først."], "tauko": ["Pause og stopp", "Med knappene i øvingen kan du ta pause, gå til neste ord eller stoppe. Du kan fortsette samme sted senere."], "jaa": ["Del øvingen", "Velg lister og send lenken: den åpner den samme øvingen."], "naytto": "Skjermen av"}, ssOhje: {"h": ["Øv", "Med knappen øverst i listen kan du øve på ordene ved å lytte."], "o": "Ordlister", "r": [["Åpne en del og en liste", "Trykk på en del for å se listene i den. Trykk på en liste for å åpne den."], ["Trykk på et ord", "Lytt, kopier eller åpne ordkortet."], ["Øv eller spill", "Med knappene øverst i listen kan du øve på ordene ved å lytte eller spille med dem."], ["Egne lister", "Lag din egen liste i delen Egne lister. Du kan også legge til ord fra ordkortet."]]}, sapmiOhje: {"o": "Kart", "r": [["Flytt og zoom", "Dra kartet med fingeren, og zoom med to fingre eller med knappene + og −."], ["Trykk på et sted", "Du ser stedets navn på flere språk, og for noen steder en kort fortelling."], ["Søk etter et sted", "Skriv navnet på samisk eller et annet språk i søkefeltet."], ["Velg hva kartet viser", "Med lagknappen velger du hva slags steder som vises, og hvor mange navn kartet har."], ["Kartspill", "Med Spill-knappen øver du på hvor stedene er."]]},
    harjHead: "Øving", harjAset: { vaihda: "Bytt", ennen: "før svaret", tauko: "Pause", jalkeen: "etter svaret", vahemman: "kortere", enemman: "lengre", seuraava: "neste", awake: "slås ikke av under øvingen", mark: "bokmerke ved siden av ordet" }, harjTasta: "Fortsett her", harjJatka: "Fortsett", harjEka: "Velg lister og start.", harjValittu: (n) => `${n} valgt`, harjBroken: "Øvelsen kunne ikke åpnes. Velg emnene på nytt.", harjNoCards: "Valget har ingen ord på dette språket. Velg et annet emne.", harjHelpBtn: "Hjelp", harjSetTitle: "Innstillinger for øving", harjSetDone: "Ferdig", harjVerbPrs: "Verb: presens", harjVerbNeg: "Verb: nektelse", harjVerbPrt: "Verb: preteritum", harjVerbPrtNeg: "Verb: nektelse i preteritum", harjVerbImp: "Verb: imperativ", harjNumLabel: "Tall", harjTopicLabel: "Emne", harjNums: ["entall", "dualis", "flertall"], harjLast: "Fortsett der du slapp", harjParts: (x) => `${x}: deler`, harjAllParts: "alle deler", harjPartsOf: (a, b) => `${a} av ${b} deler`, harjMore: (n) => ` og ${n} til`, harjPick: "Velg et emne", harjClear: "Fjern", harjTitle: "Øv med lytting", harjTileSub: "Ordet på norsk, litt betenkningstid, svaret på samisk", harjHelp: "Hør ordet, tenk på svaret, hør og se det riktige. Fortsetter til du stopper.", harjTopics: "Emner", harjRange: "Tallområde", harjAll: "Velg alle", harjNone: "Fjern alle", harjStartN: (n) => `Start · ${n} kort`, harjHearFi: "på norsk", harjHearSme: "på samisk", harjLists: "Lister", harjWords: (n) => `${n} kort`, harjDir: "Retning", harjDirFi: "norsk → samisk", harjDirSme: "samisk → norsk", harjThink: "Betenkningstid", harjOrder: "Rekkefølge", harjShuffle: "blandet", harjInOrder: "listens rekkefølge", harjWeakFirst: "svake først", harjWeakNote: "Svake først: ord merket for repetisjon først, så de andre. Merk et ord med bokmerkeknappen i øvingen.", harjSaved: "Ord til repetisjon", harjSavedN: (n) => `Ord til repetisjon (${n})`, harjPractiseThese: (n) => `Øv på disse · ${n}`, harjSavedNote: "Ord merket for repetisjon med bokmerket. De kommer først med rekkefølgen svake først og i Repetisjon. Fjern setter ordet tilbake i vanlig tur.", harjSavedEmpty: "Ingen ord til repetisjon. Merk et ord med bokmerkeknappen når du ikke kan det. ⏮ går tilbake til forrige ord.", harjDel: "Fjern", harjMark: "Legg til repetisjon", harjMarked: "Til repetisjon · fjern", harjUnmark: "Fjern fra repetisjon", harjGap: "Pause etter svaret", harjPrev: "Forrige ord", harjMarkMode: "Merk ord til repetisjon", harjPrevWord: (w) => `Forrige: ${w}`, harjClearAll: "Tøm alt", harjClearAsk: (n) => `Fjerne alle ${n} lagrede ord?`, harjClearOk: "Fjern alle", harjMissed: (n) => `Igjen ×${n}`, harjAgain: "Igjen", harjKnew: "Kunne", harjReview: "Repetisjon", harjReviewSub: (n) => `${n} til repetisjon fra alle emner`, harjDue: (n) => `${n} til repetisjon`, harjAwake: "Hold skjermen på", harjScreenOff: "Du kan slå av skjermen: øvingen fortsetter, og du kan stoppe den fra varselet.", harjPickList: "Velg minst én liste.", harjStart: "Start", harjAskSme: "Hva heter det på samisk?", harjAskFi: "Hva heter det på norsk?", harjRound: (n) => `runde ${n}`, harjPause: "Pause", harjResume: "Fortsett", harjNext: "Neste", harjNotifTitle: "Sátni FST · øving", harjNumbers: "Tall", harjOrdinals: "Ordenstall",
    lauseClear: "Tøm setningen", lausePrev: "Hent forrige setning", lauseCheckWord: "Vis opplysninger om ordet", lauseInSentence: "I denne setningen", lauseChoose: "Velg dette", lauseFullCard: "Hele ordkortet",
    expOcr: "Bildesøk", expOcrDesc: "Finner ordene fra ordboka i teksten på et bilde og oversetter ord og setninger. Åpnes med Bilde-knappen.",
    expOcrInfo: `<p>I bunnlinjen kommer en <svg class="tip-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 8h3l2-3h6l2 3h3a1 1 0 0 1 1 1v9a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V9a1 1 0 0 1 1-1z"/><circle cx="12" cy="13" r="3.5"/></svg> Bilde-knapp. Ta et bilde av tekst eller
      velg et bilde, så blir ordene fra ordboka merket i bildet. Trykk på et ord for å se oversettelsen. <b>Hent setning</b>
      oversetter hele setningen: trykk på den og så på første og siste ord i setningen (eller samme ord to ganger, så velges setningen automatisk). Og med <b>Velg ordene selv</b> kan du male eller ringe inn ordene du vil ha med fingeren.</p>
      <p>Bildets språk velges med språkknappen: nordsamisk, oversettelsesspråket (norsk eller finsk; ordene oversettes til samisk) og enaresamisk og
      skoltesamisk hvis de er slått på i innstillingene.</p>
      <p>Teksten gjenkjennes på telefonen med Googles ML Kit. Ukjente samiske ord leses en gang til med Nasjonalbibliotekets
      samiske tekstgjenkjenningsmodell (Tesseract), også på telefonen. Bildet forlater ikke enheten, og ML Kits sending av
      bruksstatistikk til Google er slått av.</p>`,
    expTableTr: "Oversettelse av bøyingsformer", expTableTrDesc: "Maskinoversettelse under hver form i bøyingstabellen.",
    positionOn: "på", positionUnder: "under",
    expTableTrInfo: `<p>Under formene i bøyingstabellen vises maskinoversettelsen med liten skrift: <i>mun lean – jeg er</i>. Dualis merkes
      med tall: <i>moai letne – vi (2) er</i>.</p>
      <p>Oversettelsene lages automatisk fra ordets første oversettelse, så de er ikke alltid riktige.
      Former uten oversettelse viser ingenting.</p>`,
    tableTrNote: "Oversettelsene er laget automatisk.",
    expApertium: "Norsk fra Apertium", expApertiumDesc: "Maskinoversatt norsk fra ordlisten til maskinoversetteren Apertium for ord som ikke har norsk oversettelse i ordbøkene (kan være feil). De sikreste, der tre kilder er enige, vises alltid.",
    expApertiumInfo: `<p>Når oversettelsesspråket er norsk og et ord mangler oversettelse, viser ordkortet et forslag.
      Først og fremst er det en maskinoversettelse som bare godtas når minst tre uavhengige veier gir det samme norske
      ordet: fra samisk med en oversettelsesmodell, fra ordets finske oversettelse (åpne ordbøker, også via svensk), via
      sør- eller lulesamisk med GiellaLTs ordbøker eller fra ordets engelske oversettelse. I en test var rundt 93 % riktige.
      Disse vises alltid, merket, og kan søkes på norsk etter ordbøkenes egne oversettelser.</p>
      <p>Når denne er slått på, vises for andre ord en oversettelse fra ordlisten til maskinoversetteren Apertium (apertium-sme-nob). Den er laget
      for maskinoversettelse, ikke som ordbok, og kan være grov eller feil. Forslagene er ikke kontrollert.</p>`,
    apertiumNote: "Apertium, ikke kontrollert",
    expPivotFin: "Finske forslag", expPivotFinDesc: "Maskinoversatt finsk via andre språk for ord som ikke har finsk oversettelse i ordbøkene (rundt 2 000 ord, kan være feil). De sikreste, der tre kilder er enige, vises alltid.",
    expPivotFinInfo: `<p>Når et ord mangler finsk oversettelse i ordbøkene, viser ordkortet et maskinoversatt forslag merket
      med ≈ og antall kilder. Det godtas bare når minst to uavhengige veier gir det samme finske ordet: fra samisk med en
      oversettelsesmodell, fra ordets norske oversettelse (modell og åpne ordbøker), via enare- eller sørsamisk med
      GiellaLTs ordbøker eller fra ordets engelske oversettelse. Voikko sjekker at ordet er en finsk grunnform. I en test
      var rundt 75–80 % riktige når to veier var enige, og 85–98 % når tre eller flere var det.</p>
      <p>Forslag fra tre eller flere kilder vises alltid. Denne bryteren legger til forslag fra to kilder og forslag via
      enaresamisk eller via andre ords finske oversettelse av samme norske ord. Forslagene er ikke kontrollert.</p>`,
    pivotFinNote: { smn: "via enaresamisk, ikke kontrollert", nob: "via norsk, ikke kontrollert", eng: "via engelsk, ikke kontrollert", fin: "via finsk, ikke kontrollert" }, expPivotNob: "Norske forslag", expPivotNobDesc: "Norsk via engelsk eller finsk for ord som ikke har norsk i ordbøkene (Wiktionarys oversettelsestabeller, rundt 5 000 ord, kan være feil).", derFinNote: "avledet", cmpFinNote: "av delene", cmpAutoNote: "av delene, ikke kontrollert", cmpPartsMeaning: "delenes betydning",
    expEngMt: "Engelske maskinoversettelser", expEngMtDesc: "For ord uten engelsk i ordbøkene: forslag fra tre veier vises alltid, dette legger til forslag der to veier er enige.",
    expEngMtInfo: `<p>Bare rundt 20 800 nordsamiske ord har engelsk oversettelse i ordbøkene. For rundt 15 000 flere ord
      viser dette et engelsk ord laget med maskinoversettelse. Hvert ord ble oversatt på tre veier: fra samisk, fra ordets
      finske oversettelse og fra den norske, med to oversettelsesmodeller og åpne ordbøker (WordNet, Wiktionary, Apertium).
      Et ord vises bare når minst to veier gir det samme engelske ordet.</p>
      <p>I en test med ord som har engelsk, var rundt 97 % riktige når alle tre veiene var enige, og rundt 85–90 % når to
      var det. Det er likevel maskinoversettelser. Ordene kan også søkes på engelsk, etter ordbokas egne oversettelser.</p>`,
    engMtNote: (level) => level === 0 ? "kilde laget av mennesker: NorthEuraLex, YSO, Lapponica, LAJISTO eller Wikidata" : level % 1 ? "maskinoversettelse" : `maskinoversettelse, ${Math.max(2, level || 2)} kilder enige`,
    expEngMtShort: "+ maskinoversettelser", expEngMtSub: "Rundt 15 000 ord til, når minst 2 kilder er enige",
    expSpaMtShort: "+ maskinoversettelser", expSpaMtSub: "Rundt 8 000 ord til, når minst 3 kilder er enige",
    expSpaMt: "Spanske maskinoversettelser", expSpaMtDesc: "For ord uten spansk i ordboka, når minst tre kilder er enige.",
    expSpaMtInfo: `<p>Den spanske ordboka (Ángel Díaz de Rada og Kjell Kemi) har rundt 7 700 nordsamiske ord. For rundt 8 000
      ord viser dette et spansk ord laget med maskinoversettelse når minst tre kilder gir det samme ordet: oversettelsesmodeller
      fra ordets finske, norske og engelske oversettelse og fra samisk, Wiktionary og den spanske wordneten (MCR).</p>
      <p>I en test mot ordbokas egne oversettelser var rundt 74 % av ordene med tre kilder og 85–97 % med fire eller flere
      like eller synonymer. Det er likevel maskinoversettelser. Ordboka endres ikke, og ordene kan søkes på spansk etter
      ordbokas egne oversettelser.</p>`,
    wiktEngNote: "Wiktionary via finsk og norsk, ikke kontrollert",
    register: { vulgar: "vulgært", derogatory: "nedsettende", offensive: "støtende" },
    registerNote: "Ifølge Wiktionary regnes ordet som vulgært, nedsettende eller støtende",
    expEnable: "Slå på", cancel: "Avbryt", smsVia: "via finsk, omtrentlig",
    wtFav: "Favoritt", wtList: "Til liste", wtShare: "Del", wtReport: "Meld feil", cardTabs: "Faner på ordkortet", shareWord: "Del ordet", copyResult: "Kopier", copiedT: "Kopiert", reportError: "Meld fra om feil", reportWhat: "Hva er feil?", reportKindTrans: "Oversettelsen er feil eller dårlig", reportKindMissing: "Oversettelsen mangler", reportMissingTrans: "Meld fra om manglende oversettelse", fallbackLang: "reservespråk", derOf: "avledet av",
    reportKindWord: "Søket ga et helt feil ord", reportKindForm: "En bøyningsform er feil", reportKindOther: "Annet",
    reportFix: "Hva ville vært riktig? (valgfritt)", reportSend: "Lag e-post", reportSubject: "Sátni FST: feilmelding",
    reportSubjectKind: { trans: "oversettelse", word: "feil ord", form: "bøyning", sme: "samisk ord", audio: "lydopptak", inappropriate: "upassende", other: "annet" },
    reportKindSme: "Et samisk ord eller en form er feil", reportKindAudio: "Det er feil i lydopptaket",
    reportWhichWord: "Hvilket ord? (valgfritt)", reportList: "Ordliste",
    minipeli: "Spill", gameSmn: "Enaresamisk i spillene og ordlistene", gameSmnShort: "+ i spillene og ordlistene",
    // Inarin sanat on tarkistettu suomea vasten; norjannokset tulevat pohjoissaamen kautta (ei inari–norja-sanakirjaa)
    gameSmnNote: "De enaresamiske ordene er kontrollert mot finsk. De norske oversettelsene går via nordsamisk og kan være mindre presise.", reportKindBad: "Ordet er upassende",
    reportDetails: "Opplysninger om meldingen",
    reportLabels: { error: "Feil", word: "Ord", shown: "Vist oversettelse", search: "Søkeord", ui: "Brukergrensesnitt",
      other: "andre språk", version: "Versjon", link: "Lenke", place: "Visning", lang: "Språk", base: "Grunnform",
      via: "Via", sentence: "Setning", words: "Ord", form: "Form i setningen", list: "Liste", voice: "Stemme", read: "Lest fra bildet", dir: "Søkeretning" },
    reportPlaces: { photo: "Bildesøk", sent: "Setningsvisning", lause: "Setningsoversetter", harj: "Lytteøving", taivutus: "Grammatikk: Bøying", aste: "Grammatikk: Stadieveksling", missing: "Søk: manglende ord" },
    reportMissing: "Meld fra om et manglende ord", lauseOffer: "Oversett som setning ›", missingCardTitle: "Mangler ordet i ordboka?", missingCardSub: "Si fra, så kan det legges til.", missingCardBtn: "Meld fra om ordet", missingTitle: "Meld fra om et manglende ord", missingIntro: "Meldingen går til satni@somby.fi. Alle felt unntatt ordet er valgfrie.", missingWord: "Ord", missingMeaning: "Hva betyr det?", missingMeaningPh: "f.eks. lys", missingWhere: "Hvor så eller hørte du det?", missingWherePh: "f.eks. bok, radio, bestemor", missingNote: "Mer informasjon", missingNotePh: "eksempelsetning, dialekt, bøyningsform …", missingSend: "Send", reportMissingSubject: "Sátni FST: manglende ord",
    reportMissingFix: "Hva betyr ordet, eller hvor så du det? (valgfritt)", missingDir: (l) => `nordsamisk ↔ ${l}`,
    viaSme: (w) => `via nordsamisk: ${w}`, viaFin: (w) => `via finsk: ${w}`,
    smsUnchecked: "ikke kontrollert", skoltDlgTitle: "Slå på skoltesamisk?",
    skoltDlgBody: `<p>De skoltesamiske ordene kommer fra GiellaLTs finsk–skoltesamisk og norsk–skoltesamisk ordbøker.
      Det finnes ingen ordbok mellom nordsamisk og skoltesamisk, så forbindelsen går via finsk (eller norsk).</p>
      <p>Når det er slått på:</p><ul><li>ordkortet viser det skoltesamiske ordet, også for ord du har søkt på
      samisk (via den finske oversettelsen)</li><li>du kan søke med et skoltesamisk ord: <span lang="sms">põrtt</span> → <span lang="fi">talo</span> → <span lang="se">dállu</span></li></ul>
      <p>En skoltesamisk språkbruker har ikke kontrollert ordene ennå, og forbindelsen via finsk er omtrentlig: rundt
      ett av tre kan være feil. Derfor er funksjonen eksperimentell (BETA).</p>`,
    skoltViaLabel: "Vis skoltesamisk også på nordsamiske ordkort",
    skoltViaDesc: "Via den finske oversettelsen, omtrentlig: omtrent hvert tredje ord kan være feil.",
    skoltViaShort: "+ også på nordsamiske ordkort",
    ocrSharedBad: "Den delte filen er ikke et bilde, eller den er skadet.", ocrSharedBig: "Det delte bildet er for stort. Del et mindre bilde.", ocrSharedGone: "Det delte bildet kunne ikke åpnes. Lagre det på telefonen og velg det her.", ocrSharedFirst: "Bare det første av bildene leses.", ocrSharedOff: "Bildesøk er slått av. Slå det på: Innstillinger → Verktøy.",
    ocrError: "Kunne ikke behandle bildet.", ocrTooSmall: "Bildet er for lite til å leses. Velg et større bilde.", ocrNoApp: "Fant ingen kameraapp.",
    showGrade: "Vis stadieveksling",
    settings: "Innstillinger", extraViewTitle: "Slik vises andre språk på ordkortet", extraViewFull: "Under hverandre", extraViewCompact: "På én linje", extraViewFullD: "Hvert språk på egen linje, flere betydninger", extraViewCompactD: "Bare den første betydningen", langShort: { smn: "enare", smj: "lule", sma: "sør", sms: "skolte", eng: "engelsk", spa: "spansk", deu: "tysk", swe: "svensk", est: "estisk", fin: "finsk", nob: "norsk" }, otherLanguages: "Andre språk",
    extraLangsHint: "Oversettelser på valgte språk vises på ordkortet i tillegg til den norske, og du kan også søke med dem (finsk bare på ordkortet).",
    voice: "Stemme",
    // Innstillinger som egen visning (2026-11-14)
    setGeneral: "Generelt", setHome: "Startside", setMore: "Mer", lueLisaa: "Les mer", sSme: "Nordsamisk", sSmeD: "Brukes i ordlister, øvelser og spill og på ordkortet.", sFnb: "Finsk, norsk og engelsk", sDl: "Ned\u00adlastinger", sWords: "Flere ord", sWordsD: "Lyder for de vanligste ordene", sMove: "Flytt lydene til en annen enhet", sMoveD: "Lagre til en fil eller åpne en fil", onDevN: "På enheten", dlN: "Last ned", lists: "Ordlister og øvelser", web: "Lydene hentes fra nettet når du lytter. Du trenger ikke å laste ned noe.", unused: "ikke i bruk", sAppi: "Følger med appen", soundNone: "Ingen nedlastede lyder", lauseMaxShort: "300 tegn er omtrent 40 ord.", svAutaSub: "sjekk og foreslå", svPalSub: "ideer og ønsker", svVirheSub: "hvis noe ikke virker", svGitSub: "kildekode", svKahviSub: "støtten er frivillig", svTavat: "Fem måter å hjelpe på", svVirheIntro: "Fortell hva du gjorde, hva som skjedde, og hvilken enhet du bruker. Gjelder feilen ett ord, er det raskest å bruke Meld fra om feil på ordkortet.", menuSetSub: "språk, tema, lyd", menuGuideSub: "kort veiledning", menuOpenSub: "liste, spill eller QR", menuSupportSub: "hjelp og gi tilbakemelding", setLook: "Tema og tekststørrelse", setCard: "Ordkort", setSound: "Lyd og nedlastinger", soundLinkD: "Stemme, lydpakker og nedlastet lyd",
    klAskSearch: "Hvilke språk vil du søke med?", klLeadSearch: "Velg ett eller flere. Du kan søke med alle, og de vises på ordkortet.", klUiBadge: "Appens språk", klKept: (l) => `Søkespråk: ${l.join(", ")}. Du kan endre dem i Innstillinger → Språk.`, klAskSami: "Vil du også se andre samiske språk?", klLeadSami: "De vises på ordkortet i tillegg til de andre språkene, og du kan også søke med dem. Du kan også la være å velge noen.",
    klAlways: "Alltid på", klMtNote: "For det meste maskinoversettelser", klMtShort: "Maskin­oversatt", klUnchecked: "Ikke kontrollert (BETA)", klWords: (n) => `${n} ord`, klMt: "Maskinoversettelser", klUi: "Menyer og knapper", klUiNote: "Ordlister, Øving og Spill bruker også dette språket.", klMtAlso: "Vis også maskinoversettelser", foundIn: { deu: "Funnet på tysk", swe: "Funnet på svensk", est: "Funnet på estisk", fin: "Funnet på finsk", nob: "Funnet på norsk", eng: "Funnet på engelsk", smn: "Funnet på enaresamisk", sms: "Funnet på skoltesamisk", smj: "Funnet på lulesamisk", sma: "Funnet på sørsamisk", spa: "Funnet på spansk" }, klMtSub: "Flere ord, men det kan være feil", klMtCard: "Merkes på ordkortet. Kan inneholde feil.", klMtMixed: "Noen er på. Merkes på ordkortet, kan inneholde feil.",
    klGo: "Fortsett", klLater: "Du kan endre dette senere i innstillingene.", klMainSub: "Vises først på ordkortet", klChange: "Bytt", klYour: "Søke- og oversettelsesspråk", klSami: "Samiske språk", klMoreTr: "Flere oversettelser",
    setLangs: "Språk", setTools: "Verktøy", setBackup: "Sikkerhetskopi", storageFull: "Lagringsplassen er full, så endringen ble ikke lagret. Frigjør plass eller lagre en sikkerhetskopi (Innstillinger → Sikkerhetskopi).", storageBlocked: "Nettleseren tillater ikke lagring (for eksempel et privat vindu): favoritter og egne lister forsvinner når du lukker siden.", setHistory: "Historikk og favoritter", setAbout: "Om appen",
    themeNote: "Automatisk følger innstillingen på enheten.",
    textSize: "Tekststørrelse", textSizeSystem: "Enhetens", textSizeNote: "Samme som i innstillingene på enheten.",
    previewHouse: "hus", previewInHouse: "i huset",
    showGradeDesc: "Sterkt og svakt stadium i farger", voiceHead: "Stemme for uttale",
    toolsIntro: "Når et verktøy er slått på, vises knappen i bunnlinjen. Verktøy merket BETA er fortsatt under utvikling.",
    linkitT: "Åpne delte lenker i denne appen", linkitS: "Lister, spill og øvinger som andre sender deg. Ellers åpnes de i nettleseren.", letterRow: "Samisk bokstavrad", letterRowDesc: "Á Č Đ Ŋ Š Ŧ Ž under feltet du skriver i (søk, Setning, søk i egne lister) hvis enheten ikke har samisk tastatur.", toolGameDesc: "Ordspill (velg, skriv, lytt, memory) og dagens Árvit med ferdige og egne lister.", toolWordlistsDesc: "Ordlister etter tema, med uttale og lytteøvelse.",
    toolAlways: "Alltid", toolSmnDesc: "Ordene også på enaresamisk; noen er ennå ikke kontrollert.",
    langSource: { eng: "Wiktionary, Giellatekno, Google SMOL, YSO og Wikidata", smn: "Giellatekno og Wikidata", smj: "Giellatekno og Wikidata", sma: "Giellatekno og Wikidata", spa: "dict-sme-spa (UNED), NorthEuraLex og Wikidata", sms: "via finske oversettelser", fin: "Giellatekno, Kotus, YSO, Lapponica, LAJISTO, Maanmittauslaitos og Wikidata", nob: "Giellatekno, Artsdatabanken og Wikidata" },
    historyNote: "Favoritter og historikk vises i Mer-menyen og på startsiden.",
    sumGradeOn: "Stadieveksling vises", sumGradeOff: "Stadieveksling skjult", sumNone: "Ingen valgt", sumOff: "Ingen knapper",
    sumExp: (n) => (n ? `${n} i bruk` : "Ikke i bruk"), sumHistory: (n) => `${n} søk i historikken`,
    sumTextSystem: "enhetens tekststørrelse", sumText: (n) => `tekststørrelse ${n} %`, sumTheme: { auto: "automatisk tema", light: "lyst tema", dark: "mørkt tema" },
    gradeStyleHead: "Merking av stadieveksling", gradeGdColor: "Sterkt stadium (GD)", gradeHdColor: "Svakt stadium (HD)",
    gradeUnderline: "Understreking", gradeUnderlineDesc: "Sterkt stadium med heltrukken linje, svakt med stiplet: synlig også uten farger.",
    gradeCvd: "Egnet for fargeblinde: blå og oransje", gradeSample: "eksempel",
    gradeColors: { green: "grønn", orange: "oransje", blue: "blå", purple: "lilla", red: "rød", brown: "brun", none: "ingen farge" },
    sumUnderline: "understreking",
    saveHistory: "Lagre søkehistorikk", saveHistoryDesc: "Når den er av, lagres ikke ordene du åpner. Tidligere historikk blir værende til du tømmer den.", clearSearch: "Tøm søket", historyRemoved: (w) => `Fjernet fra historikken: ${w}`, historyHint: "Trykk lenge for å fjerne et ord fra historikken.",
    navLabel: "Hovedmeny", navSearch: "Hjem", navGame: "Spill", navPractice: "Øving", navGameTitle: "Spill", navSentence: "Setning", navPhoto: "Bilde", navMore: "Mer",
    sanastoPrev: "forrige", sanastoNext: "neste", menuAbout: "Om og lisenser", historyAll: (n) => `Vis alle (${n})`, sanastoTileN: (n) => `${n} ord`, sanastoTileClock: (n) => `${n} klokkeslett`, sanastoCount: (n, w) => `${n} emner · ${w} ord`,
    expTools: "Nye verktøy", expMore: "Flere oversettelser",
    favourites: "★ Favoritter", history: "Historikk", searchingForms: "Søker etter former…", typoSearching: "Leter etter lignende ord…", wildSearching: (q) => `Jokersøk ${q}…`, wildHint: "jokersøk: trykk Enter eller her", wildShort: (n) => `Jokersøk trenger minst ${n} bokstaver`, clearHistory: "Tøm historikken", clearHistoryTitle: "Tømme historikken?",
    clearHistoryBody: "All søkehistorikk slettes. Favorittene beholdes.", clearHistoryOk: "Tøm", historyMore: "Flere…",
    supportStory: `<p><strong>Buorre beaivi! Jeg er Juha Somby.</strong></p>
      <p>UNESCO klassifiserer alle samiske språk som truet, og det er anslagsvis under 30 000 talere til sammen. For små
         språksamfunn og urfolk er tilgjengelige digitale verktøy, som stavekontroller, morfologiske analysatorer (FST),
         ordbøker og læremidler, viktige for at språket skal holde seg levende i dagens hverdag.</p>
      <p>Jeg lager gratis programvare og verktøy med åpen kildekode for nordsamisk og andre samiske språk.</p>`,
    supportHelpTitle: "Slik kan du hjelpe",
    supportCoffeeTitle: "Hvorfor støtte?",
    supportCoffee: `<p>Å utvikle og vedlikeholde åpen språkteknologi tar tid og krever løpende arbeid med data og kode.
         Ved å spandere en kaffe støtter du dette arbeidet direkte:</p>
      <ul class="support-ways">
        <li>verktøyene forblir gratis og åpne for elever, morsmålsbrukere og forskere</li>
        <li>truede språk får moderne digital infrastruktur</li>
        <li>det kommer nye verktøy, parsere og interaktive apper for samfunnet</li>
      </ul>`,
    supportNote: `Støtten er frivillig og gir ingen ekstra funksjoner: appen og ordboken forblir gratis for alle.
      Støtten går til appens utvikler, ikke til dem som har laget ordbøkene. Ordbokdataene er arbeidet til GiellaLT, Divvun,
      Giellatekno og andre bidragsytere.`,
    kiitosSub: "Takk til alle som har hjulpet", kiitosIntro: "Sátni FST har blitt til med hjelp fra mange. Takk til alle som har testet appen, oversatt ord eller gitt tilbakemeldinger.", kiitosSpecial: "Spesiell takk for hjelp og støtte", kiitosForgot: "Mangler navnet ditt? Gi beskjed til",
    kiitosAllOf: ["Appens første testere", "Deltakerne i den lukkede testen", "De som har sendt oversettelser og tilbakemeldinger"],
    kiitosData: "De som har laget ordbokdataene, står under Om og lisenser.",
    supportThanks: "Giitu olu! Takk for at du støtter samisk språkteknologi!",
    supportWays: `<li><strong>Rett oversettelser og ord:</strong> si fra om feil oversettelser eller ord som mangler.</li>
      <li><strong>Meld fra om feil:</strong> si fra hvis noe ikke virker eller ser rart ut.</li>
      <li><strong>Foreslå ideer:</strong> nye funksjoner, temaer eller endringer i brukergrensesnittet.</li>
      <li><strong>Tilgjengelighet:</strong> si fra om hva som ville gjøre appen enklere å bruke, for eksempel hvis du har syns- eller bevegelseshemming eller dysleksi.</li>
      <li><strong>Bidra til utviklingen:</strong> kildekoden er åpen, og rettelser er velkomne.</li>`,
    importMain: "Hent favoritter og historikk fra Play-versjonen", importMainDesc: "Legger Play-versjonens ord til etter denne BETA-versjonens egne. Ingenting slettes, og ingenting skrives til Play-versjonen.",
    importMainDone: (f, h) => `Hentet ${f} ${f === 1 ? "favoritt" : "favoritter"} og ${h} søk`, importMainNone: "Fikk ingen data fra Play-versjonen. Oppdater Play-versjonen og åpne den én gang.",
    betaOnTitle: "Dette er en testversjon (BETA)", betaOnOk: "Greit",
    betaOnBody: `<p>I denne BETA-versjonen er de nye funksjonene slått på, så du kan teste dem:</p>
      <ul><li>engelske og spanske maskinoversettelser (engelsk og spansk som oversettelsesspråk)</li><li>finske forslag</li>
      <li>skoltesamisk på ordkort og i søk</li><li>tysk (maskinoversettelse, BETA)</li><li>Bøying i Grammatikk i Ordlister (Verktøy; forklaringene er ennå ikke kontrollert)</li></ul>
      <p>Det er maskinoversettelser og kan være feil. Du kan slå dem av under Innstillinger → Språk for å se
      appen slik en vanlig bruker ser den. Tilbakemeldinger hjelper!</p>`,
    expDeuMt: "Tysk", expDeuMtDesc: "Rundt 750 vanlige ord fra en ordliste laget av mennesker (NorthEuraLex), rundt 1 300 artsnavn (Wikidata), og maskinoversettelse for rundt 8 000 ord, når minst 3 kilder er enige.",
    expDeuMtInfo: `<p>Det finnes ingen dekkende åpen ordbok mellom nordsamisk og tysk, men rundt 750 vanlige ord er fra ordlisten NorthEuraLex, laget av mennesker (CC BY-SA 4.0), og rundt 1 300 navn på dyr og planter fra Wikidata (CC0). De andre tyske ordene er maskinoversettelser. Et slikt ord
      vises bare når minst tre av seks uavhengige kilder gir det samme tyske ordet: oversettelsesmodeller fra samisk, fra ordets
      finske og norske oversettelse og fra ordbokas engelske, Wiktionary og Apertiums lille samisk–tyske ordliste. Rundt 8 000 ord, mest vanlige ord.</p>
      <p>I en test mot Wiktionarys samisk–tyske ord var rundt 80 % av ordene med tre kilder og rundt 94 % med fire eller flere
      like eller synonymer. Testen hadde bare rundt 800 ord, så tallet er omtrentlig. Ordkortet viser tysk (≈) og antall
      kilder, og du kan søke med det tyske ordet.</p>`,
    noFavourites: "Ingen favoritter ennå", noHistory: "Ingen søk", noHistoryHint: "Ordene du søker på, vises her.", noFavouritesHint: "Legg til et ord med stjernen på ordkortet.",
    addFavourite: "Legg til i favoritter", removeFavourite: "Fjern fra favoritter",
    loadingTitle: "Laster ordboken…", loadFailedTitle: "Ordboken kunne ikke lastes",
    loadingText: "Første gang lastes ordboken ned, ca. 55 MB. Deretter fungerer den også uten nettilkobling. På Wi-Fi lastes også bøyningsformer og lyder ned i bakgrunnen (ca. 150 MB i alt).",
    loadingLocal: "Ordboken følger med appen, så ingenting lastes ned fra nettet. Åpningen tar noen sekunder.",
    unpacking: "Pakker ut…", mtTag: "maskin", moreHits: (n) => `+${n} ${n === 1 ? "annet treff" : "andre treff"}`, tabGrade: "Stadium", tabFamilyShort: "Familie", tabRawShort: "Alle", loadRetrying: "Lastingen stoppet, prøver på nytt…", loadStalled: "Åpningen av ordboka stoppet. Lukk appen helt og åpne den igjen.",
    loadFailed: (status) => `Kunne ikke laste ordboken (${status})`,
    loadRetryBtn: "Prøv igjen", gamesLoadFailed: "Spillene kunne ikke åpnes. Sjekk nettforbindelsen og prøv igjen.", loadRetryNote: "Sjekker om en ny ordbok er tilgjengelig, og laster den ned.",
    pxAutoH: "Ordbok", pxAutoT: "Last ned alle ordformer", pxAutoD: "Possessivformer og kasusformer av gradbøyde adjektiv (32 MB) lastes ned i bakgrunnen etter ordboka og etter oppdateringer, også på mobilnett. Slå av for å spare mobildata.",
    pxCardT: "Last ned resten av ordformene", pxCardD: (s) => `Possessivformer og kasusformer av gradbøyde adjektiv (${s}). Deretter finnes de i søket, også uten nett.`,
    pxCardBtn: (s) => `Last ned (${s})`, pxCardProg: (p) => `Laster ned… ${p} %`, pxCardFail: "Nedlastingen stoppet. Prøv igjen.",
    loadNoNet: "Ordboka kunne ikke lastes: nettforbindelsen ble brutt. Sjekk forbindelsen og prøv igjen.",
    loadBad: "Nettet sendte noe annet enn ordboken. Sjekk nettforbindelsen (for eksempel innloggingen i et åpent nett), og prøv igjen.",
    loadFailedLong: (msg) => `Kunne ikke laste ordboken: ${msg}`,
    welcomeTitle: "Bures boahtin! – Velkommen",
    welcomeLead: "Nordsamisk ordbok med full bøying av ordene. Oversettelser til norsk og finsk, " +
      "og for en del av ordene til engelsk (rundt 20 800), spansk, enaresamisk, lulesamisk og sørsamisk. " +
      "I tillegg tysk, svensk (BETA) og estisk (BETA), som for det meste er maskinoversatt, og skoltesamisk, som ikke er kontrollert ennå (BETA).",
    homeGuide: "Veiledning", homeJuhlaSanat: "Ord til høytiden", homeGuideTitle: "Slik bruker du Sátni", uuttaT: "Nyheter i versjon 1.7.0", homeWod: "Dagens ord", homeRecent: "Sist søkt", homeHarj: "Øving", homeContinue: "Fortsett der du slapp", homeOpenCard: "Åpne ordkortet", homeGamesName: "Ordspill og Árvit", homeKg: "Bøying", homeAutaSub: "Bekreft forslag og oversett manglende ord",
    guideHtml: `<section class="gd-sec"><h3>Startsiden</h3><div class="gd-item"><span class="gd-ic gd-blue"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 11.5 12 4l8 7.500V20h-5.500v-5.500h-5V20H4z"/></svg></span><p><b>Dagens ord</b> skifter hver dag. Trykk på ordet for å åpne ordkortet, eller på høyttaleren for å høre det.</p></div><div class="gd-item"><span class="gd-ic gd-green"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="4" y="4" width="16" height="16" rx="3"/><path d="M9 16l3-8 3 8M10 13.500h4"/></svg></span><p><b>Dagens gåte</b> åpner dagens Árvit-spill: gjett et samisk ord på fem bokstaver. Kortet viser om gåten er påbegynt eller løst, og hvor lang rekken er.</p></div><div class="gd-item"><span class="gd-ic gd-violet"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 9h14M5 15h14"/></svg></span><p><b>Din egen rekkefølge</b> velg hvilke deler og knapper som vises, og i hvilken rekkefølge. Du finner valgene også under Mer → Innstillinger → Startside.</p></div><div class="oh-acts"><button type="button" class="chip-btn" data-koti-muokkaa>Tilpass startsiden ›</button></div></section><section class="gd-sec"><h3>Søk og ordkort</h3><div class="gd-item"><span class="gd-ic gd-blue"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14z"/><path d="m20 20-4-4"/></svg></span><p><b>Søk</b> på samisk (dahkat), norsk (gjøre) eller med en bøyd form (dagan). Ord skrevet uten samisk tastatur blir funnet (cahci = čáhci), og en rad med samiske bokstaver under søkefeltet kan slås på i innstillingene (Verktøy); * og ? fungerer som jokertegn. Du kan også søke på et uttrykk på 2–3 ord (mu namma ≈ navnet mitt); en lengre setning åpnes i Setning.</p></div><div class="gd-item"><span class="gd-ic gd-blue"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="4" y="3" width="16" height="18" rx="2.5"/><path d="M8 8h8M8 12h8M8 16h5"/></svg></span><p><b>Ordkortet</b> oversettelse, betydninger og andre språk. Faner: Bøying, Stadium, Betydninger, Familie og Alle.</p></div><div class="gd-item"><span class="gd-ic gd-blue"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 6h7M4 12h7M4 18h7M15 6h5M15 12h5M15 18h5"/></svg></span><p><b>Bøying</b> alle modi for verb, kasus for nomen (ol. og ml.) og eiendomssuffikser. Sterkt stadium <b class="gd">GD</b> og svakt <b class="hd">HD</b> i egne farger.</p></div><div class="gd-item"><span class="gd-ic gd-blue"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M11 5 6 9H3v6h3l5 4z"/><path d="M15.5 8.5a5 5 0 0 1 0 7"/><path d="M18.5 5.5a9 9 0 0 1 0 13"/></svg></span><p><b>Uttale</b> 🔈 ved ordet; trykk på en form i tabellen for å lytte til den eller kopiere den.</p></div><div class="gd-item"><span class="gd-ic gd-blue"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="5.5" r="2.5"/><circle cx="5.5" cy="18" r="2.5"/><circle cx="18.5" cy="18" r="2.5"/><path d="M12 8v4M12 12l-5 3.5M12 12l5 3.5"/></svg></span><p><b>Ordfamilie</b> avledninger og sammensetninger som ordet inngår i.</p></div><div class="gd-item"><span class="gd-ic gd-yellow"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m12 3 2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z"/></svg></span><p><b>Favoritter</b> ★ lagrer ordet; favoritter og siste søk vises på startsiden og i Mer-menyen.</p></div><div class="gd-item"><span class="gd-ic gd-blue"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M9.5 9.5a2.5 2.5 0 1 1 3.5 2.3c-.6.3-1 .9-1 1.6v.6"/><path d="M12 17h.01"/></svg></span><p><b>Hjelp for siden</b> ?-knappen øverst på siden forteller hva du kan gjøre der.</p></div></section><section class="gd-sec"><h3>Lær</h3><div class="gd-item"><span class="gd-ic gd-green"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 5.5C5.6 4 9 4 12 6c3-2 6.4-2 9-.5V19c-2.6-1.5-6-1.5-9 .5-3-2-6.4-2-9-.5z"/><path d="M12 6v13.5"/></svg></span><p><b>Ordlister</b> ordlister etter emne med uttale (tall, familie, mat, verb …) og Grammatikk (stadieveksling). Hver liste har egne knapper for øving og spill.</p></div><div class="gd-item"><span class="gd-ic gd-violet"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 14v-2a8 8 0 0 1 16 0v2"/><rect x="3" y="14" width="4.5" height="6" rx="1.5"/><rect x="16.5" y="14" width="4.5" height="6" rx="1.5"/></svg></span><p><b>Øving</b> du hører et ord på norsk, tenker på svaret og hører og ser det riktige på samisk. Emner, retning og betenkningstid under ⚙; Øving-knappen på startsiden fortsetter den siste øvingen. Slå på bokmerket i innstillingene for å merke ord du ikke kan; de havner i Ord til repetisjon.</p></div><div class="gd-item"><span class="gd-ic gd-red"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="4" y="4" width="16" height="16" rx="3.5"/><path d="M8.6 8.6h.01M15.4 8.6h.01M12 12h.01M8.6 15.4h.01M15.4 15.4h.01" stroke-width="2.6"/></svg></span><p><b>Spill</b> Vállje (velg riktig), Čále (skriv), Guldal (lytt) og Muitte (huskespill) etter emne, og den daglige Árvit-gåten. Spillemåte og 60-sekunders utfordring velger du når du åpner et spill, liv og språk under ⚙.</p></div></section><section class="gd-sec"><h3>Verktøy</h3><div class="gd-item"><span class="gd-ic gd-blue"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 5h16v10H9l-5 4z"/><path d="M8 10h8"/></svg></span><p><b>Setning</b> oversetter korte setninger mellom nordsamisk og norsk ved hjelp av ordbokas ord. Veiledende, for korte hverdagssetninger.</p></div><div class="gd-item"><span class="gd-ic gd-orange"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 8h3l2-3h6l2 3h3a1 1 0 0 1 1 1v9a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V9a1 1 0 0 1 1-1z"/><circle cx="12" cy="13" r="3.5"/></svg></span><p><b>Bilde</b> i Android-appen: ta et bilde av en tekst, så søker appen opp og oversetter ordene. Trykk på et ord for å se oversettelsen og lagre det i en egen liste, eller vis oversettelsene oppå bildet.</p></div></section><section class="gd-sec"><h3>Innstillinger og hjelp</h3><div class="gd-item"><span class="gd-ic gd-gray"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 7h16M4 12h16M4 17h16"/></svg></span><p><b>Mer</b> (i bunnlinjen): innstillinger, brukerveiledning, åpning av lenker, historikk, favoritter og Sápmi, et kart med samiske stedsnavn.</p></div><div class="gd-item"><span class="gd-ic gd-gray"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2 9a15 15 0 0 1 20 0"/><path d="M5.5 12.5a10 10 0 0 1 13 0"/><path d="M9 16a5 5 0 0 1 6 0"/><path d="M12 19.5h.01"/></svg></span><p><b>Uten nett</b> ordboka, tabellene, ordlistene og lydene deres virker uten nett etter første nedlasting.</p></div><div class="gd-item"><span class="gd-ic gd-red"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z"/></svg></span><p><b>Hjelp med oversettelser</b> bekreft forslag, oversett manglende ord og meld fra om feil: fra startsiden eller Mer → Bidra og støtt.</p></div></section>`,
    menuTip: "Språk og innstillinger finner du under Mer.",
    tryThese: "Prøv:", randomWord: "Tilfeldig ord",
    listen: "Lytt", fetching: "Henter…", listenTo: (text) => `Lytt: ${text}`,
    copy: "Kopier", copied: (text) => `Kopiert: ${text}`,
    betaGuideT: "Nytt: varsel om ny BETA", betaGuideB: ["Appen kan si fra når en nyere BETA-versjon er publisert. Den nye versjonen vises som øverste kort på startsiden, og et trykk åpner nedlastingen i nettleseren.", "Sjekken er av som standard. Når den er på, ser appen hver gang den starter på satni-beta.somby.fi (GitHub Pages) om det finnes en nyere versjon; GitHub ser IP-adressen.", "Du kan endre valget når som helst: Innstillinger → BETA → Se etter ny BETA."], betaGuideOn: "Slå på", betaGuideNo: "Ikke nå", betaGuideDone: "Sjekk etter ny BETA er på",
    betaUpdTitle: "Se etter ny BETA", betaUpdDesc: "Hver gang appen åpnes, sjekker den på satni-beta.somby.fi (GitHub Pages) om det finnes en nyere BETA-versjon. GitHub ser IP-adressen. En ny versjon vises på startsiden.", betaUpdNew: (v) => `Ny BETA ${v} er tilgjengelig`, betaUpdGet: "Last ned i nettleseren",
    puuCatAsk: "Hvilke ord kan du godt?", puuOther: "Andre oppgaver", puuCat: { linnut: "Fugler", kasvit: "Planter", hyonteiset: "Insekter", sienet: "Sopp og lav", kalat: "Fisk og hav", nisakkaat: "Pattedyr", arki: "Hverdagsord" }, puuCatN: (n) => `${n} ord`,
    puuCatQ: "Er det samiske ordet riktig?", puuCatQTr: "Er oversettelsen riktig?", puuCatYes: "Ja, jeg bruker dette ordet", puuCatYesTr: "Ja, oversettelsen er riktig", puuCatAlt: "Jeg ville sagt:", puuCatOther: "Jeg forstår det, men ville sagt noe annet", puuCatNo: "Nei, ordet er feil", puuCatNoTr: "Nei, oversettelsen er feil", puuCatOwn: "Hva ville du selv sagt?",
    puuCatHead: "Kontroll av ord", puuCatMail: { yes: "riktig", other: "ville sagt noe annet", wrong: "feil" }, puuLine: "Ikke kontrollert ennå.", puuLineAsk: "Er dette riktig?", puuLineHide: "Skjul spørsmålet",
    puuHelp: "Hjelp med oversettelser", puuAsk: "Hvilket samisk språk vil du hjelpe?", puuSami: { sme: ["Nordsamisk", "nordsamisk"], smn: ["Enaresamisk", "enaresamisk"], sms: ["Skoltesamisk", "skoltesamisk"] },
    puuNow: "Du hjelper nå", puuChange: "Bytt", puuWhat: "Hva vil du gjøre?", puuToName: { fin: "finsk", nob: "norsk", eng: "engelsk" }, puuInto: (l) => `Oversett til ${l}`, puuChangeTo: "Bytt språk", puuToTitle: "Hvilket språk oversetter du til?",
    puuTask: { con: ["Bekreft et forslag", "Et maskinelt forslag er klart. Trykk hvis det er riktig."], wri: ["Oversett et ord", "Oversettelsen mangler. Skriv den selv."], chk: ["Kontroller noe mistenkelig", "Noe ser ikke ut til å stemme. Fortell hva som er riktig."] },
    puuMissing: (n) => `Vanlige ord uten oversettelse: ${n}`, puuTenNote: "Ti ord om gangen. Du kan slutte når som helst.", puuMachine: "Maskinelt forslag, kan være feil", puuWhatIs: (l) => `Hva er dette på ${l}?`, puuWrite: "Skriv oversettelsen", puuOwn: "Eller skriv din egen", puuComment: "Annet svar eller kommentar",
    puuIsRight: (l) => `Er oversettelsen riktig? (${l})`, puuNowIs: (l) => `Nå: ${l}`, puuRight: "Riktig", puuWrong: "Feil", puuWhatRight: "Hva ville være riktig?", puuBoth: "begge går an", puuNext: "Neste", puuThanks: "Takk for hjelpen!", puuNoAns: "Ingen svar denne gangen", puuAllDone: "Alt er gjennomgått",
    puuSkipNote: "Ord du hoppet over, kan komme igjen senere.", puuAgain: "Flere ord", puuStop: (n) => `Send kontrollerte (${n})`, puuSend: "Send", puuReview: "Se over og send", puuReviewNote: (n) => (n === 1 ? "Dette svaret blir sendt. Fjern det hvis det ble feil; et fjernet ord blir ikke spurt om igjen." : `Disse ${n} svarene blir sendt. Fjern dem som ble feil; et fjernet ord blir ikke spurt om igjen.`), puuRemove: "Fjern", puuRestore: "Angre", puuRemoved: "Fjernet fra sendingen", puuSendN: (n) => `Send (${n})`,
    puuSkip: "Hopp over", puuPrev: "Forrige ord", puuDoneBtn: "Ferdig", puuPos: (i, n) => `ord ${i} av ${n}`, puuInputLabel: (w) => `Svar for ordet ${w}`, puuAccepted: "fra forslagene", puuWaiting: (n) => `${n} svar venter på å bli sendt`,
    puuSendNote: "Du ser meldingen før den sendes. Svarene finnes bare på denne enheten til du sender dem.", puuSendNone: "Ingenting å sende", puuMailSubject: (n) => `Sátni FST: hjelp med oversettelser (${n})`, puuMailHead: "Svar om oversettelser i ordboka:", puuMorePart: "Meldingen var lang, så den ble delt: send denne og trykk deretter Send på nytt.",
    puuCloseWarn: (n) => `${n} svar venter på å bli sendt. ${n === 1 ? "Det" : "De"} finnes bare på denne enheten.`,
    puuCredit: "Hyppighet og eksempelsetninger: SIKOR-korpuset (UiT Norges arktiske universitet og Sametinget i Norge, CC BY 3.0).", puuHowTitle: "Tips",
    puuHow: `<li>Skriv grunnformen: verb i infinitiv (<i>tilpasse seg</i>), substantiv i entall (<i>jordrett</i>).</li><li>Skill flere betydninger med komma.</li><li>Svar bare hvis du er sikker. Ellers trykker du <b>Hopp over</b>.</li><li>Ikke bruk maskinoversettelse. Svarene kontrolleres før de legges inn i ordboka.</li>`,
    puuCopied: (a) => `Meldingen er kopiert. Lim den inn i en e-post til ${a}.`,
    mailSendTitle: "Send meldingen", mailSendBody: "Send meldingen med e-postprogrammet ditt, eller hvis du bruker nettpost (for eksempel Gmail i nettleseren) eller programmet ikke åpner seg, kopier den slik:", mailSendApp: "Send med e-postprogram",
    mailSteps: (a) => `<li>Trykk <b>Kopier meldingen</b>.</li><li>Åpne e-posten og skriv <b>${a}</b> som mottaker (eller trykk Kopier adressen).</li><li>Lim inn meldingen (Ctrl+V eller langt trykk → Lim inn) og send.</li>`,
    mailCopyAddr: "Kopier adressen", mailAddrCopied: "Adressen er kopiert",
    pairBadge: "ordpar · BETA", pairNote: "BETA: satt sammen av ordene, ikke fra ordboka. Søk på ett ord om gangen for sikrest resultat; sjekk ordenes egne kort.", pairWords: "Ordene", pairAlts: "Andre betydninger", pairSwap: (n) => `bytt (${n} betydninger) ›`,
    pairFix: (x, q) => `Mente du <b lang="se">${x}</b>? Oversettelsen er laget av denne formen (søkt: <span lang="se">${q}</span>).`, pairOne: (b) => `Også med ett ord: ${b}`, pairLause: "Oversett i Lause ›",
    expPair: "Ordpar i søket", expPairDesc: "Søk med to eller tre ord setter sammen en oversettelse av ordene når ordboka ikke har den (mu namma = navnet mitt).",
    expPairInfo: `<p>Når du søker på to eller tre ord (<i>mu namma</i>, <i>stuorra viessu</i>) og ordboka ikke har dem sammen, setter appen sammen en oversettelse av ordene, slik Lause gjør: <i>≈ navnet mitt</i>. Hvert ord vises som en egen brikke som fører til ordets eget kort.</p><p>Oversettelsen er maskinlaget og merket med ≈. Ser en form feil ut (<i>mun namma</i>), foreslår appen riktig form (<i>mu namma</i>) bare når den er sikker.</p>`,
    noMailTitle: "Fant ingen e-postapp", noMailBody: "Fant ingen e-postapp på telefonen. Du kan kopiere meldingen og sende den på en annen måte til satni@somby.fi.", noMailCopy: "Kopier meldingen", noMailCopied: "Meldingen er kopiert", noMailTo: "Til", noMailSubject: "Emne",
    tabTable: "Bøying", tabRaw: "Alle former",
    tabMeanings: "Betydninger",
    tabFamily: "Ordfamilie", famBase: "Grunnord", famParts: "Ledd", famDerived: "Avledninger", famCompounds: "Sammensatte ord",
    famSiblings: (b) => `Andre avledninger av ${b}`, famShowAll: (n) => `Vis alle (${n})`, derFrom: "av", famPartsLine: "sammensatt:",
    famNote: "Bare ordbokord som GiellaLTs analysator knytter sammen som avledning eller sammensetning.",
    noHits: (q) => `Ingen treff for «${q}»`,
    wildTooShort: (n) => `Jokersøk (* eller ?) trenger minst ${n} bokstaver: á?bmogis, *ortnega.`, noHitsHint: "Prøv en annen skrivemåte, grunnformen eller en oversettelse. Skriv ? for en uklar bokstav og * for flere: á?bmogis, *ortnega.",
    noTranslation: "(ingen oversettelse)",
    noTranslationIn: { fin: "(ingen finsk oversettelse)", nob: "(ingen norsk oversettelse)", eng: "(ingen engelsk oversettelse)",
                       smn: "(ingen enaresamisk oversettelse)", smj: "(ingen lulesamisk oversettelse)",
                       sma: "(ingen sørsamisk oversettelse)" },
    morePrefix: (n, q) => (n === 1 ? `+1 annet ord som begynner med «${q}»` : `+${n} andre ord som begynner med «${q}»`), fewerPrefix: "Vis færre",
    moreMeanings: (n) => `+${n} ${n === 1 ? "betydning" : "betydninger"}`, otherLangs: "andre språk",
    searchedForm: (q, tags) => `Søkt form ${q}: ${tags}`,
    helpBtn: "Hjelp for denne siden", helpClose: "Trykk hvor som helst eller Tilbake for å lukke.", helpNext: "Neste", helpPrev: "Forrige", helpDone: "Ferdig", helpCloseBtn: "Lukk guiden", helpTapTip: "Du kan også trykke på et element på siden. Trykk et annet sted for å lukke.",
    ocrGuide: "Hjelp: slik virker Bilde",
    helpNayta: "Vis delene på siden", helpNimi: {"lause": {"dir": "Retning", "input": "Skriv en setning", "result": "Oversettelsen", "speak": "Lytt", "copy": "Kopier", "chips": "Ordene i setningen", "smeui": "Oversettelsen og ordene"}, "ocr": {"dir": "Språk", "gallery": "Velg bilde", "camera": "Ta bilde", "photo": "Trykk på et ord", "trans": "Oversettelser oppå bildet", "pick": "Hent setning", "selfsel": "Velg selv", "more": "Mer"}, "word": {"lemma": "Ordet", "px": "Eiendomssuffikser", "cmp": "Komparativ og superlativ i kasus", "speak": "Lytt", "fav": "Favoritt", "addlist": "Legg til i liste", "share": "Del ordet", "report": "Meld fra om feil", "forms": "Hovedformer", "trans": "Oversettelse", "more": "Mer ›", "extra": "Andre språk", "fam": "Ordfamilie", "tabs": "Faner"}},
    help: { lause: { title: "Setning", items: {
      dir: "Retning: oversett til eller fra nordsamisk.",
      input: "Skriv en kort hverdagssetning. Oversettelsen oppdateres mens du skriver; × tømmer feltet.",
      result: "Oversettelsen. Den er satt sammen av ordbokas ord og er veiledende: få en viktig tekst sjekket av en som snakker samisk.",
      speak: "Hør setningen på samisk (krever nettforbindelse).",
      copy: "Kopier oversettelsen.",
      chips: "Ordene i setningen. Trykk på et ord for å se hvordan det ble tolket, eller for å bytte det.",
      smeui: "Oversettelsen og ordene i setningen. Trykk på et ord for å se betydningene, bytte oversettelsen eller åpne ordkortet.",
    } }, ocr: { title: "Bilde", items: {
      dir: "Språk: til venstre språket i bildet, til høyre språket ordene oversettes til. Trykk for å bytte.",
      gallery: "Velg et bilde fra telefonen, eller del det fra en annen app: Del → Sátni FST. Bildet leses på enheten og sendes ikke noe sted.",
      camera: "Ta bilde av en tekst. Et rett, skarpt og godt opplyst bilde leses best.",
      photo: "Trykk på et ord i bildet: du ser oversettelsen og kan lytte til, kopiere eller lagre ordet. Zoom med to fingre.",
      trans: "Oversettelser oppå bildet: hold inne for å se dem et øyeblikk, eller trykk, så blir de stående.",
      pick: "Hent setning: trykk på det første og det siste ordet i setningen, så oversetter appen hele setningen.",
      selfsel: "Velg selv: velg med fingeren akkurat de ordene du vil oversette sammen.",
      more: "Mer: snu bildet riktig vei, hvordan ordene merkes, og språk.",
    } }, word: { title: "Ordkortet", items: {
      lemma: "Ordet. Trykk på det for å kopiere det til utklippstavlen.",
      px: "Eiendomssuffikser: åpne og velg person (mun, don, son …), så viser tabellen formene med eiendomssuffiks (eadnán = mora mi). En søkt form med eiendomssuffiks åpner delen og markeres.",
      cmp: "Komparativ og superlativ i kasus: alle kasus (buorebus = i en bedre).",
      speak: "Lytt til ordet. Lyden kommer fra Divvuns samiske talesyntese; stemmen (Biret, Máhtte eller Sunná) kan byttes i Innstillinger. Noen ord er lagret i appen og spilles uten nett.",
      fav: "Legg ordet til favoritter. Favoritter og søkehistorikk finner du i Mer-menyen, og ★ Favoritter vises også som en egen liste i Ordlister, øving og spill.",
      addlist: "Legg ordet til i en egen liste (eller lag en ny). Egne lister kan øves på, spilles og deles.",
      share: "Del ordet: lenken åpner samme ordkort i appen eller nettleseren.",
      report: "Meld fra om feil eller manglende oversettelse. Appen lager en e-post; ingenting sendes uten deg.",
      forms: "Hovedformer: substantiv i grunnform og genitiv, adjektiv også attributiv form, verb infinitiv og 1. person entall. Stadievekslingens konsonanter: sterkt stadium grønt, svakt oransje. Lenken åpner forklaringen.",
      trans: "Oversettelse. Ordets viktigste betydninger, adskilt med komma, så mange som får plass i boksen. Hvis du søkte på en bøyd form, vises omtrentlig oversettelse og grammatikk i samme boks.",
      more: "Mer ›: åpner fanen Betydninger med alle betydninger nummerert og eksempelsetninger.",
      extra: "Andre språk du har valgt i Innstillinger. «maskin» betyr maskinoversettelse; trykk for å se kildene.",
      fam: "Ordfamilie: ord avledet av dette ordet og sammensatte ord der det inngår.",
      tabs: "Faner: Bøying (alle former i tabell, trykk på en form for å høre den), Stadium (forklaring av stadievekslingen), Betydninger, Familie og Alle former." } } },
    searchedFormShort: "søkt form", allegroForm: "kort talemålsform", allegroShort: "talem.", formOf: (b, d) => `${d} av ${b}`, openWord: (b, g) => `Åpne ${b}${g ? " · " + g : ""} ›`, otherMeanings: "Andre betydninger", moreBtn: "Mer ›", pxTitle: "Eiendomssuffikser", rawPlain: "Bøyningsformer", formsCount: (n) => `${n.toLocaleString("nb-NO")} ${n === 1 ? "form" : "former"}`, pxOffer: "Søk også i former med eiendomssuffiks (laster ned 33 MB)", pxLoading: "Laster ned former med eiendomssuffiks…", pxLoadFailed: "Kunne ikke laste ned former med eiendomssuffiks", pxHint: "Former med eiendomssuffiks: velg person (eadnán = mora mi, eadnát = mora di).", pxPositive: "positiv", pxGerTitle: "Gerundium med eiendomssuffiks", pxGerHint: "Mens jeg gjør …: barggadettiinan = mens jeg arbeider.", cmpCasesTitle: "Komparativ og superlativ i kasus", copyWord: "Kopier ordet",
    tagWords: { Sg: "entall", Du: "dualis", Pl: "flertall", Nom: "nominativ", Gen: "genitiv", Acc: "akkusativ", Ill: "illativ", Loc: "lokativ",
      Com: "komitativ", Ess: "essiv", Attr: "attributiv form", Inf: "infinitiv", Prs: "presens", Prt: "preteritum", Cond: "kondisjonalis",
      Pot: "potensialis", Imprt: "imperativ", ConNeg: "nektingsform", PrfPrc: "perfektum partisipp", PrsPrc: "presens partisipp", Ger: "gerundium",
      Actio: "aktio", VGen: "verbgenitiv", VAbess: "verbabessiv", Sup: "supinum", Comp: "komparativ", Superl: "superlativ", Pss: "passiv", Geahtes: "-keahtes-adjektiv (u-, uten å)",
      person: (n, p) => `${p}. person ${{ Sg: "entall", Du: "dualis", Pl: "flertall" }[n]}`,
      px: (p) => `eiendomssuffiks: ${{ Sg1: "min", Sg2: "din", Sg3: "hans/hennes", Du1: "vår (to)", Du2: "deres (to)", Du3: "deres (to)", Pl1: "vår", Pl2: "deres", Pl3: "deres" }[p]}` },
    cliticInfo: (q, stem, parts) => `${q} = ${stem} + ${parts}`,
    finCliticInfo: (q, stem, c, sme) => `${q} = ${stem} + -${c} (på samisk ${sme})`,
    didYouMean: "Mente du:", greetTr: ["God morgen!", "God dag!", "God kveld!", "God natt!"], todayIs: (d) => `I dag er det ${d}.`, searchedFor: "Viser treff for:",
    cliticChips: "Spørre- og fokuspartikler", cliticNone: "uten partikkel", cliticPick: "Velg en partikkel for å se formene med den.", cliticSearched: (q, stem, c) => `Søket ditt ${q} = ${stem} + -${c}`, cliticGoOrder: "i spørsmål kommer verbet først", cliticHanOrder: "partikkelen festes til det første ordet i setningen (inhan mun mana eller munhan in mana)",
    cliticMeaning: { go: "spørrepartikkel", ge: "også, i nektende setning: heller, engang", nai: "også (vestlig dialekt, i bekreftende setning; i nektende setning -ge)",
                     son: "i spørsmål: mon tro", han: "vel, jo" },
    formIn: (q, forms, lang) => `<b>${q}</b> ≈ ${forms} <span class="muted small">(${lang === "fin" ? "på finsk" : "på norsk"}, omtrent)</span>`,
    viaForm: (q, base, sme, tag, wait) => `<b>${q}</b> = ${base}` + (sme ? ` ≈ <b>${sme}</b> <span class="muted small">(${tag}, omtrent)</span>` : ` <span class="muted small">${wait ? "(grunnform)" : "(grunnform: fant ikke tilsvarende samisk form)"}</span>`),
    gradation: "Stadieveksling", noGradation: "ingen synlig stadieveksling",
    gradeStrong: "sterkt stadium", gradeWeak: "svakt stadium", tenses: "Tider og modi", gradClusters: "Konsonanter", gradGrades: "Stadier", gradGroup: "Stadievekslingsgruppe",
    nomClass: "Nominalklasse", verbClass: "Verbklasse",
    verbClassNames: { I: "I · likestavelses", II: "II · ulikestavelses", III: "III · kontrahert" },
    nomClassNames: { I: "I · likestavelses", II: "II · ulikestavelses", III: "III · kontrahert" },
    nomClassRules: { I: "<b class=\"gd\">Sterkt:</b> ent. nominativ, ent. illativ, essiv · <b class=\"hd\">Svakt:</b> andre former",
                     II: "<b class=\"hd\">Svakt:</b> ent. nominativ, essiv · <b class=\"gd\">Sterkt:</b> andre former",
                     III: "<b class=\"hd\">Svakt:</b> ent. nominativ, essiv · <b class=\"gd\">Sterkt:</b> andre former" },
    gradeLegend: `Stadium: <b class="gd">GD</b> sterkt stadium &nbsp;&nbsp; <b class="hd">HD</b> svakt stadium`,
    noForms: "FST-generatoren ga ingen bøyingsformer for dette ordet.",
    tapHint: "Trykk på en form: lytt eller kopier.",
    noMeanings: "Ingen opplysninger om betydning.", noExampleTranslation: "(ingen oversettelse i kilden)",
    usedIn: (place, code) => `brukt ${place} (${code})`,
    dialEast: "ø", dialWest: "v", dialCompare: "jf.", dialLegend: "ø = østlig, v = vestlig", spellingVariant: "Også:",
    geo: { N: "i Norge", S: "i Finland", R: "i Sverige" },
    ttsFailed: (msg) => `Kunne ikke hente uttalen: ${msg}.`,
    ttsTapAgain: "Lyden er klar – trykk igjen for å lytte.",
    ttsOffline: "fikk ikke kontakt med taletjenesten. Første avspilling krever nettilkobling",
    ttsSlow: "taletjenesten svarte ikke innen 15 sekunder. Prøv igjen",
    ttsStatus: (status) => `taletjenesten svarte ${status}`,
    indicative: "Indikativ", present: "presens", preterite: "preteritum", conditional: "Kondisjonalis",
    potential: "Potensialis", imperative: "Imperativ", nonFinite: "Infinitte former",
    affirmative: "Bekreftende", negative: "Nektende", baseForm: "Grunnform", uninflected: "Ubøyelig", indeclPlural: "Flertall (mange)",
    caseCol: "Kasus", formCol: "Form", singular: "entall", plural: "flertall",
    comparison: "Gradbøying", predicative: "predikativ", attributive: "attributiv",
    comparative: "Komparativ", superlative: "Superlativ",
    nonFiniteRows: ["Infinitiv", "Perfektum partisipp", "Presens partisipp", "Gerundium", "Verbgenitiv",
                    "Verbabessiv", "Supinum", "Aktio (Nom)", "Aktio (Loc)", "Aktio (Com)", "Aktio (Ess)"],
    pos: {
      V: "Verb", N: "Substantiv", A: "Adjektiv", ADV: "Adverb", PRON: "Pronomen", NUM: "Tallord",
      CC: "Sideordningskonjunksjon", CS: "Subjunksjon", PCLE: "Partikkel", INTERJ: "Interjeksjon",
      PO: "Postposisjon", PR: "Preposisjon", CMP: "Forledd i sammensetning", MWE: "Flerordsuttrykk",
      PHRASE: "Frase", ABBR: "Forkortelse",
    },
    subtype: {
      Prop: "Egennavn", NomAg: "Agentiv", Pers: "Personlig pronomen", Dem: "Demonstrativt pronomen",
      Indef: "Ubestemt pronomen", Interr: "Spørrepronomen", Refl: "Refleksivt pronomen",
      Rel: "Relativt pronomen", Ord: "Ordenstall", Coll: "Kollektiv",
    },
    elsewhere: "Ordet andre steder",
    gtTitle: "Ordet i Giellateknos ordbok Neahttadigisánit (oversettelser, ordhistorie, eksempler fra tekster)", satniTitle: "Ordet i ordbøkene på sátni.org",
    langName: { sme: "nordsamisk", deu: "tysk", swe: "svensk", est: "estisk", fin: "finsk", nob: "norsk", eng: "engelsk", smn: "enaresamisk", smj: "lulesamisk", sma: "sørsamisk", sms: "skoltesamisk", spa: "spansk" },
    relatedSami: "Beslektede ord i andre samiske språk", relatedNote: "Samme opphav, betydningen kan avvike. Kilde: Álgu (Kotus, Institute for the Languages of Finland).",
    placeName: "Stedsnavn", placeSource: "© Kartverket",
    placeTypes: { by: "by", tettsted: "tettsted", tettbebyggelse: "tettsted", bygdelagBygd: "bygd", grend: "grend", kommune: "kommune",
      fjell: "fjell", vann: "vann", tjern: "tjern", elv: "elv", bekk: "bekk", fjord: "fjord", "øy": "øy", "øyISjø": "øy",
      dal: "dal", nesISjø: "nes", nes: "nes", vikISjø: "vik", vik: "vik", "ås": "ås", gard: "gard", bruk: "bruk",
      haug: "haug", myr: "myr", li: "li", foss: "foss", sund: "sund", sundISjø: "sund", "halvøy": "halvøy", fylke: "fylke" },
    inLists: "I ordlistene:", inListsSource: "Kontrollert oversettelse fra Sátnis ferdige ordlister", alsoFin: "Også:", alsoFinSource: "Oppslagsord i den finsk–samiske ordboka som har dette ordet som oversettelse",
    langIn: { deu: "På tysk", swe: "På svensk", est: "På estisk", fin: "På finsk", nob: "På norsk", eng: "På engelsk", smn: "På enaresamisk", sms: "På skoltesamisk", smj: "På lulesamisk", sma: "På sørsamisk", spa: "På spansk" },
    // Oversettelse av den finske teksten som er avtalt med Divvun (2026-10-29)
    aboutWeb: (v) => (v ? `Versjon ${v} (nett)` : "Nettversjon"), aboutDesktop: (v) => `Versjon ${v} (skrivebord)`,
    aboutAndroid: (v) => `Versjon ${v} (Android)`,
    home: "Til startsiden", madeBy: "Laget av", openLinkMenu: "Åpne lenke", guideMenu: "Veiledning", guideMenuTitle: "Brukerveiledning", sendFeedback: "Send tilbakemelding", feedbackIntro: "Feil, manglende ord, rettelser av oversettelser og ideer er velkomne.", feedbackOpenMail: "Åpne e-post", feedbackGithub: "Meld fra på GitHub", feedbackSubject: "Tilbakemelding om Sátni FST", support: "Bidra og støtt",
    aboutBody: `<p class="about-tagline">Nordsamisk bøyingsverktøy og ordbok basert på åpen kildekode.</p>
      <h3>Laget av</h3>
      <p><strong>Juha Somby</strong><br>
         <a href="mailto:satni@somby.fi">satni@somby.fi</a> ·
         <a href="https://github.com/sombyduodji/satni-fst" target="_blank" rel="noopener">GitHub</a></p>
      <h3>Sátni FST i media</h3>
      <div class="media-card"><span class="media-src"><span>Anarâš aavis</span><span aria-hidden="true">·</span><span>4.12.2026</span><span aria-hidden="true">·</span><span>Valtteri Valkeapolku</span></span>
        <b lang="smn">Kielâoppâm tuárjum digitaallij pargopiergâsijguin – Magareh muulsâiävtuh anarâškielâ uáppest láá?</b><a href="https://www.anarasaavis.fi/2026/12/04/kielaoppam-tuarjum-digitaallij-pargopiergasijguin-magareh-muulsaiavtuh-anaraskiela-uappest-laa/" target="_blank" rel="noopener">Les saken ↗</a></div>
      <h3>Språkdata og språkteknologi</h3>
      <p>Ordbøkene er åpne ordbøker fra GiellaLT-fellesskapet (CC BY 4.0), som vedlikeholdes av Giellatekno og Divvun
         (UiT Norges arktiske universitet). Blant forfatterne er Nils Jernsletten (nordsamisk–norsk og deler av
         nordsamisk–finsk), Institutt for de nasjonale språkene i Finland, Kotus (finsk–nordsamisk og nordsamisk–finsk),
         Marja-Liisa Olthuis og Taarna Valtonen (enaresamisk–finsk), Ángel Díaz de Rada og Kjell Kemi
         (nordsamisk–spansk), AKU og Kone-stiftelsen (skoltesamisk) og medlemmer av språksamfunnene.</p>
      <p>Bøyingsformene er laget med GiellaLTs åpne språkmodeller (nordsamisk lang-sme, finsk lang-fin,
         enaresamisk lang-smn og skoltesamisk lang-sms), norsk bøying med Norsk ordbank (Språkbanken).</p>
      <p>Uttale: talesyntese fra Divvun og Giellatekno (UiT Norges arktiske universitet), stemmene Biret,
         Máhtte og Sunná. Lyden hentes fra tjenesten api-giellalt.uit.no på samme måte som på nettstedet sátni.org.
         Den finske stemmen i ordlistene og lytteøvelsen: Chatterbox Finnish (Finnish-NLP, MIT), med stemmen fra
         Harri Tapani Ylilammis LibriVox-opplesning (public domain). Finsk, norsk og engelsk ordlyd for egne lister
         lastes ned bare når du ber om det (listens tannhjul → Last ned lyd) fra sombyduodji.github.io (GitHub Pages).
         I appene lastes de finske, norske og engelske lydene til ordlistene og øvelsene ned fra samme adresse, bare når du trykker på nedlastingsknappen.</p>
      <h3>Tilbakemelding</h3>
      <p>Hvis du finner et problem, ta kontakt på e-post <a href="mailto:satni@somby.fi">satni@somby.fi</a>
         eller meld det på GitHub: <a href="https://github.com/sombyduodji/satni-fst/issues" target="_blank" rel="noopener">github.com/sombyduodji/satni-fst/issues</a>.
         Tilbakemeldinger og forslag tas gjerne imot på e-post.</p>
      <details><summary>Kilder, lisenser og personvern</summary>
      <p>Lisenser: ordbøkene © GiellaLT (CC BY 4.0, slått sammen og utvidet med bøyingsformer),
         bøying GiellaLT lang-sme (GPL-3.0), bøying av oversettelsene GiellaLT lang-fin (GPL-3.0) og Norsk ordbank
         (Språkbanken / Nasjonalbiblioteket, CC BY 4.0), skoltesamisk (eksperimentelt) GiellaLT dict-sms-mul, dict-fin-sms og
         dict-nob-sms (CC BY 4.0 / 3.0), norske forslag (eksperimentelt) GiellaLT dict-fin-nob, dict-swe-nob, dict-nob-sma og dict-nob-smj og Lexin svensk–finsk (CC BY 4.0) og Apertium apertium-sme-nob (GPL-2.0-or-later), finske forslag (eksperimentelt) GiellaLT dict-smn-sme, dict-smn-fin og dict-fin-smn (CC BY 4.0), spanske oversettelser GiellaLT dict-sme-spa og dict-spa-sme (Ángel, CC BY 4.0), en del av de engelske oversettelsene Wiktionary (CC BY-SA 4.0, kaikki.org) og Google SMOL (CC BY 4.0; ikke kontrollert av en samiskspråklig), maskinoversettelser og -forslag (eksperimentelt; engelsk, finsk, spansk, tysk, svensk, estisk) smi-mt med TartuNLP Smugri-modellen (CC BY 4.0; grunnmodell NLLB-200, CC BY-NC 4.0), Helsinki-NLP opus-mt (Apache-2.0; opus-mt-en-de CC BY 4.0), FinnWordNet (CC BY 3.0), den spanske wordneten MCR 3.0 (CC BY 3.0), den tyske wordneten OdeNet (CC BY-SA 4.0) og CILI (CC BY 4.0), Wiktionary og WikDict (CC BY-SA), GiellaLT-ordbøker (CC BY), Lexin svensk–finsk (CC BY 4.0), GiellaLT dict-est-nob (CC BY 4.0) og Apertium apertium-fin-eng, apertium-swe-nor og apertium-sme-est (GPL-3.0), svenske og estiske ord laget av mennesker: NorthEuraLex 0.9 (Dellert mfl. 2020, CC BY-SA 4.0) og Wikidata (CC0), en del finske, engelske og svenske ord og nye oppslagsord YSO og Lapponica (Finlands nasjonalbibliotek, Finto) og LAJISTO (FinBIF) (CC BY 4.0; utvalgt og endret, ikke kontrollert av en samiskspråklig), finske stedsnavn Maanmittauslaitos’ stedsnavn 9/2026 (CC BY 4.0), sql.js (MIT). Eksperimentell tekstgjenkjenning i
         Android-appen: Google ML Kit (Googles vilkår). Bildet behandles på telefonen og forlater ikke enheten,
         og ML Kits sending av bruksstatistikk til Google er slått av. Annen lesing av ukjente samiske ord: Tesseract
         (Apache-2.0) og Nasjonalbibliotekets samiske modell (Nasjonalbiblioteket, CC BY 4.0; Enstad mfl. 2025). Bøyingsformer for enaresamisk og
         skoltesamisk i bilder: GiellaLT lang-smn og lang-sms (GPL-3.0). Finske og norske ordpar i setningsvisningen
         for bilder: Leipzig Corpora Collection (Wortschatz Leipzig, CC BY; bare antall ordpar og ord, ingen setninger). Beslektede ord i andre samiske språk: Álgu (Kotus, Institute for the Languages of Finland, CC BY 4.0). Stedsnavn: Kartverket Stedsnavn (© Kartverket, CC BY 4.0) og finske Lantmäteriverkets Paikannimet 9/2026 (© Maanmittauslaitos, CC BY 4.0). Kartgrunnlag: Kartverket N250 Kartdata (© Kartverket, CC BY 4.0) og finske Lantmäteriverkets Yleiskartta 1:250 000, 2025 (© Maanmittauslaitos, CC BY 4.0), forenklet, og Natural Earth; plassering av steder i Sverige og severdigheter: Wikidata (CC0); tradisjonelle steder: Museovirasto, RKY (CC BY 4.0) og Riksantikvaren (NLOD 2.0), et utvalg. Korpusfrekvenser: SIKOR (UiT, CC BY 3.0). Sátni FST er fri programvare (GPL-3.0).
         Stadievekslingsgrupper: Oahpa (Giellatekno). Alle kilder, lisenser og endringer: Lisenser-knappen nedenfor.
         Kildekode: <a href="https://github.com/sombyduodji/satni-fst" target="_blank" rel="noopener">github.com/sombyduodji/satni-fst</a>.</p>
      <p><b>Androids nettleserkomponent:</b> appen viser sidene sine med Androids WebView-komponent. Når appen åpnes, kan WebView starte Google Play-tjenestenes Safe Browsing-tjeneste på telefonen. I appen er Safe Browsing og WebViews bruksstatistikk slått av, og appen sender ikke noe til Google; i tester gikk det ingen nettverkstrafikk fra dette.</p>
      <p>Hele personvernerklæringen: <a href="https://satni.somby.fi/privacy.html" target="_blank" rel="noopener">satni.somby.fi/privacy.html</a>.</p>
      </details>`,
    close: "Lukk", licenses: "Lisenser", licensesTitle: "Lisenser og opphavsrett",
  },
};

// Englanti (2026-11-21, kokeellinen kolmas käyttöliittymän kieli). Samat avaimet kuin fi ja nb.
// Kuunteluharjoitus (suomenkielinen ääni) ja lausekääntäjä (suomi -> saame) eivät ole englanniksi käytössä.
UI_TEXTS.en = {
  title: "Sátni FST – North Sámi dictionary and inflector",
  brandSub: "Open North Sámi dictionary and inflection generator",
  uiLanguage: "User interface language", language: "Language",
  sidebar: "History and favourites",
  theme: "Theme", themeAuto: "Automatic", themeLight: "Light", themeDark: "Dark",
  about: "About",
  searchPlaceholder: "Search in Sámi, by translation or by inflected form",
  searchPlaceholderMid: "Search in Sámi or English", searchPlaceholderShort: "Search",
  search: "Search",
  ocrTitle: "Find words in a photo", ocrCamera: "📷 Take a photo", ocrGallery: "🖼️ Choose a photo",
  ocrShootSub: "of a book, a sign or a newspaper", ocrGallerySub: "from the photos on the device", ocrTipTr: "Show translation", ocrTipTrSub: "on top of the words in the photo", ocrTipPick: "Pick sentence", ocrTipPickSub: "read and translate it as a whole", ocrTipSafe: "The photo stays on the device", ocrTipSafeSub: "the text is read on the phone", ocrReading: "Reading the photo…", ocrTrShort: "Translate", ocrRotSect: "Rotate the photo", ocrLangSect: "Language of the photo and of the translation", ocrColorSect: "Marking colour", ocrWordCard: "Word card", ocrWordCardSub: "all forms", ocrSaveList: "Add to list", ocrSaveListSub: "your own words", ocrColors: ["red", "yellow", "blue", "green"],
  ocrWorking: "Recognising text…", ocrFinding: "Looking up words…", ocrSecond: "checking uncertain words…", ocrPaddle: "reading more closely…",
  ocrStepLoad: "Loading the dictionary…", ocrStepRead: "Text recognised", ocrStepMore: "Closer reading (continues in the background)", ocrTrBuilding: "Translating the words…", ocrTrTip: "Hold: the translation shows while you hold. Tap: it stays on.",
  ocrFound: (n) => `${n === 1 ? "1 word" : n + " words"} found · tap a word`,
  ocrSami: "Sámi", ocrUiLang: "English", ocrDirTitle: "Photo language and translation",
  ocrLangs: { sme: "North Sámi", smn: "Inari Sámi", sms: "Skolt Sámi", fin: "Finnish", nob: "Norwegian", eng: "English" }, ocrOffer: { smn: "The photo contains Inari Sámi. Turn on Inari Sámi?", sms: "The photo contains Skolt Sámi. Turn on Skolt Sámi?" }, ocrViaFinShort: "via Finnish, approximate", ocrFromLabel: "Photo language", sentPick: "Pick sentence", variantSpelling: "other spelling", variantCmp: "first part of a compound", sentPickHint: "Tap the first word of the sentence (or the same word twice: the whole sentence)", sentPickEnd: "Now tap the last word of the sentence", sentTitle: "Sentence from photo", sentWords: "Words from the photo · tap to change", sentCopy: "Copy", sentMoreOpts: (n) => `${n} more ${n === 1 ? "meaning" : "meanings"}: tap`, sentCopied: "Copied", sentGist: "Put together word by word, a rough guide.", sentUnknown: "unrecognised", sentCmpHint: "Compound put together from its parts; tap the word to see the parts", sentName: "name", sentInPhoto: "In the photo:", sentWhat: "Which word is it?", sentKeep: "Leave untranslated", sentDone: "Done", sentMeaning: "meaning", sentEditWord: "Edit", sentOpen: "Dictionary", sentTapWord: "Tap a word in the sentence", sentSplit: "Split", sentSplitShort: "compound parts yourself", sentSplitHint: "Tap between the letters where the word splits", ocrLangsTitle: "Photo languages", ocrTargetsTitle: "Translation languages", ocrLangsNote: "The Inari and Skolt Sámi word lists are loaded only when the language is selected.", ocrHint: { fin: "The text looks like Finnish. The words of a Finnish photo are translated into Sámi when the app language is Finnish.", nob: "The text looks like Norwegian. The words of a Norwegian photo are translated into Sámi when the app language is Norwegian.", smn: "The photo may contain Inari Sámi. You can make it a photo language in the settings.", sms: "The photo may contain Skolt Sámi. You can make it a photo language in the settings." }, ocrHintSettings: "Settings", ocrSwap: "Swap direction", ocrViaSmeShort: "via North Sámi, approximate", ocrSmnOffer: "The photo contains Inari Sámi. Turn on Inari Sámi?", ocrNotNow: "Not now", ocrEnable: "Turn on", ocrSkolt: "the photo seems to contain Skolt Sámi, which photo search does not support yet", ocrToLabel: "Translation", ocrViaSme: "Norwegian via North Sámi, approximate",
  ocrStyle: "Marking style and colour", ocrFrame: "Frame", ocrUnderline: "Underline",
  ocrNoText: "No text was found in the photo. Try taking the photo closer and straight on.",
  ocrNoWords: "Text was found, but no dictionary words.",
  ocrDirSwitched: "direction swapped", ocrAlso: "or", ocrUnknown: "not found", ocrNearest: "not found, nearest:", ocrParts: "not found, compound parts:", ocrNearestOrParts: "not found, nearest or parts:", ocrEdit: "Edit search", ocrRotateLeft: "Rotate photo left", ocrRotateRight: "Rotate photo right",
  ocrMore: "Photo settings", ocrGalleryShort: "Choose photo", ocrShoot: "Take photo", ocrMarkSect: "Word marking",
  ocrRotL: "Left", ocrRotR: "Right", ocrBaseForm: "base form", ocrMeant: "Did you mean?",
  ocrNoMatch: "Not found in the dictionary as it is.", ocrTypeSelf: "Type the word yourself", ocrSplitSelf: "Split it yourself",
  ocrFix: "Fix", ocrSave: "Save", ocrReportShort: "Report", ocrBackToSugs: "Back to suggestions", sentSelectShort: "Choose words", sentSelect: "Choose words yourself", selHint: "Paint the words with a finger or draw a circle around them · two fingers move the photo", selCount: (n) => `${n} ${n === 1 ? "word" : "words"} selected`, ocrTargetAdded: (n) => `${n} added to translation languages`, ocrSourceAdded: (n) => `${n} added to photo languages`, ocrNoSugs: "No suggestions.",
  experimental: "Experimental translations", experimentalOn: "On", experimentalOff: "Off",
  experimentalHint: "Machine translations and suggestions for words that have no translation in the dictionaries. They are still being developed and may contain mistakes. Feedback helps!",
  lauseTitle: "Sentence translator", lauseShort: "Sentence", ocrShort: "Photo", expLauseDesc: "A short English sentence into North Sámi, or North Sámi into English. Opened from the Sentence button.", lauseDirLabel: "Direction", lauseDirFi: "English → Sámi", lauseNbAlts: (n) => `+${n}`, lauseNbPick: (w) => `Sámi word for “${w}”:`, lauseDirSme: "Sámi → English", lauseHintSme: "Write a North Sámi sentence. Tap a word to see its meanings or correct it. The English is rough: many words have only machine-translated English.", lausePlaceholderSme: "Mun boađán ihttin.", lauseTry: "Try these", lauseApprox: "check", lauseSwap: (a, b) => `Swap direction: now ${a} → ${b}`, lauseCardAll: "all forms", lauseWordsSme: "Words · tap to change",
  expKg: "Grammar: inflection", expKgDesc: "Inflection by group in Grammar in Word lists", expKgInfo: `<p>Grammar in Word lists gets Inflection: the inflection groups of nouns, verbs, adjectives, pronouns and numerals with rules and examples. (The consonant gradation table is always in Grammar.) You can also try which group a word of your own belongs to.</p><p>The explanations have not yet been checked by a Sámi teacher, so they may contain mistakes. Feedback helps!</p>`,
  expLauseInfo: `<p>The bottom bar gets a <svg class="tip-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 5h16v10H9l-5 4z"/><path d="M8 10h6"/><path d="M12 7.5l2.5 2.5-2.5 2.5"/></svg> Sentence button that opens the sentence translator: write a short English sentence and the app builds a North Sámi sentence from the dictionary's words and inflected forms, or write a North Sámi sentence to get an English translation. The result is approximate: it suits short everyday sentences, not long or difficult ones.</p>`,
  lauseHint: "Write a short English sentence. Tap a word to change the Sámi word. The sentence is built from the dictionary's words and is a rough guide.",
  lauseGo: "Translate", lauseGoBusy: "Translating…", lauseGoBusyN: (p) => `Translating… ${p} %`, lauseCancelled: "Translation cancelled.", lauseStalled: "Translation stalled. Try again.", lauseGoNote: "Long text: tap to translate.", lausePlaceholder: "I live in Kautokeino.", lauseLimit: (n) => `At most ${n} characters at a time. The default limit is 300 characters, but it can be raised to 2,000 in Settings (Tools → Sentence translator).`, lauseMaxTitle: "Maximum text length", lauseBench: "Test the speed of this device", lauseBenchBusy: "Measuring…", lauseBenchResult: (x) => `Estimated translation time from Sámi on this device: ${x}.`, secondsShort: (n) => `${n} s`, lauseMaxChars: (n) => `${n} characters`, lauseMaxNote: "The default is 300 characters (about 40 words); 2,000 characters is about 250–300 words. Translating long Sámi text can take tens of seconds on a slow phone.", lauseUnknown: "unknown", lauseLooksSme: "The text looks like Sámi.", lauseSwitchSme: "Translate from Sámi", lauseLooksFi: "The text looks like English.", lauseSwitchFi: "Translate from English to Sámi", lauseDidYouMean: "did you mean",
  lauseSkip: "Skip word", lauseResult: "In Sámi (approximate, check the words)",
  lauseSearchWord: (w) => `Look up in the dictionary: ${w}`,
  lauseReading: "Reading", lauseSamiWord: "Sámi word", lauseForm: "Form", lauseSmeForm: "Sámi inflected form", lauseAuto: "automatic",
  lauseForm_place_Ade: "at a place (where?)", lauseForm_means_Ade: "by means of (with what?)", lauseForm_top_Ade: "on top of",
  lauseForm_place_Abl: "from a place (from where?)", lauseForm_top_Abl: "off",
  lauseForm_place_All: "to a place (where to?)", lauseForm_top_All: "onto",
  sanastot: "Word lists", sanastoTopics: (n) => `${n} ${n === 1 ? "topic" : "topics"}`, back: "Back", stop: "Stop", sanastoIntro: (n, w) => `${n} topics, ${w} words with pronunciation`, sanastoIntroSmn: (n, w) => `${n} topics, ${w} words in Inari Sámi (base forms, no pronunciation)`, sanastoGroup_perus: "Basic words", sanastoGroup_aika: "Time", sanastoGroup_ihmiset: "People", sanastoGroup_luonto: "Nature", sanastoGroup_arki: "Everyday", sanastoGroup_koti: "Home", sanastoGroup_juhlat: "Holidays", sanastoGroup_omat: "Your lists", setOmat: "Your lists", sanastoGroup_ruoka: "Food", sanastoGroup_lauseet: "Words for sentences", sanastoGroup_porot: "Reindeer and herding", sanastoGroup_perinteet: "Work and traditions", sanastoGroup_koulu: "School", sanastoGroup_sapmi: "Sápmi", sanastoHelp: "Tap a word: listen, copy or open the word card.", sanastoHelpSmn: "Tap a word to copy it.", sanastoCard: "Open word card", sanastoListenAll: "Listen to the dialogue", sanastoListenHint: "in Sámi", sanastoCardinal: "Cardinal number", sanastoCardinalEx: "one, two, three", sanastoOrdinal: "Ordinal number", sanastoOrdinalEx: "first, second",
  ttsStoreHead: "Saved pronunciations", ttsStoreInfo: (n, size, limit) => `${n} ${n === 1 ? "word" : "words"} · ${size} / ${limit}`, ttsNone: "No saved pronunciations", ttsLimit: "Maximum size", ttsStoreNote: "Words you listen to are saved on the device, so they also play at once without a network. When the limit is reached, the ones not heard for the longest time are removed.", ttsClear: "Clear saved pronunciations", ttsClearTitle: "Clear saved pronunciations?", ttsClearBody: "The words are fetched from the network again the next time you listen. Recordings for the word lists, practice and game, favourites and history are kept.", ttsCleared: "Saved pronunciations cleared",
  sanastoPlay: "Play", sanastoAgain: "Listen again",
  apuExNote: "The example sentences come from the dictionaries; some of the translations are new. If you spot a mistake, please report it.",
  harjClockTip: "In Sámi, minutes 20–40 are counted from the half hour: beal vihtta = 4:30 (literally “half five”), logi badjel beal vihtta = 4:40 (“ten past half five”).", harjClock: "Clock times", harjClockLv: "Clock times", harjClockLvs: ["o'clock", "half", "quarters", "every 5 min"],
  harjStartMix: (w, c) => (w ? `Start · ${w} ${w === 1 ? "card" : "cards"} + ${c} ${c === 1 ? "clock time" : "clock times"}` : `Start · ${c} ${c === 1 ? "clock time" : "clock times"}`), harjTimes: (n) => `${n} ${n === 1 ? "clock time" : "clock times"}`,
  harjOhje: {"lista": ["Choose lists", "Open a section, tap one or more lists and press Start."], "kuul": ["Listen and think", "You hear the word and think of the answer. Then you hear and see it. The practice goes on until you stop it."], "aset": ["Direction, times and order", "Change them in the practice settings, also in the middle of a practice."], "merkki": ["Difficult words again", "Turn on “Mark words for review” in the settings. The practice then has a bookmark, and the order “weak first” brings the marked words first."], "tauko": ["Pause and stop", "With the buttons of the practice you can pause, go to the next word or stop. You can continue from the same place later."], "jaa": ["Share the practice", "Choose lists and send the link: it opens the same practice."], "naytto": "Screen off"}, ssOhje: {"h": ["Practise", "With the button at the top of a list you can practise its words by listening."], "o": "Word lists", "r": [["Open a section and a list", "Tap a section to see its lists. Tap a list to open it."], ["Tap a word", "Listen, copy or open the word card."], ["Practise or play", "With the buttons at the top of a list you can practise its words by listening or play with them."], ["Own lists", "Make your own list in the section Own lists. You can also add words from a word card."]]}, sapmiOhje: {"o": "Map", "r": [["Move and zoom", "Drag the map with a finger, and zoom with two fingers or with the + and − buttons."], ["Tap a place", "You see its names in different languages, and for some places a short story."], ["Find a place", "Type the name in Sámi or another language in the search field."], ["Choose what the map shows", "With the layers button you choose which kinds of places are shown and how many names the map has."], ["Map game", "With the Play button you practise where the places are."]]},
    harjHead: "Practice", harjAset: { vaihda: "Swap", ennen: "before the answer", tauko: "Pause", jalkeen: "after the answer", vahemman: "shorter", enemman: "longer", seuraava: "next", awake: "stays on during practice", mark: "bookmark next to the word" }, harjTasta: "Continue here", harjJatka: "Continue", harjEka: "Choose lists and start.", harjValittu: (n) => `${n} selected`, harjBroken: "The practice could not be opened. Choose the topics again.", harjNoCards: "Your choices have no words in this language. Pick another topic.", harjHelpBtn: "Help", harjSetTitle: "Practice settings", harjSetDone: "Done", harjVerbPrs: "Verbs: present tense", harjVerbNeg: "Verbs: negative", harjVerbPrt: "Verbs: past tense", harjVerbPrtNeg: "Verbs: negative past", harjVerbImp: "Verbs: imperative", harjNumLabel: "Number", harjTopicLabel: "Topic", harjNums: ["singular", "dual", "plural"], harjLast: "Continue where you left off", harjParts: (x) => `${x}: parts`, harjAllParts: "all parts", harjPartsOf: (a, b) => `${a} of ${b} parts`, harjMore: (n) => ` and ${n} more`, harjPick: "Choose a topic", harjClear: "Remove", harjTitle: "Listening practice", harjTileSub: "A word in English, a moment to think, the answer in Sámi", harjHelp: "Hear a word, think of the answer, then hear and see the right one. Continues until you stop.", harjTopics: "Topics", harjRange: "Number range", harjAll: "Select all", harjNone: "Clear", harjStartN: (n) => `Start · ${n} ${n === 1 ? "card" : "cards"}`, harjHearFi: "in English", harjHearSme: "in Sámi", harjLists: "Lists", harjWords: (n) => `${n} ${n === 1 ? "card" : "cards"}`, harjDir: "Direction", harjDirFi: "English → Sámi", harjDirSme: "Sámi → English", harjThink: "Thinking time", harjOrder: "Order", harjShuffle: "shuffled", harjInOrder: "list order", harjWeakFirst: "weak first", harjWeakNote: "Weak first: words marked for review come first, then the rest. Mark a word with the bookmark button during practice.", harjSaved: "Review words", harjSavedN: (n) => `Review words (${n})`, harjPractiseThese: (n) => `Practise these · ${n}`, harjSavedNote: "Words marked for review with the bookmark. They come first with the weak-first order and in Review. Remove puts the word back in its normal turn.", harjSavedEmpty: "No words to review. Mark a word with the bookmark button when you don't know it. ⏮ goes back to the previous word.", harjDel: "Remove", harjMark: "Add to review", harjMarked: "In review · remove", harjUnmark: "Remove from review words", harjGap: "Pause after the answer", harjPrev: "Previous word", harjMarkMode: "Mark words for review", harjPrevWord: (w) => `Previous: ${w}`, harjClearAll: "Clear all", harjClearAsk: (n) => n === 1 ? "Remove 1 saved word?" : `Remove all ${n} saved words?`, harjClearOk: "Remove all", harjMissed: (n) => `Again ×${n}`, harjAgain: "Again", harjKnew: "Knew it", harjReview: "Review", harjReviewSub: (n) => n === 1 ? "1 card to review from all topics" : `${n} cards to review from all topics`, harjDue: (n) => n === 1 ? "1 to review" : `${n} to review`, harjAwake: "Keep the screen on", harjScreenOff: "You can turn the screen off: the practice continues, and you can stop it from the notification.", harjPickList: "Choose at least one list.", harjStart: "Start", harjAskSme: "What is it in Sámi?", harjAskFi: "What is it in English?", harjRound: (n) => `Round ${n}`, harjPause: "Pause", harjResume: "Resume", harjNext: "Next", harjNotifTitle: "Sátni FST · practice", harjNumbers: "Numbers", harjOrdinals: "Ordinal numbers",
  lauseClear: "Clear sentence", lausePrev: "Restore previous sentence", lauseCheckWord: "Show word details", lauseInSentence: "In this sentence", lauseChoose: "Choose this", lauseFullCard: "Full word card",
  expOcr: "Photo search", expOcrDesc: "Finds dictionary words in the text of a photo and translates words and sentences. Opened from the Photo button.",
  expOcrInfo: `<p>A <svg class="tip-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 8h3l2-3h6l2 3h3a1 1 0 0 1 1 1v9a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V9a1 1 0 0 1 1-1z"/><circle cx="12" cy="13" r="3.5"/></svg> Photo button appears in the bottom bar. Take a photo of text or choose
    a photo, and the dictionary words are marked in it. Tap a word to see its translation. With <b>Choose words yourself</b>
    you can paint or circle the words you want with a finger.</p>
    <p>Choose the photo language with the language button: North Sámi, and Inari and Skolt Sámi if they are turned on in
    the settings.</p>
    <p>The text is recognised on the phone with Google's ML Kit. Unknown Sámi words are read once more with the National
    Library of Norway's Sámi text recognition model (Tesseract), also on the phone. The photo never leaves the device,
    and ML Kit's sending of usage statistics to Google is turned off.</p>`,
  expTableTr: "Translations of inflected forms", expTableTrDesc: "A machine translation under each form in the inflection table.",
  positionOn: "on", positionUnder: "under",
  expTableTrInfo: `<p>A small machine translation appears under the forms of the inflection table: <i>mun lean – I am</i>. The dual
    is marked with a number: <i>moai letne – we (2) are</i>.</p>
    <p>The translations are made automatically from the word's first translation, so they are not always right.
    Forms with no translation show nothing.</p>`,
  tableTrNote: "The translations were made automatically.",
  expApertium: "Norwegian from Apertium", expApertiumDesc: "Machine-translated Norwegian from the Apertium machine translator's vocabulary for words with no Norwegian translation in the dictionaries (may be wrong). The surest ones, where three sources agree, always show.",
  expApertiumInfo: `<p>When Norwegian is the translation language and a word has no translation, the word card shows a
    suggestion. First of all it is a machine translation, accepted only when at least three independent routes give the
    same Norwegian word: from Sámi with a translation model, from the word's Finnish translation (open dictionaries, also
    via Swedish), via South or Lule Sámi with GiellaLT's dictionaries, or from the word's English. In a test about 93 %
    were right. These always show, marked, and can be searched in Norwegian after the dictionaries' own translations.</p>
    <p>With this on, for other words a translation from the vocabulary of the Apertium machine translator (apertium-sme-nob) is shown.
    It was made for machine translation, not as a dictionary, and may be rough or wrong. The suggestions are not checked.</p>`,
  apertiumNote: "Apertium, unchecked",
  expPivotFin: "Finnish suggestions", expPivotFinDesc: "Machine-translated Finnish via other languages for words with no Finnish translation in the dictionaries (about 2,000 words, may be wrong). The surest ones, where three sources agree, always show.",
  expPivotFinInfo: `<p>When a word has no Finnish translation in the dictionaries, the word card shows a machine-translated
    suggestion marked with ≈ and the number of sources. It is accepted only when at least two independent routes give the
    same Finnish word: from Sámi with a translation model, from the word's Norwegian translation (model and open
    dictionaries), via Inari or South Sámi with GiellaLT's dictionaries, or from the word's English. Voikko checks that it
    is a Finnish base form. In a test about 75–80 % were right when two routes agreed and 85–98 % with three or more.</p>
    <p>Suggestions from three or more sources always show. This switch adds the two-source ones and suggestions via Inari
    Sámi or via the Finnish other words have for the same Norwegian word. The suggestions are not checked.</p>`,
  // Konekäännetty englanti (eng_mt.py): vain englanniksi ja Muut kielet -kohdan englannille
  expEngMt: "English machine translations", expEngMtDesc: "For words without English in the dictionaries: suggestions from three routes are always shown; this adds those where two routes agree.",
  expEngMtInfo: `<p>Only about 20,800 North Sámi words have an English translation in the dictionaries. For about
    15,000 more words, this shows an English word made by machine translation. Each word was translated by three routes:
    from Sámi, from the word's Finnish translation and from its Norwegian translation, with two translation models and
    open dictionaries (WordNet, Wiktionary, Apertium). A word is shown only when at least two routes give the same English word.</p>
    <p>In a test with words that already have English, about 97 % were right when all three routes agreed and about
    85–90 % when two agreed. They are still machine translations: check important words. These words can also be
    found by searching in English, after the dictionary's own translations.</p>`,
  engMtNote: (level) => level === 0 ? "human-made source: NorthEuraLex, YSO, Lapponica, LAJISTO or Wikidata" : level % 1 ? "machine translation" : `machine translation, ${Math.max(2, level || 2)} sources agree`,
  pivotFinNote: { smn: "via Inari Sámi, unchecked", nob: "via Norwegian, unchecked", eng: "via English, unchecked", fin: "via Finnish, unchecked" }, expPivotNob: "Norwegian suggestions", expPivotNobDesc: "Norwegian via English or Finnish for words with no Norwegian in the dictionaries (Wiktionary translation tables, about 5,000 words, may be wrong).", derFinNote: "derived", cmpFinNote: "from its parts", cmpAutoNote: "from its parts, unchecked", cmpPartsMeaning: "meanings of the parts",
  expEngMtShort: "+ machine translations", expEngMtSub: "About 15,000 more words, when at least 2 sources agree",
  expSpaMtShort: "+ machine translations", expSpaMtSub: "About 8,000 more words, when at least 3 sources agree",
  expSpaMt: "Spanish machine translations", expSpaMtDesc: "For words without Spanish in the dictionary, when at least three sources agree.",
  expSpaMtInfo: `<p>The Spanish dictionary (Ángel Díaz de Rada and Kjell Kemi) has about 7,700 North Sámi words. For about
    8,000 more words, this shows a Spanish word made by machine translation when at least three sources give the same word:
    translation models from the word's Finnish, Norwegian and English translations and from Sámi, Wiktionary and the
    Spanish wordnet (MCR).</p>
    <p>In a test against the dictionary's own translations, about 74 % of the words with three sources and 85–97 % with four
    or more were the same or a synonym. They are still machine translations. The dictionary itself is not changed, and these
    words can be found by searching in Spanish after the dictionary's own translations.</p>`,
  wiktEngNote: "Wiktionary via Finnish and Norwegian, unchecked",
  register: { vulgar: "vulgar", derogatory: "derogatory", offensive: "offensive" },
  registerNote: "According to Wiktionary, the word is considered vulgar, derogatory or offensive",
  expEnable: "Turn on", cancel: "Cancel", smsVia: "via Finnish, approximate",
  wtFav: "Favourite", wtList: "Add to list", wtShare: "Share", wtReport: "Report", cardTabs: "Word card tabs", shareWord: "Share word", copyResult: "Copy", copiedT: "Copied", reportError: "Report an error", reportWhat: "What is wrong?", reportKindTrans: "The translation is wrong or poor", reportKindMissing: "The translation is missing", reportMissingTrans: "Report a missing translation", fallbackLang: "fallback", derOf: "derived from",
  reportKindWord: "The search gave a completely wrong word", reportKindForm: "An inflected form is wrong", reportKindOther: "Other",
  reportFix: "What would be right? (optional)", reportSend: "Prepare email", reportSubject: "Sátni FST: error report",
  reportSubjectKind: { trans: "translation", word: "wrong word", form: "inflection", sme: "Sámi word", audio: "recording", inappropriate: "inappropriate", other: "other" },
  reportKindSme: "The Sámi word or form is wrong", reportKindAudio: "The recording has an error",
  reportWhichWord: "Which word? (optional)", reportList: "Word list",
  minipeli: "Games", gameSmn: "Inari Sámi in the games and word lists", gameSmnShort: "+ in the games and word lists", gameSmnNote: "", reportKindBad: "The word is inappropriate",
  reportDetails: "Report details",
  reportLabels: { error: "Error", word: "Word", shown: "Translation shown", search: "Search", ui: "User interface",
    other: "other languages", version: "Version", link: "Link", place: "View", lang: "Language", base: "Base form",
    via: "Pivot language", sentence: "Sentence", words: "Words", form: "Form in the sentence", list: "List", voice: "Voice", read: "Photo reading", dir: "Search direction" },
  reportPlaces: { photo: "Photo search", sent: "Sentence view", lause: "Sentence translator", harj: "Listening practice", taivutus: "Grammar: Inflection", aste: "Grammar: Consonant gradation", missing: "Search: missing word" },
  reportMissing: "Report a missing word", lauseOffer: "Translate as a sentence ›", missingCardTitle: "Is the word missing from the dictionary?", missingCardSub: "Tell us and it can be added.", missingCardBtn: "Report the word", missingTitle: "Report a missing word", missingIntro: "The message goes to satni@somby.fi. All fields except the word are optional.", missingWord: "Word", missingMeaning: "What does it mean?", missingMeaningPh: "e.g. candle", missingWhere: "Where did you see or hear it?", missingWherePh: "e.g. book, radio, grandmother", missingNote: "More information", missingNotePh: "example sentence, dialect, inflected form …", missingSend: "Send", reportMissingSubject: "Sátni FST: missing word",
  reportMissingFix: "What does the word mean, or where did you see it? (optional)", missingDir: (l) => `North Sámi ↔ ${l}`,
  viaSme: (w) => `via North Sámi: ${w}`, viaFin: (w) => `via Finnish: ${w}`,
  smsUnchecked: "unchecked", skoltDlgTitle: "Turn on Skolt Sámi?",
  skoltDlgBody: `<p>The Skolt Sámi words come from GiellaLT's Finnish–Skolt Sámi and Norwegian–Skolt Sámi dictionaries.
    There is no dictionary between North Sámi and Skolt Sámi, so the link goes via Finnish (or Norwegian).</p>
    <p>When it is on:</p><ul><li>the word card shows the Skolt Sámi word, also for words you searched in Sámi (via
    the Finnish translation)</li><li>you can search with a Skolt Sámi word: <span lang="sms">põrtt</span> → <span lang="fi">talo</span> → <span lang="se">dállu</span></li></ul>
    <p>A Skolt Sámi speaker has not yet checked the words, and the link via Finnish is approximate: about one in three
    may be wrong. That's why the feature is experimental (BETA).</p>`,
  skoltViaLabel: "Also show Skolt Sámi on North Sámi word cards",
  skoltViaDesc: "Via the Finnish translation, approximate: about one in three may be wrong.",
  skoltViaShort: "+ also on North Sámi word cards",
  ocrSharedBad: "The shared file is not a photo, or it is damaged.", ocrSharedBig: "The shared photo is too large. Share a smaller one.", ocrSharedGone: "The shared photo could not be opened. Save it on the phone and choose it here.", ocrSharedFirst: "Only the first of the photos is read.", ocrSharedOff: "Photo search is off. Turn it on: Settings → Tools.",
  ocrError: "Processing the photo failed.", ocrTooSmall: "The photo is too small to read. Choose a larger photo.", ocrNoApp: "No camera app was found.",
  showGrade: "Show consonant gradation",
  settings: "Settings", extraViewTitle: "How other languages appear on the word card", extraViewFull: "One below the other", extraViewCompact: "On one line", extraViewFullD: "Each language on its own line, several meanings", extraViewCompactD: "Only the first meaning", langShort: { smn: "Inari", smj: "Lule", sma: "South", sms: "Skolt", eng: "English", spa: "Spanish", deu: "German", swe: "Swedish", est: "Estonian", fin: "Finnish", nob: "Norwegian" }, otherLanguages: "Other languages",
  extraLangsHint: "Translations in the selected languages appear on the word card in addition to English, and you can also search with them.",
  voice: "Voice",
  setGeneral: "General", setHome: "Home page", setMore: "More", lueLisaa: "Read more", sSme: "North Sámi", sSmeD: "Used in word lists, practice, games and on the word card.", sFnb: "Finnish, Norwegian and English", sDl: "Down\u00adloads", sWords: "More words", sWordsD: "Sounds for the most common words", sMove: "Move sounds to another device", sMoveD: "Save to a file or open a file", onDevN: "On this device", dlN: "Download", lists: "Word lists and practice", web: "Sounds are fetched from the network when you listen. Nothing needs to be downloaded.", unused: "not in use", sAppi: "Included in the app", soundNone: "No downloaded sounds", lauseMaxShort: "300 characters is about 40 words.", svAutaSub: "check and suggest", svPalSub: "ideas and wishes", svVirheSub: "if something doesn't work", svGitSub: "source code", svKahviSub: "support is voluntary", svTavat: "Five ways to help", svVirheIntro: "Tell what you did, what happened and which device you use. If the error is in one word, the quickest way is the report button on the word card.", menuSetSub: "language, theme, sounds", menuGuideSub: "quick guide", menuOpenSub: "list, game or QR", menuSupportSub: "help and give feedback", setLook: "Theme and text size", setCard: "Word card", setSound: "Sounds and downloads", soundLinkD: "Voice, voice packs and downloaded audio",
  klAskSearch: "Which languages do you want to search with?", klLeadSearch: "Choose one or more. You can search with all of them, and see them on the word card.", klUiBadge: "App language", klKept: (l) => `Search languages: ${l.join(", ")}. You can change them in Settings → Languages.`, klAskSami: "Do you also want to see other Sámi languages?", klLeadSami: "They appear on the word card, and you can search with them. You can also leave them all out.",
  klAlways: "Always on", klMtNote: "Mostly machine translations", klMtShort: "Machine translated", klUnchecked: "Unchecked (BETA)", klWords: (n) => `${n} words`, klMt: "Machine translations", klUi: "Menus and buttons", klUiNote: "Word lists, Practice and Games also use this language.", klMtAlso: "Also show machine translations", foundIn: { deu: "Found in German", swe: "Found in Swedish", est: "Found in Estonian", fin: "Found in Finnish", nob: "Found in Norwegian", eng: "Found in English", smn: "Found in Inari Sámi", sms: "Found in Skolt Sámi", smj: "Found in Lule Sámi", sma: "Found in South Sámi", spa: "Found in Spanish" }, klMtSub: "More words, but may contain mistakes", klMtCard: "Marked on the card. May contain mistakes.", klMtMixed: "Some are on. Marked on the card, may contain mistakes.",
  klGo: "Continue", klLater: "You can change this later in Settings.", klMainSub: "Shown first on the word card", klChange: "Change", klYour: "Search and translation languages", klSami: "Sámi languages", klMoreTr: "More translations",
  setLangs: "Languages", setTools: "Tools", setBackup: "Backup", storageFull: "Storage is full, so the change was not saved. Free up space or save a backup (Settings → Backup).", storageBlocked: "The browser does not allow saving (for example a private window): favourites and your lists will be lost when you close the page.", setHistory: "History and favourites", setAbout: "About the app",
  themeNote: "Automatic follows the device setting.",
  textSize: "Text size", textSizeSystem: "Device", textSizeNote: "The same as in the device's own settings.",
  previewHouse: "house", previewInHouse: "in the house",
  showGradeDesc: "Strong and weak grade in colour", voiceHead: "Pronunciation voice",
  toolsIntro: "The button of a tool that is turned on appears in the bottom bar. Tools marked BETA are still being developed.",
  linkitT: "Open shared links in this app", linkitS: "Lists, games and practice others send you. Otherwise they open in the browser.", letterRow: "Sámi letter row", letterRowDesc: "Á Č Đ Ŋ Š Ŧ Ž under the field you are typing in (search, Sentence, own-list search) if your device has no Sámi keyboard.", toolGameDesc: "Word games (choose, write, listen, memory) and the daily Árvit, with ready-made and your own lists.", toolWordlistsDesc: "Word lists by topic with pronunciation.",
  toolAlways: "Always", toolSmnDesc: "Words also in Inari Sámi; some not yet checked.",
  langSource: { eng: "Wiktionary, Giellatekno, Google SMOL, YSO and Wikidata", smn: "Giellatekno and Wikidata", smj: "Giellatekno and Wikidata", sma: "Giellatekno and Wikidata", spa: "dict-sme-spa (UNED), NorthEuraLex and Wikidata", sms: "via Finnish translations", fin: "Giellatekno, Kotus, YSO, Lapponica, LAJISTO, Maanmittauslaitos and Wikidata", nob: "Giellatekno, Artsdatabanken and Wikidata" },
  historyNote: "Favourites and history appear in the More menu and on the home page.",
  sumGradeOn: "Gradation shown", sumGradeOff: "Gradation hidden", sumNone: "None selected", sumOff: "No buttons",
  sumExp: (n) => (n ? `${n} on` : "Off"), sumHistory: (n) => `${n} ${n === 1 ? "search" : "searches"} in history`,
  sumTextSystem: "device text size", sumText: (n) => `text size ${n} %`, sumTheme: { auto: "automatic theme", light: "light theme", dark: "dark theme" },
  gradeStyleHead: "Gradation marking", gradeGdColor: "Strong grade (GD)", gradeHdColor: "Weak grade (HD)",
  gradeUnderline: "Underline", gradeUnderlineDesc: "Strong grade with a solid line, weak with a dashed line: visible even without colours.",
  gradeCvd: "Colour-blind friendly: blue and orange", gradeSample: "example",
  gradeColors: { green: "green", orange: "orange", blue: "blue", purple: "purple", red: "red", brown: "brown", none: "no colour" },
  sumUnderline: "underline",
  saveHistory: "Save search history", saveHistoryDesc: "When off, the words you open are not saved. Earlier history stays until you clear it.", clearSearch: "Clear search", historyRemoved: (w) => `Removed from history: ${w}`, historyHint: "Long-press to remove a word from history.",
  navLabel: "Main menu", navSearch: "Home", navGame: "Games", navPractice: "Practice", navGameTitle: "Games", navSentence: "Sentence", navPhoto: "Photo", navMore: "More",
  sanastoPrev: "previous", sanastoNext: "next", menuAbout: "About and licences", historyAll: (n) => `Show all (${n})`, sanastoTileN: (n) => `${n} ${n === 1 ? "word" : "words"}`, sanastoTileClock: (n) => `${n} times`, sanastoCount: (n, w) => `${n} topics · ${w} words`,
  expTools: "New tools", expMore: "More translations",
  favourites: "★ Favourites", history: "History", searchingForms: "Searching forms…", typoSearching: "Looking for similar words…", wildSearching: (q) => `Wildcard search ${q}…`, wildHint: "wildcard search: press Enter or tap", wildShort: (n) => `Wildcard search needs at least ${n} letters`, clearHistory: "Clear history", clearHistoryTitle: "Clear history?",
  clearHistoryBody: "All search history will be removed. Favourites are kept.", clearHistoryOk: "Clear", historyMore: "More…",
  supportStory: `<p><strong>Buorre beaivi! I'm Juha Somby.</strong></p>
    <p>UNESCO classifies all Sámi languages as endangered, and there are fewer than 30,000 speakers in total. For small
       language communities and Indigenous peoples, accessible digital tools such as spell checkers, morphological
       analysers (FST), dictionaries and learning tools are important for keeping a language alive in everyday life today.</p>
    <p>I make free and open-source apps and tools for North Sámi and the other Sámi languages.</p>`,
  supportHelpTitle: "How you can help",
  supportCoffeeTitle: "Why support?",
  supportCoffee: `<p>Developing and maintaining open language technology takes time and needs constant care of data and code.
       By buying a coffee you support this work directly:</p>
    <ul class="support-ways">
      <li>the tools stay free and open for learners, native speakers and researchers</li>
      <li>modern digital infrastructure is built for endangered languages</li>
      <li>new tools, analysers and interactive apps are made for the community</li>
    </ul>`,
  supportNote: `Support is voluntary and does not unlock any extra features: the app and the dictionary stay free for everyone.
    Support goes to the developer of the app, not to the authors of the dictionaries. The dictionary data is the work of
    GiellaLT, Divvun, Giellatekno and other authors.`,
  kiitosSub: "Thanks to everyone who has helped", kiitosIntro: "Sátni FST has been made with the help of many people. Thank you to everyone who has tested the app, translated words or given feedback.", kiitosSpecial: "Special thanks for help and support", kiitosForgot: "Is your name missing? Let me know at",
  kiitosAllOf: ["The app's first testers", "Participants in the closed test", "Everyone who has sent translations and feedback"],
  kiitosData: "The makers of the dictionary data are listed under About and licences.",
  supportThanks: "Giitu olu! Thank you for supporting Sámi language technology!",
  supportWays: `<li><strong>Fix translations and words:</strong> tell me about a wrong translation or a missing word.</li>
    <li><strong>Report errors:</strong> tell me if something doesn't work or looks odd.</li>
    <li><strong>Suggest ideas:</strong> new features, themes or changes to the user interface.</li>
    <li><strong>Accessibility:</strong> tell me what would make the app easier to use, for example with a visual or motor impairment or dyslexia.</li>
    <li><strong>Take part in development:</strong> the source code is open, and fixes are welcome.</li>`,
  importMain: "Import favourites and history from the Play version", importMainDesc: "Adds the Play version's words after this BETA version's own. Nothing is deleted, and nothing is written to the Play version.",
  importMainDone: (f, h) => `Imported ${f} ${f === 1 ? "favourite" : "favourites"} and ${h} ${h === 1 ? "search" : "searches"}`, importMainNone: "No data from the Play version. Update the Play version and open it once.",
  betaOnTitle: "This is a test version (BETA)", betaOnOk: "Got it",
  betaOnBody: `<p>In this BETA version the new features are already on, so you can test them:</p>
    <ul><li>English and Spanish machine translations (English and Spanish as translation languages)</li><li>Finnish suggestions</li>
    <li>Skolt Sámi on word cards and in search</li><li>German (machine translation, BETA)</li><li>Inflection in Grammar in Word lists (Tools; explanations not yet checked)</li></ul>
    <p>They are machine translations and may be wrong. You can turn them off under Settings → Languages to see
    the app as a regular user does. Feedback helps!</p>`,
  expDeuMt: "German", expDeuMtDesc: "About 750 common words from a human-made word list (NorthEuraLex) and about 1,300 species names (Wikidata), plus machine translation for about 8,000 words, when at least 3 sources agree.",
  expDeuMtInfo: `<p>There is no comprehensive open dictionary between North Sámi and German, but about 750 common words come from NorthEuraLex, a human-made word list (CC BY-SA 4.0), and about 1,300 names of animals and plants from Wikidata (CC0). The other German words are machine translations.
    A machine translation is shown only when at least three of six independent sources give the same German word: translation models from
    Sámi, from the word's Finnish and Norwegian translations and from the dictionary's English, Wiktionary, and Apertium's small
    Sámi–German word list. About 5,700
    words, mostly common ones.</p>
    <p>In a test against Wiktionary's Sámi–German words, about 80 % of the words with three sources and about 94 % with four
    or more were the same or a synonym. The test had only about 800 words, so the figure is approximate. The word card shows
    German (≈) and the number of sources, and you can search with the German word.</p>`,
  noFavourites: "No favourites yet", noHistory: "No searches", noHistoryHint: "Words you look up appear here.", noFavouritesHint: "Add a word with the star on its word card.",
  addFavourite: "Add to favourites", removeFavourite: "Remove from favourites",
  loadingTitle: "Loading the dictionary…", loadFailedTitle: "The dictionary could not be loaded",
  loadingText: "The first time, the dictionary is downloaded, about 55 MB. After that, it also works offline. On Wi-Fi, word forms and sounds are also downloaded in the background (about 150 MB in total).",
  loadingLocal: "The dictionary is included in the app, so nothing is downloaded. Opening takes a few seconds.",
  unpacking: "Unpacking…", mtTag: "machine", moreHits: (n) => `+${n} other ${n === 1 ? "result" : "results"}`, tabGrade: "Grade", tabFamilyShort: "Family", tabRawShort: "All", loadRetrying: "Loading stopped, trying again…", loadStalled: "Opening the dictionary stopped. Close the app completely and open it again.",
  loadFailed: (status) => `Loading the dictionary failed (${status})`,
  loadRetryBtn: "Try again", gamesLoadFailed: "The games could not be opened. Check your connection and try again.", loadRetryNote: "Checks whether a new dictionary is available and downloads it.",
  pxAutoH: "Dictionary", pxAutoT: "Download all word forms", pxAutoD: "Possessive forms and case forms of comparatives and superlatives (32 MB) download in the background after the dictionary and after updates, also on mobile data. Turn it off to save mobile data.",
  pxCardT: "Download the remaining word forms", pxCardD: (s) => `Possessive forms and case forms of comparatives and superlatives (${s}). After that, search finds them offline too.`,
  pxCardBtn: (s) => `Download (${s})`, pxCardProg: (p) => `Downloading… ${p} %`, pxCardFail: "The download stopped. Try again.",
  loadNoNet: "The dictionary could not be loaded: the connection was lost. Check your connection and try again.",
  loadBad: "The network sent something other than the dictionary. Check your connection (for example, a public network’s login page) and try again.",
    loadFailedLong: (msg) => `Loading the dictionary failed: ${msg}`,
  welcomeTitle: "Bures boahtin! – Welcome",
  welcomeLead: "A North Sámi dictionary with the full inflection of every word. English translations for about 20,800 words " +
    "(and machine translations for more, if you want them), Finnish and Norwegian for almost all words. For some words also Spanish and Inari, Lule and South Sámi. " +
    "There are German, Swedish (BETA) and Estonian (BETA) too, mostly machine translations, and Skolt Sámi, which hasn't been checked yet (BETA).",
  homeGuide: "Guide", homeJuhlaSanat: "Words for the day", homeGuideTitle: "How to use Sátni", uuttaT: "What’s new in version 1.7.0", homeWod: "Word of the day", homeRecent: "Recent searches", homeHarj: "Practice", homeContinue: "Continue where you left off", homeOpenCard: "Open the word card", homeGamesName: "Word games and Árvit", homeKg: "Inflection", homeAutaSub: "Confirm suggestions and translate missing words",
  guideHtml: `<section class="gd-sec"><h3>Home page</h3><div class="gd-item"><span class="gd-ic gd-blue"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 11.5 12 4l8 7.500V20h-5.500v-5.500h-5V20H4z"/></svg></span><p><b>Word of the day</b> changes every day. Tap the word to open its word card, or the speaker to hear it.</p></div><div class="gd-item"><span class="gd-ic gd-green"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="4" y="4" width="16" height="16" rx="3"/><path d="M9 16l3-8 3 8M10 13.500h4"/></svg></span><p><b>Daily puzzle</b> opens the day's Árvit game: guess a five-letter Sámi word. The card shows whether the puzzle is unfinished or solved, and your streak.</p></div><div class="gd-item"><span class="gd-ic gd-violet"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 9h14M5 15h14"/></svg></span><p><b>Your own order</b> choose which parts and buttons are shown and in which order. The choices are also under More → Settings → Home page.</p></div><div class="oh-acts"><button type="button" class="chip-btn" data-koti-muokkaa>Edit the home page ›</button></div></section><section class="gd-sec"><h3>Search and word card</h3><div class="gd-item"><span class="gd-ic gd-blue"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14z"/><path d="m20 20-4-4"/></svg></span><p><b>Search</b> in Sámi (dahkat), English (do) or with an inflected form (dagan). Words typed without a Sámi keyboard are found (cahci = čáhci), and a row of Sámi letters under the search field can be turned on in Settings (Tools); * and ? work as wildcards. You can also search with a 2–3 word expression (mu namma ≈ my name); a longer sentence opens in Sentence.</p></div><div class="gd-item"><span class="gd-ic gd-blue"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="4" y="3" width="16" height="18" rx="2.5"/><path d="M8 8h8M8 12h8M8 16h5"/></svg></span><p><b>Word card</b> translation, meanings and other languages. Tabs: Inflection, Grade, Meanings, Family and All.</p></div><div class="gd-item"><span class="gd-ic gd-blue"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 6h7M4 12h7M4 18h7M15 6h5M15 12h5M15 18h5"/></svg></span><p><b>Inflection</b> all moods for verbs, cases for nominals (sg. and pl.) and possessive suffixes. Strong grade <b class="gd">GD</b> and weak grade <b class="hd">HD</b> in their own colours.</p></div><div class="gd-item"><span class="gd-ic gd-blue"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M11 5 6 9H3v6h3l5 4z"/><path d="M15.5 8.5a5 5 0 0 1 0 7"/><path d="M18.5 5.5a9 9 0 0 1 0 13"/></svg></span><p><b>Pronunciation</b> 🔈 next to the word; tap a form in the table to listen to it or copy it.</p></div><div class="gd-item"><span class="gd-ic gd-blue"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="5.5" r="2.5"/><circle cx="5.5" cy="18" r="2.5"/><circle cx="18.5" cy="18" r="2.5"/><path d="M12 8v4M12 12l-5 3.5M12 12l5 3.5"/></svg></span><p><b>Word family</b> derivations and compounds that contain the word.</p></div><div class="gd-item"><span class="gd-ic gd-yellow"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m12 3 2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z"/></svg></span><p><b>Favourites</b> ★ saves the word; favourites and recent searches are on the home page and in the More menu.</p></div><div class="gd-item"><span class="gd-ic gd-blue"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M9.5 9.5a2.5 2.5 0 1 1 3.5 2.3c-.6.3-1 .9-1 1.6v.6"/><path d="M12 17h.01"/></svg></span><p><b>Help for a page</b> the ? button at the top of a page tells what you can do there.</p></div></section><section class="gd-sec"><h3>Learn</h3><div class="gd-item"><span class="gd-ic gd-green"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 5.5C5.6 4 9 4 12 6c3-2 6.4-2 9-.5V19c-2.6-1.5-6-1.5-9 .5-3-2-6.4-2-9-.5z"/><path d="M12 6v13.5"/></svg></span><p><b>Word lists</b> word lists by topic with pronunciation (numbers, family, food, verbs …) and Grammar (consonant gradation). Every list has its own Practice and Play buttons.</p></div><div class="gd-item"><span class="gd-ic gd-violet"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 14v-2a8 8 0 0 1 16 0v2"/><rect x="3" y="14" width="4.5" height="6" rx="1.5"/><rect x="16.5" y="14" width="4.5" height="6" rx="1.5"/></svg></span><p><b>Practice</b> you hear a word in English, think of the answer, then hear and see the right one in Sámi. Topics, direction and thinking time under ⚙; the Practice button on the home page picks up your last practice. Turn on the bookmark in the settings to mark words you don't know; they go to Review words.</p></div><div class="gd-item"><span class="gd-ic gd-red"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="4" y="4" width="16" height="16" rx="3.5"/><path d="M8.6 8.6h.01M15.4 8.6h.01M12 12h.01M8.6 15.4h.01M15.4 15.4h.01" stroke-width="2.6"/></svg></span><p><b>Games</b> Vállje (choose), Čále (write), Guldal (listen) and Muitte (memory) by topic, and the daily Árvit puzzle. You choose the way to play and the 60-second challenge when you open a game, lives and language under ⚙.</p></div></section><section class="gd-sec"><h3>Tools</h3><div class="gd-item"><span class="gd-ic gd-blue"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 5h16v10H9l-5 4z"/><path d="M8 10h8"/></svg></span><p><b>Sentence</b> translates a short English sentence into North Sámi and a North Sámi sentence into English with the dictionary's words. A rough guide, for short everyday sentences.</p></div><div class="gd-item"><span class="gd-ic gd-orange"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 8h3l2-3h6l2 3h3a1 1 0 0 1 1 1v9a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V9a1 1 0 0 1 1-1z"/><circle cx="12" cy="13" r="3.5"/></svg></span><p><b>Photo</b> in the Android app: take a photo of a text, and the app looks up and translates its words. Tap a word to see its translation and save it to your own list, or show the translations on top of the photo.</p></div></section><section class="gd-sec"><h3>Settings and help</h3><div class="gd-item"><span class="gd-ic gd-gray"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 7h16M4 12h16M4 17h16"/></svg></span><p><b>More</b> (in the bottom bar): settings, user guide, opening a link, history, favourites and Sápmi, a map of Sámi place names.</p></div><div class="gd-item"><span class="gd-ic gd-gray"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2 9a15 15 0 0 1 20 0"/><path d="M5.5 12.5a10 10 0 0 1 13 0"/><path d="M9 16a5 5 0 0 1 6 0"/><path d="M12 19.5h.01"/></svg></span><p><b>Offline</b> the dictionary, tables, word lists and their audio work without a connection after the first download.</p></div><div class="gd-item"><span class="gd-ic gd-red"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z"/></svg></span><p><b>Help with translations</b> confirm suggestions, translate missing words and report mistakes: from the home page or More → Take part and support.</p></div></section>`,
  menuTip: "Language and settings are under More.",
  tryThese: "Try:", randomWord: "Random word",
  listen: "Listen", fetching: "Fetching…", listenTo: (text) => `Listen: ${text}`,
  copy: "Copy", copied: (text) => `Copied: ${text}`,
  betaGuideT: "New: notice of a new BETA", betaGuideB: ["The app can tell you when a newer BETA version is out. The new version shows as the top card on the home page, and tapping it opens the download in your browser.", "The check is off by default. When it is on, the app looks at satni-beta.somby.fi (GitHub Pages) every time it starts to see if there is a newer version; GitHub sees your IP address.", "You can change this at any time: Settings → BETA → Check for a new BETA."], betaGuideOn: "Turn on", betaGuideNo: "Not now", betaGuideDone: "Checking for a new BETA is on",
  betaUpdTitle: "Check for a new BETA", betaUpdDesc: "Every time the app opens, it checks satni-beta.somby.fi (GitHub Pages) for a newer BETA version. GitHub sees your IP address. A new version shows on the home page.", betaUpdNew: (v) => `New BETA ${v} is available`, betaUpdGet: "Download in the browser",
  puuCatAsk: "Which words do you know well?", puuOther: "Other tasks", puuCat: { linnut: "Birds", kasvit: "Plants", hyonteiset: "Insects", sienet: "Mushrooms and lichens", kalat: "Fish and sea", nisakkaat: "Mammals", arki: "Everyday words" }, puuCatN: (n) => (n === "1" ? "1 word" : `${n} words`),
  puuCatQ: "Is the Sámi word right?", puuCatQTr: "Is the translation right?", puuCatYes: "Yes, I use this word", puuCatYesTr: "Yes, the translation is right", puuCatAlt: "I would say:", puuCatOther: "I understand it, but would say it differently", puuCatNo: "No, the word is wrong", puuCatNoTr: "No, the translation is wrong", puuCatOwn: "How would you say it yourself?",
  puuCatHead: "Checking words", puuCatMail: { yes: "right", other: "would say it differently", wrong: "wrong" }, puuLine: "Not checked yet.", puuLineAsk: "Is this right?", puuLineHide: "Hide the question",
  puuHelp: "Help with translations", puuAsk: "Which Sámi language do you want to help?", puuSami: { sme: ["North Sámi", "North Sámi"], smn: ["Inari Sámi", "Inari Sámi"], sms: ["Skolt Sámi", "Skolt Sámi"] },
  puuNow: "You are helping", puuChange: "Change", puuWhat: "What do you want to do?", puuToName: { fin: "Finnish", nob: "Norwegian", eng: "English" }, puuInto: (l) => `Translate into ${l}`, puuChangeTo: "Change language", puuToTitle: "Which language do you translate into?",
  puuTask: { con: ["Confirm a suggestion", "A machine-made suggestion is ready. Tap it if it is right."], wri: ["Translate a word", "The translation is missing. Write it yourself."], chk: ["Check something suspicious", "Something doesn't seem to match. Tell us what is right."] },
  puuMissing: (n) => `Common words without a translation: ${n}`, puuTenNote: "Ten words at a time. You can stop whenever you like.", puuMachine: "Machine suggestion, may be wrong", puuWhatIs: (l) => `What is this in ${l}?`, puuWrite: "Write the translation", puuOwn: "Or write your own", puuComment: "Another answer or a comment",
  puuIsRight: (l) => `Is the translation right? (${l})`, puuNowIs: (l) => `Now: ${l}`, puuRight: "Right", puuWrong: "Wrong", puuWhatRight: "What would be right?", puuBoth: "both are fine", puuNext: "Next", puuThanks: "Thank you for helping!", puuNoAns: "No answers this time", puuAllDone: "Everything has been gone through",
  puuSkipNote: "Skipped words may come up again later.", puuAgain: "More words", puuStop: (n) => `Send checked (${n})`, puuSend: "Send", puuReview: "Check and send", puuReviewNote: (n) => (n === 1 ? "This answer will be sent. Remove it if it went wrong; a removed word won't be asked again." : `These ${n} answers will be sent. Remove any that went wrong; a removed word won't be asked again.`), puuRemove: "Remove", puuRestore: "Undo", puuRemoved: "Removed from sending", puuSendN: (n) => `Send (${n})`,
  puuSkip: "Skip", puuPrev: "Previous word", puuDoneBtn: "Done", puuPos: (i, n) => `word ${i} of ${n}`, puuInputLabel: (w) => `Answer for the word ${w}`, puuAccepted: "from the suggestions", puuWaiting: (n) => (n === 1 ? "1 answer waiting to be sent" : `${n} answers waiting to be sent`),
  puuSendNote: "You see the message before it is sent. The answers are only on this device until you send them.", puuSendNone: "Nothing to send", puuMailSubject: (n) => `Sátni FST: help with translations (${n})`, puuMailHead: "Answers about translations in the dictionary:", puuMorePart: "The message was long, so it was split: send this one and then tap Send again.",
  puuCloseWarn: (n) => (n === 1 ? "1 answer hasn't been sent. It is only on this device." : `${n} answers haven't been sent. They are only on this device.`),
  puuCredit: "Frequency and example sentences: the SIKOR corpus (UiT The Arctic University of Norway and the Sámi Parliament in Norway, CC BY 3.0).", puuHowTitle: "Tips",
  puuHow: `<li>Write the base form: a verb without "to" (<i>adapt</i>), a noun in the singular (<i>land right</i>).</li><li>Separate several meanings with commas.</li><li>Answer only if you are sure. Otherwise tap <b>Skip</b>.</li><li>Don't use machine translation. Answers are checked before they go into the dictionary.</li>`,
  puuCopied: (a) => `Message copied. Paste it into an email to ${a}.`,
  mailSendTitle: "Send the message", mailSendBody: "Send the message with your email app, or if you use webmail (such as Gmail in a browser) or no app opens, copy it like this:", mailSendApp: "Send with email app",
  mailSteps: (a) => `<li>Tap <b>Copy message</b>.</li><li>Open your email and write <b>${a}</b> as the recipient (or tap Copy address).</li><li>Paste the message (Ctrl+V or long press → Paste) and send it.</li>`,
  mailCopyAddr: "Copy address", mailAddrCopied: "Address copied",
  pairBadge: "word pair · BETA", pairNote: "BETA: built from the words, not from the dictionary. Searching one word at a time is most reliable; check the words' own cards.", pairWords: "The words", pairAlts: "Other meanings", pairSwap: (n) => `change (${n} meanings) ›`,
  pairFix: (x, q) => `Did you mean <b lang="se">${x}</b>? The translation is made from this form (searched: <span lang="se">${q}</span>).`, pairOne: (b) => `Also as one word: ${b}`, pairLause: "Translate in Lause ›",
  expPair: "Word pairs in search", expPairDesc: "A search of two or three words builds a translation from the words when the dictionary has none (mu namma = my name).",
  expPairInfo: `<p>When you search for two or three words (<i>mu namma</i>, <i>stuorra viessu</i>) and the dictionary does not have them together, the app builds a translation from the words, the way Lause does. Each word is shown as a chip that opens its own card.</p><p>The translation is machine-made and marked with ≈. If a form looks wrong (<i>mun namma</i>), the app suggests the right one (<i>mu namma</i>) only when it is sure.</p>`,
  noMailTitle: "No email app found", noMailBody: "No email app was found on this phone. You can copy the message and send it another way to satni@somby.fi.", noMailCopy: "Copy message", noMailCopied: "Message copied", noMailTo: "To", noMailSubject: "Subject",
  tabTable: "Inflection", tabRaw: "All forms",
  tabMeanings: "Meanings",
  tabFamily: "Word family", famBase: "Base word", famParts: "Parts", famDerived: "Derived words", famCompounds: "Compounds",
  famSiblings: (b) => `Other words derived from ${b}`, famShowAll: (n) => `Show all (${n})`, derFrom: "from", famPartsLine: "compound:",
  famNote: "Only dictionary words that the GiellaLT analyser links as a derivation or compound.",
  noHits: (q) => `No results for “${q}”`,
  wildTooShort: (n) => `A wildcard search (* or ?) needs at least ${n} letters: á?bmogis, *ortnega.`, noHitsHint: "Try another spelling, the base form or a translation. Use ? for an unclear letter and * for several letters: á?bmogis, *ortnega.",
  noTranslation: "(no translation)",
  noTranslationIn: { fin: "(no Finnish translation)", nob: "(no Norwegian translation)", eng: "(no English translation)",
                     smn: "(no Inari Sámi translation)", smj: "(no Lule Sámi translation)",
                     sma: "(no South Sámi translation)" },
  morePrefix: (n, q) => `+${n} more ${n === 1 ? "word" : "words"} starting with “${q}”`, fewerPrefix: "Show fewer",
  moreMeanings: (n) => `+${n} ${n === 1 ? "meaning" : "meanings"}`, otherLangs: "other languages",
  searchedForm: (q, tags) => `Searched form ${q}: ${tags}`,
  helpBtn: "Help for this page", helpClose: "Tap anywhere or press Back to close.", helpNext: "Next", helpPrev: "Back", helpDone: "Done", helpCloseBtn: "Close guide", helpTapTip: "You can also tap a part of the page. Tap elsewhere to close.",
  ocrGuide: "Help: how Photo works",
  helpNayta: "Show the parts on the page", helpNimi: {"lause": {"dir": "Direction", "input": "Type a sentence", "result": "The translation", "speak": "Listen", "copy": "Copy", "chips": "The words of the sentence", "smeui": "The translation and the words"}, "ocr": {"dir": "Languages", "gallery": "Choose a photo", "camera": "Take a photo", "photo": "Tap a word", "trans": "Translations on top of the photo", "pick": "Pick a sentence", "selfsel": "Choose words", "more": "More"}, "word": {"lemma": "The word", "px": "Possessive suffixes", "cmp": "Comparative and superlative by case", "speak": "Listen", "fav": "Favourite", "addlist": "Add to list", "share": "Share the word", "report": "Report a mistake", "forms": "Principal forms", "trans": "Translation", "more": "More ›", "extra": "Other languages", "fam": "Word family", "tabs": "Tabs"}},
    help: { lause: { title: "Sentence", items: {
    dir: "Direction: translate into or from North Sámi.",
    input: "Type a short everyday sentence. The translation updates as you type; × clears the field.",
    result: "The translation. It is put together from the dictionary's words and is only a guide: have an important text checked by a Sámi speaker.",
    speak: "Listen to the sentence in Sámi (needs a connection).",
    copy: "Copy the translation.",
    chips: "The words of the sentence. Tap a word to see how it was understood, or to change it.",
    smeui: "The translation and the words of the sentence. Tap a word to see its meanings, change the translation or open the word card.",
  } }, ocr: { title: "Photo", items: {
    dir: "Languages: on the left the language of the photo, on the right the language the words are translated into. Tap to change.",
    gallery: "Choose a photo from the phone, or share it from another app: Share → Sátni FST. It is read on the device and is not sent anywhere.",
    camera: "Take a photo of a text. A straight, sharp and well-lit photo is read best.",
    photo: "Tap a word in the photo to see its translation and to listen to, copy or save the word. Zoom with two fingers.",
    trans: "Translations on top of the photo: hold to see them for a moment, or tap to keep them visible.",
    pick: "Pick a sentence: tap the first and the last word of the sentence in the photo, and the app translates all of it.",
    selfsel: "Choose words: select with your finger exactly the words you want to translate together.",
    more: "More: turn the photo the right way up, how words are marked, and languages.",
  } }, word: { title: "Word card", items: {
    lemma: "The word. Tap it to copy it to the clipboard.",
    px: "Possessive suffixes: open it and pick a person (mun, don, son …) to see the forms with a possessive suffix (eadnán = my mother). A searched possessive form opens this section and is outlined.",
    cmp: "Comparative and superlative by case: every case (buorebus = in a better one).",
    speak: "Listen to the word. The voice comes from Divvun's Sámi speech synthesis; you can change the voice (Biret, Máhtte or Sunná) in Settings. Some words are stored in the app and play offline.",
    fav: "Add the word to your favourites. Favourites and search history are in the More menu, and ★ Favourites also appears as a list in Word lists, Practice and Games.",
    addlist: "Add the word to one of your own lists (or create a new one). Own lists can be practised, played and shared.",
    share: "Share the word: the link opens the same word card in the app or a browser.",
    report: "Report a mistake or a missing translation. The app prepares an email; nothing is sent without you.",
    forms: "Principal forms: nouns show the base form and genitive, adjectives also the attributive form, verbs the infinitive and 1st person singular. Gradation consonants: strong grade in green, weak in orange. The link explains the gradation.",
    trans: "Translation. The word's main meanings, separated by commas, as many as fit in the box. If you searched an inflected form, its approximate translation and grammar are shown in the same box.",
    more: "More ›: opens the Meanings tab with all meanings numbered and example sentences.",
    extra: "Other languages you chose in Settings. \"machine\" means machine translation; tap it to see the sources.",
    fam: "Word family: words derived from this word and compounds that contain it.",
    tabs: "Tabs: Inflection (all forms in a table, tap a form to hear it), Grade (the gradation explained), Meanings, Family and All forms." } } },
  searchedFormShort: "the form you searched", allegroForm: "short spoken form", allegroShort: "spoken", formOf: (b, d) => `${d} of ${b}`, openWord: (b, g) => `Open ${b}${g ? " · " + g : ""} ›`, otherMeanings: "Other meanings", moreBtn: "More ›", pxTitle: "Possessive suffixes", rawPlain: "Inflected forms", formsCount: (n) => `${n.toLocaleString("en-GB")} ${n === 1 ? "form" : "forms"}`, pxOffer: "Also search forms with possessive suffixes (33 MB download)", pxLoading: "Downloading possessive forms…", pxLoadFailed: "Could not download the possessive forms", pxHint: "Forms with a possessive suffix: pick a person (eadnán = my mother, eadnát = your mother).", pxPositive: "positive", pxGerTitle: "Gerund with possessive suffix", pxGerHint: "While I do …: barggadettiinan = while I work.", cmpCasesTitle: "Comparative and superlative by case", copyWord: "Copy the word",
  tagWords: { Sg: "singular", Du: "dual", Pl: "plural", Nom: "nominative", Gen: "genitive", Acc: "accusative", Ill: "illative", Loc: "locative",
    Com: "comitative", Ess: "essive", Attr: "attributive form", Inf: "infinitive", Prs: "present", Prt: "past", Cond: "conditional",
    Pot: "potential", Imprt: "imperative", ConNeg: "negative form", PrfPrc: "past participle", PrsPrc: "present participle", Ger: "gerund",
    Actio: "action noun", VGen: "verb genitive", VAbess: "verb abessive", Sup: "supine", Comp: "comparative", Superl: "superlative", Pss: "passive", Geahtes: "-keahtes adjective (un-, without)",
    person: (n, p) => `${p}${{ 1: "st", 2: "nd", 3: "rd" }[p]} person ${{ Sg: "singular", Du: "dual", Pl: "plural" }[n]}`,
    px: (p) => `possessive suffix: ${{ Sg1: "my", Sg2: "your", Sg3: "his/her", Du1: "our (two)", Du2: "your (two)", Du3: "their (two)", Pl1: "our", Pl2: "your", Pl3: "their" }[p]}` },
  cliticInfo: (q, stem, parts) => `${q} = ${stem} + ${parts}`,
  finCliticInfo: (q, stem, c, sme) => `${q} = ${stem} + -${c} (in Sámi ${sme})`,
  didYouMean: "Did you mean:", greetTr: ["Good morning!", "Good day!", "Good evening!", "Good night!"], todayIs: (d) => `Today is ${d}.`, searchedFor: "Showing results for:",
  cliticChips: "Question and focus endings", cliticNone: "no ending", cliticPick: "Pick an ending to see the forms with it.", cliticSearched: (q, stem, c) => `You searched ${q} = ${stem} + -${c}`, cliticGoOrder: "in questions the verb comes first", cliticHanOrder: "the ending goes on the first word of the clause (inhan mun mana or munhan in mana)",
  cliticMeaning: { go: "question (yes/no)", ge: "also; in negative sentences: either", nai: "also (western dialect, in affirmative sentences; in negative sentences -ge)", son: "in questions: I wonder", han: "after all, you know" },
  formIn: (q, forms, lang) => `<b>${q}</b> ≈ ${forms} <span class="muted small">(${lang === "fin" ? "in Finnish" : lang === "nob" ? "in Norwegian" : "in English"}, approximately)</span>`,
  viaForm: (q, base, sme, tag, wait) => `<b>${q}</b> = ${base}` + (sme ? ` ≈ <b>${sme}</b> <span class="muted small">(${tag}, approximately)</span>` : ` <span class="muted small">${wait ? "(base form)" : "(base form: no matching Sámi form found)"}</span>`),
  gradation: "Gradation", noGradation: "no visible gradation",
  gradeStrong: "strong grade", gradeWeak: "weak grade", tenses: "Tenses and moods", gradClusters: "Consonants", gradGrades: "Grades", gradGroup: "Gradation group",
  nomClass: "Nominal class", verbClass: "Verb class",
  verbClassNames: { I: "I · even-syllable", II: "II · odd-syllable", III: "III · contracted verb" },
  nomClassNames: { I: "I · even-syllable", II: "II · odd-syllable", III: "III · contracted nominal" },
  nomClassRules: { I: "<b class=\"gd\">Strong:</b> nominative sg., illative sg., essive · <b class=\"hd\">Weak:</b> other forms",
                   II: "<b class=\"hd\">Weak:</b> nominative sg., essive · <b class=\"gd\">Strong:</b> other forms",
                   III: "<b class=\"hd\">Weak:</b> nominative sg., essive · <b class=\"gd\">Strong:</b> other forms" },
  gradeLegend: `Grade: <b class="gd">GD</b> strong grade &nbsp;&nbsp; <b class="hd">HD</b> weak grade`,
  noForms: "The FST generator produced no inflected forms for this word.",
  tapHint: "Tap a form: listen or copy.",
  noMeanings: "No meaning information.", noExampleTranslation: "(no translation in the source)",
  usedIn: (place, code) => `used in ${place} (${code})`,
  dialEast: "east", dialWest: "west", dialCompare: "cf.", dialLegend: "east = eastern, west = western", spellingVariant: "Also:",
  geo: { N: "Norway", S: "Finland", R: "Sweden" },
  ttsFailed: (msg) => `Could not get the pronunciation: ${msg}.`,
  ttsTapAgain: "The sound is ready – tap again to listen.",
  ttsOffline: "could not connect to the speech service. The first listening needs a network connection",
  ttsSlow: "the speech service did not answer within 15 seconds. Please try again",
  ttsStatus: (status) => `the speech service answered ${status}`,
  indicative: "Indicative", present: "present", preterite: "preterite", conditional: "Conditional",
  potential: "Potential", imperative: "Imperative", nonFinite: "Non-finite forms",
  affirmative: "Affirmative", negative: "Negative", baseForm: "Base form", uninflected: "Uninflected", indeclPlural: "Plural (many)",
  caseCol: "Case", formCol: "Form", singular: "singular", plural: "plural",
  comparison: "Comparison", predicative: "predicative", attributive: "attributive",
  comparative: "Comparative", superlative: "Superlative",
  nonFiniteRows: ["Infinitive", "Perfect participle", "Present participle", "Gerund", "Verb genitive",
                  "Verb abessive", "Supine", "Action (Nom)", "Action (Loc)", "Action (Com)", "Action (Ess)"],
  pos: {
    V: "Verb", N: "Noun", A: "Adjective", ADV: "Adverb", PRON: "Pronoun", NUM: "Numeral",
    CC: "Coordinating conjunction", CS: "Subordinating conjunction", PCLE: "Particle", INTERJ: "Interjection",
    PO: "Postposition", PR: "Preposition", CMP: "First part of a compound", MWE: "Multi-word expression",
    PHRASE: "Phrase", ABBR: "Abbreviation",
  },
  subtype: {
    Prop: "Proper noun", NomAg: "Agent noun", Pers: "Personal pronoun", Dem: "Demonstrative pronoun",
    Indef: "Indefinite pronoun", Interr: "Interrogative pronoun", Refl: "Reflexive pronoun",
    Rel: "Relative pronoun", Ord: "Ordinal number", Coll: "Collective",
  },
  elsewhere: "The word elsewhere",
  gtTitle: "The word in Giellatekno's Neahttadigisánit dictionary (translations, word history, examples from texts)", satniTitle: "The word in the sátni.org dictionaries",
  langName: { sme: "North Sámi", deu: "German", swe: "Swedish", est: "Estonian", fin: "Finnish", nob: "Norwegian", eng: "English", smn: "Inari Sámi", smj: "Lule Sámi", sma: "South Sámi", sms: "Skolt Sámi", spa: "Spanish" },
  relatedSami: "Related words in other Sámi languages", relatedNote: "Same origin, the meaning may differ. Source: Álgu (Kotus, Institute for the Languages of Finland).",
  placeName: "Place name", placeSource: "© Kartverket",
  placeTypes: { by: "town", tettsted: "built-up area", tettbebyggelse: "built-up area", bygdelagBygd: "village", grend: "hamlet", kommune: "municipality",
    fjell: "mountain", vann: "lake", tjern: "pond", elv: "river", bekk: "stream", fjord: "fjord", "øy": "island", "øyISjø": "island",
    dal: "valley", nesISjø: "headland", nes: "headland", vikISjø: "bay", vik: "bay", "ås": "ridge", gard: "farm", bruk: "farm",
    haug: "hill", myr: "bog", li: "slope", foss: "waterfall", sund: "strait", sundISjø: "strait", "halvøy": "peninsula", fylke: "county" },
  inLists: "In word lists:", inListsSource: "Checked translation from Sátni's built-in word lists", alsoFin: "Also:", alsoFinSource: "Headwords of the Finnish–Sámi dictionary that this word translates",
  langIn: { deu: "In German", swe: "In Swedish", est: "In Estonian", fin: "In Finnish", nob: "In Norwegian", eng: "In English", smn: "In Inari Sámi", sms: "In Skolt Sámi", smj: "In Lule Sámi", sma: "In South Sámi", spa: "In Spanish" },
  // Tietoa-ikkuna. Ääntämisen kuvaus on sovittu Divvunin kanssa (2026-10-29), älä muuta sisältöä.
  aboutWeb: (v) => (v ? `Version ${v} (web)` : "Web version"), aboutDesktop: (v) => `Version ${v} (desktop)`,
  aboutAndroid: (v) => `Version ${v} (Android)`,
  home: "To the home page", madeBy: "Made by:", openLinkMenu: "Open link", guideMenu: "User guide", guideMenuTitle: "User guide", sendFeedback: "Send feedback", feedbackIntro: "Errors, missing words, translation fixes and ideas are welcome.", feedbackOpenMail: "Open email", feedbackGithub: "Report on GitHub", feedbackSubject: "Sátni FST feedback", support: "Take part and support",
  aboutBody: `<p class="about-tagline">A North Sámi inflector and dictionary based on open-source software.</p>
    <h3>Author</h3>
    <p><strong>Juha Somby</strong><br>
       <a href="mailto:satni@somby.fi">satni@somby.fi</a> ·
       <a href="https://github.com/sombyduodji/satni-fst" target="_blank" rel="noopener">GitHub</a></p>
    <h3>Sátni FST in the media</h3>
      <div class="media-card"><span class="media-src"><span>Anarâš aavis</span><span aria-hidden="true">·</span><span>4 Dec 2026</span><span aria-hidden="true">·</span><span>Valtteri Valkeapolku</span></span>
        <b lang="smn">Kielâoppâm tuárjum digitaallij pargopiergâsijguin – Magareh muulsâiävtuh anarâškielâ uáppest láá?</b><a href="https://www.anarasaavis.fi/2026/12/04/kielaoppam-tuarjum-digitaallij-pargopiergasijguin-magareh-muulsaiavtuh-anaraskiela-uappest-laa/" target="_blank" rel="noopener">Read the article ↗</a></div>
      <h3>Language data and language technology</h3>
    <p>The dictionaries are open dictionaries of the GiellaLT community (CC BY 4.0), maintained by Giellatekno and Divvun
       (UiT The Arctic University of Norway). Their authors include Nils Jernsletten (North Sámi–Norwegian and part of
       North Sámi–Finnish), the Institute for the Languages of Finland (Finnish–North Sámi and North Sámi–Finnish),
       Marja-Liisa Olthuis and Taarna Valtonen (Inari Sámi–Finnish), Ángel Díaz de Rada and Kjell Kemi (North Sámi–Spanish),
       AKU and the Kone Foundation (Skolt Sámi) and members of the language communities.</p>
    <p>The inflected forms are made with GiellaLT's open language models (North Sámi lang-sme, Finnish lang-fin,
       Inari Sámi lang-smn and Skolt Sámi lang-sms), Norwegian inflection with Norsk ordbank (Språkbanken).</p>
    <p>Pronunciation: speech synthesis by Divvun and Giellatekno (UiT The Arctic University of Norway), the voices Biret,
       Máhtte and Sunná. The sound is fetched from the service api-giellalt.uit.no in the same way as on the sátni.org website.
       The Finnish voice of the word lists and the listening practice: Chatterbox Finnish (Finnish-NLP, MIT), with the voice
       of Harri Tapani Ylilammi's LibriVox reading (public domain). Finnish, Norwegian and English word audio for your own
       lists is downloaded only on request (list gear → Download audio) from sombyduodji.github.io (GitHub Pages).
       In the apps, the Finnish, Norwegian and English sounds for the word lists and practice are downloaded from the same address, only when you press the download button.</p>
    <h3>Feedback</h3>
    <p>If you notice a problem, contact <a href="mailto:satni@somby.fi">satni@somby.fi</a>
       or report it on GitHub: <a href="https://github.com/sombyduodji/satni-fst/issues" target="_blank" rel="noopener">github.com/sombyduodji/satni-fst/issues</a>.
       Feedback and suggestions are welcome by email.</p>
    <details><summary>Sources, licences and privacy</summary>
    <p>Licences: dictionaries © GiellaLT (CC BY 4.0, combined and extended with inflected forms),
       inflection GiellaLT lang-sme (GPL-3.0), inflection of the translations GiellaLT lang-fin (GPL-3.0) and Norsk ordbank
       (Språkbanken / National Library of Norway, CC BY 4.0), Skolt Sámi (experimental) GiellaLT dict-sms-mul, dict-fin-sms and
       dict-nob-sms (CC BY 4.0 / 3.0), Norwegian suggestions (experimental) GiellaLT dict-fin-nob, dict-swe-nob, dict-nob-sma and dict-nob-smj and Lexin Swedish–Finnish (CC BY 4.0) and Apertium apertium-sme-nob (GPL-2.0-or-later), Finnish suggestions (experimental) GiellaLT dict-smn-sme, dict-smn-fin and dict-fin-smn (CC BY 4.0), Spanish translations GiellaLT dict-sme-spa and dict-spa-sme (Ángel, CC BY 4.0), some of the English translations Wiktionary (CC BY-SA 4.0, kaikki.org) and Google SMOL (CC BY 4.0; not checked by a Sámi speaker),
       machine translations and suggestions (experimental; English, Finnish, Spanish, German, Swedish, Estonian): smi-mt with the TartuNLP Smugri model (CC BY 4.0; base model NLLB-200, CC BY-NC 4.0), Helsinki-NLP opus-mt (Apache-2.0; opus-mt-en-de CC BY 4.0), FinnWordNet (CC BY 3.0), the Spanish wordnet MCR 3.0 (CC BY 3.0), the German wordnet OdeNet (CC BY-SA 4.0) and CILI (CC BY 4.0), Wiktionary and WikDict (CC BY-SA), GiellaLT dictionaries (CC BY), Lexin Swedish–Finnish (CC BY 4.0), GiellaLT dict-est-nob (CC BY 4.0) and Apertium apertium-fin-eng, apertium-swe-nor and apertium-sme-est (GPL-3.0), human-made Swedish and Estonian words: NorthEuraLex 0.9 (Dellert et al. 2020, CC BY-SA 4.0) and Wikidata (CC0), some Finnish, English and Swedish words and new headwords YSO and Lapponica (National Library of Finland, Finto) and LAJISTO (FinBIF) (CC BY 4.0; selected and changed, not checked by a Sámi speaker), Finnish place names National Land Survey of Finland, Place Names 9/2026 (CC BY 4.0),
       sql.js (MIT). Experimental text recognition
       in the Android app: Google ML Kit (Google's terms). The photo is processed on the phone and never leaves the device,
       and ML Kit's sending of usage statistics to Google is turned off. Second reading of unknown Sámi words:
       Tesseract (Apache-2.0) and the National Library of Norway's Sámi model (Nasjonalbiblioteket, CC BY 4.0; Enstad et al. 2025). Inari and Skolt Sámi
       inflected forms in photos: GiellaLT lang-smn and lang-sms (GPL-3.0). Finnish and Norwegian word pairs in the sentence view
       for photos: Leipzig Corpora Collection (Wortschatz Leipzig, CC BY; only counts of word pairs and words, no sentences). Related words in other Sámi languages: Álgu (Kotus, Institute for the Languages of Finland, CC BY 4.0). Place names: Kartverket Stedsnavn (© Kartverket, CC BY 4.0) and Paikannimet 9/2026 from the National Land Survey of Finland (© Maanmittauslaitos, CC BY 4.0). Base map: Kartverket N250 Kartdata (© Kartverket, CC BY 4.0) and Yleiskartta 1:250 000, 2025, from the National Land Survey of Finland (© Maanmittauslaitos, CC BY 4.0), both simplified, and Natural Earth; positions of places in Sweden, and sights: Wikidata (CC0); traditional places: Museovirasto, RKY (CC BY 4.0) and Riksantikvaren (NLOD 2.0), a selection. Corpus frequencies: SIKOR (UiT, CC BY 3.0). Sátni FST is free software (GPL-3.0).
       Gradation groups: Oahpa (Giellatekno). All sources, licences and changes: the Licences button below.
       Source code: <a href="https://github.com/sombyduodji/satni-fst" target="_blank" rel="noopener">github.com/sombyduodji/satni-fst</a>.</p>
    <p><b>Android's browser component:</b> the app shows its pages with Android's WebView component. When the app opens, WebView may start the Safe Browsing service of Google Play services on the phone. In the app, Safe Browsing and WebView's usage statistics are turned off, and the app sends nothing to Google; in tests, this caused no network traffic.</p>
    <p>Full privacy policy: <a href="https://satni.somby.fi/privacy.html" target="_blank" rel="noopener">satni.somby.fi/privacy.html</a>.</p>
    </details>`,
  close: "Close", licenses: "Licences", licensesTitle: "Licences and copyright",
};

// Liput SVG:nä (emoji-liput eivät näy Windowsissa)
const FLAGS = {
  sv: '<svg viewBox="0 0 16 10" aria-hidden="true"><path fill="#006aa7" d="M0 0h16v10H0z"/><path fill="#fecc02" d="M5 0h2v10H5zM0 4h16v2H0z"/></svg>',
  et: '<svg viewBox="0 0 11 7" preserveAspectRatio="none" aria-hidden="true"><path fill="#0072ce" d="M0 0h11v7H0z"/><path fill="#000" d="M0 2.33h11V7H0z"/><path fill="#fff" d="M0 4.67h11V7H0z"/></svg>',
  de: '<svg viewBox="0 0 5 3" preserveAspectRatio="none" aria-hidden="true"><path fill="#000" d="M0 0h5v3H0z"/><path fill="#d00" d="M0 1h5v2H0z"/><path fill="#ffce00" d="M0 2h5v1H0z"/></svg>',
  es: '<svg viewBox="0 0 6 4" preserveAspectRatio="none" aria-hidden="true"><path fill="#aa151b" d="M0 0h6v4H0z"/><path fill="#f1bf00" d="M0 1h6v2H0z"/></svg>',
  fi: `<svg viewBox="0 0 18 11" aria-hidden="true"><rect width="18" height="11" fill="#fff"/>` +
      `<rect x="5" width="3" height="11" fill="#002f6c"/><rect y="4" width="18" height="3" fill="#002f6c"/></svg>`,
  nb: `<svg viewBox="0 0 22 16" aria-hidden="true"><rect width="22" height="16" fill="#ba0c2f"/>` +
      `<rect x="6" width="4" height="16" fill="#fff"/><rect y="6" width="22" height="4" fill="#fff"/>` +
      `<rect x="7" width="2" height="16" fill="#00205b"/><rect y="7" width="22" height="2" fill="#00205b"/></svg>`,
  en: `<svg viewBox="0 0 60 30" aria-hidden="true"><clipPath id="ukc"><path d="M30,15h30v15zv15h-30zh-30v-15zv-15h30z"/></clipPath>` +
      `<path d="M0,0v30h60v-30z" fill="#012169"/><path d="M0,0 60,30M60,0 0,30" stroke="#fff" stroke-width="6"/>` +
      `<path d="M0,0 60,30M60,0 0,30" clip-path="url(#ukc)" stroke="#C8102E" stroke-width="4"/>` +
      `<path d="M30,0v30M0,15h60" stroke="#fff" stroke-width="10"/><path d="M30,0v30M0,15h60" stroke="#C8102E" stroke-width="6"/></svg>`,
};
// Lipun clipPath-tunniste yksilölliseksi joka kopiolle (sama id kahdesti; outo testi 11.12.)
let flagN = 0;
function flagSvg(code) { const f = FLAGS[code] || ""; return f.includes('id="ukc"') ? f.replace(/ukc/g, "ukc" + (++flagN)) : f; }
