"""Ääntäminen Divvunin/Giellateknon puhesynteesillä (sama palvelu, jota satni.org käyttää).

LÄHDE: Divvun ja Giellatekno, UiT Norjan arktinen yliopisto, äänet Biret, Máhtte ja Sunná.
Divvun on vahvistanut (2026-10-29), että palvelua saa käyttää näin. Ks. CREDITS.md.

Äänitiedostot haetaan osoitteesta https://api-giellalt.uit.no/tts/se/<ääni> ja tallennetaan
välimuistiin, joten sama sana soi seuraavalla kerralla heti ja ilman verkkoyhteyttä.

Palvelu palauttaa WAV-tiedoston (16-bit mono 22 050 Hz, ~350 kbit/s). Välimuistissa se pakataan
taustalla Ogg Opukseksi (~30 kbit/s, noin 1/10 koosta; päätös 18.12.) libsndfilellä, joka tulee
soundfile-paketin mukana (_soundfile_data, LGPL-2.1; Opus ja Ogg BSD). Ensimmäisellä kerralla soitetaan
WAV, joten pakkaus ei hidasta soittoa. Jos libsndfileä ei löydy, tiedostot jäävät WAV-muotoon.
Vanhat .wav-tiedostot löytyvät ja soivat edelleen, ja ne pakataan, kun ne soitetaan seuraavan kerran.
"""
import array
import ctypes
import ctypes.util
import hashlib
import json
import os
import queue
import shutil
import ssl
import subprocess
import sys
import threading
import urllib.request
import wave

TTS_URL = "https://api-giellalt.uit.no/tts/se/{voice}"
VOICES = {"Biret": "biret", "Máhtte": "mahtte", "Sunná": "sunna"}
DEFAULT_VOICE = "Biret"
TIMEOUT = 30

# Linuxin soittimet järjestyksessä; jokin näistä löytyy käytännössä jokaisesta työpöytäjakelusta
LINUX_PLAYERS = [
    ["pw-play"],
    ["paplay"],
    ["aplay", "-q"],
    ["ffplay", "-nodisp", "-autoexit", "-loglevel", "quiet"],
]


# Linuxin varmennetiedostot eri jakeluissa. Paketoitu Python (AppImage on käännetty Debian 11:ssä)
# etsii varmenteita vain Debianin polusta /usr/lib/ssl, jota esim. Arch/CachyOS:ssa ei ole.
SYSTEM_CA_FILES = [
    "/etc/ssl/certs/ca-certificates.crt",                 # Debian, Ubuntu, Arch, Gentoo
    "/etc/pki/tls/certs/ca-bundle.crt",                   # Fedora, RHEL
    "/etc/ssl/ca-bundle.pem",                             # openSUSE
    "/etc/pki/ca-trust/extracted/pem/tls-ca-bundle.pem",  # CentOS, RHEL
    "/etc/ssl/cert.pem",                                  # Alpine, macOS
]


def ssl_context():
    """HTTPS-yhteyden varmenteet: ensisijaisesti ohjelman mukana tuleva certifi, sitten järjestelmän tiedosto."""
    try:
        import certifi
        return ssl.create_default_context(cafile=certifi.where())
    except (ImportError, OSError):
        pass
    context = ssl.create_default_context()
    if sys.platform != "win32":  # Windows käyttää omaa varmennevarastoaan
        for path in SYSTEM_CA_FILES:
            if os.path.exists(path):
                context.load_verify_locations(cafile=path)
                break
    return context


def cache_dir():
    if sys.platform == "win32":
        base = os.environ.get("LOCALAPPDATA") or os.path.expanduser("~")
    else:
        base = os.environ.get("XDG_CACHE_HOME") or os.path.join(os.path.expanduser("~"), ".cache")
    return os.path.join(base, "satni-fst", "tts")


def cached_path(text, voice, ext=".wav"):
    """Välimuistin tiedoston polku: .wav (palvelun alkuperäinen) tai .ogg (pakattu)."""
    voice_id = VOICES.get(voice, voice)
    digest = hashlib.sha1(text.encode("utf-8")).hexdigest()
    return os.path.join(cache_dir(), voice_id, f"{digest}{ext}")


def find_cached(text, voice):
    """Olemassa oleva välimuistin tiedosto (pakattu ensin) tai None."""
    for ext in (OGG_EXT, ".wav"):
        path = cached_path(text, voice, ext)
        try:
            if os.path.getsize(path) > 0:
                return path
        except OSError:
            pass
    return None


DEFAULT_LIMIT_MB = 1024  # välimuistin enimmäiskoko; täyttyessä pisimpään kuuntelematta olleet poistetaan
CACHE_EXTS = (".ogg", ".wav")  # molemmat lasketaan kokoon ja karsintaan


def cache_files():
    """[(polku, viimeksi kuunneltu, koko)] välimuistin äänitiedostoista (.ogg ja vanhat .wav)."""
    out = []
    for root, _dirs, files in os.walk(cache_dir()):
        for name in files:
            if name.endswith(CACHE_EXTS):
                p = os.path.join(root, name)
                try:
                    st = os.stat(p)
                except OSError:
                    continue
                out.append((p, st.st_mtime, st.st_size))
    return out


def stats():
    files = cache_files()
    return {"n": len(files), "bytes": sum(f[2] for f in files)}


def prune(limit_mb=DEFAULT_LIMIT_MB):
    """Poistaa pisimpään kuuntelematta olleet, kunnes välimuisti mahtuu rajaan (kuuntelu päivittää muutosajan)."""
    limit = max(1, int(limit_mb)) * 1024 * 1024
    files = sorted(cache_files(), key=lambda f: f[1])
    total = sum(f[2] for f in files)
    for p, _t, size in files:
        if total <= limit:
            break
        try:
            os.remove(p)
            total -= size
        except OSError:
            pass


def clear():
    shutil.rmtree(cache_dir(), ignore_errors=True)


def fetch(text, voice=DEFAULT_VOICE, limit_mb=None):
    """Palauttaa polun äänitiedostoon (.ogg tai .wav); hakee sen palvelusta, jos sitä ei ole välimuistissa
    (uusi tiedosto on aina .wav; fetch_audio pakkaa sen taustalla). limit_mb: uuden tiedoston jälkeen välimuisti karsitaan tähän kokoon (None = ei karsintaa)."""
    found = find_cached(text, voice)
    if found:
        try:
            os.utime(found)  # viimeksi kuunneltu: karsinta poistaa vanhimmat ensin
        except OSError:
            pass
        return found
    path = cached_path(text, voice)

    request = urllib.request.Request(
        TTS_URL.format(voice=VOICES.get(voice, voice)),
        data=json.dumps({"text": text}).encode("utf-8"),
        headers={"Content-Type": "application/json"},
        method="POST",
    )
    with urllib.request.urlopen(request, timeout=TIMEOUT, context=ssl_context()) as response:
        audio = response.read()
    if not audio.startswith(b"RIFF"):
        raise RuntimeError("palvelu ei palauttanut äänitiedostoa")

    os.makedirs(os.path.dirname(path), exist_ok=True)
    tmp = path + ".tmp"
    with open(tmp, "wb") as f:
        f.write(audio)
    os.replace(tmp, path)
    if limit_mb:
        prune(limit_mb)
    return path


def fetch_audio(text, voice=DEFAULT_VOICE, limit_mb=None):
    """Kuten fetch, mutta palauttaa (tavut, MIME-tyyppi) ja pakkaa .wav-tiedoston taustalla Ogg Opukseksi."""
    for attempt in range(2):
        path = fetch(text, voice, limit_mb)
        try:
            with open(path, "rb") as f:
                data = f.read()
        except FileNotFoundError:
            # Taustapakkaus ehti korvata .wavin .ogg:lla hakemisen ja lukemisen välissä: haetaan uudelleen
            if attempt:
                raise
            continue
        if path.endswith(".wav"):
            compress_later(path)
            return data, "audio/wav"
        return data, "audio/ogg"


# --- Pakkaus Ogg Opukseksi (libsndfile ctypesillä, ei numpya eikä cffi:tä) ---

OGG_EXT = ".ogg"
SF_FORMAT_OGG_OPUS = 0x200000 | 0x0064   # SF_FORMAT_OGG | SF_FORMAT_OPUS
SF_READ, SF_WRITE = 0x10, 0x20
SFC_SET_COMPRESSION_LEVEL = 0x1301
OPUS_LEVEL = 0.9  # 0 = paras laatu, 1 = pienin; 0.9 ≈ 30 kbit/s, puheelle riittävä (61 s: 2,7 Mt -> ~0,25 Mt)
OPUS_RATES = (8000, 12000, 16000, 24000, 48000)  # Opus ei hyväksy muita (Divvunin 22 050 Hz -> 24 000 Hz)


class _SfInfo(ctypes.Structure):
    _fields_ = [("frames", ctypes.c_int64), ("samplerate", ctypes.c_int), ("channels", ctypes.c_int),
                ("format", ctypes.c_int), ("sections", ctypes.c_int), ("seekable", ctypes.c_int)]


_sndfile = None  # None = ei vielä etsitty, False = ei saatavilla


def _sndfile_candidates():
    # soundfile-paketin oma kirjasto (myös PyInstaller-paketissa: --collect-binaries _soundfile_data)
    try:
        import _soundfile_data
        folder = os.path.dirname(_soundfile_data.__file__)
        for name in ("libsndfile_x86_64.so", "libsndfile_arm64.so", "libsndfile_x64.dll", "libsndfile_arm64.dll",
                     "libsndfile_x86.dll", "libsndfile_x86_64.dylib", "libsndfile_arm64.dylib"):
            path = os.path.join(folder, name)
            if os.path.exists(path):
                yield path
    except (ImportError, TypeError):
        pass
    # Järjestelmän libsndfile (lähdekoodista ajettaessa Linuxissa)
    name = ctypes.util.find_library("sndfile")
    if name:
        yield name


def _load_sndfile():
    """libsndfile, jos se löytyy ja osaa kirjoittaa Ogg Opusta; muuten None."""
    global _sndfile
    if _sndfile is None:
        _sndfile = False
        for candidate in _sndfile_candidates():
            try:
                lib = ctypes.CDLL(candidate)
            except OSError:
                continue
            lib.sf_open.restype = ctypes.c_void_p
            lib.sf_open.argtypes = [ctypes.c_char_p, ctypes.c_int, ctypes.POINTER(_SfInfo)]
            if sys.platform == "win32" and hasattr(lib, "sf_wchar_open"):
                # Windowsissa sf_open ei osaa kaikkia merkkejä käyttäjän kansion nimessä
                lib.sf_wchar_open.restype = ctypes.c_void_p
                lib.sf_wchar_open.argtypes = [ctypes.c_wchar_p, ctypes.c_int, ctypes.POINTER(_SfInfo)]
            lib.sf_close.argtypes = [ctypes.c_void_p]
            lib.sf_command.argtypes = [ctypes.c_void_p, ctypes.c_int, ctypes.c_void_p, ctypes.c_int]
            lib.sf_writef_short.restype = ctypes.c_int64
            lib.sf_writef_short.argtypes = [ctypes.c_void_p, ctypes.c_void_p, ctypes.c_int64]
            lib.sf_readf_short.restype = ctypes.c_int64
            lib.sf_readf_short.argtypes = [ctypes.c_void_p, ctypes.c_void_p, ctypes.c_int64]
            lib.sf_format_check.argtypes = [ctypes.POINTER(_SfInfo)]
            info = _SfInfo(0, 24000, 1, SF_FORMAT_OGG_OPUS, 0, 0)
            if lib.sf_format_check(ctypes.byref(info)):
                _sndfile = lib
                break
    return _sndfile or None


def can_compress():
    return _load_sndfile() is not None


def _sf_open(lib, path, mode, info):
    if sys.platform == "win32" and hasattr(lib, "sf_wchar_open"):
        return lib.sf_wchar_open(path, mode, ctypes.byref(info))
    return lib.sf_open(os.fsencode(path), mode, ctypes.byref(info))


def _resample(samples, src, dst):
    """Lineaarinen uudelleennäytteistys (mono); Opuksen ~12 kHz kaistalle riittävä."""
    n = int(len(samples) * dst / src)
    out = array.array("h", bytes(2 * n))
    step = src / dst
    last = len(samples) - 1
    for i in range(n):
        x = i * step
        j = int(x)
        a = samples[j]
        b = samples[j + 1] if j < last else a
        out[i] = int(a + (b - a) * (x - j))
    return out


def compress(wav_path):
    """Pakkaa .wav-tiedoston viereen .ogg-tiedostoksi ja poistaa .wavin. Palauttaa .ogg-polun tai None."""
    lib = _load_sndfile()
    if not lib:
        return None
    ogg_path = os.path.splitext(wav_path)[0] + OGG_EXT
    tmp = ogg_path + ".tmp"
    try:
        with wave.open(wav_path, "rb") as w:
            if w.getsampwidth() != 2 or w.getnchannels() != 1 or w.getnframes() == 0:
                return None  # Divvun palauttaa aina 16-bit monoa; muut jätetään ennalleen
            rate = w.getframerate()
            samples = array.array("h")
            samples.frombytes(w.readframes(w.getnframes()))
        if sys.byteorder == "big":
            samples.byteswap()
        if rate not in OPUS_RATES:
            target = next((r for r in OPUS_RATES if r >= rate), OPUS_RATES[-1])
            samples = _resample(samples, rate, target)
            rate = target
        info = _SfInfo(0, rate, 1, SF_FORMAT_OGG_OPUS, 0, 0)
        handle = _sf_open(lib, tmp, SF_WRITE, info)
        if not handle:
            return None
        try:
            level = ctypes.c_double(OPUS_LEVEL)
            lib.sf_command(handle, SFC_SET_COMPRESSION_LEVEL, ctypes.byref(level), ctypes.sizeof(level))
            buf = (ctypes.c_short * len(samples)).from_buffer(samples)
            written = lib.sf_writef_short(handle, buf, len(samples))
        finally:
            lib.sf_close(handle)
        if written != len(samples) or os.path.getsize(tmp) == 0:
            raise OSError("pakkaus epäonnistui")
        mtime = os.path.getmtime(wav_path)
        os.replace(tmp, ogg_path)
        os.utime(ogg_path, (mtime, mtime))  # säilyttää "viimeksi kuunneltu" -järjestyksen karsintaa varten
        os.remove(wav_path)
        return ogg_path
    except (OSError, EOFError, wave.Error):
        try:
            os.remove(tmp)
        except OSError:
            pass
        return None


_queue = queue.Queue()
_queued = set()
_queue_lock = threading.Lock()
_worker = None


def _compress_worker():
    while True:
        path = _queue.get()
        try:
            compress(path)
        finally:
            with _queue_lock:
                _queued.discard(path)


def compress_later(wav_path):
    """Pakkaa taustalla yksi kerrallaan (ensimmäinen soitto ei odota pakkausta)."""
    global _worker
    if not can_compress():
        return
    with _queue_lock:
        if wav_path in _queued:
            return
        _queued.add(wav_path)
        if _worker is None:
            _worker = threading.Thread(target=_compress_worker, name="tts-compress", daemon=True)
            _worker.start()
    _queue.put(wav_path)


def decode_to_wav(ogg_path, wav_path):
    """Purkaa .ogg-tiedoston WAViksi (play() Windowsissa ja aplaylla, jotka eivät soita Oggia)."""
    lib = _load_sndfile()
    if not lib:
        raise RuntimeError("Ogg-tiedoston purku ei onnistu (libsndfile puuttuu)")
    info = _SfInfo()
    handle = _sf_open(lib, ogg_path, SF_READ, info)
    if not handle:
        raise RuntimeError("Ogg-tiedoston avaus epäonnistui")
    try:
        frames = max(0, info.frames) * info.channels
        buf = (ctypes.c_short * frames)()
        got = lib.sf_readf_short(handle, buf, info.frames) if frames else 0
    finally:
        lib.sf_close(handle)
    with wave.open(wav_path, "wb") as w:
        w.setnchannels(info.channels)
        w.setsampwidth(2)
        w.setframerate(info.samplerate)
        w.writeframes(bytes(buf)[:got * info.channels * 2])
    return wav_path


def play(path):
    """Soittaa äänitiedoston taustalla (.ogg puretaan ensin väliaikaiseksi WAViksi)."""
    if path.endswith(OGG_EXT):
        # Väliaikaistiedosto ei saa olla välimuistikansiossa, jottei sitä lasketa välimuistin kokoon
        import tempfile
        path = decode_to_wav(path, os.path.join(tempfile.gettempdir(), "satni-fst-soitto.wav"))
    if sys.platform == "win32":
        import winsound
        winsound.PlaySound(path, winsound.SND_FILENAME | winsound.SND_ASYNC)
        return
    for player in LINUX_PLAYERS:
        if shutil.which(player[0]):
            subprocess.Popen(player + [path], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
            return
    raise RuntimeError("äänisoitinta ei löytynyt (pw-play, paplay, aplay tai ffplay)")
