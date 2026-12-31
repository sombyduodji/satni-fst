#!/bin/sh
# Rakentaa Qt-työpöytäsovelluksen Windows-version SSH:n kautta Windows-koneessa, joka on joko
# lähiverkon PC (herätetään Wake-on-LANilla) tai virtuaalikone (libvirt).
# Tulos: dist/satni-fst-windows.zip (kansio: satni-fst.exe + _internal). Qt WebEngine on niin suuri,
# ettei yksittäistä .exe-tiedostoa kannata tehdä: se purkaisi ~500 Mt joka käynnistyksellä.
cd "$(dirname "$0")" || exit 1

# ANONYMISOITU: koneiden nimet, osoitteet, käyttäjätunnukset ja SSH-avaimet eivät ole tässä tiedostossa.
# Omat arvot annetaan ympäristömuuttujina tai tiedostossa build_qt_exe.local (ei versionhallinnassa,
# ks. .gitignore), esim.:
#   SATNI_WIN_VM=oma-windows-vm
#   SATNI_WIN_USER=oma-tunnus
#   SATNI_WIN_KEY=$HOME/.ssh/oma_avain
# Jos SATNI_WIN_PC_HOST on annettu, käytetään virtuaalikoneen sijaan lähiverkon PC:tä:
#   SATNI_WIN_PC_HOST=192.0.2.10
#   SATNI_WIN_PC_MAC=00:00:5E:00:53:01
#   SATNI_WIN_PC_BROADCAST=192.0.2.255
#   SATNI_WIN_PC_USER=oma-tunnus
#   SATNI_WIN_PC_KEY=$HOME/.ssh/oma_avain
# Muut asetukset ympäristömuuttujina:
#   SATNI_WIN_USE_VM=1    käytä virtuaalikonetta, vaikka PC on määritelty
#   SATNI_WIN_SHUTDOWN=1  sammuta PC onnistuneen käännöksen jälkeen, ellei joku ole kirjautuneena
#   SATNI_WIN_OUT=polku   tuloksen polku (oletus dist/satni-fst-windows.zip)
# Windows-kone: Windows 10/11, Python 3.12 (C:\Program Files\Python312), OpenSSH-palvelin
# (oletuskuorena PowerShell) ja avainkirjautuminen. Käännöskansio C:\satni-build luodaan automaattisesti.
[ -f ./build_qt_exe.local ] && . ./build_qt_exe.local
USE_PC=""
[ -n "$SATNI_WIN_PC_HOST" ] && [ -z "$SATNI_WIN_USE_VM" ] && USE_PC=1
VM="${SATNI_WIN_VM:-windows-build}"
if [ -n "$USE_PC" ]; then
    WIN_USER="${SATNI_WIN_PC_USER:-builder}"
    SSH_KEY="${SATNI_WIN_PC_KEY:-$HOME/.ssh/id_ed25519}"
else
    WIN_USER="${SATNI_WIN_USER:-builder}"
    SSH_KEY="${SATNI_WIN_KEY:-$HOME/.ssh/id_ed25519}"
fi
OUT="${SATNI_WIN_OUT:-dist/satni-fst-windows.zip}"
VM_DIR="${XDG_CACHE_HOME:-$HOME/.cache}/satni-fst-build/winvm"
mkdir -p "$VM_DIR" || exit 1
# Oma salasanaton avain vain tälle Windows-koneelle
SSH_OPTS="-i $SSH_KEY -o IdentitiesOnly=yes -o BatchMode=yes -o ConnectTimeout=10 -o LogLevel=ERROR -o UserKnownHostsFile=$VM_DIR/known_hosts -o StrictHostKeyChecking=accept-new"

if [ -n "$USE_PC" ]; then
    # PC hereille tarvittaessa: taikapaketti lähiverkon yleislähetyksenä ja enintään 5 minuutin odotus
    IP="$SATNI_WIN_PC_HOST"
    if ! ssh $SSH_OPTS "$WIN_USER@$IP" "exit" 2>/dev/null; then
        [ -n "$SATNI_WIN_PC_MAC" ] && [ -n "$SATNI_WIN_PC_BROADCAST" ] || { echo "SATNI_WIN_PC_MAC tai SATNI_WIN_PC_BROADCAST puuttuu"; exit 1; }
        MAC_HEX=$(echo "$SATNI_WIN_PC_MAC" | tr -d ':-')
        python3 -c "import socket; s = socket.socket(socket.AF_INET, socket.SOCK_DGRAM); s.setsockopt(socket.SOL_SOCKET, socket.SO_BROADCAST, 1); s.sendto(b'\xff' * 6 + bytes.fromhex('$MAC_HEX') * 16, ('$SATNI_WIN_PC_BROADCAST', 9))" || exit 1
        echo "Taikapaketti lähetetty, odotetaan PC:tä $IP"
        DEADLINE=$(($(date +%s) + 300))
        until ssh $SSH_OPTS "$WIN_USER@$IP" "exit" 2>/dev/null; do
            if [ "$(date +%s)" -ge "$DEADLINE" ]; then
                echo "PC:hen $IP ei saatu SSH-yhteyttä 5 minuutissa. Virtuaalikoneella: SATNI_WIN_USE_VM=1 ./build_qt_exe.sh"
                exit 2
            fi
            sleep 5
        done
    fi
    echo "Windows-PC: $IP"
else
    # Virtuaalikone käyntiin tarvittaessa ja sen osoite
    if [ "$(virsh -c qemu:///system domstate $VM 2>/dev/null)" != "running" ]; then
        virsh -c qemu:///system start $VM >/dev/null || exit 1
    fi
    for i in $(seq 1 60); do
        IP=$(virsh -c qemu:///system domifaddr $VM --source lease 2>/dev/null | awk '/ipv4/ {split($4,a,"/"); print a[1]; exit}')
        [ -n "$IP" ] && ssh $SSH_OPTS "$WIN_USER@$IP" "exit" 2>/dev/null && break
        IP=""
        sleep 5
    done
    [ -n "$IP" ] || { echo "Virtuaalikoneeseen ei saatu SSH-yhteyttä"; exit 1; }
    echo "Virtuaalikone: $IP"
fi

# build.sh on jo kasvattanut versiota, jotta .exe ja AppImage saavat saman numeron
# Työpöytäversiot eivät käytä Androidin versionCodea: yli 99 päivän commitia ei estä koontia (10.12.)
[ -n "$SKIP_VERSION_BUMP" ] || SATNI_DEV_CODE_CAP=1 python3 bump_version.py || exit 1
# --beta: testiversio GitHubin pre-releaseen (BETA_VERSION tai release.py beta), oma nimi ja profiili (satni_desktop.py)
if [ "$1" = "--beta" ]; then
    BETA_VERSION="${BETA_VERSION:-$(python3 release.py beta)}" || exit 1
    sed -i "s/^VERSION = .*/VERSION = \"$BETA_VERSION\"/" version.py || exit 1
    [ -n "$SATNI_WIN_OUT" ] || OUT=dist/satni-fst-windows-beta.zip
fi
[ -f web/data/satni-web.db.gz ] || python3 export_web_data.py || exit 1
python3 check_web_data.py || exit 1
python3 lista_aanet.py || exit 1

# Lähdekoodi Windows-koneelle (vain sovelluksen tarvitsemat tiedostot)
SRC_TAR="${XDG_CACHE_HOME:-$HOME/.cache}/satni-fst-build/satni-src.tar"
# Ladattavat äänet pois paketista, kun latausosoite on julkaistu (web/aani-lataukset.json)
EXCL=$(python3 aani_lataukset.py pois) || exit 1
EXCL=$(echo "$EXCL" | sed 's#^#--exclude=web/#')
tar $EXCL -cf "$SRC_TAR" satni_desktop.py desktop_files.py tts.py version.py sami_icon.ico web || exit 1
ssh $SSH_OPTS "$WIN_USER@$IP" "Remove-Item -Recurse -Force C:\satni-build\src -ErrorAction SilentlyContinue; New-Item -ItemType Directory -Force C:\satni-build\src | Out-Null" || exit 1
scp -q $SSH_OPTS "$SRC_TAR" "$WIN_USER@$IP":C:/satni-build/satni-src.tar || exit 1

# Käännös: oma Python-ympäristö, PySide6 6.9.3 (sama kuin Linux-versiossa) ja PyInstaller
# Windows PowerShell pitää ohjelmien stderr-tulostetta virheenä, joten pip ja PyInstaller ajetaan
# cmd:n kautta lokitiedostoon ja onnistuminen tarkistetaan paluukoodista.
ssh $SSH_OPTS "$WIN_USER@$IP" '
Set-Location C:\satni-build
tar -xf satni-src.tar -C src
if (-not (Test-Path venv\Scripts\python.exe)) { & "C:\Program Files\Python312\python.exe" -m venv venv }
cmd /c "venv\Scripts\python.exe -m pip install --quiet --upgrade pip > pip.log 2>&1"
cmd /c "venv\Scripts\python.exe -m pip install --quiet pyinstaller==6.22.3 PySide6==6.9.3 certifi==2026.11.20 >> pip.log 2>&1"
if ($LASTEXITCODE -ne 0) { Get-Content pip.log -Tail 20; exit 1 }
# libsndfile ääntämisten pakkaukseen (tts.py, ctypes): ilman numpya ja cffi:tä
cmd /c "venv\Scripts\python.exe -m pip install --quiet --no-deps soundfile==0.14.0 >> pip.log 2>&1"
if ($LASTEXITCODE -ne 0) { Get-Content pip.log -Tail 20; exit 1 }
Set-Location src
cmd /c "..\venv\Scripts\pyinstaller.exe --clean --noconfirm --windowed --onedir -n satni-fst --icon C:\satni-build\src\sami_icon.ico --add-data C:\satni-build\src\web;web --collect-data certifi --collect-binaries _soundfile_data --collect-data _soundfile_data --workpath C:\satni-build\work --distpath C:\satni-build\dist --specpath C:\satni-build\work satni_desktop.py > C:\satni-build\pyinstaller.log 2>&1"
if ($LASTEXITCODE -ne 0) { Get-Content C:\satni-build\pyinstaller.log -Tail 30; exit 1 }
Select-String -Path C:\satni-build\pyinstaller.log -Pattern "completed successfully" | Select-Object -Last 1
# Lisenssit: Pythonin lisenssi (sis. mukana tulevat OpenSSL, libffi, zlib ym.) Tietoa-ikkunan Lisenssit-kohtaan
$lic = "C:\satni-build\dist\satni-fst\_internal\web\licenses\desktop"
New-Item -ItemType Directory -Force $lic | Out-Null
Copy-Item "C:\Program Files\Python312\LICENSE.txt" "$lic\python-LICENSE.txt"
Set-Content -Path "$lic\files.txt" -Value "python-LICENSE.txt" -Encoding ascii
Remove-Item -Force C:\satni-build\satni-fst-windows.zip -ErrorAction SilentlyContinue
Compress-Archive -Path C:\satni-build\dist\satni-fst -DestinationPath C:\satni-build\satni-fst-windows.zip
if (-not (Test-Path C:\satni-build\satni-fst-windows.zip)) { exit 1 }
' || exit 1

mkdir -p "$(dirname "$OUT")"
scp -q $SSH_OPTS "$WIN_USER@$IP":C:/satni-build/satni-fst-windows.zip "$OUT" || exit 1
ls -la "$OUT"

# PC jää oletuksena päälle, koska seuraava käännös voi tulla pian. Sammutus vain pyydettäessä.
if [ -n "$USE_PC" ] && [ -n "$SATNI_WIN_SHUTDOWN" ]; then
    ssh $SSH_OPTS "$WIN_USER@$IP" 'if (quser 2>$null) { "Windows-PC jää päälle: käyttäjä on kirjautuneena" } else { "Sammutetaan Windows-PC"; shutdown /s /t 0 }'
fi
