#!/usr/bin/env python3
# Copyright (C) 2026 Juha Somby <satni@somby.fi>
# Lisenssi: GNU GPL, versio 3 (LICENSE). Ks. CREDITS.md.
"""Sátni FST työpöytäsovellus: Qt-ikkuna (PySide6), joka näyttää saman web-käyttöliittymän kuin PWA.

Web-tiedostot (web/) tarjotaan sisäiselle selaimelle omalla satni://app/ -osoitteella, koska
file://-osoitteista selain ei salli sanakirjan lataamista eikä välimuistia. Ulkoiset linkit
(Giellatekno, sähköposti) avataan käyttäjän tavallisessa selaimessa.
"""
import errno
import json
import mimetypes
import os
import shutil
import signal
import socket
import subprocess
import sys
import threading
import time
from urllib.parse import parse_qs

from PySide6.QtCore import QBuffer, QByteArray, QLocale, QObject, QSettings, QSocketNotifier, QUrl, Signal
from PySide6.QtGui import QDesktopServices, QIcon, QKeySequence, QShortcut
from PySide6.QtWebEngineCore import (
    QWebEnginePage, QWebEngineProfile, QWebEngineSettings, QWebEngineUrlRequestJob, QWebEngineUrlScheme,
    QWebEngineUrlSchemeHandler,
    QWebEngineScript,
)
from PySide6.QtWebEngineWidgets import QWebEngineView
from PySide6.QtNetwork import QLocalServer, QLocalSocket
from PySide6.QtWidgets import QApplication, QMainWindow, QMessageBox

import desktop_files
import tts

try:
    from version import VERSION
except ImportError:
    VERSION = "kehitysversio"

def _sandbox_ok():
    """Voiko Chromiumin nimiavaruushiekkalaatikko toimia tällä Linuxilla (ilman SUID-apuohjelmaa)?"""
    force = os.environ.get("SATNI_SANDBOX")
    if force in ("0", "1"):
        return force == "1"

    def val(path):
        try:
            with open(path) as f:
                return f.read().strip()
        except OSError:
            return None
    if val("/proc/sys/kernel/apparmor_restrict_unprivileged_userns") == "1":
        return False  # Ubuntu 23.10+: AppArmor estää ilman erillistä profiilia
    if val("/proc/sys/kernel/unprivileged_userns_clone") == "0":
        return False  # Debianin vanha kytkin
    if val("/proc/sys/user/max_user_namespaces") in ("0", None):
        return False
    return True


if getattr(sys, "frozen", False):
    BASE_DIR = sys._MEIPASS
    # LD_LIBRARY_PATH osoittaa ohjelman omiin kirjastoihin, ja se jätetään paikalleen, koska
    # Chromiumin apuohjelma (QtWebEngineProcess) tarvitsee niitä. Selain avataan siistityllä
    # ympäristöllä (open_external).
    if sys.platform.startswith("linux"):
        # Chromiumin hiekkalaatikko tarvitsee AppImagessa (ei SUID-apuohjelmaa) käyttäjän nimiavaruudet. Uudet Ubuntut
        # (AppArmor apparmor_restrict_unprivileged_userns=1) estävät ne, jolloin ohjelma ei käynnistyisi hiekkalaatikon
        # kanssa: vain silloin se otetaan pois (yötesti 14.12., käyttäjä 14.12.; ennen aina pois). Sovellus näyttää vain
        # omaa paikallista sisältöään, ja ulkoiset linkit avataan järjestelmän selaimessa. SATNI_SANDBOX=0/1 ohittaa.
        if not _sandbox_ok():
            os.environ.setdefault("QTWEBENGINE_DISABLE_SANDBOX", "1")
        # Ohjelmistopiirto: paketoidussa versiossa Qt valitsi joillakin koneilla Vulkanin, kun taas
        # Chromium tuotti OpenGL-tekstuureja, ja ikkuna jäi tyhjäksi ("Compositor returned null
        # texture"). Sanakirja ei tarvitse näytönohjainta. SATNI_GPU=1 ottaa sen takaisin käyttöön.
        if not os.environ.get("SATNI_GPU"):
            os.environ.setdefault("QT_QUICK_BACKEND", "software")
            flags = os.environ.get("QTWEBENGINE_CHROMIUM_FLAGS", "")
            if "--disable-gpu" not in flags:
                os.environ["QTWEBENGINE_CHROMIUM_FLAGS"] = (flags + " --disable-gpu").strip()
else:
    BASE_DIR = os.path.dirname(os.path.abspath(__file__))

WEB_DIR = os.path.join(BASE_DIR, "web")


def _page_csp():
    """Sivun suojauskäytäntö (CSP) index.html:n meta-tagista: sama käytäntö lähetetään myös HTTP-otsakkeena
    (yötesti 14.12., käyttäjä 14.12.). LocalContentCanAccessRemoteUrls on päällä, ja meta-tagi koskee vain index.html:ää;
    otsake koskee jokaista satni://-vastausta. Yksi lähde, jotteivät kaksi käytäntöä erkane."""
    import html
    import re
    try:
        with open(os.path.join(WEB_DIR, "index.html"), encoding="utf-8") as f:
            m = re.search(r'<meta http-equiv="Content-Security-Policy" content="([^"]+)"', f.read())
    except OSError:
        return None
    return html.unescape(m.group(1)).encode() if m else None


PAGE_CSP = _page_csp()
SCHEME = b"satni"
START_URL = QUrl("satni://app/index.html")
DEBUG = bool(os.environ.get("SATNI_DEBUG"))
# Avattu äänitiedosto (.satnivoices): sivu hakee sen osoitteesta satni://app/satni-opened-voices (voi olla satoja megatavuja)
OPENED_VOICES = {"path": None}

MIME_TYPES = {
    ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".wasm": "application/wasm", ".webp": "image/webp",
    ".json": "application/json", ".webmanifest": "application/manifest+json", ".png": "image/png",
    ".wav": "audio/wav",  # äänivalinnan näytteet (web/voices/)
    # Pakattu sanakirja tarjotaan sellaisenaan; web-käyttöliittymä purkaa sen itse
    ".gz": "application/octet-stream",
}


class WebFileHandler(QWebEngineUrlSchemeHandler):
    """Tarjoaa web/-kansion tiedostot osoitteesta satni://app/<polku>.

    Lisäksi satni://app/tts/<ääni>?text=... hakee ääntämisen Pythonilla (tts.py: oma varmennepaketti
    ja välimuisti ~/.cache/satni-fst/tts), koska sisäinen selain ei salli hakua omasta osoitteestaan
    puhepalveluun. satni://app/copy?text=... kopioi tekstin leikepöydälle (sanakortin Kopioi-painike):
    sisäinen selain ei anna sivun kirjoittaa leikepöydälle.
    """

    tts_ready = Signal(object, object, object)  # job, (äänen tavut, MIME-tyyppi), virhe

    def __init__(self, parent=None):
        super().__init__(parent)
        self.tts_ready.connect(self.reply_tts)
        self.pending = set()
        self.desktop_name = "satni-fst"
        self.channel = ""

    def requestStarted(self, job):
        path = job.requestUrl().path().lstrip("/") or "index.html"
        if path.startswith("tts/"):
            self.start_tts(job, path[4:])
            return
        # Tallennetut ääntämiset (Asetukset → Sanakortti): määrä ja koko, tyhjennys, karsinta uuteen rajaan
        if path in ("ttsinfo", "ttsclear", "ttsprune"):
            if path == "ttsclear":
                tts.clear()
            elif path == "ttsprune":
                try:
                    limit = int(parse_qs(job.requestUrl().query()).get("limit", [tts.DEFAULT_LIMIT_MB])[0])
                except ValueError:
                    limit = tts.DEFAULT_LIMIT_MB
                tts.prune(limit)
            buffer = QBuffer(parent=job)
            buffer.setData(QByteArray(json.dumps(tts.stats()).encode()))
            buffer.open(QBuffer.OpenModeFlag.ReadOnly)
            job.reply(b"application/json", buffer)
            return
        # Asetukset → Varmuuskopio: .satni- ja .satnibackup-tiedostot tälle ohjelmalle (desktop_files.py)
        if path == "satni-register-files":
            ok = desktop_files.register(self.desktop_name, os.path.join(WEB_DIR, "icons", "icon-512.png"), self.channel)
            if not ok:
                job.fail(QWebEngineUrlRequestJob.Error.RequestFailed)
                return
            buffer = QBuffer(parent=job)
            buffer.setData(QByteArray(b"ok"))
            buffer.open(QBuffer.OpenModeFlag.ReadOnly)
            job.reply(b"text/plain", buffer)
            return
        if path == "satni-opened-voices":
            from PySide6.QtCore import QFile, QIODevice
            f = QFile(OPENED_VOICES["path"] or "", job)
            if not OPENED_VOICES["path"] or not f.open(QIODevice.OpenModeFlag.ReadOnly):
                job.fail(QWebEngineUrlRequestJob.Error.UrlNotFound)
                return
            job.reply(b"application/octet-stream", f)
            return
        if path == "copy":
            QApplication.clipboard().setText(parse_qs(job.requestUrl().query()).get("text", [""])[0])
            buffer = QBuffer(parent=job)
            buffer.setData(QByteArray(b"ok"))
            buffer.open(QBuffer.OpenModeFlag.ReadOnly)
            job.reply(b"text/plain", buffer)
            return
        full = os.path.normpath(os.path.join(WEB_DIR, path))
        if not full.startswith(os.path.normpath(WEB_DIR) + os.sep) or not os.path.isfile(full):
            job.fail(QWebEngineUrlRequestJob.Error.UrlNotFound)
            return
        with open(full, "rb") as f:
            data = f.read()
        mime = MIME_TYPES.get(os.path.splitext(full)[1]) or mimetypes.guess_type(full)[0] or "application/octet-stream"
        buffer = QBuffer(parent=job)  # vapautuu pyynnön mukana
        buffer.setData(QByteArray(data))
        buffer.open(QBuffer.OpenModeFlag.ReadOnly)
        if PAGE_CSP and hasattr(job, "setAdditionalResponseHeaders"):  # Qt 6.6+
            # QMultiMap: arvo listana, muuten PySide tekee jokaisesta tavusta oman arvonsa (koko testi 14.12.: otsake
            # tuli 383 yksittäisenä merkkinä takaperin)
            job.setAdditionalResponseHeaders({QByteArray(b"Content-Security-Policy"): [QByteArray(PAGE_CSP)],
                                              QByteArray(b"X-Content-Type-Options"): [QByteArray(b"nosniff")]})
        job.reply(mime.encode(), buffer)

    def start_tts(self, job, voice_id):
        query = parse_qs(job.requestUrl().query())
        text = query.get("text", [""])[0].strip()
        try:
            limit = int(query.get("limit", [tts.DEFAULT_LIMIT_MB])[0])
        except ValueError:
            limit = tts.DEFAULT_LIMIT_MB
        voice = next((name for name, vid in tts.VOICES.items() if vid == voice_id), tts.DEFAULT_VOICE)
        if not text:
            job.fail(QWebEngineUrlRequestJob.Error.RequestFailed)
            return
        # Pyyntö voi peruuntua kesken (sivu vaihtuu); silloin vastausta ei enää lähetetä
        self.pending.add(job)
        job.destroyed.connect(lambda *_: self.pending.discard(job))

        def worker():
            try:
                # Tiedosto luetaan tässä säikeessä: taustapakkaus voi korvata .wavin .ogg:lla (tts.fetch_audio)
                self.tts_ready.emit(job, tts.fetch_audio(text, voice, limit), None)
            except Exception as e:
                self.tts_ready.emit(job, None, e)

        threading.Thread(target=worker, daemon=True).start()

    def reply_tts(self, job, audio, error):
        if job not in self.pending:
            return
        self.pending.discard(job)
        if error or not audio:
            if DEBUG:
                print(f"[tts] {error}")
            job.fail(QWebEngineUrlRequestJob.Error.RequestFailed)
            return
        data, mime = audio  # audio/ogg (Ogg Opus, pakattu välimuistissa) tai audio/wav (ensimmäinen soitto)
        buffer = QBuffer(parent=job)
        buffer.setData(QByteArray(data))
        buffer.open(QBuffer.OpenModeFlag.ReadOnly)
        job.reply(mime.encode(), buffer)


def open_external(url):
    """Avaa linkin käyttäjän selaimessa (tai sähköpostiohjelmassa)."""
    if getattr(sys, "frozen", False) and sys.platform.startswith("linux"):
        # Paketoidussa versiossa selaimen ei pidä nähdä ohjelman omia kirjastoja
        env = dict(os.environ)
        # Hiekkalaatikon ja piirron asetukset vain tälle ohjelmalle: Qt-pohjainen selain (Falkon, qutebrowser) ei saa
        # periä niitä (tietoturvakatsaus 11.12.)
        for k in ("QTWEBENGINE_DISABLE_SANDBOX", "QTWEBENGINE_CHROMIUM_FLAGS", "QT_QUICK_BACKEND"):
            env.pop(k, None)
        if "LD_LIBRARY_PATH_ORIG" in env:
            env["LD_LIBRARY_PATH"] = env["LD_LIBRARY_PATH_ORIG"]
        else:
            env.pop("LD_LIBRARY_PATH", None)
        try:
            subprocess.Popen(["xdg-open", url.toString()], env=env,
                             stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
            return
        except OSError:
            pass
    QDesktopServices.openUrl(url)


class AppPage(QWebEnginePage):
    """Sovelluksen omat sivut näytetään ikkunassa, ulkoiset linkit avataan järjestelmän selaimessa."""

    def acceptNavigationRequest(self, url, nav_type, is_main_frame):
        if url.scheme() == SCHEME.decode():
            return True
        # Vain verkko- ja sähköpostilinkit järjestelmälle (kuten ExternalLinkPage): ei file:-, data:- tms.
        # osoitteita xdg-openille
        if url.scheme() in ("http", "https", "mailto"):
            open_external(url)
        return False

    def createWindow(self, window_type):
        # target="_blank" -linkit (esim. Giellatekno): väliaikainen sivu ohjaa osoitteen selaimeen
        return ExternalLinkPage(self.profile(), self)

    def javaScriptConsoleMessage(self, level, message, line, source):
        if DEBUG:
            print(f"[js] {message} ({source}:{line})")


class ExternalLinkPage(QWebEnginePage):
    def acceptNavigationRequest(self, url, nav_type, is_main_frame):
        if url.scheme() in ("http", "https", "mailto"):
            open_external(url)
        self.deleteLater()
        return False


class DataCopy:
    """Kopio sivun omista tiedoista (localStorage), jos täysi levy hävittää ne (B170-145, web/boot.js).

    Selain luo tietokannan tyhjänä uudelleen, kun kirjoitus ei onnistu. Sivu saa kopion ennen omia skriptejään ja
    palauttaa siitä puuttuvat avaimet; uusi kopio haetaan sivulta ajastimella ja kirjoitetaan väliaikaisen tiedoston kautta."""

    def __init__(self, page, profile):
        from PySide6.QtCore import QTimer
        self.page = page
        self.path = profile.persistentStoragePath().rstrip("/\\") + "-omat-tiedot.json"
        text = ""
        if os.path.exists(self.path):
            try:
                with open(self.path, encoding="utf-8") as f:
                    text = f.read()
            except UnicodeDecodeError:
                pass  # vioittunut: aloitetaan uusi
            except OSError:
                text = None  # ei luettavissa: ei kirjoiteta yli (boot.js)
        older = self.used_by_older(profile)
        rebuilt = not older and rebuild_storage(profile, text)
        self.ticks = 0
        self.stamp()
        script = QWebEngineScript()
        script.setName("satni-copy")
        script.setSourceCode(f"window.SatniCopy = {{ next: '', rebuilt: {json.dumps(rebuilt)}, older: {json.dumps(older)}, dataCopy() {{ "
                             # Vain ohjelman käynnistyessä: uudelleenlatauksessa tämä teksti on jo vanha
                             "if (sessionStorage.getItem('satni-copy')) return ''; sessionStorage.setItem('satni-copy', '1'); "
                             f"return {json.dumps(text)}; }}, "
                             "saveDataCopy(j) { this.next = j; return true; } };")
        script.setInjectionPoint(QWebEngineScript.InjectionPoint.DocumentCreation)
        script.setWorldId(QWebEngineScript.ScriptWorldId.MainWorld)
        script.setRunsOnSubFrames(False)
        page.scripts().insert(script)
        self.timer = QTimer(page)
        self.timer.timeout.connect(self.fetch)
        self.timer.start(2000)

    def used_by_older(self, profile):
        """Onko tallennustila avattu tämän version jälkeen vanhemmalla versiolla, joka ei tunne kopiota? Silloin kopio on
        vanhempi eikä saa korvata tallennustilaa (web/boot.js). Selain kirjoittaa avaushetken lokin alkuun, ja tämä versio
        päivittää kopion aikaleiman käynnistyessään ja sulkeutuessaan (onnistuu myös täydellä levyllä)."""
        try:
            with open(os.path.join(profile.persistentStoragePath(), "Local Storage", "leveldb", "LOG"), encoding="utf-8", errors="replace") as f:
                line = f.readline()  # 2026/12/28-12:09:14.927 …
            opened = time.mktime(time.strptime(line[:19], "%Y/%m/%d-%H:%M:%S")) + float(line[19:23])
            return opened > os.path.getmtime(self.path)
        except (OSError, ValueError, OverflowError):
            return False

    def stamp(self):
        try:
            os.utime(self.path)
        except OSError:
            pass

    def fetch(self):
        self.ticks += 1
        if self.ticks < 16:  # tallennustila avautuu vasta sivun latautuessa
            self.stamp()
        self.page.runJavaScript("(() => { const c = window.SatniCopy, j = c ? c.next : ''; if (c) c.next = ''; return j; })()",
                                0, self.write)

    def save_now(self, then=None):
        """Viimeinen kopio ennen sulkemista: muutos voi olla alle 2 s vanha (B170-168). then kutsutaan, kun kopio on
        kirjoitettu, viimeistään 2 s:n päästä (sivu ei vastaa). Ei odoteta tässä: sisäkkäinen odotus kaatoi ohjelman."""
        from PySide6.QtCore import QTimer
        done = []

        def finish():
            if not done:
                done.append(1)
                self.stamp()
                if then:
                    then()

        def got(text):
            self.write(text)
            finish()
        self.page.runJavaScript("(() => { try { window.satniCopyNow && satniCopyNow(); } catch (e) { /* edellinen kopio jää */ } "
                                "const c = window.SatniCopy, j = c ? c.next : ''; if (c) c.next = ''; return j; })()", 0, got)
        QTimer.singleShot(2000, finish)

    def write(self, text):
        if not isinstance(text, str) or len(text) < 2:
            return
        tmp = self.path + ".tmp"
        try:
            with open(tmp, "w", encoding="utf-8") as f:
                f.write(text)
                f.flush()
                os.fsync(f.fileno())
            os.replace(tmp, self.path)
        except (OSError, UnicodeEncodeError):
            try:
                os.remove(tmp)
            except OSError:
                pass
            self.page.runJavaScript("window.satniCopyFail && satniCopyFail()")


def rebuild_storage(profile, text):
    """Täyden levyn rikkoma localStorage uusiksi (B170-168). Sivu merkitsee kopioon satni-rikki, kun tallennustila ei
    vastannut kopiota (web/boot.js). Vanha kansio siirretään sivuun, ei poisteta, ja vasta kun kopio on luettu ja ehjä;
    selain luo uuden, ja sivu palauttaa siihen kaiken kopiosta. True = siirrettiin."""
    base = profile.persistentStoragePath()
    old, aside = os.path.join(base, "Local Storage"), os.path.join(base, "Local Storage.vanha")
    try:
        data = json.loads(text or "")
        if not isinstance(data, dict) or data.get("satni-rikki") != "1" or int(data.get("satni-kopionro") or 0) < 1:
            return False
        if not os.path.isdir(old) or shutil.disk_usage(base).free < 20 << 20:
            return False
        shutil.rmtree(aside, ignore_errors=True)  # edellisen korjauksen kansio
        os.rename(old, aside)
        return True
    except (OSError, ValueError, TypeError):
        return False


def data_at_risk(profile):
    """Levy aivan täynnä eikä omista tiedoista ole vielä kopiota (ensimmäinen käynnistys päivityksen jälkeen):
    selain loisi localStoragen tyhjänä uudelleen, ja omat listat katoaisivat (B170-145; Android: FullActivity)."""
    base = profile.persistentStoragePath()
    old = os.path.join(base, "Local Storage", "leveldb")
    if os.path.exists(base.rstrip("/\\") + "-omat-tiedot.json") or not os.path.isdir(old) or not os.listdir(old):
        return False
    probe = os.path.join(base, "tila.tmp")
    try:
        if shutil.disk_usage(base).free >= 1 << 20:
            return False
        with open(probe, "wb") as f:
            f.write(bytes(1 << 20))
            f.flush()
            os.fsync(f.fileno())
        return False
    except OSError as e:
        return e.errno in (errno.ENOSPC, getattr(errno, "EDQUOT", errno.ENOSPC))
    finally:
        try:
            os.remove(probe)
        except OSError:
            pass


def wait_for_space(profile):
    """Pyytää vapauttamaan tilaa ennen sivun avaamista; False = käyttäjä sulki ohjelman."""
    while data_at_risk(profile):
        lang = QLocale.system().name()[:2]
        title, text, again, close = {
            "fi": ("Tallennustila on täynnä", "Vapauta tilaa levyltä ennen kuin avaat sovelluksen. Muuten omat listat, "
                   "suosikit ja asetukset voivat kadota.", "Yritä uudelleen", "Sulje"),
            "nb": ("Lagringsplassen er full", "Frigjør plass på disken før du åpner appen. Ellers kan egne lister, "
                   "favoritter og innstillinger gå tapt.", "Prøv igjen", "Lukk"),
        }.get("nb" if lang in ("nb", "nn", "no") else lang,
              ("Storage is full", "Free up space on your disk before you open the app. Otherwise your own lists, "
               "favourites and settings may be lost.", "Try again", "Close"))
        box = QMessageBox(QMessageBox.Icon.Warning, "Sátni FST", title)
        box.setInformativeText(text)
        retry = box.addButton(again, QMessageBox.ButtonRole.AcceptRole)
        box.addButton(close, QMessageBox.ButtonRole.RejectRole)
        box.exec()
        if box.clickedButton() is not retry:
            return False
    return True


class MainWindow(QMainWindow):
    def __init__(self, profile):
        super().__init__()
        self.setWindowTitle("Sátni FST - Pohjoissaamen avoin sanakirja ja taivutin")
        self.setWindowIcon(QIcon(os.path.join(WEB_DIR, "icons", "icon-512.png")))
        self.setMinimumSize(420, 500)

        self.view = QWebEngineView(self)
        # Ikkunan otsikko sivun mukaan: käyttöliittymän kieli ja DEV/BETA-merkintä (Windows-testi 18.12.)
        # Sivun document.title luetaan joka kerta: historiaan palatessa Qt antaa merkinnän vanhan otsikon (Windows-äänitesti
        # 18.12.: kieli vaihdettu päällysnäkymässä -> sulkeminen palautti vanhan kielen otsikon)
        self.view.titleChanged.connect(lambda _t: self.sync_title())
        self.view.urlChanged.connect(lambda _u: self.sync_title())
        self.page = AppPage(profile, self.view)
        self.view.setPage(self.page)
        self.view.loadFinished.connect(self.on_loaded)
        # Renderöijä kuoli (muisti loppui tai kaatui): ikkuna jäisi tyhjäksi, joten sivu ladataan uudelleen
        # (sama korjaus kuin Androidissa, testi 12.12.); toistuvissa kaatumisissa ei silmukkaa
        self.render_gone = []
        self.page.renderProcessTerminated.connect(self.on_render_gone)
        # Versionumero sivulle jo ennen sen skriptejä, ettei tekstejä tarvitse piirtää uudelleen latauksen jälkeen:
        # uudelleenpiirto pyyhki sivulle lisätyn sisällön (Android, yötesti 04.12.; sama polku täällä)
        early = QWebEngineScript()
        early.setName("satni-version")
        early.setSourceCode(f"window.SATNI_VERSION = '{VERSION}';")
        early.setInjectionPoint(QWebEngineScript.InjectionPoint.DocumentCreation)
        early.setWorldId(QWebEngineScript.ScriptWorldId.MainWorld)
        early.setRunsOnSubFrames(False)
        self.page.scripts().insert(early)
        self.data_copy = DataCopy(self.page, profile)
        self.closing = ""  # "copy": viimeistä kopiota kirjoitetaan, "ready": saa sulkea
        self.setCentralWidget(self.view)

        # Ikkunan koko, paikka ja suurennus säilyvät (Linux: ~/.config/Satni FST/, Windows: rekisteri)
        self.settings = QSettings()
        if not self.restoreGeometry(self.settings.value("window/geometry", QByteArray())):
            self.resize(1200, 860)  # kehys alkaa yli 1200 px:n (styles.css): ensimmäisellä avauksella ei reunoja
        # Selaimen tavalliset näppäimet (AppImage-testi 18.12.): Alt+←/→ historia, Ctrl + / − / 0 suurennus (säilyy)
        try:
            z = float(self.settings.value("window/zoom", 1.0))
        except (TypeError, ValueError):
            z = 1.0
        self.want_zoom = min(3.0, max(0.5, z))  # käyttäjän valinta; käytössä enintään ikkunan leveyden sallima
        self.apply_zoom()
        for keys, fn in ((("Alt+Left", QKeySequence.StandardKey.Back), self.view.back),
                         (("Alt+Right", QKeySequence.StandardKey.Forward), self.view.forward),
                         (("Ctrl++", "Ctrl+=", QKeySequence.StandardKey.ZoomIn), lambda: self.zoom(1)),
                         (("Ctrl+-", QKeySequence.StandardKey.ZoomOut), lambda: self.zoom(-1)),
                         (("Ctrl+0",), lambda: self.zoom(0))):
            seen = set()
            for k in keys:
                seq = QKeySequence(k)
                if seq.isEmpty() or seq.toString() in seen:
                    continue
                seen.add(seq.toString())
                QShortcut(seq, self, activated=fn)
        self.loaded = False
        self.pending_file = None
        self.pending_voices = False
        self.view.load(START_URL)

    ZOOM_STEPS = (0.5, 0.67, 0.75, 0.8, 0.9, 1.0, 1.1, 1.25, 1.5, 1.75, 2.0, 2.5, 3.0)

    MIN_CSS_WIDTH = 360  # sivu ei kapene pienen puhelimen leveyttä kapeammaksi (Windows-testi 18.12.: 200 % -> ~210 px)

    def apply_zoom(self):
        w = self.view.width() or self.width()
        cap = max(0.5, w / self.MIN_CSS_WIDTH) if w > 0 else 3.0
        z = min(self.want_zoom, cap)
        if abs(self.view.zoomFactor() - z) > 0.001:
            self.view.setZoomFactor(z)

    def resizeEvent(self, event):
        super().resizeEvent(event)
        if hasattr(self, "want_zoom"):
            self.apply_zoom()  # isompi ikkuna palauttaa valitun suurennuksen

    def sync_title(self):
        def got(t):
            if isinstance(t, str) and t and not t.startswith("http"):
                self.setWindowTitle(t)
        try:
            self.page.runJavaScript("document.title", got)
        except Exception:
            pass

    def zoom(self, step):
        z = self.want_zoom
        if step == 0:
            z = 1.0
        elif step > 0:
            z = next((v for v in self.ZOOM_STEPS if v > z + 0.001), self.ZOOM_STEPS[-1])
        else:
            z = next((v for v in reversed(self.ZOOM_STEPS) if v < z - 0.001), self.ZOOM_STEPS[0])
        self.want_zoom = z
        self.apply_zoom()
        self.settings.setValue("window/zoom", z)

    def open_file(self, path):
        """Avattu .satni- tai .satnibackup-tiedosto sivulle (omat.js: omOpenFileText tunnistaa varmuuskopion);
        .satnivoices haetaan sivulta osoitteesta satni-opened-voices."""
        if path.lower().endswith(".satnivoices"):
            OPENED_VOICES["path"] = path
            if not self.loaded:
                self.pending_voices = True
            else:
                self.page.runJavaScript("window.vxOpenNative && vxOpenNative()")
            return
        text = desktop_files.read_text(path)
        name = os.path.basename(path)
        if not self.loaded:
            self.pending_file = (text, name, path)
            return
        self.deliver_file(text, name, path)

    def deliver_file(self, text, name, path):
        if text is None:
            # Liian suuri tai lukukelvoton: oma viesti sivulle eikä hiljainen ohitus (Windows-testi 19.12.: yli 20 Mt:n
            # tiedosto ei tehnyt mitään; AppImage-testi 19.12.: yli 20 Mt:n varmuuskopio sanoi "ei Sátni FST:n tiedosto")
            kind = desktop_files.read_fail(path)
            self.page.runJavaScript(f"window.omOpenFileFail && omOpenFileFail({json.dumps(kind)})")
            return
        self.page.runJavaScript(f"window.omOpenFileText && omOpenFileText({json.dumps(text)}, {json.dumps(name)})")

    def bring_to_front(self):
        if self.isMinimized():
            self.showNormal()
        self.raise_()
        self.activateWindow()

    def on_render_gone(self, status, code):
        from PySide6.QtCore import QTimer
        from PySide6.QtWebEngineCore import QWebEnginePage
        if status == QWebEnginePage.RenderProcessTerminationStatus.NormalTerminationStatus:
            return
        now = time.monotonic()
        self.render_gone = [t for t in self.render_gone if now - t < 60] + [now]
        print(f"Renderöijä päättyi ({status}, {code}); ladataan uudelleen", file=sys.stderr)
        if len(self.render_gone) <= 3:
            self.loaded = False
            QTimer.singleShot(200, lambda: self.view.load(START_URL))

    def on_loaded(self, ok):
        if not ok:
            # Keskeytetty lataus (esim. varmuuskopion Korvaa lataa sivun uudelleen) voi raportoida false, vaikka sivu on
            # käytössä: kysytään sivulta, ettei toisesta käynnistyksestä tullut tiedosto jää jonoon (koko testi 14.12.)
            self.page.runJavaScript("typeof omOpenFileText === 'function'", 0,
                                    lambda ready: self.on_loaded(True) if ready is True else None)
            self.loaded = False
            return
        self.loaded = True
        if ok and self.pending_file is not None:
            (text, name, path), self.pending_file = self.pending_file, None
            self.deliver_file(text, name, path)
        if ok and self.pending_voices:
            self.pending_voices = False
            self.page.runJavaScript("window.vxOpenNative && vxOpenNative()")
        # Tietoa-ikkunaan työpöytäversion versionumero (teksti käyttöliittymän kielellä, ks. web/i18n.js)
        self.page.runJavaScript(
            f"if (window.SATNI_VERSION !== '{VERSION}') {{ window.SATNI_VERSION = '{VERSION}';"
            " if (window.applyStaticTexts) applyStaticTexts(); }"
        )

    def closeEvent(self, event):
        # Ensin kopio omista tiedoista (B170-168), sitten vasta sulkeminen
        if self.closing != "ready":
            event.ignore()
            if not self.closing:
                self.closing = "copy"
                self.data_copy.save_now(self.close_now)
            return
        self.settings.setValue("window/geometry", self.saveGeometry())
        super().closeEvent(event)

    def close_now(self):
        self.closing = "ready"
        self.close()
        QApplication.quit()


def save_download(window, item):
    """Sivun lataus (oma lista .satni-tiedostona, QR-koodi kuvana): tallennuspaikka kysytään, oletuksena Lataukset."""
    from PySide6.QtCore import QStandardPaths
    from PySide6.QtWidgets import QFileDialog
    # Sivun antama nimi: downloadFileName on jo uniikiksi muutettu ("… (1).satnibackup"), jos Latauksissa on sama nimi,
    # eikä sivu silloin tunnistanut valmistumisilmoitusta (AppImage-testi 18.12.)
    name = os.path.basename(item.suggestedFileName() or item.downloadFileName() or "lista.satni")
    # Automaattitestit (SATNI_TEST_SAVE_DIR): tallennus kysymättä, koska näkymättömässä tilassa ikkunaan ei voi vastata
    # Sivulle tieto, kun tiedosto on kirjoitettu tai tallennus peruttiin: varmuuskopion "tallennettu"-ilmoitus vasta
    # silloin (AppImage-testi 18.12.: ilmoitus näkyi, vaikka tallennusikkuna peruttiin)
    def done(ok):
        window.page.runJavaScript(f"window.satniDownloadDone && satniDownloadDone({json.dumps(name)}, {'true' if ok else 'false'})")

    def finished():
        if item.isFinished():
            done(item.state() == item.DownloadState.DownloadCompleted)
    item.isFinishedChanged.connect(finished)
    test_dir = os.environ.get("SATNI_TEST_SAVE_DIR")
    if test_dir:
        item.setDownloadDirectory(test_dir)
        item.setDownloadFileName(name)
        item.accept()
        return
    start = os.path.join(QStandardPaths.writableLocation(QStandardPaths.StandardLocation.DownloadLocation) or os.path.expanduser("~"), name)
    path, _ = QFileDialog.getSaveFileName(window, "", start)
    if not path:
        item.cancel()
        done(False)
        return
    item.setDownloadDirectory(os.path.dirname(path))
    item.setDownloadFileName(os.path.basename(path))
    item.accept()


def save_on_exit(app, window, profile):
    """Muutokset levylle myös, kun ohjelma lopetetaan signaalilla tai istunto päättyy (B170-107, 27.12.).

    Selain kirjoittaa sivun tallennukset (Auta-vastaukset, omat listat, suosikit) levylle viiveellä. Kun sivu ja profiili
    puretaan, ne kirjoitetaan heti. aboutToQuit tulee ikkunan sulkemisesta, signaalista ja Windowsin uloskirjautumisesta;
    viimeisessä ohjelma voidaan lopettaa heti sen jälkeen, joten kirjoitusta odotetaan tässä."""
    done = []

    def flush():
        if done:
            return
        done.append(1)
        import shiboken6
        for obj in (window.page, profile):
            if shiboken6.isValid(obj):
                shiboken6.delete(obj)
        time.sleep(0.5)  # kirjoitus tapahtuu omissa säikeissään; processEvents puretun sivun jälkeen kaatoi ohjelman
    app.aboutToQuit.connect(flush)

    def leave():
        window.close()  # ohjelma loppuu, kun kopio on kirjoitettu (close_now)

    def session_ends(_manager):
        window.settings.setValue("window/geometry", window.saveGeometry())
        window.data_copy.save_now()
        window.closing = "ready"  # uloskirjautuminen ei saa jäädä odottamaan
    app.commitDataRequest.connect(session_ends)
    if sys.platform == "win32":
        return
    # Python käsittelee signaalin vasta, kun sen koodia ajetaan: herätys Qt:n silmukalle pistokkeen kautta
    a, b = socket.socketpair()
    a.setblocking(False)
    b.setblocking(False)
    signal.set_wakeup_fd(b.fileno())
    for sig in (signal.SIGTERM, signal.SIGINT, signal.SIGHUP):
        signal.signal(sig, lambda *_: None)
    note = QSocketNotifier(a.fileno(), QSocketNotifier.Type.Read, app)

    def woke():
        try:
            data = a.recv(64)
        except OSError:
            return
        if any(x in (signal.SIGTERM, signal.SIGINT, signal.SIGHUP) for x in data):
            leave()
    note.activated.connect(woke)
    app._satni_signals = (a, b, note)


def main():
    # Oma osoitejärjestelmä rekisteröidään ennen QApplicationia; "secure" mahdollistaa
    # selaimen välimuistin (ääntämiset) ja fetchin kuten https-sivulla
    scheme = QWebEngineUrlScheme(SCHEME)
    scheme.setSyntax(QWebEngineUrlScheme.Syntax.Host)
    scheme.setFlags(
        QWebEngineUrlScheme.Flag.SecureScheme
        | QWebEngineUrlScheme.Flag.LocalScheme
        | QWebEngineUrlScheme.Flag.LocalAccessAllowed
        | QWebEngineUrlScheme.Flag.CorsEnabled
        | QWebEngineUrlScheme.Flag.FetchApiAllowed
    )
    QWebEngineUrlScheme.registerScheme(scheme)

    # Testi- ja kehitysversio (versio päättyy -beta.N / -dev.N) omalla nimellään ja omalla profiilillaan: asetukset,
    # historia ja suosikit eivät sekoitu julkaistun version kanssa (kuten Androidin BETA, käyttäjä 2026-12-01)
    channel = "BETA" if "-beta." in VERSION else "DEV" if "-dev." in VERSION else ""
    suffix = f"-{channel.lower()}" if channel else ""
    QApplication.setOrganizationName("Satni FST")
    QApplication.setApplicationName(f"Satni FST {channel}".strip())
    QApplication.setDesktopFileName("satni-fst" + suffix)
    app = QApplication(sys.argv)

    # Yksi ikkuna (10.12.): toinen käynnistys (kaksoisnapsautettu .satni- tai .satnibackup-tiedosto) antaa tiedoston
    # jo auki olevalle ohjelmalle ja sulkeutuu
    file_arg = desktop_files.file_arg(sys.argv)
    server_name = f"satni-fst{suffix}-{os.environ.get('USERNAME') or os.environ.get('USER') or 'user'}"
    if "--testaa" not in sys.argv:
        sock = QLocalSocket()
        sock.connectToServer(server_name)
        if sock.waitForConnected(500):
            sock.write((file_arg or "").encode("utf-8") + b"\n")
            sock.waitForBytesWritten(1000)
            sock.disconnectFromServer()
            return

    # Pysyvä profiili: asetukset, historia, suosikit ja ääntämisten välimuisti säilyvät
    profile = QWebEngineProfile("satni-fst" + suffix, app)
    handler = WebFileHandler(app)
    profile.installUrlSchemeHandler(SCHEME, handler)
    # Ääntämisen haku voi kestää useita sekunteja; ääni saa soida, vaikka napsautuksesta on jo aikaa
    profile.settings().setAttribute(QWebEngineSettings.WebAttribute.PlaybackRequiresUserGesture, False)
    # Sivu ei tarvitse file://-osoitteita (tietoturvakatselmus 2026-12-04): oma osoitejärjestelmä on paikallinen, joten
    # oletuksena se saisi lukea tiedostoja file://-osoitteista
    profile.settings().setAttribute(QWebEngineSettings.WebAttribute.LocalContentCanAccessFileUrls, False)
    # Oma osoitejärjestelmä on "paikallinen", ja Qt estää paikalliselta sisällöltä oletuksena kaikki verkkopyynnöt
    # (ERR_NETWORK_ACCESS_DENIED): äänipaketit ja Divvunin ääntämiset eivät latautuneet työpöytäversiossa (käyttäjä 13.12.).
    # Sallitut osoitteet rajaa sivun CSP (connect-src, media-src).
    profile.settings().setAttribute(QWebEngineSettings.WebAttribute.LocalContentCanAccessRemoteUrls, True)

    handler.desktop_name = "satni-fst" + suffix
    handler.channel = channel
    if "--testaa" not in sys.argv and not wait_for_space(profile):
        return
    window = MainWindow(profile)
    if file_arg:
        window.open_file(file_arg)

    server = QLocalServer(app)
    QLocalServer.removeServer(server_name)  # kaatuneen käynnistyksen jäänne (Linux: socket-tiedosto)

    def on_client():
        conn = server.nextPendingConnection()
        if conn is None:
            return

        def got():
            if not conn.canReadLine():
                return
            path = bytes(conn.readLine()).decode("utf-8", "replace").strip()
            window.bring_to_front()
            if path and os.path.isfile(path) and path.lower().endswith(desktop_files.EXTS):
                window.open_file(path)
            conn.disconnectFromServer()
        conn.readyRead.connect(got)
        got()
    server.newConnection.connect(on_client)
    if "--testaa" not in sys.argv:
        # Vain saman käyttäjän ohjelmat voivat lähettää tiedoston avattavaksi (tietoturvakatsaus 11.12.)
        server.setSocketOptions(QLocalServer.SocketOption.UserAccessOption)
        server.listen(server_name)
    # Omien listojen tiedostot (.satni) ja QR-kuvat (1.5.0): sivun lataus kysyy tallennuspaikan
    profile.downloadRequested.connect(lambda item: save_download(window, item))
    save_on_exit(app, window, profile)
    window.show()
    if "--testaa" in sys.argv:
        start_self_test(app, window)
    sys.exit(app.exec())


def start_self_test(app, window):
    """--testaa: hakee sanan dagan ja testiäänen, kopioi sanan leikepöydälle, tulostaa tuloksen ja sulkee
    ohjelman (paketoinnin tarkistus)."""
    from PySide6.QtCore import QTimer
    result = {"exit": 1}
    js_search = "if (typeof db !== 'undefined' && db) { location.hash = '#/sana/dagan'; 'ok' } else { 'wait' }"
    js_state = ("JSON.stringify({lemma: document.getElementById('lemma').textContent, "
                "rows: document.querySelectorAll('#panel-table tr').length, tts: window.__tts || '', speak: window.__speak || '', "
                "net: window.__net || ''})")
    # Ajetaan oikea Kuuntele-toiminto (speak) äänettömästi: Audio korvataan, jotta testi ei soita mitään,
    # ja virheilmoitus (toast) tarkistetaan
    js_tts = ("window.Audio = function () { this.play = () => Promise.resolve(); };"
              "fetch('tts/biret?text=bures').then(r => r.blob().then(b => window.__tts = r.status + ' ' + b.size))"
              ".catch(e => window.__tts = 'ERR ' + e.message);"
              "speak('bures').then(() => window.__speak = document.getElementById('toast').hidden ? 'ok' "
              ": document.getElementById('toast').textContent);"
              "copyText('dagan-testi');"
              # Sivun omat verkkopyynnöt (13.12.: Qt esti ne, äänipaketit ja ääntämiset eivät latautuneet; 1.5.1):
              # äänipakettien ja sanaäänten luettelot GitHub Pagesista suoraan sivulta, kuten lataus tekee
              "Promise.all(['https://sombyduodji.github.io/satni-audio-sme/s/packs.json', "
              "'https://sombyduodji.github.io/satni-audio/sanat.json'].map(u => fetch(u, {cache: 'no-store'})"
              ".then(r => r.status).catch(e => 'ERR ' + e.message))).then(a => window.__net = a.join(' '))")

    def poll(tries=60):
        def got(answer):
            if answer == "ok":
                window.page.runJavaScript(js_tts)
                QTimer.singleShot(3000, report)
            elif tries:
                QTimer.singleShot(500, lambda: poll(tries - 1))
            else:
                print("VIRHE: sanakirja ei latautunut")
                app.exit(1)
        window.page.runJavaScript(js_search, 0, got)

    # Divvunin palvelin voi vastata hitaasti (kiinteä 8 s ei aina riittänyt): kysytään uudelleen, enintään noin 25 s
    def report(tries=22):
        def got(state):
            clip = app.clipboard().text()
            ok = all(part in (state or "") for part in ('"lemma":"dahkat"', '"tts":"200', '"speak":"ok"', '"net":"200 200"'))
            ok = ok and clip == "dagan-testi"
            if not ok and tries:
                QTimer.singleShot(1000, lambda: report(tries - 1))
                return
            print(f"Testi: {state} leikepöytä: {clip}")
            print("OK" if ok else "VIRHE")
            app.exit(0 if ok else 1)
        window.page.runJavaScript(js_state, 0, got)

    QTimer.singleShot(1000, poll)


if __name__ == "__main__":
    main()
