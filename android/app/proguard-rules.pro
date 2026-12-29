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

# Tesseract4Android: natiivikoodi kutsuu Java-luokkia ja -kenttiä nimellä (JNI)
-keep class com.googlecode.tesseract.android.** { *; }
-keep class com.googlecode.leptonica.android.** { *; }

# ONNX Runtime (PaddleOCR): libonnxruntime4j_jni.so hakee Java-luokat, konstruktorit ja kentät nimellä (FindClass).
# Oma kevennetty AAR ei tuo sääntöä mukanaan; debug-koonnissa ei ole R8:aa, joten puute näkyy vasta BETAssa ja julkaisussa.
-keep class ai.onnxruntime.** { *; }

# Paddlen mallien puskurit (B170-122): vain natiivikoodi lukee niitä, joten R8 poistaisi kentät, muisti vapautuisi
# kesken käytön ja kuvan luku kaatuisi
-keepclassmembers class fi.somby.satnifst.PaddleOcr {
    java.nio.ByteBuffer detBuf;
    java.nio.ByteBuffer recBuf;
}
