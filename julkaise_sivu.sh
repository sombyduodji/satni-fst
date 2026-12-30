#!/bin/sh
# Julkaisee kotisivun GitHub Pagesiin (https://sombyduodji.github.io/satni-fst/):
#   /      kotisivu (site/, kuvat docs/screenshots/)
#   /app/  selainversio (web/ ja sen sanakirja web/data/satni-web.db.gz, luo: export_web_data.py)
# Sivu kootaan kansioon $XDG_CACHE_HOME/satni-fst-build/pages ja työnnetään haaraan gh-pages yhtenä committina
# (vanha korvataan), jottei 40 Mt:n sanakirja kerry versiohistoriaan. GitHubissa kerran:
# Settings -> Pages -> Deploy from a branch: gh-pages / (root).
# --vain-kokoa: kootaan sivu testattavaksi, ei julkaista (esim. python3 -m http.server -d <kansio>).
cd "$(dirname "$0")" || exit 1

OUT="${XDG_CACHE_HOME:-$HOME/.cache}/satni-fst-build/pages"
[ -f web/data/satni-web.db.gz ] || { echo "web/data/satni-web.db.gz puuttuu (aja export_web_data.py)"; exit 1; }

rm -rf "$OUT" && mkdir -p "$OUT/screenshots" || exit 1
cp site/index.html site/older.html site/privacy.html site/site.css site/site.js site/coffee.svg packaging/icon/satni-icon.svg "$OUT/" || exit 1
cp docs/screenshots/*.png "$OUT/screenshots/" || exit 1
mkdir -p "$OUT/opas" && cp site/opas/*.pdf "$OUT/opas/" || exit 1
# Android App Links (käyttäjä 14.12.): satni.somby.fi/app-linkit avautuvat suoraan sovelluksessa (autoVerify, julkaisuavaimen
# SHA-256; Play käyttää samaa avainta). Vanha sombyduodji.github.io-osoite jää ilman (oma juuri, ei tämän sivun).
mkdir -p "$OUT/.well-known" && cp site/.well-known/assetlinks.json "$OUT/.well-known/" || exit 1
python3 audio_manifest.py || exit 1  # äänien luettelo service workerin äänivälimuistille (vain uudet ja muuttuneet ladataan)
cp -r web "$OUT/app" || exit 1
# Selainversion Tietoa-ikkunaan julkaisun numero (RELEASE_VERSION)
WEB_VERSION=$(cat RELEASE_VERSION)
# meta-tagina eikä skriptinä: sisällön suojauskäytäntö (CSP, index.html) kieltää sivun sisäiset skriptit
sed -i "s|<title>|<meta name=\"satni-web-version\" content=\"$WEB_VERSION\">\n  <title>|" "$OUT/app/index.html"
grep -q "name=\"satni-web-version\" content=\"$WEB_VERSION\"" "$OUT/app/index.html" || { echo "Selainversion numeron lisäys epäonnistui"; exit 1; }
touch "$OUT/.nojekyll"  # ei Jekyll-käsittelyä

# Selainten välimuistit nimetään sisällön mukaan (web/sw.js): uusi sanakirja tai sovellus korvaa vanhan
# välimuistin. Muuten kerran ladattu sanakirja jäisi selaimeen pysyvästi.
DATA_HASH=$(sha256sum web/data/satni-web.db.gz | cut -c1-12)
APP_HASH=$(cd web && cat index.html boot.js alku.js styles.css i18n.js app.js sw.js manifest.webmanifest | sha256sum | cut -c1-12)
sed -i -e "s/^const VERSION = \"\(satni-v[0-9]*\)\";/const VERSION = \"\1-$APP_HASH\";/" \
       -e "s/^const DATA_CACHE = \"\(satni-data-v[0-9]*\)\";/const DATA_CACHE = \"\1-$DATA_HASH\";/" "$OUT/app/sw.js"
grep -q "satni-data-v[0-9]*-$DATA_HASH" "$OUT/app/sw.js" || { echo "sw.js:n välimuistien nimeäminen epäonnistui"; exit 1; }

# Kotisivun tyyli ja skripti versioidaan sisällön mukaan (site.js?v=...): GitHub Pages antaa selainten pitää
# tiedostoja välimuistissa 10 min, jolloin uusi sivu saattoi saada vanhan site.js:n (uusien osioiden tekstit tyhjinä).
for f in site.css site.js; do
    HASH=$(sha256sum "site/$f" | cut -c1-10)
    for page in index.html older.html; do
        sed -i "s|\"$f\"|\"$f?v=$HASH\"|" "$OUT/$page"
        grep -q "$f?v=$HASH" "$OUT/$page" || { echo "$f:n versiointi epäonnistui ($page)"; exit 1; }
    done
done

if [ "$1" = "--vain-kokoa" ]; then
    echo "Sivu koottu: $OUT"; exit 0
fi

# Vain projektidataa GitHubiin: sama tarkistus kuin pre-push-koukussa (polku GITHUB_GUARD, local-paths.env); ilman sitä ei julkaista
LP=./local-paths.env; [ -f "$LP" ] && . "$LP"  # skripti on jo cd:llä omassa kansiossaan (suhteellinen $0 ei toimisi)
GUARD=${GITHUB_GUARD:-}
if [ -x "$GUARD" ]; then
    "$GUARD" --dir "$OUT" --section gh-pages || exit 1
else
    echo "GitHub-tarkistusta ei löytynyt (GITHUB_GUARD='$GUARD'); ei julkaista" >&2
    exit 1
fi

# Oma väliaikainen git-repo, jottei sanakirja tallennu projektikansion .git-kansioon
URL=$(git config --get remote.github.url) && SSH=$(git config --get core.sshCommand) || exit 1
cd "$OUT" && git init -q -b gh-pages && git add -A || exit 1
GIT_AUTHOR_NAME="Juha Somby" GIT_AUTHOR_EMAIL=satni@somby.fi GIT_COMMITTER_NAME="Juha Somby" GIT_COMMITTER_EMAIL=satni@somby.fi \
    git commit -q -m "Sátni FST -kotisivu" || exit 1
GIT_SSH_COMMAND="$SSH" git push -q --force "$URL" gh-pages:gh-pages || exit 1
rm -rf "$OUT/.git"
echo "Julkaistu: https://sombyduodji.github.io/satni-fst/"

# Uusi osoite 1.5.0:sta (käyttäjä 13.12.2026): sama sivu repoon sombyduodji/satni, jonka Pages palvelee osoitteessa
# https://satni.somby.fi (CNAME). Vanha osoite jää toimimaan, ja sovellus ja kotisivu näyttävät siellä siirtokortin.
# NEW_SITE=0 ohittaa (esim. jos uutta repoa ei vielä ole).
if [ "${NEW_SITE:-1}" = "1" ]; then
    # Oma checkout (kuten satni-beta): HTTPS gh-tunnuksella, koska satni-fst:n SSH-avain on vain sen repon
    # deploy key; .git/hooks/pre-push -> github_guard.py (allow-satni.txt). Yksi commit korvaa edellisen.
    NEW_REPO=${SATNI_NEW_SITE_DIR:-${XDG_CACHE_HOME:-$HOME/.cache}/satni-fst-build/satni}
    [ -d "$NEW_REPO/.git" ] && [ -L "$NEW_REPO/.git/hooks/pre-push" ] || { echo "Uuden sivun checkoutia tai GitHub-tarkistusta ei ole ($NEW_REPO)"; exit 1; }
    (cd "$NEW_REPO" && git ls-files -z | xargs -0 -r rm -f -- && find . -mindepth 1 -maxdepth 1 ! -name .git -exec rm -rf -- {} +) || exit 1
    cp -r "$OUT/." "$NEW_REPO/" && echo satni.somby.fi > "$NEW_REPO/CNAME" || exit 1
    cd "$NEW_REPO" && git checkout -q --orphan uusi && git add -A || exit 1
    GIT_AUTHOR_NAME="Juha Somby" GIT_AUTHOR_EMAIL=satni@somby.fi GIT_COMMITTER_NAME="Juha Somby" GIT_COMMITTER_EMAIL=satni@somby.fi \
        git commit -q -m "Sátni FST" && git branch -M uusi main || exit 1
    git push -q -f github main || exit 1
    echo "Julkaistu: https://satni.somby.fi/"
fi
