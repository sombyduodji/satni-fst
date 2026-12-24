# Tesseract model for the photo search's second pass

`tessdata/smi.traineddata` is the National Library of Norway's (Nasjonalbiblioteket, Språkbanken) Sámi Tesseract
model `synth_base` (Norwegian base model fine-tuned on synthetic Sámi data), converted to Tesseract's integer
format with `combine_tessdata -c` (12.9 MB → 1.7 MB, same accuracy on Sátni FST's OCR test bench). Ocr.java uses it
to read again the North and Inari Sámi words that ML Kit read but that aren't found in the dictionary.

- Source: https://www.nb.no/sbfil/samisk_ocr/ (README_eng, 2025-01-22), original file
  `synth_base.traineddata`, SHA-256 74881ea5d0c1bc761a821d6c11bc1a7d6f025c725b414c6ad37c6d8eb5a7ed54.
- Licence: CC BY 4.0 (https://creativecommons.org/licenses/by/4.0/). Changed: converted to integer format.
- Cite: Enstad T, Trosterud T, Røsok MI, Beyer Y, Roald M. Comparative analysis of optical character recognition
  methods for Sámi texts from the National Library of Norway. Proceedings of the 25th Nordic Conference on
  Computational Linguistics (NoDaLiDa) 2025. https://arxiv.org/abs/2501.07300

# PaddleOCR models for the photo search's main Sámi reader

`paddle/det.ort` (text line detection) and `paddle/rec.ort` (line recognition) are PaddlePaddle's official ONNX
exports of PP-OCRv6 small, converted to ONNX Runtime's ORT format for the slim runtime
(`packaging/onnxruntime-slim/convert_models.sh`: graph optimisations fixed at conversion, weights and outputs
unchanged; all 285 bench images give identical text); `paddle/keys.txt` is the recognition model's character list
(`PostProcess.character_dict` of its `inference.yml`, one per line). PaddleOcr.java runs them with ONNX Runtime
(MIT) after ML Kit; on Sátni FST's OCR test bench PP-OCRv6 small reads Sámi better than ML Kit.

- Source: https://huggingface.co/PaddlePaddle/PP-OCRv6_small_det_onnx (revision 28fe5895) and
  https://huggingface.co/PaddlePaddle/PP-OCRv6_small_rec_onnx (revision b8f84f0b), file `inference.onnx`.
  SHA-256: det d73e0058b7a8086bbd57f3d10b8bcd4ff95363f67e06e2762b5e814fe9c9410e,
  rec 5435fd747c9e0efe15a96d0b378d5bd157e9492ed8fd80edf08f30d02fa24634.
  Converted (onnxruntime 1.32.0, `--optimization_style Fixed --enable_type_reduction`): det.ort
  a6bed6d242a9e8a75a170e8290910fd88585cadb8b33f30059204e25b962392f, rec.ort
  fb31c88ed36ccd4e555db72a9997bae96648377782a34165a512ff847bad3caa.
- Changes (Apache-2.0 section 4(b)): converted from ONNX to ORT format as above; nothing else changed.
- Licence: Apache License 2.0 (https://www.apache.org/licenses/LICENSE-2.0). Copyright PaddlePaddle Authors.
