#!/bin/sh
# Copyright (C) 2026 Juha Somby <satni@somby.fi>
# Lisenssi: GNU GPL, versio 3 (LICENSE). Ks. CREDITS.md.
#
# PaddleOCR PP-OCRv6 small -mallit (Hugging Face, inference.onnx, ks. tessassets/README.md) ORT-muotoon kevennettyä
# ONNX Runtimea varten: det.ort, rec.ort ja operaattori- ja tyyppiluettelo required_operators_and_types.config.
# Tarvitsee Pythonin, jossa onnxruntime==1.32.0 ja onnx. Ajo: convert_models.sh DET.onnx REC.onnx
set -e
HERE=$(cd "$(dirname "$0")" && pwd)
ROOT=$(cd "$HERE/../.." && pwd)
T=$(mktemp -d)
cp "$1" "$T/det.onnx"; cp "$2" "$T/rec.onnx"
python3 -m onnxruntime.tools.convert_onnx_models_to_ort "$T" --optimization_style Fixed --enable_type_reduction
cp "$T/det.ort" "$T/rec.ort" "$ROOT/android/app/src/main/tessassets/paddle/"
{ echo "# Operators and types used by tessassets/paddle/det.ort and rec.ort (convert_models.sh)"; grep -v "^#" "$T/required_operators_and_types.config"; } > "$HERE/required_operators_and_types.config"
rm -rf "$T"
