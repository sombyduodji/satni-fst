#!/bin/sh
# Copyright (C) 2026 Juha Somby <satni@somby.fi>
# Lisenssi: GNU GPL, versio 3 (LICENSE). Ks. CREDITS.md.
#
# Kevennetty ONNX Runtime 1.32.0 Androidille (android/app/libs/onnxruntime-slim-1.32.0.aar, käyttäjä 23.12.):
# vain PaddleOCR-mallien (tessassets/paddle) tarvitsemat operaattorit ja float/int64-tyypit (minimal build,
# ORT-muotoiset mallit), ei tilastolähettäjää (--no_telemetry: 1DS-koodi ei ole kirjastossa lainkaan), ei
# NNAPI/XNNPACK/WebGPU-lisiä. arm64 36 -> 3,2 Mt, armv7 26 -> 1,8 Mt, x86_64 45 -> 3,1 Mt.
# Mallit muunnetaan ensin: convert_models.sh. Ajo: packaging/onnxruntime-slim/build.sh (Docker, ~15 min, ~6 Gt muistia).
# Väliaikaistiedostot: $SATNI_ORT_WORK tai välimuistikansion satni-fst-build/onnxruntime-slim (ei projektikansioon).
set -e
HERE=$(cd "$(dirname "$0")" && pwd)
ROOT=$(cd "$HERE/../.." && pwd)
WORK="${SATNI_ORT_WORK:-${XDG_CACHE_HOME:-$HOME/.cache}/satni-fst-build/onnxruntime-slim}"
mkdir -p "$WORK/home"
[ -d "$WORK/ort-src" ] || git clone -q --depth 1 --branch v1.32.0 https://github.com/microsoft/onnxruntime.git "$WORK/ort-src"
# Microsoftin sisäinen vcpkg-välimuisti ei toimi muualla: riippuvuudet haetaan CMaken FetchContentilla (deps.txt, SHA1-tarkistus)
git -C "$WORK/ort-src" apply --check "$HERE/build_aar_package.patch" 2>/dev/null && git -C "$WORK/ort-src" apply "$HERE/build_aar_package.patch"
cp "$HERE/build_settings.json" "$HERE/required_operators_and_types.config" "$WORK/"
cat > "$WORK/run.sh" <<'R'
#!/bin/sh
cd /w/ort-src && python3 tools/ci_build/github/android/build_aar_package.py --build_dir /w/build --config MinSizeRel \
    --android_sdk_path /opt/android-sdk --android_ndk_path "$ANDROID_NDK_HOME" /w/build_settings.json
R
chmod +x "$WORK/run.sh"
docker build -q -t satni-fst-android-build "$ROOT/packaging/android" >/dev/null
docker build -q -t satni-ort-slim-build "$HERE" >/dev/null
docker run --rm --memory 7g --user "$(id -u):$(id -g)" -e HOME=/w/home -e GRADLE_USER_HOME=/w/home/gradle \
    -v "$WORK":/w satni-ort-slim-build /w/run.sh
cp "$WORK/build/intermediates/aar/MinSizeRel/outputs/aar/onnxruntime-release.aar" "$ROOT/android/app/libs/onnxruntime-slim-1.32.0.aar"
echo "valmis: android/app/libs/onnxruntime-slim-1.32.0.aar"
