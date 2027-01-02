# Changelog

All releases of Sátni FST. Downloads: [GitHub releases](https://github.com/sombyduodji/satni-fst/releases).
[Suomi](CHANGELOG.fi.md) · [Norsk](CHANGELOG.nb.md)

## 1.6.7 — 2027-01-02

- **Sentence, into North Sámi:** the app now uses the same newer sentence translator as the 1.7.0 test version. A *not* is no longer lost or moved to the wrong place: *I tried not to laugh* is *Mun geahččalin leat boaguskeahttá*, *I hope not to see him* is *Mun doaivvun leat oainnekeahttá su*, and Finnish *Miksei hän kuuntele minua?* is *Manne ii son guldal mu?*
- **Sentence, into North Sámi:** sentences that begin with a greeting, an apology or *But* stay whole: *Excuse me, where is the station?* is *Ándagassii, gos lea stašuvdna?* Word order, endings and everyday words are corrected in many other sentences too, in Finnish, Norwegian and English. *I will wake him* is *Mun bovttán su*, *Did he leave me?* is *Guđiigo son mu?* and *Nobody will leave me* is *Oktage ii guođe mu*.
- **Sentence, from North Sámi:** *Bures! Mo dus manná?* is *Hi! How are you?*, *Mus manná bures* is *I am doing well*, *Mun lean náitalan nissonolbmuin* is *I am married to a woman*, and *Mun human Tronda beatnaga birra* is *I speak about Trond's dog*.
- **Search:** passive forms that gave no result are now found: *ásahuvvojedje* → *ásahit*, *váldojedje* → *váldit*.
- **Games:** *Check* works with the first tap when the keyboard is open. In *Árvit*, the word and your streak are right also when the game is open over midnight, and a broken streak is no longer shown.
- **Sounds and backup:** restoring sounds from a file works better on slow phones and shows how far it is, and you can cancel it. Restoring a backup no longer makes a second copy of a word list you already have.
- **Home page:** the card for Sámi National Day fits on a narrow screen with very large text.
- **Computer:** the Tab key no longer gets stuck on a closed row.
- **QR codes:** the largest list codes can be read from a picture.
- **Practice:** choosing topics and the *Start* button no longer stop working when a sound download or sound check finishes while the page is open.
- **Shared links:** a shared Inari Sámi game opens in Inari Sámi also right after the start, and a shared practice opens also when the games are set to Inari Sámi.
- **Backup:** if a backup doesn't fit on the device, *Replace* now leaves everything as it was. Before, your own word lists could disappear.
- **Start:** if the network sends something other than the dictionary, such as a login page, the app no longer gets stuck: it tries again or shows a *Try again* button.

## 1.6.6 — 2026-12-28

- **Full storage:** if the phone's or computer's storage filled up completely, the app could lose your own lists, favourites, settings and other saved data. Now the app keeps a second copy on the device and puts missing data back at the next start. A message tells you when a change couldn't be saved.
- **Computer versions:** the latest changes are now saved also when you close the program right after a change, and when the system closes it, for example when you log out.
- **Sentence, into North Sámi:** some sentences came out with the opposite meaning. *We have no more milk* is now *Mis ii leat šat mielki*, *Put on your jacket* and Norwegian *Ta på deg jakken* use *coggat*, and *Take off your shoes* and *Ta av deg skoene* use *nuollat*.
- **Sentence, into North Sámi:** many plurals and everyday words are corrected: Finnish *uutiset* → *ođđasat* and *häihin* → *heajaide*, Norwegian *øya* → *suolu*, *dyr og planter* and *Barn leker* → *Mánát stohket*, English *cats and dogs*, *experiences* and *works*. Also *bigger* and *biggest*, *each other*, *degrees below zero* and Finnish *Mihin aikaan?*
- **Sentence, from North Sámi:** *lea cuovkkas* is *is broken*, *lea buozus* is *is sick*, *Mus lea eará biila* is *I have another car*, and *Juovllat bohtet* is *Christmas comes*.
- **Search:** Finnish *huomenta* finds *buorre iđit*, and English *bird* opens *loddi* first. Long translations in the suggestions are no longer cut off on narrow phones.
- **Sharing text to the app:** a long text no longer freezes the app for several seconds when the app is in Finnish.
- **Word card:** the 🔈 next to a meaning now also appears on a card opened right after the app starts. With very large text, the search field and the buttons in windows fit on the screen.
- **Linux (AppImage):** the bundled system libraries have the latest security fixes.

## 1.6.5 — 2026-12-26

- **Web app:** favourites and search history are no longer lost when the app is open in two browser tabs, and the language no longer changes back.
- **Web app:** the dictionary still opens without a connection right after an update.
- **Sentence, into North Sámi:** *I wash my hands* is now *Mun basan iežan gieđaid*: your own things get *iežan* or *iežat*. Also corrected: *hair*, *Come to me*, *in our house*, *Merry Christmas to everyone*, Finnish *Haluan tuota kahvia* and *He näkevät toisensa*, and Norwegian *Mandag begynner skolen* and *Kom uten meg*. An unknown word in a Finnish sentence stays in brackets and the rest is translated.
- **Sentence, from North Sámi:** *mu mánáid birra* is *about my children* (it was “about my about the children”). The answer no longer depends on which language you used before.
- **Sentence and word card, in Finnish:** *Mu eadni* is *Minun äitini*, not *Minun äidini*; the same for *poikani*, *kattoni* and *käteni*.
- **Photo:** a sentence in a photo is inflected correctly also when it is translated into another language than the app's.
- **Search:** an ordinary word comes before a rare Sámi word that is spelled the same (Finnish *silta* → *šaldi*, Norwegian *bordet* → *beavdi*).
- **Downloads:** when the sound server limits the number of downloads, the app waits and continues by itself.
- **Games:** a wrong option is no longer sometimes also a right answer, and the settings button stays on the screen with large text.
- A Sámi name in a shared sentence no longer turns the translation the wrong way, the notes on the word card are in the app's language, and the word of the day does not repeat on the next day.

## 1.6.4 — 2026-12-26

- **Search:** everyday words open the right word first. *cat* now opens *bussá*, *church* *girku* and *hand* *giehta*. Inflected forms open the same word as the base form (Finnish *joen* → *johka*, Norwegian *barna* → *mánná*), and ordinary words come before names that look the same (Norwegian *døra* → *uksa*).
- **Search:** pressing Enter quickly opens the same word as waiting for the suggestions. English *my*, *their*, *she* and *him* open the right pronoun, and Sámi words typed without Sámi letters are found more often (*cuojahit* → *čuojahit*).
- **Sentence, into North Sámi:** many everyday sentences are now right from Finnish, Norwegian and English: names (*wait for Biret* → *vuordit Bireha*), weekdays, *my own*, *each other*, *without me*, and two nouns that belong together. *Bag* is now *lávka* or *seahkka* instead of *busse*, which usually means a bus.
- **Sentence:** the word *constructor* no longer breaks the translation.
- **Web app:** starting without a connection no longer tries to download all the sounds again.

## 1.6.3 — 2026-12-25

- **Lause (sentences):** a *not* no longer disappears from the Sámi translation. *Røyk ikke her!* or *She had no friends* could come out as the opposite; now *Ale borggut dáppe!* and *Sus eai lean ustibat.* Also corrected: *Have you read…*, *Why did you not…*, *I want to work*, *so tired that he cannot…*, *got married*, *Can I pay by card?* and many other everyday sentences, in both directions and all three languages.
- **Lause:** a short Sámi sentence no longer freezes the screen for a moment on Android. An earlier translation is redone after you change the app language.
- **Dictionary:** English for about 230 common words that had none. The inflection table shows translations of the forms in English too. *ráidu* also means “series”. A translation is no longer cut at a comma inside brackets.
- **Search:** an inflected form of a common word comes before a rare word without a translation (*oahpaheaddjit* → *oahpaheaddji*).
- **Photo:** a photo that is too small gets its own message, and a failed photo no longer leaves the previous photo's words on the screen. A capital letter at the start of a sentence no longer turns an ordinary word into a name. English can be chosen as the photo's translation language in every app language, and *Choose words* works in English. A hint is shown when the text of the photo is in another language than the app.
- **Practice:** *Telling the time* works in English too, and without a connection the sounds play in the app's language.
- **Web app:** if the connection breaks while the app is loading, it tries again and then shows a clear message and a *Try again* button.
- **Android:** the bars at the top and bottom of the screen follow the app's own light or dark theme.
- Larger text size (130 %) no longer cuts off button texts, and the sentence field and the report form have names for screen readers.

## 1.6.2 — 2026-12-24

- **Photo:** looking up the words of a photo no longer freezes the app. A busy Finnish photo could freeze the screen for up to a minute or more on Android; the words are now checked in small parts and the screen keeps responding. The word lookup is also faster.
- **Photo:** a photo with a transparent background (for example a PNG screenshot with black text) is read again; before, it said “No text was found in the photo”.
- **Photo:** a quick double or triple tap on *Choose a photo* opens only one photo picker.
- **Árvit:** answering on a game that was already stopped no longer shows an error or saves the guess.

## 1.6.1 — 2026-12-23

- **Sámi word pronunciations downloaded with 1.5.x** play again right after the app starts. Before, the first listen after starting could stay silent or fall back to the online voice, because the clips are stored under their old address.
- **About → Sources, licences and privacy** now explains Android's WebView component and Safe Browsing (turned off in the app; nothing is sent to Google) and links to the full privacy policy at satni.somby.fi/privacy.html.

## 1.6.0 — 2026-12-22

- **User guide in the app** (*More → User guide*): a quick start and the full guide in Finnish, Norwegian and English, with a table of contents and *Open* buttons that take you straight to the right page.
- **Lause in English:** sentence translation now also works with the English interface (English → North Sámi and North Sámi → English).
- **Practice continues where you left off:** *Continue* starts from the same card and round, not from the beginning. A word list's *Practice* button starts practising straight away.
- **Games:** a word you got wrong comes back a few questions later and has to be answered right twice (also in the three-lives game and the 60-second challenge). Games no longer add words to Practice's review words, so the *Review* switch is gone from the game settings; mark words for review in Practice. Back during the answer feedback now leaves the game at once.
- **Shared lists:** a new *Open shared link* dialog (paste, open, QR image or file). A received list that you already have, in any word order, opens your own list; if it has more words you can add the missing ones or save it as a new list.
- **Navigation:** tapping the current tab in the bottom bar again takes you back to that section's main view. The *More* menu has a new layout, and empty history and favourites show a hint.
- **Android:** links to satni.somby.fi open straight in the app (Android 12 and newer). Tablets and unfolded foldables rotate freely; phones stay in portrait.
- **99 new Finnish translations** from a native North Sámi speaker (for example *telefončoahkkin* = puhelinkokous, *bálges* = paliskunta).
- **Backup:** merging keeps your sent *Help with translations* answers. A move link now says that the data comes from a link.
- **Security:** the desktop app also sends its content security policy as a header, and on Linux keeps Chromium's sandbox on wherever the system allows it.
- **Word card:** the gradation line shows a strong and a weak sample form for every word (*leat, lean*; *máŋga, máŋgga*). A question-clitic form opens the verb first (*gullogo* → *gullot*, kuuluuko).
- **Search:** a compound typed with hyphens is found (*boazo-guohtun* → *boazoguohtun*). A shared word link (…/app/#/sana/…) opens the word card in the app.
- **Lause:** a capitalised *Mun* in the middle of a sentence is translated, a dash between words is kept, and the other meanings offered for a verb are in the same form (*Mii mannat* → *menemme*, *kuljemme*).
- **User guide:** how to add the web app to the Home Screen on iPhone and iPad.
- **Downloaded sounds:** large audio downloads (more than about 19,000 clips) work again in Chrome, on Android and in the desktop apps. Sounds are now stored in 16 parts, and earlier downloads are moved over once, automatically. The first word you listen to after starting no longer waits for the list of downloaded sounds, and new Sámi word-audio sizes appear as soon as they are published.
- **Offline:** update checks say there is no connection instead of *Up to date*, and sound downloads stop at once when the connection drops and offer *Try again*. Divvun speech gives up after 15 seconds with its own message.
- **Privacy (Android):** the app contacts only its own addresses. The web view's own Google lookups and Safe Browsing checks are off; the privacy page describes this.
- **Backups and files:** clear messages for files that are too big, unreadable or damaged, and for restores that fail. A failed *Replace* restore is rolled back, so your data stays.
- **Lause** starts with an empty sentence; *Restore previous sentence* brings the last one back.
- Fixes: the bottom bar comes back after the keyboard closes in phone browsers; no focus ring on a tab after the Back key; Esc closes help and settings windows first; a double tap on *Next* in Practice no longer skips a card; the listening game offers your own lists whose words have downloaded audio; a list's *Play* button starts the chosen game; the first-run language choice can't be closed without choosing; bottom bar labels fit again after a text size change; a long press removes a word from the menu history on Android; the game statistics say *best score*; the typing game gives no point after a wrong try; the keyboard closes after searching with Enter; settings titles and labels fit at the largest text size; 16 short Sámi pronunciations ending in -s were re-cut so the final *s* is heard.

## 1.5.3 — 2026-12-17

Web version only (satni.somby.fi); the Android, Windows and Linux apps are unchanged at 1.5.2.

- **Sounds play straight away in the web app.** With many pronunciations downloaded, each sound could wait about 4 seconds on a phone, and several at once could hang for minutes and stop the dictionary from opening. Sounds now start at once.

## 1.5.2 — 2026-12-17

- **Listening game:** your own list words with downloaded pronunciations now play even when a different voice is chosen in Settings (for example, pronunciations downloaded with Biret and Sunná chosen). Before, the game offered these words but stayed silent.
- The bottom bar comes back after the keyboard closes in phone browsers.
- Back during a game's answer feedback goes to the game menu with one press.
- **Android:** the app no longer closes when it goes to the background after you have opened many words (about 50 or more) in one go.
- Restoring a backup keeps your choice of Sámi word pronunciations (Top 5 000); before, you had to choose it again.

## 1.5.1 — 2026-12-13

- **Games now play downloaded pronunciations of your own list words.** A word that has no built-in recording (for example *čoarbbealli*) stayed silent in games even when its pronunciation was already on the device. It now plays offline, as it does in Practice.
- **Android:** reopening the app after Android had closed it in the background no longer searches an old shared word again; you return to where you were.
- The translated greeting on Home now changes language straight away.

## 1.5.0 — 2026-12-13

Your own word lists, shareable practice and games, a backup file, downloadable pronunciations, and a new address: **https://satni.somby.fi**.

- **New address for the web app and home page: [satni.somby.fi](https://satni.somby.fi).** The old address still works and shows a card that takes you to the new one, bringing your favourites, history, own lists and other data along.
- **Your own word lists** in Word lists: add words from the dictionary, practise them in Practice and play them in every game. Share a list as a link, a QR code or a `.satni` file; the receiver saves it with one tap. Built-in lists can be copied into your own. Favourites are an automatic list (★).
- **Share a practice or a game** (for teachers): the share button in Practice and in the game menu puts the chosen topics and settings into a link or QR code.
- **Practice in Norwegian and English** too: 3,190 cards with Norwegian audio (including 144 clock times) and 3,039 with English audio.
- **Backup:** *Settings → Backup* saves your settings, own lists, favourites, history, practice progress and game records in one `.satnibackup` file, to restore on any device. Downloaded voices can be saved separately as a `.satnivoices` file.
- **Sound and downloads** (*Settings*): Máhtte and Sunná are downloadable voice packs (Biret stays built in); Sámi word pronunciations in all three voices (*Top 5,000* or *Top 10,000*), and Finnish, Norwegian and English word audio for your own lists. Pronunciations play from the device when downloaded, also offline. *Check for updates* checks only when you tap it.
- **Lause (sentence translation):** hundreds of improvements, above all Norwegian and English in both directions. Long texts are translated sentence by sentence with progress and a working *Cancel*; the text limit (300 characters by default) can be raised to 2,000. Purpose after a verb of motion: *Mii mannat ihttin vuovdái murjet* = Menemme huomenna metsään poimimaan marjoja.
- **Search:** *Did you mean* for typing errors (*cahcci* → *čáhci*); searches work without ä/ö/æ/ø/å; English and Norwegian ignore a leading article or infinitive marker; expressions from the word lists are found (*how are you* = *Mo manná?*); a *Missing a word?* form.
- **Dictionary:** 96 new Finnish translations from native speakers, 659 new *-vuohta* words, 2,941 compound suggestions (marked *unchecked*), labels for vulgar or offensive Spanish translations, and pronoun forms linked to the right base word again.
- **Word card:** *Share word*; the word-list translation can be listened to; translations in other Sámi languages are marked with their language.
- **Same layout everywhere:** the bottom bar (Home, Word lists, Practice, Games, Lause, More) on phones, tablets and desktops; Back and Esc close views. Larger tap targets and better contrast.
- **Inari Sámi** games and word lists are fully marked as Inari Sámi in every interface language.
- **Fixes:** the app starts with damaged settings or blocked site data; Android no longer closes when the web view crashes; many fixes for narrow screens and large text.

## 1.4.0 — 2026-12-08

New word lists and games, a new start page and Practice in the bottom bar.

- **New start page.** The word of the day is the main card, with two of its inflected forms (tap one to open the inflection table at that form) and a speaker button. *Continue where you left off* starts your latest practice again. On phones the tools are in the bottom bar; on wide screens (web and desktop) they are icons at the top right and the page has two columns.
- **Practice in the bottom bar** (Finnish user interface; in the header on wide screens). Its settings (direction, thinking time, order) are behind ⚙ and the instructions behind ?.
- **New word lists**, with recordings in three voices (Biret, Máhtte, Sunná, from Divvun) and listening practice:
  - *Home*: House and rooms, Furniture, Kitchen, Electricity and devices, Bathroom and cleaning, Tools.
  - *Food*, grouped like a shop: Milk and eggs, Bread and grain, Meat and fish, Dry goods, Drinks and ready meals.
  - *Verbs*: 109 verbs by topic, including Moving and resting (*vuoiŋŋastit*, *nohkkat*, *čohkkedit*, *njuiket*). *Verbs: present tense* practises them in all nine persons (981 cards: *I go* → *mun manan*).
  - *The body*, *Clothes*, *Feelings*, and *Fishing and hunting* (42 words: fish, fishing, hunting); snow and ice words.
  - *Greetings* renewed: 8 sections, 38 expressions with answers, and farewells to one, two or more people.
  - Word lists can also be searched in Inari Sámi.
- **New games:** *Muitte* (memory game), *Árvit* (a daily word puzzle; share a won game), *Dictation* in Čále (listen and write), and a 60-second challenge in Vállje, Čále and Guldal (wrong −3 s, five in a row +2 s, your own records).
- **Games:** in the topic games the Sámi word is spoken (the question when it appears, the right answer after you answer); every topic-game word has recordings in three voices. Related games are combined (Everyday: in the shop, at the bank, getting around; eating and drinking in Food; reindeer in Animals), and *Clock times* is one game that moves from whole and half hours to five-minute steps. The new game menu has sections and word counts; language, lives, results and rules are behind ⚙.
- **North Sámi definitions removed** (GiellaLT dict-sme) at Giellatekno's request: that dictionary is unfinished and unchecked.
- **Lause** suggests the other direction when the text looks like the other language. Non-normative *komiššuvdna* and *komišuvdna* find *kommišuvdna*.
- **Help with translations:** answers from a native speaker brought new Finnish translations (*kulturinstitušuvdna* = kulttuurilaitos, *hávdesadji* = hautausmaa).
- **Guide** renewed in four groups: Search and word card, Learn, Tools, Settings and help. Search takes 1–3 words; longer text goes to Lause.
- **Fixes:** the number 1 is written correctly in every language (*1 word*, *+1 meaning*); downloading the dictionary in Firefox no longer stops with "Error in input stream"; negative imperatives have Finnish translations in all persons; other languages on the word card list their meanings in order; changing the language in the middle of a game question asks it again in the new language; tapping an old Lause chip no longer fails.

## 1.3.0 — 2026-12-05

All possessive forms, in search, on the word card and in the inflection table; more meanings on the word card.

- **Possessive forms.** Every noun, adjective and verb gerund the North Sámi generator can inflect now has its possessive forms: about 4.9 million forms (*eadnán* = my mother, *ruovttustis* = in his/her home, *mánáidasaset* = to their children).
  - Searching any of them finds the word, and the card explains the form: *etniidanguin* ≈ *äitieni kanssa*, "comitative plural, possessive suffix (my)".
  - The Finnish translations have their own possessive forms from GiellaLT lang-fin, checked with Voikko (*äitini*, *kodissaan*, *työskennellessäni*); Norwegian uses its own word order (*moren min*, *til barnene sine*).
  - The inflection table has a folded *Possessive suffixes* section with person chips (*mun*, *don*, *son* … *sii*); adjectives also by degree. A searched possessive form opens it at the right person with the form outlined. Verbs show the gerund with possessive suffixes (*barggadettiinan* = while I work).
  - Adjectives show the comparative and superlative in all cases (*buorebus*, *buoremusas*).
  - Photo search and Lause recognise them (*viesustis* = *talossaan*, *bargguideamet* = *töidemme*).
  - Hyphenated compounds take the forms of their last part when their own forms match it (*ABC-girján*).
  - **Finnish search** finds possessive forms too: *äitini* opens *eadni* and shows *eadnán*; *kodissaan* = *ruoktu* ≈ *ruovttustis*.
  - Every form was checked with the North Sámi analyser and the Divvun speller; 1,311 forms that failed were left out.
  - In the apps the forms come with the installation (the Play version as part of the download, about 33 MB more). In the web version they are downloaded only when you ask for them (33 MB).
- **All forms.** The *All* tab is grouped: inflected forms, comparison by case and possessive forms by person, with jump chips and a readable name for every form.
- **Word card.** The translation box shows up to four meanings, as many as fit (*mustua, tummua, synketä, häipyä*); *More ›* opens the Meanings tab at the top of the screen. Tap the Sámi headword to copy it.
- **Search.** *ingo* is found as *in* + *-go* before the name *Ingo*; *-nai* is described as western dialect.
- **Possessive suffixes word list** in the People group: *eadni* in all nine persons (*eadnán* = my mother … *eadniset* = their mother) and eight family words in the my, your and his/her forms (*áhččán*, *áhččát*, *áhččis*); recordings in three voices, listening practice and a game.
- **Word lists.** *Pronouns* includes the accusative forms; four words that lost their card link in 1.2.0 link again (*deike*, *tomáhtta*, *gáhtta*, *njuolgga*).
- **Place names from their parts.** A place name without a Finnish translation gets one from its parts when they are in the dictionary: *Ohcejohnjálbmi* ≈ Utsjoensuu, *Deanuleahki* ≈ Tenonlaakso (53 names, marked approximate).
- **Lause:** *eai čohkkán* = *eivät istuneet*, *goappát beale* = *molemmin puolin*, compounds with a place name stay one word (*Tenonlaakson*).
- **Pick sentence** (photo search) now guides you: the words in the photo pulse, a hint says any word of the sentence will do, and the chosen sentence flashes before the translation.
- **Other languages, compact:** a setting chooses whether other languages show on the word card one per line (expanded) or on a single line (compact: *enni* Inari · *iednne* Lule …).
- **Ordinary form first:** a possessive reading no longer hides an ordinary inflected form (*gáttátgo* = luuletko, *biilabárttis* = auto-onnettomuudessa, *linját* read from a photo = *linjját*).
- **Suggestions from three sources always shown:** a word with no Finnish or Norwegian translation in the dictionaries shows a suggestion when at least three independent routes agree (61 Finnish words, *heahpatvuohta* ≈ *häpeä*; 28 Norwegian, *sihke* ≈ *både*, *njuolggus* ≈ *rett*), marked as machine translation and searchable. About 93 % were right in a test. Two-source Finnish suggestions and Apertium's Norwegian stay behind their switches in Translation languages. **Inari Sámi** in the mini game and word lists can now also be turned on under Inari Sámi in Translation languages.
- **Finnish and Norwegian as other languages:** in the Finnish app you can now tick Norwegian under Other languages (and Finnish in the Norwegian app). It shows on the word card only, with suggestions marked; search is not affected.
- **Fixes from a user test (30.11):** a search with no results no longer shows the previous word's translation; Sanastot returns to the same place in the list after a word card; text shared to the app opens even when Sanastot, Peli or Lause is open; long headwords shrink instead of breaking mid-word at large text sizes; the mini game no longer keeps a hint-like border on touch screens, and a 0-point game is not a top result; *Recent searches* shows your searches before favourites; Lause takes up to 300 characters (very long text froze it) and puts adjectives before a noun in the attributive form (*uusi auto* = *ođđa biila*, *saamelainen kulttuuri* = *sámi kultuvra*, *Hän on saamelainen* = *Son lea sápmelaš*); *toissapäivänä* = *ovddit beaivi*. Also: the negative verb (*ii*) has a table of its forms; a fast second tap no longer hits the next screen (a double tap in Settings could change the app language); Lause spaces punctuation correctly (*Eadni – áhčči*, *Mun (eadni)*); word classes in the result list are written out; the same suggestion is not shown twice; a fallback language is not shown when another chosen language already gives a translation; the writing game's *Show Sámi letters* works with one tap.
- **Search order:** a Sámi headword you type exactly now comes before another word's inflected form even when it has no translation in your language (*doarvái* = enough, not *doarvi* in the illative; *okte*, *kárten*, *guoddalus*). Forms of very common words still come first (*mana* = *mannat*).
- **Words:** weekday + evening, morning and night, e.g. *sotnabeaieahket* (Sunday evening), *sotnabeaieahkes* (on Sunday evening), *mánnodatiđit*, *bearjadatidja*: 35 words, seven days. **Old terms replaced:** English translations from an old source used "Lapp" (*Lapp brogue*, *Mountain Lapp*, *sing in the Lapp style*); they now say Sámi and joik. *sápmelaš* (adjective) = *saamelainen*.
- **Two-word searches:** a negative verb, personal pronoun or Finnish negation before a verb now finds the verb form (*in boađe*, *eat mannan*, *ale mana*, *mun ledjen*, *en tule*). **Suggestions in the translation box:** a word with no dictionary translation shows its marked suggestion in the box itself (dashed border). The search field selects the previous word on the first tap, so typing replaces it. A wrong answer in the mini game shows what the chosen word means. *lehket*, *leamaš* open *leat*. Fixed: wrong German suggestions for basic words (*don* = du, *lohkat* = lesen), wrong South Sámi translations (*leat* = *årrodh* only).
- **Lause from Sámi reads sentences better:** a word that can be the missing verb is read as the verb (*Nieida lávlu* = Tyttö laulaa, not "Tyttö laulu"); an adjective that cannot be predicative becomes the noun in its case (*mannat vuovdái* = menemme metsään); a capital letter at the start of a sentence no longer turns an ordinary word into a name (*Soffá guoras* = Sohvan äärellä, *Lea* = On); with verbs like give, tell and read, people take -lle (*addá biepmu mánáide* = antaa ruoan lapsille); an object before an illative noun stays an object (*lohká girjjiid mánáide* = lukee kirjoja lapsille). Test sentences (3,508): chrF2 58.58 → 58.66.
- **Mini game:** a word from the results opens its card and Back returns to the results; an unfinished game is kept when you start another one (each game type keeps its own); unfinished games in the choose mode say how many were right, not points. **Word lists:** the word bubble shows the meaning and, for an inflected form, its base form. **English:** the common name comes before the Latin one (*fox (Canis vulpes)*); *álbmot* = people. *liisen* ≈ leasing.
- **Search suggestions** put ordinary, common words before names (*gir* → *girji* first). A wildcard search with too few letters (`*a*`) says how many letters it needs.
- **Words from your reports:** *vuođđobuvttadeapmi* = alkutuotanto, *biebmobuvttadeapmi* = ruoantuotanto, *skábmadeaivvadeapmi* = kaamostapaaminen, *goatnil* also akanvirta; *lulli* = etelä (not itä). Lause picks between two verbs with the same form from the words around it (*Lottit girdet* = Linnut lentävät). The Inari Sámi choice shows *BETA* (fits at large text sizes), and the header is compact on low landscape screens.
- **Word pairs in search (BETA):** A search of two or three words that is not a headword builds a translation from the words, the way Lause does: *mu namma* ≈ minun nimeni (my name), *stuorra viessu* ≈ iso talo, and Finnish *minun nimeni* ≈ mu namma. Each word is a chip that opens its card, and in sure cases the card suggests the right form (*mun namma* → mu namma, *ođas biila* → ođđa biila). Pronoun + verb (*mun boađán*) still opens the verb's table at that form. Lause: a genitive pronoun before a noun gives the Finnish possessive suffix (*su váhnemat* = hänen vanhempansa, *mu ruovttus* = minun kotonani) and, in Norwegian, the definite form and a possessive by gender (*mu namma* = navnet mitt, *mu stuorra viessu* = mitt store hus). Word-pair search makes about 28 % fewer database queries. A Sámi word typed without its Sámi letters is shown correctly spelled, with a “Did you mean” line (*ollugo maksit* → ollugo máksit), and the speaker button reads the Sámi side aloud. Word pairs are now on by default (they can be turned off in settings), and the card reminds that searching one word at a time is most reliable. A word with several meanings can be switched to another one (*change*: *ollugo diibmu lea* ≈ paljonko kello on, how much is the time). Switching also works from Finnish into Sámi (*paljonko kello on*: kello = diibmu, tiibmu or biellu). A quick double tap on *change* no longer picks a meaning by itself, and changing the language resets the choices. Norwegian word pairs read as more natural Norwegian (*ollugo diibmu lea* ≈ hva er klokka, *stuorra viessu* ≈ stort hus, *dát girji* ≈ denne boken, *viesu duohken* ≈ bak huset, *boađátgo don* ≈ kommer du).
- **Lause, Finnish to Sámi:** the verb is recognised after a conjunction and after a personal pronoun even when the word also looks like a noun: *Minun nimeni on Matti ja asun talossa* = *… ja orun viesus*, *hän tuli kotiin ja söi* = *son bođii ruoktot ja borai*.
- **Lause, Finnish to Sámi:** everyday sentences corrected after the dictionary's human-translated examples: *pidän sinusta* = *liikon dutnje*, *minun pitää mennä* = *mun galggan mannat*, *minun täytyy* = *mun ferten*, *koska* (because) = *danin go*, *puhun suomea* = *human suomagiela*, *tänä vuonna* = *dán jagi*, *ostan kengät* = *oasttán gápmagiid*, *avaa ovi* = *raba uvssa*, *hyvää huomenta* = *buorre iđit*.
- **Norwegian:** Sámi postpositions are placed correctly more often: *skogens gjennom* → *gjennom skogen*, *sorgens rundt* → *om sorgen*. Gender and number agree more often: *mange dager*, *et horoskop*, *femte mars*, *blå øyne*.
- **Skolt Sámi:** derivation codes (*Der/NomAct*) no longer appear as words.
- **Search and Lause:** the inflected forms of 223 Finnish verbs are found (*pelkään*, *harkitsin*, *totesi*); example sentences with swapped languages corrected.
- **Lause, Finnish to Sámi:** the translation now shows also for sentences with *kanssa* (*Menen ystävän kanssa kauppaan*), *hyvää huomenta* or *tänä vuonna*; the result line used to stay hidden.
- **Lause:** *hänen on mentävä* = *son ferte mannat*, *älkää menkö* = *allet mana*, *viiden minuutin päästä* = *viđa minuhta geahčen*, *kanssani* = *muinna*, *sinun takiasi* = *du dihte*.
- **Sámi → Norwegian:** word choice and word order are right more often: *busse* = *buss*, *viđa* = *fem*, *mii* = *som*, *dihto ášši birra* = *om en viss sak*, *in leat oaidnán* = *jeg har ikke sett*.
- **Sámi → Norwegian:** definite forms (*biila mii lea olgun* = *bilen som er ute*), adjective gender (*huset er fem år gammelt*), prepositions (*mun orun Romssas* = *jeg bor i Tromsø*) and a more usual translation for about 200 words.
- **Inflection table and Lause:** the ending *-han* goes on the first word of the clause: *inhan mun mana* (not *mun inhan mana*), *mananhan mun*.
- **Endings on other words:** Finnish vowel harmony in compounds (*samanniminenkö*, *lähdevesikö*), dual pronouns (*hekö (2)*), and no endings on words that don't take them (*milj.*).
- **Finnish translations:** 39 new checked translations (*giellaarena* = *kieliareena*, *unnitlogugiella* = *vähemmistökieli*, *giliskuvla* = *kyläkoulu*).
- **Greetings:** *buorre beaivi*, *buorre eahket*, *buorre iđit* and *buorre idja* now have Finnish translations.
- **Shared text (Android):** 1–3 words are searched as a whole (word, expression or word pair); 4 or more open in Lause when the interface is in Finnish. The direction follows the text, and at most the first 20 words are used.
- **Sending messages:** reports and translation suggestions are shown in a window first: Send with email app opens your default app, and for webmail (such as Gmail in a browser) the message and the address can be copied with short instructions. The desktop BETA is an app of its own with its own settings.
- **Help with translations** (start page and More → Take part and support): help with ten words at a time; the two most common first, the rest vary. Choose the Sámi language (Inari and Skolt if enabled in the settings) and a task: confirm a machine suggestion, translate a missing word, or say whether a suspicious translation is right. *Check and send* lists every answer before sending: remove one that went wrong (that word is not asked again) or bring it back. All answers go in one message (to a Windows email program in parts; *Copy message* always takes them all). Unsent answers stay with the right word when the dictionary updates. Answers are sent from your own email and checked before anything changes in the dictionary. The first answers already brought 126 new Finnish translations (*rahpanáigi* = aukioloaika, *jietnagirji* = äänikirja).
- **Multi-word expressions:** the 45 most common in the corpus (*earret eará* = among other things, *danne go* = because, *maŋŋel go* = after, *dan botta go* = while) were checked in Finnish by a native speaker: 34 corrected and 12 new headwords. Lause translates them as one unit.
- **Pick sentence (photo):** tap the first and the last word of the sentence; everything between them is translated. Tapping the same word twice still picks the sentence automatically.
- **Fixes:** *kumpi* has its plural nominative (*goappát* = kummat); *goabbat* and *guhtet* inflect (*goappat* = kummankin); *goappat beale joga* = molemmin puolin jokea; a word shared from another app opens at the top of the page; long possessive forms wrap on narrow phones; table sections can be collapsed.
- **Lause from Sámi:** into Norwegian, *In mun mana*, *Iihan son mana* = *jeg går ikke*, *han går ikke*, and *Boađát go?* = *kommer du?*; into Finnish, *Ferten vuolgit* = *minun täytyy lähteä*, *Mun galggan mannat* = *minun pitää mennä*, *Mus ii leat dilli* = *minulla ei ole aikaa*, *Lea go dus dilli?* = *onko sinulla aikaa?*
- **New start page:** greeting and date in Sámi, word of the day with audio, quick tiles (Word lists, Practise, Game, Photo, Sentence), recent searches with meanings, and *Help with translations*. Recent searches also show when you tap the empty search box; history and favourites are in the More menu, which has two buttons: Settings and Take part and support.
- **Sentence, Finnish to Sámi (a native speaker's answers):** *voin hyvin* = *veaján bures*, *minuun sattuu* = *mus lea bávččas*, *pidä hauskaa* = *návddaš*, *nähdään* = *oaidnalit*, *terveisiä kotiin* = *dearvvuođat ruoktot*, *näytät väsyneeltä* = *orut váiban*, *soitan sinulle huomenna* = *riŋgen dutnje ihttin*; *lähteä* = *vuolgit*, *olen ollut* = *lean leamaš*, *kotoa* = *ruovttus*, *kolmen aikaan* = *golmma áigge*. Word choices in Sentence are saved as the word itself, so an update can't move them to another word.
- **Back** always closes the most recently opened window when several are on top of each other.
- **Parallel forms:** when a noun has two accepted forms, the more common one comes first in the table (*bearraša* before *bearraha*, *geavaheamis* before *geavaheames*). Both are still shown and found in search.
- **Word lists: search and consonant gradation.** Word lists start with a search that finds topics, words and rules, and the Grammar group has a consonant gradation table with examples (*sámegiella → sámegiela*): all three grades III, II and I, searchable by consonants or by word.
- **English:** *house* now finds *viessu* first.
- **Thanks:** the *Support* window has a new *Giitu!* card that opens a page thanking those who have helped (special thanks: Ari Halvari, Eemeli Somby and Kultur-Ville). The *About* window has a new *Sátni FST in the media* section (Anarâš aavis, 4 Dec 2026).

## 1.2.0 — 2026-11-29

Question and focus endings in the inflection table, new word lists and games, 327 new compounds, one card for words with two spellings, and photo search and Lause as regular tools.

- **Question and focus endings.** A box above every inflection table shows the forms with *-go* (question), *-ge* (also; in negative sentences: either), *-nai* (also), *-son* (I wonder) or *-han* (after all), or without them.
  - With *-go* and *-son* the verb comes first, as in a question: *oaččungo mun?*, *oaččungoson mun?*
  - The negative verb takes the ending (*ingo*, *inge*, *inhan*). It takes no *-nai*, and the imperative takes none. *-son* is shown only for verbs.
  - With form translations switched on (experimental), the Finnish translations get the same ending: *menenkö minä?*, *enkö minä mene?*, *menenköhän minä?*, *en menekään*.
  - Searching a form with an ending (*ožžogo*, *boađátgo*) opens the word that the ending can attach to, with the ending selected and the form outlined. Finnish *tuletkohan* finds *boađátgoson*.
  - All 603,248 forms were checked against GiellaLT's North Sámi generator, and the Finnish forms with the Voikko spell checker.
- **One card for two spellings.** About 1,300 words written in two ways in the sources, with or without a double consonant (*tomáhta*, *tomáhtta*), with *s* or *š* or *a* or *á* (*addes*, *addeš*), or with or without a hyphen or space (*čáhppesvielgat*), now share one card. Either spelling finds it, and the card shows the other (*Also: tomáhtta*). The pairs were checked against Pekka Sammallahti's dictionary and Termwiki on sátni.org; pairs that turned out to be different words, such as *ovdal* and *ovddal*, stay apart.
- **New word lists:** *Olla: leat* (To be) with *leat* in all nine persons, affirmative and with the negative verb; the *Arki* group (In the shop, At the bank, Getting around, Eating and drinking; 54 words) and *Trees and plants* (27 words). All have audio in three Divvun voices and listening practice; 17 dictionary example sentences and short tips for 9 lists.
- **Pronouns: all forms.** The listening practice and the game for *Pronouns* now include every form in the list, not only *mun*, *don* …: *mu*, *munnje*, *mus*, *muinna* and so on, 45 in all. In the practice, singular, dual and plural can be chosen separately or all together.
- **Games.** Three lives by default (a wrong option is greyed out and the same word continues), or one try with its own records. The result screen lists the words played. 25 new word-list games, 15 of them in Inari Sámi, and the listening game *Guldal*: a word is spoken, pick its meaning.
- **327 new compounds** with a Finnish or Norwegian translation, and 39 Norwegian translations for words that had none, from GiellaLT's free corpus of human translations.
- **Search.** Finnish and Norwegian searches show the word with the basic meaning first (*tehdä* = *dahkat*, *hus* = *viessu*); when the dictionary gives several words equally, the more common one comes first (*kotiin* = *ruoktot*, *tre* = *golbma*). Compounds missing from the dictionary are shown in parts more often, also with number words and plural genitives (*guovtte-olbmo-beavddi*).
- **Photo search and Lause are regular tools.** Photo search (Android) and the Lause sentence tab (Finnish interface) are on by default and can be hidden under More → Tools. Photo search reads more words right (*å*, *ä* or an extra accent read for *á*, missing *ŋ* and *đ*, pieces split by punctuation), and the sentence from a photo handles compounds, possessives, comparison and more Norwegian forms.
- **Better data.** Duplicate meanings, translations and examples were removed, misspelled duplicate words were merged, and typos were fixed in Sámi, Finnish, English and Spanish examples and translations, after a check of every word with offline spell checkers (Divvun, Voikko, Hunspell). Finnish inflection for about 1,060 more translations and fixes such as *veljien* and *seisova*; Norwegian inflection of adjectives used as nouns (*den voksne*).
- **Android.** The GitHub version targets Android 16 like the Play version; Inari Sámi, Skolt Sámi and word pairs use the phone's own database engine too (less memory); a smaller app.
- **Fixes:** the ? guide on low landscape screens, double taps in practice and Lause, Guldal "no sound" on fast replay, a lone slash in inflection tables, and very old phones show only the "browser too old" notice.

## 1.1.0 — 2026-11-26

Much less memory and a faster start on Android, an English user interface, a redesigned word card, and new word lists and games.

- **Much less memory, faster start (Android).** The dictionary is now read with the phone's own SQLite database engine instead of being loaded into the app's memory. The app uses about 70–80 MB instead of about 400 MB, is ready to search in 0.4–0.8 s instead of 1.2–3.3 s, and wildcard searches are up to 4 times faster. The first start after the update copies the dictionary to the phone's storage (about 165 MB, under a second); if that fails, for example when storage is full, the app uses the old way. 330 test searches gave identical results with both engines.
- **English user interface.** The app, the word lists and the game can be used in English as well as Finnish and Norwegian (choose in the menu). Search works with English words and their inflected forms (*dogs*, *went*).
- **Redesigned word card.**
  - Principal forms under the word, as in printed dictionaries: *áhčči, áhči*; *vielgat, vielgada, attr. vilges*; *dahkat, dagan*. The consonants that change in gradation are coloured, with a link to the full explanation.
  - The translation has its own box. For an inflected form it also says the grammar in plain words (*manai ≈ meni, kulki · preteriti, yks. 3. persoona*).
  - Listen, favourite and report are icons side by side; other meanings and other languages are tidier; other search results collapse into one line; tabs with nothing to show are hidden; on phones the verb tenses are shown one below the other.
- **Word family.** A new tab shows words derived from the word and compounds that contain it, where the GiellaLT analyser links them and both words are in the dictionary.
- **Guide.** The **?** button at the end of the search row explains the parts of the word card one at a time; you can also tap any part of the card.
- **Smarter search for inflected words.** A form like *lohkamin* or *guliid* now shows the word it belongs to first (*lohkat*, *guolli*).
- **No dead ends.** A word with no translation in your language shows the translation in another language (marked as such) or, for a derived word, the word it comes from, with a link to report the missing translation. *No results* has *Report a missing word*.
- **Clock times.** A game with an analog clock (*Ollugo diibmu lea?*): choose or write the time, or listen to Biret and pick the right clock; full hours, halves and quarters, or every five minutes. *Times of day → Clock times* shows all times as clocks. Sámi counts minutes 20–40 from the half hour (*logi badjel beal vihtta* = 4:40), and the Finnish now does the same. The time expressions come from GiellaLT's clock generator.
- **New word lists.** *Animals*; *Berries, fruit and vegetables*; *Near and far* (*dát* near me, *diet* near you, *duot* over there, *dot* further away, with their where and where-to words) with its own game; and helper words: *This and that*, *Here and there*, *Before and after* and *Linking and little words*, with example sentences. *Times of day* has eight more words, and question words, pronouns and demonstratives show more case forms (*gii · gean · geasa · geas*, *muinna*). Lists that have a game have a *Play* button.
- **Better audio.** All word audio was remade so short words no longer lose sounds, and every clip in all four voices was listened through by ear; 145 words now use a better recording.
- **Photo search: choose words yourself** right away, by painting or circling them, next to *Pick sentence*.
- **Experimental translation languages** (off by default, *Settings → Translation languages*): machine-translated English for about 17,000 more words, Spanish for about 6,300 and German for about 5,750 (there is no open North Sámi–German dictionary), and Finnish suggestions for about 2,200 words without Finnish. Each is shown only when several independent sources agree, marked as a machine translation with the number of sources. Skolt Sámi words can be searched too (*põrtt*, also without special letters).
- **Inari Sámi:** more words that are certain; uncertain ones were removed. *Play* is shown only on lists whose game has Inari words.
- **Fixes:** if Android froze the app while the dictionary was loading, it could stay on "Loading the dictionary…" – loading now restarts by itself; reporting an error on a phone without an email app offers to copy the message; Back from a word list returns to the card you came from; switching dark mode no longer reloads the app; the notice about an outdated system WebView appears in the phone's language; the experimental sentence builder handles plural and dual subjects, participles and passive negation better.

## 1.0.0 — 2026-11-21

The first full release. Besides the dictionary, the app now has word lists with pronunciation, a listening practice, a word game and a much better photo search.

- **New look on phones.** A bottom bar with Search, Word lists, Game and More; the tools you switch on (Photo, Sentence) get their own buttons there. Settings are grouped into pages: Look, Word card, Translation languages, History, Tools and Experimental.
- **Word lists.** Topic lists with pronunciation by Biret, Máhtte and Sunná: numbers and ordinals, days, months and seasons, family, colours, question words, reindeer, weather and more. Tap a word to hear it, copy it or open its word card. The greetings can be heard as a conversation.
- **Listening practice** (Finnish menu language). Harri says a word in Finnish, you get a moment to think, and the Sámi answer is spoken and shown. Choose topics, number ranges, direction, thinking time and voice; it keeps playing with the screen off and can be stopped from the notification.
- **Word game.** Pick the right translation from four, or write the word in Sámi (hints cost a point, missing special letters too). Beginner and advanced levels and short topic games (ordinals, time words, colours, question words, animals); in the time and question games Biret says the right answer. Best results on a podium. Double taps cannot answer twice or skip the result.
- **Photo search** (Android, switch on under *Tools*). Full-screen photo with the words marked; tap a word for its translation in the right form (*beavddis* = pöydässä). *Pick sentence* translates the whole sentence word by word in context, and *Choose words yourself* lets you paint or circle the words with a finger. Sideways photos are turned automatically. Photos can also be read as Finnish or Norwegian text and translated into Sámi.
- **Better photo reading.** Words the phone reads wrongly are corrected more often: missing special letters, a double letter read as one, *I*/*l* mix-ups and words broken at the end of a line. Unknown Sámi words get a second reading with the National Library of Norway's Sámi text recognition model, on the phone. Compounds are split into their parts when the whole word is not in the dictionary.
- **Inari and Skolt Sámi in photos** (experimental, off by default). The app recognises the language by itself and translates through the Inari or Skolt dictionaries.
- **Inari Sámi in the game and word lists** (experimental, *Tools*).
- **Sentence translator** (experimental, Finnish menu language). A short Finnish sentence becomes a North Sámi sentence built from the dictionary's words and forms; tap a word to change its reading or form.
- **Related words in other Sámi languages.** The word card shows the same word in Inari, Skolt, Lule and South Sámi where Álgu, the etymological database of the Sámi languages, links them (*boazu*: puásui, puäʒʒ, boatsoj, bovtse). About 13,000 words.
- **Place names.** Sámi place names in Norway with their Norwegian names (*Guovdageaidnu* – Kautokeino) from Kartverket, and Finnish names for about 400 places such as Utsjoki and Ivalo.
- **Better Finnish.** About 145 wrong or misleading Finnish translations corrected after a check against independent references, such as *ektui* (suhteen, verrattuna), *gáhttet* (suojella) and *hárjeheaddji* (valmentaja). About 1,300 compounds that had no Finnish get a checked translation, and words ending in *-vuohta* get a Finnish *-uus/-yys* suggestion (*mánnávuohta* ≈ lapsuus).
- **Wildcard search.** `?` stands for one letter and `*` for any letters: `á?bmogis`, `bo*`. Patterns starting with a wildcard need three letters.
- **Faster search.** Searching is 20–40 times faster and the dictionary is smaller to download.
- **Report a mistake everywhere.** Word card, inflection forms, word lists, the game, photo search and the sentence views all have a report button that prepares an email.
- **Stored pronunciations.** Words you have listened to are kept on the device for offline use; choose the maximum size or clear them under *Word card*.
- **Gradation colours.** Choose the colours of the strong and weak grade, or underlining, including a colour-blind friendly preset.
- **Skolt Sámi translations** (unchecked, off by default) through the Finnish translations, with a warning that they may be wrong.
- **Privacy.** The app sends no usage statistics; Google ML Kit's statistics are switched off. Photos never leave the phone. The only network use is the Divvun pronunciation service when you press the speaker.
- **Accessibility and fixes.** Better contrast, keyboard use and screen reader labels; Back and Esc close one layer at a time; a too-old Android WebView shows a clear message instead of loading forever; changing the phone's font size no longer reloads the app.
- **Inflection class.** The word card shows the class of nouns and verbs (I even-syllable, II odd-syllable, III contracted) when the source and the word's forms agree. Nouns also show their grades. No class is guessed for other words.
- **East and west.** Words and translations that differ by area are marked (it)/(lä) in Finnish and (ø)/(v) in Norwegian. Two spellings of the same word, such as *girku* and *kirku*, share one card that either spelling finds. Different words get a link to each other, such as *gánda* and *lunta*.
- **Search.** Translations with an area mark, such as *patja*, are now found.
- **Pronunciation.** A new tap stops the sound that is playing and cancels any request still on its way, so sounds no longer overlap or play one after another.
- **More Sámi translations.** About 40 words get a missing Inari, Lule or Southern Sámi translation from GiellaLT's Inari, Lule and Southern Sámi to North Sámi dictionaries.
- **Finnish suggestions (experimental).** For words with no Finnish translation, the word card can show a suggestion made through Inari Sámi or Norwegian, marked as unchecked. About 2,150 words get one. Switch it on under *Experimental features*.
- **Spanish.** Spanish translations for about 7,600 words, including about two thirds of the most common ones, with meanings and example sentences from GiellaLT's Spanish dictionaries by Ángel. Switch them on under *Other languages*.
- **Search in other languages.** Languages switched on under *Other languages* can also be used to search, after North Sámi and Finnish or Norwegian matches: *perro* finds *beana*. The result list shows which language matched. Only base forms are found.
- **Search finds translations with a note in brackets.** *naida* now finds words translated "naida (kerran)", and *immoral* finds "immoral (of women)": about 3,400 words that could only be found by typing the note too.
- **"Did you mean" in the search box and for other languages.** While typing, the search box suggests the word with its missing special letters (*cahci* → *čáhci*), also in the languages switched on under *Other languages* (*arbol* → *árbol*, *tjielte* → *tjïelte*). The suggestion only adds letters, never swaps them.
- **More English.** About 3,100 words get English from Wiktionary, and about 1,800 more show an unchecked English suggestion. English search also ignores a leading *to* or *a* (*read* finds "to read").
- **Finnish forms in the inflection table corrected.** The Finnish translation next to each Sámi form now uses standard Finnish: *haluan*, not *haluun*; *kauniista*, not *kaunista*; *kiipijöihin*, not *kiipijiin*; *pelastusliiveiltä*, not *pelastusliiveilta*. About 1,900 words changed. Every Finnish form is checked against the Voikko spell checker and the GiellaLT analyser. Where no correct form could be confirmed, the table cell shows no Finnish instead of a wrong one.
- **Style labels.** Translations that are vulgar, derogatory or offensive now carry a label on the word card, in the meanings and in the result list, such as *perse* (vulgar), *muija* (derogatory) and *tater* (offensive). The labels come from Wiktionary's own markings and were reviewed by hand: 37 translation words are marked.
- **Cleaner English.** About 1,100 English "translations" that were really grammar notes from Konrad Nielsen's dictionary ("continuative of njuol’got", "caus. of rok’čit"), Sámi words in the old spelling, or German left over from the Sámi–German original ("den Schlucken haben") are removed, and about 370 more lose such a note but keep their English ("middlemost (= gâs’kâlâmŏs)" → "middlemost"). Wiktionary English that Wiktionary marks as offensive is only used when the Sámi word itself is marked so, and then with the label.
- **Spelling fixes.** About 60 Finnish typos and outdated spellings in the translations are corrected, such as *kaivosyitys* → *kaivosyritys*, *taitelija* → *taiteilija* and *tietokonenohjelma* → *tietokoneohjelma*; each was confirmed with two spell checkers and by hand. Spanish typos such as *latimarse* → *lastimarse* and *reluctacia* → *reluctancia* are corrected, and work notes ("XXX") left in the source dictionaries are removed.

## 0.9.3 — 2026-11-03

- **Gradation corrected.** Strong and weak grade were the wrong way round on about 340 words, including common ones such as *dilli*, *gilli*, *sivva*, *nisu* and *biras*. The word card and the colours in the inflection table are now right. The group name was also corrected on about 450 words, such as *listu*.
- **Clearer gradation row.** When grades III and II are spelled alike, the row now marks the grade the word really uses: *mannat* shows *nn* II, and contracted words such as *suolu* show *ll* III.
- **More labelled forms.** Grade III forms of some verbs, such as *viehkki* from *viehkat*, are now marked as strong grade.
- **Experimental: Apertium translations.** A new switch, off by default, shows a Norwegian translation for about 4,600 words that have none in the dictionaries. They come from the apertium-sme-nob machine translation dictionary, are marked as unchecked and do not affect search.
- **Finding the menu.** A one-time tip on the ☰ button says that language and settings are in the menu, and the welcome page has a new Menu row.
- **Search suggestions.** The list now also appears when the word you typed is the only match, so it no longer looks as if nothing was found before you press Enter.
- **Web version.** Installed browser versions download the updated dictionary once, about 45 MB.

## 0.9.2.3 — 2026-11-03

- **Gradation boxes on phones.** Words no longer run out of their box on narrow screens. This corrects 0.9.2.2. The word pair
  and the gradation group now have their own rows.

## 0.9.2.2 — 2026-11-03

A small update: a tidier menu and more precise licence information.

- **Tidier menu.** The app name and developer are at the top, favourites and history come next, and settings, other
  languages and experimental features are in one Settings section that opens when needed.
- **The logo goes home.** The logo and app name return to the welcome page.
- **Clearer About window.** The developer, language data and feedback come first; sources, licences and privacy are in
  a section that opens.
- **New windows for feedback and support.** Feedback shows the address with a copy button, and has email and GitHub
  links. *Contribute and support* lists ways to help, such as correcting translations, ideas and accessibility.
- **Label renamed.** The word card's *Oahpa group* is now *Gradation group*. Oahpa stays credited as the source of the table.
- **Licence information.** The additional permission for Google ML Kit now says that the Corresponding Source must
  include the covered work but not ML Kit's own source code. The North Sámi language models are now built from recorded GiellaLT
  commits with `rakenna_fst.sh`.
- **Dictionary rebuilt with those models.** The words, translations and examples are unchanged. One word changed: *unnajuovllat*
  no longer shows gradation or the variant *unajuovllat*.

## 0.9.2.1 — 2026-11-02

A small corrections update.

- **Dual pronouns:** *moai*, *doai* and *soai* now read *me (2)*, *te (2)* and *he (2)*.
- **Reviewed Finnish translations:** *nubbi*, *galle*, *ihtin*, *eisseváldi*, *earenomáš*, *maiddai*, *máid* and *ovtta oaivilis*.
- **Experimental Skolt Sámi:** common words come first when words have the same score.

## 0.9.2 — 2026-11-02

- **Finnish search finds more forms.** Other common pronouns (*kenelle*, *tälle*, *niille*, *jolle*) and the endings *-lla*,
  *-lta* and *-ksi* of nouns, adjectives and numerals (*talolla*, *pöydältä*, *taloksi*) now find the word.
- **No uncertain Sámi forms.** Finnish *-lla*, *-lta*, *-lle* and *-ksi* don't match a single Sámi form: *pöydällä* is
  *beavddi alde*, not *beavddis*. For these the app finds the word but no longer suggests a form. This corrects 0.9.1, which
  showed for example *kolmelle ≈ golbmii*. Forms about people stay: *minulla = mus*, *kenelle = geasa*.
- **Position words on the word card:** *päällä: beavddi alde · alla: beavddi vuolde*, for 10 nouns checked against dictionary
  examples. Only checked phrases are shown, because these words don't fit every noun.
- **The base word of 37 dictionary words with a clitic:** *ollugo = ollu + -go*, with a link to *ollu*.
- **Main genitive form first:** *talon ≈ viesu*, not *vieso*. The other form stays searchable.
- **Search suggestions:** a *Searching for forms…* row while forms are looked up, direct matches first, and suggestions from
  two letters.
- **Settings:** the gradation setting is a switch and also hides the gradation box. The photo search setting has a shorter name.

## 0.9.1 — 2026-11-02

- **Finnish search finds inflected personal pronouns.** *minulle*, *minulla*, *minut*, *sinulle*, *hänelle*, *meille*
  and the other case forms find *mun*, *don*, *son* and the other pronouns, and show the Sámi form: *minulle = minä ≈
  munnje*. Clitics work too: *minulleko* → *munnjego*. All Finnish pronoun forms were checked with the GiellaLT Finnish
  analyser.
- **Pronoun forms on the word card:** searching *munnje* shows *minulle / minuun*. The dual is marked with the number 2:
  *munnuide* shows *meille (2) / meihin (2)*, and in Norwegian *vi (2)* instead of *vi to*.
- **Numerals in Finnish search:** *kolmelle*, *kuuden* and *sadalle* find *golbma*, *guhtta* and *čuođi* with the
  matching Sámi form.
- **Search suggestions include inflected forms.** The list under the search box shows the base word in bold and the
  Sámi form in italics, for both *mus* and *minulla*: **mun** *mus*. Ordinary suggestions appear at once, and the forms
  after a short pause in typing, so typing stays smooth. Tested with about 2 500 searches.
- **Personal pronoun tables show translations:** *munnje* has *minulle / minuun* below it, and the dual is marked with
  the number 2.
- **Experimental: machine translations in the inflection table.** Switch them on under *Experimental features* in the
  ☰ menu, and the forms of other words get a translation below them too: *mun lean – minä olen*, *moai letne – me (2)
  olemme*. They are generated automatically from the word's first translation, so they aren't always right, and a form
  with no reliable translation shows nothing.
- **Menu:** *About* and *Buy me a coffee* moved to the bottom of the ☰ menu. History shows the 10 latest searches, with
  a *More…* button for the rest, and returns to 10 when the menu is opened again. Clearing the history now asks for
  confirmation, and its button is further from *More…*.
- **Corrections:** Finnish potential of *olla* (*lienen, en liene*), and the Norwegian third person singular imperative
  (*la ham/henne*).
- Finnish form lookup is faster when you press Enter.

## 0.9 — 2026-10-31

Includes the test versions 0.8.2-dev–0.8.5-dev.

- **Search finds words with clitics.** *boađátgo*, *viesusge*, *mungo*, *dathan* and *sonnai* find *boahtit*,
  *viessu*, *mun*, *dat* and *son*, also with two clitics (*buorregohan*) or a hyphen (*dalle-ge*). The word card
  explains the clitic: *boađátgo = boađát + -go (kysymys: -ko, -kö)*. Meanings are shown for -go, -ge, -nai, -son and
  -han (checked against the dictionaries and a North Sámi textbook); the other clitics the analyser knows (-gen,
  -ges, -gis, -hal, -ba, -bai, -bat, -be) are recognised without a meaning. Tested with 2 000 words checked by the
  North Sámi analyser: the right word was found for 1 998.
- **Clitics in Finnish too.** The Finnish form line gets the matching Finnish clitic (*boađátgo ≈ tuletko*,
  *viesusge ≈ talossakin / talossakaan*), and searching in Finnish with a clitic works: *tuletko*, *talossakin* and
  *teetkö* find *boahtit*, *viessu* and *bargat* and show the Sámi form with its clitic (*tuletko = tulla ≈
  boađátgo*). With negative verbs the Finnish clitic goes where it belongs: *(eikö) tuleskele*, *(ei) tulekaan*.
  Vowel harmony follows the word's ending or the last part of a compound (*lainausmerkissäkö*). Checked both ways
  with 1 000 words and with the GiellaLT analysers for Finnish and North Sámi.
- **"Did you mean":** when a search finds nothing, or only a much rarer word, the app suggests the same word with
  the Sámi letters added: *boadatgo* → *boađátgo* (boahtit), *cahci* → *čáhci*, *Danmarkun* → *Dánmárkun*. Tested
  with 2 000 typed words without Sámi letters: the right word was found for 96–97 %.
- **Experimental: Skolt Sámi.** Switch it on under *Experimental features* in the ☰ menu, and the word card shows
  Skolt Sámi words from GiellaLT's Skolt Sámi dictionaries: for a Finnish or Norwegian search word directly from the
  dictionary (*talo* → *tääll, põrtt*), and for a North Sámi word through its Finnish translation, marked "via
  Finnish". Not yet checked by a Skolt Sámi speaker.
- **Menu:** *Other languages* are switches, and each experimental feature has its own switch with a short
  description; switching one on first explains what it does. If you had the photo search on, it stays on.
- **Neahttadigisánit** instead of the Giellatekno paradigm page: the button opens the word in Giellatekno's
  dictionary (sanit.oahpa.no) with translations, word history and a search in texts (Korp).
- **Fixes:** search box suggestions open the word you picked (*vuostá* = juusto / vastaan used to open the first
  one); pronunciation no longer fails with "not allowed by the user agent" when fetching the voice takes a moment;
  an empty search no longer shows lines left over from the previous word.

## 0.8.1 — 2026-10-31

- **Loading ring in the photo search** (Android, experimental): a spinning ring over the photo while the text is
  recognised and while dictionary words are looked up, also when switching the direction (Sámi ⇄ Finnish or
  Norwegian) with a photo open. Looking up words in the other direction can take a few seconds on a phone, and the
  app no longer looks frozen meanwhile.
- **Buy me a coffee** link at the end of the About window, for those who want to support Sátni FST.
- The photo appears right away while its words are looked up, and the direction button changes as soon as it is
  tapped.

## 0.8 — 2026-10-31

- **Listen and copy any form:** tap a form in the inflection table or the *All forms* tab to open a small bubble
  with 🔈 and a copy button. Copying works on Android, Windows, Linux and the web version.
- **New listen button:** a round 🔈 button next to the word replaces the *Listen* button; a spinning ring shows
  while the sound is fetched.
- **Tidier word card:** consonant gradation is shown in labelled cells (strong → weak form, consonants, grades,
  Oahpa group) that no longer break in the middle of a line; on phones they form a 2 × 2 grid.
- **Links to other sites as pills:** Giellatekno and sátni.org are now round buttons under *Word elsewhere*, in their
  own box to the right of the word on wide screens and at the bottom of the card on phones. The ChatGPT button was
  removed.
- **Photo word marks in the Sámi flag colours:** red, yellow, blue or green. Yellow marks get a darker edge so they
  stand out on light paper.
- **Licences in the app:** the About window has a *Licences* button that shows all copyright and licence notices
  and the full licence texts, including those of the libraries bundled in the desktop apps. The About window now
  also credits Oahpa and links to the source code.

## 0.7.6.1 — 2026-10-30

- **Experimental, Android: look up words from a photo.** Take a photo of text or pick one, and the words found in
  the dictionary are marked in the photo. Tap a word to see a bubble with its translation and a 🔈 button, and tap the
  bubble to open the word in the dictionary; Back returns to the photo.
  - Works from North Sámi to Finnish or Norwegian (the user interface language) and back, also with inflected words
    (*dagan* → *dahkat*, *talossa* → *viessu*). Missing Sámi diacritics are fixed with the dictionary (*cahci* → *čáhci*).
  - Choose how words are marked: a light frame or an underline, in one of six colours.
  - Zoom with two fingers or a double tap.
  - Text is recognised on the phone with Google ML Kit; the photo never leaves the device. ML Kit may send anonymous
    usage statistics to Google when the feature is used.
  - Off by default: switch it on under *Experimental features* at the bottom of the ☰ menu.
- **Loading animation** on the 🔈 Listen button while the sound is fetched.
- **Licence:** an additional permission under GPL-3.0 section 7 allows the Android app to include Google ML Kit
  (see [CREDITS.md](CREDITS.md)).
- The Android app is larger (about 57 MB) because of the text recognition model. The desktop apps and the web version
  are unchanged apart from the version number.

## 0.7.5 — 2026-10-30

- Search with inflected Finnish and Norwegian words: *juon* finds *juhkat*, *taloon* finds *viessu*, *husene* finds
  *dállu*. For Finnish words the card also shows the Sámi word in the same form.
- First stable release; contact for problems and feedback in the About window and README.

## 0.7.4 — 2026-10-30

- The translation follows the searched form (*viesus* ≈ *talossa / talosta*, *dagan* ≈ *teen*).
- Better search for inflected words: common words first, search limited to North Sámi and the user interface language.
- Cleaner dictionary: duplicate entries merged, grammar notes no longer shown as words.
- New ☰ menu on all platforms; translations follow the user interface language; other languages can be switched on.
- Voice samples (Biret, Máhtte, Sunná) included in the app; the first start asks for the language.

## 0.7.3 — 2026-10-30

- Android: share a word from any app straight to Sátni FST.
- Search the word on sátni.org or ask ChatGPT from the word card.
- About 1 300 more Finnish translations from the Finnish–Sámi dictionary.

## 0.7.2 — 2026-10-29

- Fixes.

## 0.7.1 — 2026-10-29

- Phone layout and scrolling fixes.

## 0.7 — 2026-10-29

- Phone layout fixes.

## 0.6 — 2026-10-29

- Clearer search results; translations only in the selected language.

## 0.5 — 2026-10-29

- Contact address satni@somby.fi; Android release signing key (updates install over 0.5 and newer).

## 0.4 — 2026-10-29

- Android app, new logo, GPL-3.0 licence and credits.

## 0.3 — 2026-10-29

- User interface in Finnish and Norwegian, translations in six languages, reverse dictionaries for searching,
  80 417 words.

## 0.2 — 2026-10-28

- Consonant gradation, Sámi case table, meanings and examples, Giellatekno button.

## 0.1 — 2026-10-28

- First version.
