# Sátni FST

**An offline North Sámi dictionary with full inflection** — for Linux, Windows, Android and the web.

> **Suomeksi:** Pohjoissaamen sanakirja ja taivutin, joka toimii ilman verkkoyhteyttä. Käännökset suomeksi
> ja norjaksi, käyttöliittymä suomeksi, norjaksi tai englanniksi.
>
> **På norsk:** Nordsamisk ordbok og bøyingsverktøy som virker uten nett. Oversettelser til norsk og finsk,
> brukergrensesnitt på norsk, finsk eller engelsk.

Sátni FST combines the open dictionaries and morphology of [GiellaLT](https://giellalt.github.io/),
[Divvun](https://divvun.no/) and [Giellatekno](https://giellatekno.uit.no/) into one app.
**All language data comes from them — see [CREDITS.md](CREDITS.md).**

**Home page and web version:** <https://sombyduodji.github.io/satni-fst/> — try the dictionary in your browser, nothing to install.

## Download

- **Android:** Google Play, or `satni-fst.apk` from the [latest GitHub release](https://github.com/sombyduodji/satni-fst/releases/latest).
  Both are the same app (same package and signing key), so you can switch between them without losing your data.
- **Linux and Windows:** `Satni_FST-x86_64.AppImage` and `satni-fst-windows.zip` from the latest release.
- **BETA (test versions):** GitHub *pre-releases* with `satni-fst-beta-….apk`. The BETA is a separate app,
  *Sátni FST BETA* (`fi.somby.satnifst.beta`), that installs alongside the normal app and never replaces it.

**Obtainium:** for the normal app, keep *Include prereleases* **off** and set *Filter APKs by regular expression* to
`^satni-fst\.apk$`. To follow the BETA as well, add the repository again as a second app with *Include prereleases*
**on** and the APK filter `beta`.

## Features

- About 80 000 North Sámi words, about 74 000 of them with full inflection tables
  (all moods for verbs, cases in singular and plural for nominals), with the question and focus endings
  *-go*, *-ge*, *-nai*, *-son* and *-han* (*oaččungo mun?*)
- Consonant gradation shown in colour (strong grade GD / weak grade HD)
- Translations in Finnish and Norwegian, and for some words English, Spanish, Inari, Lule and Southern Sámi
- Search with a North Sámi word, an inflected form (*dagan* → *dahkat*) or a Finnish/Norwegian word, also with a
  clitic (*boađátgo*, *tuletko* → *boahtit*); the word card explains the clitic and shows it in Finnish too;
  words written in two ways (*tomáhta* / *tomáhtta*) share one card that either spelling finds
- "Did you mean" when Sámi letters are missing (*boadatgo* → *boađátgo*, *cahci* → *čáhci*)
- Pronunciation with Divvun's speech synthesis (voices Biret, Máhtte, Sunná; needs a network connection)
- Word lists by topic with pronunciation (numbers, days and months, family, colours, question words, reindeer,
  weather …) and, with the Finnish user interface, a listening practice
- A word game: pick the right translation or write the word in Sámi, with three lives, levels, topic games and
  the listening game *Guldal*
- Related words in other Sámi languages from Álgu, and Sámi place names in Norway from Kartverket
- Android, photo search (on by default; hide it under *More → Tools*): tap a marked word for its translation, or translate a whole
  sentence; the text is recognised on the phone with Google ML Kit and, for unknown Sámi words, the National
  Library of Norway's Sámi Tesseract model. The photo stays on the phone and no usage statistics are sent.
  Inari and Skolt Sámi photos are experimental
- *Lause* (Finnish user interface): a short Finnish sentence becomes North Sámi and back, built from the
  dictionary's words and forms
- Experimental: Inari Sámi in the game and word lists, and Skolt Sámi translations on the word card (switch on under
  *More → Tools* and *Translation languages*)
- Experimental translation languages (off by default): machine-translated English, Spanish, German, Swedish and Estonian, Finnish
  suggestions, and search in Skolt Sámi
- User interface in Finnish, Norwegian or English, light and dark theme, history and favourites

## Screenshots

**Desktop** (Linux and Windows) — light and dark theme, Finnish and Norwegian user interface:

| | |
|---|---|
| ![Search with an inflected form: dagan → dahkat, with the verb's inflection table](docs/screenshots/desktop-light-fi.png) | ![Dark theme: the noun viessu (house) and its cases](docs/screenshots/desktop-dark-fi.png) |
| *Search with an inflected form: **dagan** finds **dahkat** (to do)* | *Dark theme: nouns in all cases, singular and plural* |
| ![Norwegian user interface: searching with the Norwegian word hus](docs/screenshots/desktop-light-nb.png) | ![Meanings with example sentences in Norwegian and Finnish](docs/screenshots/desktop-dark-nb.png) |
| *Search with a Norwegian word: **hus** → *dállu*, *viessu* …* | *Meanings and example sentences in several languages* |

**Android:**

<table>
  <tr>
    <td align="center" width="25%"><img src="docs/screenshots/phone-light-fi.png" width="200" alt="Word card on a phone"><br><em>Word card</em></td>
    <td align="center" width="25%"><img src="docs/screenshots/phone-light-fi-table.png" width="200" alt="Verb inflection table on a phone"><br><em>Inflection table</em></td>
    <td align="center" width="25%"><img src="docs/screenshots/phone-dark-nb.png" width="200" alt="Norwegian user interface in dark mode"><br><em>Norwegian, dark mode</em></td>
    <td align="center" width="25%"><img src="docs/screenshots/phone-dark-fi-meanings.png" width="200" alt="Meanings in dark mode"><br><em>Meanings</em></td>
  </tr>
</table>

## How to use

1. **Search** with a North Sámi word in any form (*dagan*, *viesus*), or with a Finnish or Norwegian word (*talo*, *hus*).
2. **Pick a result** from the row of buttons. Words that only begin with your search are behind the "+N other words" button.
3. **The word card** shows the translation, the word class and the consonant gradation:
   green **GD** = strong grade, orange **HD** = weak grade.
4. **Tabs:** *Inflection* (the full table), *Meanings and examples*, and *All forms* (every form the morphology generates).
5. **Listen** (🔈) plays the word with speech synthesis; tapping a form in the inflection table plays that form.
6. **Settings:** the flag button changes the user interface language (Finnish/Norwegian), *Translations* the translation language,
   and the theme menu switches between light, dark and automatic. The ☆ star saves a word to your favourites.

## How it was made

North Sámi was my mother's native language, and Sátni FST started as a tool for myself when I set out to learn it –
a way back to my roots. The idea, direction and testing are mine; the code was written by AI (Claude, by Anthropic)
under my guidance. The language data itself is the work of Sámi language technology experts (GiellaLT, Divvun, Giellatekno).

> **Suomeksi:** Pohjoissaame oli äitini äidinkieli, ja Sátni FST alkoi omana apuvälineenäni, kun lähdin opettelemaan sitä –
> palaamaan juurilleni. Idea, suunta ja testaus ovat minun, koodin on kirjoittanut tekoäly (Claude, Anthropic) minun
> ohjauksessani. Itse kielitieto on saamen kieliteknologian asiantuntijoiden työtä (GiellaLT, Divvun, Giellatekno).
>
> **På norsk:** Nordsamisk var min mors morsmål, og Sátni FST begynte som et hjelpemiddel for meg selv da jeg begynte å lære
> det – å vende tilbake til røttene mine. Idéen, retningen og testingen er mine, mens koden er skrevet av kunstig intelligens
> (Claude, Anthropic) under min veiledning. Selve språkdataene er arbeidet til eksperter på samisk språkteknologi
> (GiellaLT, Divvun, Giellatekno).

## Building

The finished apps are built from these steps. Most build steps run in Docker, so little needs to be installed.

| Step | Command | Needs |
|---|---|---|
| 1. Download the GiellaLT dictionaries | `./hae_sanakirjat.sh` | git |
| 2. Build the database (`satni.db`, ~10 min) | `python3 import_full_dict.py` | Python 3, [HFST](https://hfst.github.io/) (`hfst-lookup`) |
| 3. Desktop apps (AppImage + Windows) | `./build.sh` | Docker; a Windows PC or VM for the Windows build (see `build_qt_exe.sh`), or GitHub Actions: *Windows build* (`packaging/windows/build.ps1`, data pinned in `packaging/windows/web-data.txt`) |
| 4. Android app (APK) | `./build_apk.sh` | Docker |
| 5. Release | attach `dist/Satni_FST-x86_64.AppImage`, `dist/satni-fst-windows.zip` and `dist/satni-fst.apk` to a GitHub release | — |
| 6. Home page (GitHub Pages) | `./julkaise_sivu.sh` (`--vain-kokoa` builds it without publishing) | git |

The web version (`web/`) needs only `python3 export_web_data.py` and any static web server.

### Testing the Android app

[`emulaattori.sh`](emulaattori.sh) runs Android emulators in Docker (needs `/dev/kvm`; the emulator and
an Android 15 system image, ~5 GB, are downloaded on first use). There are two separate virtual devices,
because Android won't install an app signed with a different key over the old one:

| Device | Signing key | Install |
|---|---|---|
| `dev` | release key (since 2026-11-22; an older debug-key DEV must be uninstalled once) | `./build_apk.sh --debug`, then `./emulaattori.sh asenna dev` |
| `main` | release key | `./emulaattori.sh asenna main` (the published `dist/satni-fst.apk`); to test the update, `./build_apk.sh --testi` and `./emulaattori.sh asenna main testi` |

```bash
./emulaattori.sh kaynnista dev
```

Other commands: `jaa dev viesus` (share a word to the app), `kuva dev` (screenshot), `adb dev …`,
`tila` and `pysayta`.

The compiled FST models are included in [`src/fst/`](src/fst/SOURCE.md), so building
[lang-sme](https://github.com/giellalt/lang-sme) yourself is not necessary.

Comments in the source code are in Finnish; the release notes and commit messages are in English.

## Code signing policy

The Windows version is built automatically from this repository on GitHub's own Windows machines
([.github/workflows/windows.yml](.github/workflows/windows.yml)), so each release can be traced back to the source code.
Free code signing of the Windows version through [SignPath Foundation](https://signpath.org/) has been applied for;
until it is in place, `satni-fst-windows.zip` is not signed and Windows may show "Windows protected your PC"
(choose *More info → Run anyway*). Check the download against `SHA256SUMS.txt` in the release.
The Android app is signed with the project's own release key (certificate SHA-256 `72:72:96:76:42:81:E2:01:46:F9…`),
the same for Google Play and GitHub.

- Committers and reviewers: [Juha Somby (sombyduodji)](https://github.com/sombyduodji)
- Approvers: [Juha Somby (sombyduodji)](https://github.com/sombyduodji)

Privacy: Sátni FST sends no usage statistics and has no account. The only network use is the word sent to the
Divvun speech service when you press the speaker to hear a word you have not listened to before.
Privacy policy: <https://sombyduodji.github.io/satni-fst/privacy.html>

## Licence

Sátni FST is free software under the [GNU General Public License v3.0](LICENSE), with an additional
permission that allows the Android app to include Google ML Kit (closed source, used for the experimental
photo search; see [CREDITS.md](CREDITS.md#additional-permission-under-gnu-gpl-version-3-section-7)).
The dictionaries are © GiellaLT and licensed under CC BY 4.0, the morphology (lang-sme) and the Finnish
inflection (lang-fin) under GPL-3.0, and the Norwegian inflection (Norsk ordbank, Språkbanken) under CC BY 4.0 —
see [CREDITS.md](CREDITS.md) for all sources, licences and the changes made to the data.
Changes in each version: [English](CHANGELOG.md) · [Suomi](CHANGELOG.fi.md) · [Norsk](CHANGELOG.nb.md).

## Contact

Found a problem? Email <satni@somby.fi> or [open an issue on GitHub](https://github.com/sombyduodji/satni-fst/issues).
Feedback and suggestions are welcome by email.

> **Suomeksi:** Ongelmista voi ilmoittaa sähköpostitse <satni@somby.fi> tai GitHubissa. Palaute ja ehdotukset ovat tervetulleita sähköpostitse.
> **På norsk:** Problemer kan meldes på e-post <satni@somby.fi> eller på GitHub. Tilbakemeldinger og forslag tas gjerne imot på e-post.

Sátni FST is free and will stay free.

Juha Somby
