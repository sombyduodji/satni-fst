#!/bin/sh
# Rakentaa Android-sovelluksen (android/) APK:n Docker-kontissa (packaging/android/Dockerfile).
# Tulos: dist/satni-fst.apk. Versio ja versionCode tulevat bump_version.py:ltä gitin tiedoista, joten
# sama commit saa saman version kuin työpöytäversioissa: 0.7.3.20261030.6 -> 2026103006 (kasvaa
# commit commitilta, joten päivitys asentuu vanhan päälle).
# APK allekirjoitetaan julkaisuavaimella ($SATNI_SIGNING_DIR, oletus ~/.config/satni-fst-signing; luodaan
# kerran: packaging/android/luo_allekirjoitusavain.sh). Saman avaimen päivitykset asentuvat vanhan päälle.
# --debug: kehitysversio julkaisuavaimella (WebView-vianetsintä päällä) emulaattorin dev-laitteelle ja omaan puhelimeen
#          (x86_64 ja arm64). Oma sovellustunnus fi.somby.satnifst.dev ja nimi "Sátni FST DEV", joten se asentuu
#          julkaistun version rinnalle. Versio: seuraava sisältöjulkaisu + -dev.N (release.py dev: 1.0.0 -> 1.1.0-dev.42).
# --beta: testiversio GitHubin pre-releaseen: julkaisuavain, oma tunnus fi.somby.satnifst.beta ja nimi "Sátni FST BETA",
#         joten se asentuu Playn ja julkaistun version rinnalle. Versio: release.py beta (1.1.0-beta.3) tai BETA_VERSION (dist/satni-fst-beta.apk).
# --testi: julkaisuavaimella allekirjoitettu testiversio välimuistikansioon (ei dist-kansioon, jossa on julkaistu
#          versio): emulaattorin main-laitteella voi kokeilla päivitystä käyttäjien version päälle.
cd "$(dirname "$0")" || exit 1

SIGNING_DIR="${SATNI_SIGNING_DIR:-$HOME/.config/satni-fst-signing}"
mkdir -p "$SIGNING_DIR" && chmod 700 "$SIGNING_DIR" || exit 1  # muuten Docker loisi sen root-käyttäjänä
CACHE_DIR="${XDG_CACHE_HOME:-$HOME/.cache}/satni-fst-build/android"
[ -f "$SIGNING_DIR/keystore.properties" ] && [ -f "$SIGNING_DIR/satni-fst-release.jks" ] || {
    echo "Julkaisuavainta ei löydy kansiosta $SIGNING_DIR (luo: packaging/android/luo_allekirjoitusavain.sh)"; exit 1; }
if [ "$1" = "--debug" ]; then
    TASK=assembleDebug; APK=debug/app-debug.apk; OUT=dist/satni-fst-debug.apk
    ABIS=x86_64,arm64-v8a  # emulaattori ja 64-bittinen puhelin (tekstintunnistuksen natiivikirjasto)
else
    TASK=assembleRelease; APK=release/app-release.apk; OUT=dist/satni-fst.apk
    [ "$1" = "--testi" ] && OUT="$CACHE_DIR/satni-fst-testi.apk"
    # --beta: GitHubin pre-release (oma tunnus fi.somby.satnifst.beta, julkaisuavain), ks. android/app/build.gradle
    [ "$1" = "--beta" ] && { TASK=assembleBeta; APK=beta/app-beta.apk; OUT=dist/satni-fst-beta.apk; }
fi

# Koko web/ pakataan sovellukseen: gitiin kuulumaton tiedosto (kuvakaappaus, kokeilu) ei saa päätyä julkaisuun
EXTRA=$(git status --porcelain --untracked-files=all -- web 2>/dev/null | grep '^??')
[ -z "$EXTRA" ] || { echo "web/-kansiossa on tiedostoja, jotka eivät ole gitissä (lisää git add tai siirrä pois):"; echo "$EXTRA"; exit 1; }
[ -f web/data/satni-web.db.gz ] || python3 export_web_data.py || exit 1
python3 check_web_data.py || exit 1
python3 lista_aanet.py || exit 1
# Ladattavat äänet pois paketista, kun sovellus tietää latausosoitteen (web/aani-lataukset.json). DEV-APK lataa ne
# testipalvelimelta, jos sen osoite on test-hosts.properties-tiedostossa
DEV_FLAG=; [ "$1" = "--debug" ] && grep -q '^devHost=' "$SIGNING_DIR/test-hosts.properties" 2>/dev/null && DEV_FLAG=--dev
# --debug: yli 99 päivän commitissa versionCode jää päivän 99:ään (versionimessä oikea numero), ks. bump_version.py
[ "$1" = "--debug" ] && export SATNI_DEV_CODE_CAP=1
[ -n "$SKIP_VERSION_BUMP" ] || python3 bump_version.py || exit 1
VERSION=$(python3 -c "import version; print(version.VERSION)") || exit 1
VERSION_CODE=$(python3 -c "import version; print(version.VERSION_CODE)") || exit 1
[ "$1" = "--debug" ] && VERSION="$(python3 release.py dev)"
# BETA_VERSION=1.1.0-beta.1 ./build_apk.sh --beta: GitHubin pre-releasen nimi (sama kuin tagi ilman v:tä)
[ "$1" = "--beta" ] && VERSION="${BETA_VERSION:-$(python3 release.py beta)}"
# Keskeytyy, jos kanavan (vakaa tai BETA) osoite puuttuu tai on väärä
POIS=$(python3 aani_lataukset.py pois $DEV_FLAG --versio "$VERSION") || exit 1
POIS=$(for d in $POIS; do basename "$d"; done | paste -sd,)

# Väliaikaiset tiedostot (Gradle, käännös, debug-avain) välimuistikansioon, ei projektikansioon. Debug-avain on
# $CACHE_DIR/home/.android/debug.keystore: ANDROID_USER_HOME osoittaa siihen, koska root-käyttäjänä (esim. WSL)
# Android-työkalut käyttäisivät muuten /root/.android-kansiota ja loisivat uuden avaimen (eri allekirjoitus, päivitys
# ei asennu vanhan DEV-version päälle; 2026-11-13)
mkdir -p "$CACHE_DIR/home" "$CACHE_DIR/build" || exit 1

docker build -q -t satni-fst-android-build packaging/android >/dev/null || exit 1
docker run --rm \
    --user "$(id -u):$(id -g)" \
    -e HOME=/work/home \
    -e ANDROID_USER_HOME=/work/home/.android \
    -e GRADLE_USER_HOME=/work/home/gradle \
    -e SATNI_BUILD_DIR=/work/build \
    -v "$PWD":/src:ro \
    -v "$CACHE_DIR":/work \
    -v "$SIGNING_DIR":/signing:ro -e SATNI_SIGNING_DIR=/signing \
    -w /src/android \
    satni-fst-android-build \
    gradle --quiet --no-daemon --project-cache-dir /work/project-cache \
        -PsatniVersionName="$VERSION" -PsatniVersionCode="$VERSION_CODE" ${ABIS:+-PsatniAbis=$ABIS} ${POIS:+-PsatniPois=$POIS} "$TASK" || exit 1

# Kaikki APK:t allekirjoitetaan julkaisuavaimella (DEV ja BETA 2026-11-22). Koventaminen (yötesti 23.11.): tarkistetaan
# allekirjoitus (apksigner verify, varmenteen SHA-256 = julkaisuavain) ja ettei APK ole debuggable; muuten koonti
# keskeytyy eikä APK:ta kopioida dist/:iin.
RELEASE_CERT_SHA256=727296764281e20146f999a54636265a799ef4c4a21f3f23f7320c4620b1587d
BUILT="$CACHE_DIR/build/app/outputs/apk/$APK"
python3 -c "import sys, zipfile; print(*zipfile.ZipFile(sys.argv[1]).namelist(), sep=chr(10))" "$BUILT" | sed -n 's#^assets/##p' | python3 aani_lataukset.py tarkista - $DEV_FLAG --versio "$VERSION" || exit 1
CHECK=$(docker run --rm -v "$(dirname "$BUILT")":/apk:ro satni-fst-android-build sh -c \
    "BT=\$(ls -d /opt/android-sdk/build-tools/* | sort -V | tail -1); \$BT/apksigner verify --print-certs /apk/$(basename "$BUILT") && \$BT/aapt dump badging /apk/$(basename "$BUILT") | grep -c application-debuggable" 2>&1)
if ! echo "$CHECK" | grep -qi "certificate SHA-256 digest: $RELEASE_CERT_SHA256"; then
    echo "VIRHE: APK ei ole allekirjoitettu julkaisuavaimella:"; echo "$CHECK" | head -5; exit 1
fi
if [ "$(echo "$CHECK" | tail -1)" != "0" ]; then
    echo "VIRHE: APK on debuggable (application-debuggable)"; exit 1
fi
echo "allekirjoitus: julkaisuavain OK, ei debuggable"
mkdir -p "$(dirname "$OUT")"
cp "$BUILT" "$OUT" || exit 1
echo "$OUT: versio $VERSION ($VERSION_CODE)"
ls -la "$OUT"
