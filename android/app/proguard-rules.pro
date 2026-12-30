# R8 julkaisuversiolle (build.gradle: release { minifyEnabled true }), yötestin 2026-11-14 ehdotus.
# ML Kitin ja androidx:n omat säännöt tulevat kirjastojen mukana (consumer rules).

# WebViewin JS-silta (MainActivity: addJavascriptInterface(ocr, "SatniOcr")): JavaScript kutsuu metodeja nimellä,
# joten niitä ei saa poistaa eikä nimetä uudelleen
-keepattributes JavascriptInterface
-keepclassmembers class * {
    @android.webkit.JavascriptInterface <methods>;
}

# Kaatumisraporttien rivinumerot (Play Console purkaa nimet mapping.txt:llä)
-keepattributes SourceFile,LineNumberTable
-renamesourcefileattribute SourceFile

# Tesseract4Android: natiivikoodi löytää natiivimetodit nimellä (Java_com_googlecode_…) ja kutsuu TessBaseAPIn metodia
# onProgressValues; mNativeData on natiiviolion osoite. Muu koodi saa supistua (Google Playn R8-suositus 28.12.).
-keepclasseswithmembers,includedescriptorclasses class com.googlecode.** { native <methods>; }
-keepclassmembers class com.googlecode.** {
    long mNative*;
    void onProgressValues(...);
}

# ONNX Runtime (PaddleOCR): natiivimetodit nimellä (Java_ai_onnxruntime_…); libonnxruntime4j_jni.so hakee alla luetellut
# luokat, niiden konstruktorit ja kentät nimellä (FindClass; luettelo kirjaston merkkijonoista, 1.32.0). Tarkista luettelo,
# kun kirjasto päivitetään: debug-koonnissa ei ole R8:aa, joten puute näkyy vasta BETAssa ja julkaisussa.
-keepclasseswithmembers,includedescriptorclasses class ai.onnxruntime.** { native <methods>; }
-keep class ai.onnxruntime.MapInfo, ai.onnxruntime.NodeInfo, ai.onnxruntime.OnnxMap, ai.onnxruntime.OnnxModelMetadata, ai.onnxruntime.OnnxSequence, ai.onnxruntime.OnnxSparseTensor, ai.onnxruntime.OnnxTensor, ai.onnxruntime.OnnxValue, ai.onnxruntime.OrtException, ai.onnxruntime.SequenceInfo, ai.onnxruntime.TensorInfo, ai.onnxruntime.ValueInfo, ai.onnxruntime.OrtSession$SessionOptions$EpContextDataReadCallbackRegistration { *; }

# Paddlen mallien puskurit (B170-122): vain natiivikoodi lukee niitä, joten R8 poistaisi kentät, muisti vapautuisi
# kesken käytön ja kuvan luku kaatuisi
-keepclassmembers class fi.somby.satnifst.PaddleOcr {
    java.nio.ByteBuffer detBuf;
    java.nio.ByteBuffer recBuf;
}
