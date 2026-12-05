"""Paths for the data-building scripts (not used by the app itself).

Nothing machine-specific is written in the repository: every location comes from an environment variable, or from
a git-ignored `local-paths.env` file next to this one (lines `NAME=value`; `~` and `$HOME` are expanded).

  SATNI_CACHE    build cache (default: $XDG_CACHE_HOME/satni-fst-build)
  SATNI_SOURCES  downloaded third-party source data (SIKOR, Wiktionary, FinnWordNet ...); see CREDITS.md
  SATNI_EXT      folder with other git clones (corpus-sms, corpus-nob, corpus-fin, apertium-sme-nob ...)
  GIELLA_SME     an unpacked GiellaLT giella-sme package (for rinnakkais/lemmatize.py)
"""
import os

HERE = os.path.dirname(os.path.abspath(__file__))


def _load_local():
    p = os.path.join(HERE, "local-paths.env")
    if not os.path.exists(p):
        return
    for line in open(p, encoding="utf-8"):
        line = line.strip()
        if line and not line.startswith("#") and "=" in line:
            k, v = line.split("=", 1)
            os.environ.setdefault(k.strip(), os.path.expanduser(os.path.expandvars(v.strip())))


_load_local()


def _get(name, default=None):
    v = os.environ.get(name) or default
    if v is None:
        raise SystemExit(f"Set {name} (environment variable or local-paths.env, see buildpaths.py)")
    return v


CACHE = _get("SATNI_CACHE", os.path.join(os.environ.get("XDG_CACHE_HOME") or os.path.join(os.path.expanduser("~"), ".cache"),
                                         "satni-fst-build"))
FST = os.path.join(CACHE, "fst", "lang-sme", "src", "fst")  # rakenna_fst.sh builds lang-sme here


def sources(*parts):
    return os.path.join(_get("SATNI_SOURCES"), *parts)


def ext(*parts):
    return os.path.join(_get("SATNI_EXT"), *parts)


def cache(*parts):
    return os.path.join(CACHE, *parts)
