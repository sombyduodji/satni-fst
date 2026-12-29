#!/bin/sh
# Rakentaa Qt-työpöytäsovelluksen (satni_desktop.py) AppImagen. Ohjelma käännetään Debian 11
# -kontissa (packaging/qt/Dockerfile), jotta se toimii myös vanhemmissa Linux-jakeluissa. Vaatii Dockerin.
# --dev: kehitysversio (dev-haara) omalla nimellään dist/Satni_FST-DEV-x86_64.AppImage, ei korvaa julkaistua
#        AppImagea. Versio kuten debug-APK:ssa: release.py dev (1.0.0 -> 1.1.0-dev.42).
# --beta: testiversio GitHubin pre-releaseen, dist/Satni_FST-BETA-x86_64.AppImage. Versio: BETA_VERSION tai release.py beta.
#         Oma nimi (Sátni FST BETA) ja oma profiili, joten asetukset ja historia eivät sekoitu julkaistuun versioon.
# SKIP_EXPORT=1: web/data on jo ajan tasalla (export_web_data.py vie noin 13 min)
cd "$(dirname "$0")" || exit 1

APPIMAGETOOL_URL="https://github.com/AppImage/appimagetool/releases/download/1.9.0/appimagetool-x86_64.AppImage"
APPIMAGETOOL=$(command -v appimagetool || echo "$HOME/.local/bin/appimagetool")
if [ ! -x "$APPIMAGETOOL" ]; then
    echo "Asennetaan appimagetool: $APPIMAGETOOL"
    mkdir -p "$(dirname "$APPIMAGETOOL")"
    curl -sSL -o "$APPIMAGETOOL" "$APPIMAGETOOL_URL" || exit 1
    chmod +x "$APPIMAGETOOL"
fi

# Väliaikaiset tiedostot välimuistikansioon, ei projektikansioon (se voi olla synkronoitu)
CACHE_DIR="${XDG_CACHE_HOME:-$HOME/.cache}/satni-fst-build/qt-appimage"
mkdir -p "$CACHE_DIR" || exit 1

# build.sh on jo kasvattanut versiota, jotta .exe ja AppImage saavat saman numeron
# Työpöytäversiot eivät käytä Androidin versionCodea: yli 99 päivän commitia ei estä koontia (10.12.)
[ -n "$SKIP_VERSION_BUMP" ] || SATNI_DEV_CODE_CAP=1 python3 bump_version.py || exit 1
if [ "$1" = "--dev" ]; then
    # version.py luodaan joka buildilla uudelleen (bump_version.py), joten DEV-merkintä ei jää seuraavaan buildiin
    DEV_VERSION="$(python3 release.py dev)" || exit 1
    sed -i "s/^VERSION = .*/VERSION = \"$DEV_VERSION\"/" version.py || exit 1
fi
if [ "$1" = "--beta" ]; then
    BETA_VERSION="${BETA_VERSION:-$(python3 release.py beta)}" || exit 1
    sed -i "s/^VERSION = .*/VERSION = \"$BETA_VERSION\"/" version.py || exit 1
fi

# Web-käyttöliittymän sanakirja (~40 Mt) satni.db:stä
[ -n "$SKIP_EXPORT" ] || python3 export_web_data.py || exit 1
# Koko web/ pakataan sovellukseen: gitiin kuulumaton tiedosto (kuvakaappaus, kokeilu) ei saa päätyä julkaisuun
EXTRA=$(git status --porcelain --untracked-files=all -- web 2>/dev/null | grep '^??')
[ -z "$EXTRA" ] || { echo "web/-kansiossa on tiedostoja, jotka eivät ole gitissä (lisää git add tai siirrä pois):"; echo "$EXTRA"; exit 1; }
python3 check_web_data.py || exit 1
python3 lista_aanet.py || exit 1

docker build -q -t satni-fst-qt-build packaging/qt >/dev/null || exit 1
docker run --rm \
    --user "$(id -u):$(id -g)" \
    -e HOME=/tmp/home \
    -e PYTHONDONTWRITEBYTECODE=1 \
    -v "$PWD":/src:ro \
    -v "$CACHE_DIR":/work \
    -w /work \
    satni-fst-qt-build \
    sh /src/packaging/qt/appimage_inside.sh || exit 1

# Ladattavat äänet pois paketista, kun latausosoite on julkaistu (web/aani-lataukset.json)
WEBPKG="$CACHE_DIR/AppDir/usr/bin/satni-fst/_internal/web"
python3 aani_lataukset.py karsi "$WEBPKG" || exit 1
(cd "$WEBPKG" && find audio -type f) | python3 aani_lataukset.py tarkista - || exit 1

mkdir -p dist
OUT="dist/Satni_FST-x86_64.AppImage"
[ "$1" = "--dev" ] && OUT="dist/Satni_FST-DEV-x86_64.AppImage"
[ "$1" = "--beta" ] && OUT="dist/Satni_FST-BETA-x86_64.AppImage"
ARCH=x86_64 "$APPIMAGETOOL" --no-appstream "$CACHE_DIR/AppDir" "$OUT" || exit 1
ls -la "$OUT"
