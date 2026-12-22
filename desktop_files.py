# Copyright (C) 2026 Juha Somby <satni@somby.fi>
# Lisenssi: GNU GPL, versio 3 (LICENSE). Ks. CREDITS.md.
"""Työpöytäsovelluksen tiedostot (10.12.): .satni (oma sanalista) ja .satnibackup (varmuuskopio).

- register(): rekisteröi tiedostotyypit tälle ohjelmalle vain käyttäjän omiin asetuksiin, kun käyttäjä sitä pyytää
  (Asetukset → Varmuuskopio → Avaa tiedostot Sátni FST:llä). Windows: HKCU\\Software\\Classes (ei ylläpitäjän
  oikeuksia). Linux: ~/.local/share/mime, ~/.local/share/applications ja xdg-mime oletukseksi.
- file_arg(): komentoriviltä annettu tiedosto (kaksoisnapsautus tai Avaa sovelluksella).
"""
import os
import subprocess
import sys

EXTS = (".satni", ".satnibackup", ".satnivoices")
MAX_BYTES = 20_000_000  # suurin varmuuskopio ~8 milj. merkkiä, saamen kirjaimet 2 tavua (sovellustesti 19.12.)
MIME = {".satni": "application/x-satni-list", ".satnibackup": "application/x-satni-backup", ".satnivoices": "application/x-satni-voices"}
NAMES = {".satni": "Sátni FST word list", ".satnibackup": "Sátni FST backup", ".satnivoices": "Sátni FST voices"}


def file_arg(argv):
    """Ensimmäinen olemassa oleva .satni-, .satnibackup- tai .satnivoices-tiedosto argumenteista, muuten None."""
    for a in argv[1:]:
        if a.lower().endswith(EXTS) and os.path.isfile(a):
            return os.path.abspath(a)
    return None


def read_text(path):
    """Tiedoston teksti (UTF-8; BOM ohitetaan, Windows-testi 18.12.), enintään MAX_BYTES; muuten None."""
    try:
        if os.path.getsize(path) > MAX_BYTES:
            return None
        with open(path, encoding="utf-8-sig", errors="replace") as f:
            return f.read()
    except OSError:
        return None


def read_fail(path):
    """Miksi read_text palautti None: "big" (yli MAX_BYTES) tai "read" (lukuvirhe)."""
    try:
        return "big" if os.path.getsize(path) > MAX_BYTES else "read"
    except OSError:
        return "read"


def launch_command():
    """Komento, jolla tämä ohjelma käynnistetään tiedoston kanssa (ilman tiedostoargumenttia)."""
    appimage = os.environ.get("APPIMAGE")
    if appimage and os.path.isfile(appimage):
        return [appimage]
    if getattr(sys, "frozen", False):
        return [sys.executable]
    return [sys.executable, os.path.abspath(sys.argv[0])]


def desktop_exec(cmd):
    """Exec=-rivi Desktop Entry -määrityksen mukaan (tietoturvakatsaus 11.12.): lainausmerkkien sisällä " ` $ \\
    kenoviivalla, % kahdennettuna, sitten merkkijonoarvon kenoviivat kahdennettuina."""
    def q(c):
        c = c.replace("\\", "\\\\").replace('"', '\\"').replace("`", "\\`").replace("$", "\\$")
        return '"' + c.replace("%", "%%") + '"'
    return (" ".join(q(c) for c in cmd) + " %f").replace("\\", "\\\\")


def _clean_env():
    """Järjestelmän ohjelmille ympäristö ilman AppImagen kirjastopolkuja."""
    env = dict(os.environ)
    for k in ("LD_LIBRARY_PATH", "QT_PLUGIN_PATH", "PYTHONHOME", "PYTHONPATH",
              "QTWEBENGINE_DISABLE_SANDBOX", "QTWEBENGINE_CHROMIUM_FLAGS", "QT_QUICK_BACKEND"):
        env.pop(k, None)
    return env


def register(desktop_name, icon_path, channel=""):
    """Rekisteröi tiedostotyypit. Palauttaa True, jos onnistui."""
    if sys.platform == "win32":
        return _register_windows(channel)
    if sys.platform.startswith("linux"):
        return _register_linux(desktop_name, icon_path, channel)
    return False


def _register_windows(channel):
    import winreg
    cmd = launch_command()
    exe = cmd[0]
    command = " ".join(f'"{c}"' for c in cmd) + ' "%1"'
    suffix = channel.capitalize()
    try:
        for ext in EXTS:
            progid = f"SatniFST{suffix}{ext.replace('.', '_')}"
            with winreg.CreateKey(winreg.HKEY_CURRENT_USER, rf"Software\Classes\{ext}") as k:
                winreg.SetValueEx(k, "", 0, winreg.REG_SZ, progid)
                winreg.SetValueEx(k, "Content Type", 0, winreg.REG_SZ, "application/octet-stream" if ext == ".satnivoices" else "application/json")
            with winreg.CreateKey(winreg.HKEY_CURRENT_USER, rf"Software\Classes\{progid}") as k:
                winreg.SetValueEx(k, "", 0, winreg.REG_SZ, NAMES[ext] + (f" ({channel})" if channel else ""))
            with winreg.CreateKey(winreg.HKEY_CURRENT_USER, rf"Software\Classes\{progid}\DefaultIcon") as k:
                winreg.SetValueEx(k, "", 0, winreg.REG_SZ, f'"{exe}",0')
            with winreg.CreateKey(winreg.HKEY_CURRENT_USER, rf"Software\Classes\{progid}\shell\open\command") as k:
                winreg.SetValueEx(k, "", 0, winreg.REG_SZ, command)
        import ctypes
        ctypes.windll.shell32.SHChangeNotify(0x08000000, 0, None, None)  # SHCNE_ASSOCCHANGED
        return True
    except OSError:
        return False


def _register_linux(desktop_name, icon_path, channel):
    home = os.path.expanduser("~")
    data = os.environ.get("XDG_DATA_HOME") or os.path.join(home, ".local", "share")
    mime_dir = os.path.join(data, "mime")
    apps = os.path.join(data, "applications")
    icons = os.path.join(data, "icons", "hicolor", "512x512", "apps")
    try:
        os.makedirs(os.path.join(mime_dir, "packages"), exist_ok=True)
        os.makedirs(apps, exist_ok=True)
        os.makedirs(icons, exist_ok=True)
        with open(os.path.join(mime_dir, "packages", "satni-fst.xml"), "w", encoding="utf-8") as f:
            f.write('<?xml version="1.0" encoding="UTF-8"?>\n'
                    '<mime-info xmlns="http://www.freedesktop.org/standards/shared-mime-info">\n')
            for ext in EXTS:
                sub = '    <sub-class-of type="application/json"/>\n' if ext != ".satnivoices" else ""
                f.write(f'  <mime-type type="{MIME[ext]}">\n{sub}'
                        f'    <comment>{NAMES[ext]}</comment>\n    <glob pattern="*{ext}"/>\n  </mime-type>\n')
            f.write("</mime-info>\n")
        icon_name = desktop_name
        if icon_path and os.path.isfile(icon_path):
            with open(icon_path, "rb") as src, open(os.path.join(icons, icon_name + ".png"), "wb") as dst:
                dst.write(src.read())
        exec_line = desktop_exec(launch_command())
        title = "Sátni FST" + (f" {channel}" if channel else "")
        with open(os.path.join(apps, desktop_name + ".desktop"), "w", encoding="utf-8") as f:
            f.write("[Desktop Entry]\nType=Application\n"
                    f"Name={title}\nComment=North Sámi dictionary\nExec={exec_line}\nIcon={icon_name}\n"
                    "Terminal=false\nCategories=Education;Dictionary;\n"
                    f"MimeType={';'.join(MIME.values())};\nStartupWMClass={desktop_name}\n")
        env = _clean_env()
        for cmd in (["update-mime-database", mime_dir], ["update-desktop-database", apps],
                    ["xdg-mime", "default", desktop_name + ".desktop", *MIME.values()]):
            try:
                subprocess.run(cmd, env=env, timeout=30, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
            except (OSError, subprocess.SubprocessError):
                pass  # työkalu puuttuu: tiedostot ovat silti paikallaan
        return True
    except OSError:
        return False
