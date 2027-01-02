// Copyright (C) 2026 Juha Somby <satni@somby.fi>
// Lisenssi: GNU GPL, versio 3 (LICENSE) ja lisälupa Google ML Kitille. Ks. CREDITS.md.
package fi.somby.satnifst;

import android.app.Activity;
import android.content.ActivityNotFoundException;
import android.content.Intent;
import android.graphics.Bitmap;
import android.graphics.BitmapFactory;
import android.graphics.Canvas;
import android.graphics.Color;
import android.graphics.Matrix;
import android.graphics.Paint;
import android.graphics.Point;
import android.graphics.Rect;
import android.media.ExifInterface;
import android.net.Uri;
import android.os.Build;
import android.provider.MediaStore;
import android.util.Base64;
import android.webkit.JavascriptInterface;
import android.webkit.WebView;

import androidx.core.content.FileProvider;

import com.google.mlkit.vision.common.InputImage;
import com.google.mlkit.vision.text.Text;
import com.google.mlkit.vision.text.TextRecognition;
import com.google.mlkit.vision.text.TextRecognizer;
import com.google.mlkit.vision.text.latin.TextRecognizerOptions;
import com.googlecode.tesseract.android.TessBaseAPI;

import org.json.JSONArray;
import org.json.JSONException;
import org.json.JSONObject;

import java.io.ByteArrayOutputStream;
import java.io.File;
import java.io.FileOutputStream;
import java.io.IOException;
import java.io.InputStream;
import java.io.OutputStream;
import java.util.ArrayList;
import java.util.Collections;
import java.util.List;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;

/**
 * Tekstintunnistus valokuvasta (ML Kit, laitteella; kuva ei lähde laitteelta). Web-käyttöliittymä kutsuu
 * SatniOcr.scan("camera" | "gallery"), ja tulos palaa funktiolle ocrResult (web/app.js):
 * {width, height, image: JPEG data-URL, words: [{t, cx, cy, w, h, a}]} (sanan keskipiste, leveys ja korkeus
 * tekstin suunnassa sekä kulma asteina), peruttaessa null, virheessä {error}.
 *
 * Kuvan voi kääntää 90 astetta (SatniOcr.rotate(±90), web-näkymän kääntöpainikkeet), ja sivuttain olevan tekstin
 * kuva käännetään automaattisesti oikein päin: jos useimmat sanat ovat noin 90 tai 180 asteen kulmassa, kuva käännetään
 * ja tunnistetaan uudelleen (kuva kirjasta sivuttain ilman EXIF-tietoa).
 *
 * Toinen luku (2026-11-20): sanat, joita web-näkymä ei löytänyt sanakirjasta (pohjois- ja inarinsaame), luetaan
 * uudelleen Tesseractilla (SatniOcr.second): sana rajataan kuvasta, käännetään vaakasuoraan ja muutetaan mustavalkoiseksi,
 * ja tulos palaa funktiolle ocrSecondResult. Malli: Norjan kansalliskirjaston saamen Tesseract-malli synth_base
 * (CC BY 4.0, Enstad ym. 2025) kokonaislukumuotoon pakattuna (assets/tessdata/smi.traineddata, 1,7 Mt). Testipenkki:
 * oikein luettuja sanoja 95,0 -> 98,6 % (pohjoissaame) ja 89,7 -> 95,9 % (inari), 972 korjattua, 7 huononnettua sanaa.
 *
 * Paddle (2026-12-23): ML Kitin tuloksen jälkeen sama kuva luetaan PaddleOCR PP-OCRv6 small -mallilla (PaddleOcr,
 * Apache-2.0; ONNX Runtime, MIT) omassa säikeessään, ja tulos palaa funktiolle ocrPaddleResult({serial, words}) samassa
 * muodossa kuin ML Kitin sanat. Web-näkymä yhdistää lukijat: Paddle ensin ja ML Kit varalla (suomessa,
 * norjassa ja englannissa 29.12. alkaen, B170-173); sen jälkeen Tesseract lukee yhä tuntemattomat (ocr-tutkimus 23.12.: Yle pohjoissaame
 * 87,0 -> 89,0 %, koltta 53,6 -> 56,6 %, suomi 78,2 -> 81,3 %). Mallit assets/paddle (31 Mt), ladataan ensimmäisellä
 * kerralla ja vapautetaan minuutin käyttämättömyyden jälkeen.
 *
 * Lupia ei tarvita: kuvan ottaa järjestelmän kamerasovellus (tallentaa sen FileProviderin kautta
 * välimuistiin), ja kuvan valinta tehdään järjestelmän kuvanvalitsimella (Android 13+) tai tiedostovalitsimella.
 */
final class Ocr {
    static final int REQUEST_CAMERA = 41;
    static final int REQUEST_GALLERY = 42;
    /** Kuvan pidempi sivu: riittää tekstille, ja web-näkymälle lähetettävä kuva pysyy pienenä. */
    private static final int MAX_SIDE = 2048;

    private final Activity activity;
    private final WebView web;
    private final ExecutorService worker = Executors.newSingleThreadExecutor();
    /** Tesseract omissa säikeissään: ML Kitin uusi tunnistus ei odota toista lukua. tessWorker jakaa sanat kahdelle
     *  lukijalle (lanes), joilla kummallakin oma TessBaseAPI (ei säieturvallinen); vähintään 4 ytimen puhelimessa kaksi
     *  rinnakkain (OnePlus N10: 80 sanaa 6,6 -> noin 3,5 s). */
    private final ExecutorService tessWorker = Executors.newSingleThreadExecutor();
    private static final int LANES = Runtime.getRuntime().availableProcessors() >= 4 ? 2 : 1;
    private final ExecutorService[] lanes = new ExecutorService[LANES];
    private final TessBaseAPI[] apis = new TessBaseAPI[LANES];
    private TextRecognizer recognizer;
    /** Paddle omassa säikeessään (malli ei ole säieturvallinen; vain tässä säikeessä). */
    private final ExecutorService paddleWorker = Executors.newSingleThreadExecutor();
    private PaddleOcr paddle;
    /** ARM-paketti Intel-laitteella (Chromebook, emulaattori): ONNX Runtime kaatuu ARM-tulkissa jo latautuessaan, joten
     *  luetaan pelkällä ML Kitillä kuten 1.6.5 (B170-118). Oma x86_64-kirjasto (kehitysversio) toimii. */
    private volatile boolean paddleFailed;
    private volatile long paddleUse;
    /** Varmistus: web-näkymä vapauttaa lukijat heti kuvan jälkeen (release); jos sitä ei tule, 30 s kuluttua. */
    private static final long PADDLE_IDLE_MS = 30_000;
    /** ML Kit kesken (tunnistin suljetaan vasta, kun lukua ei ole menossa). */
    private volatile boolean recognizing;
    /** Testejä varten: mallit muistiin kuvattuina (true) vai kopioina. */
    private volatile boolean paddleMapped;
    private final Runnable paddleRelease = this::releasePaddleIfIdle;
    /** Viimeisin tunnistettu kuva kääntöpainikkeita ja toista lukua varten. */
    private volatile Bitmap last;
    /** Kuvan järjestysnumero: toisen luvun pyyntö ja tulos koskevat aina tiettyä kuvaa (vanha tulos hylätään). */
    private volatile int serial;
    private volatile boolean tessFailed;
    /** Lukijat vapautetaan, kun toista lukua ei ole tarvittu 30 sekuntiin (kaksi lukijaa vie natiivimuistia noin
     *  20-40 Mt; uudelleenlataus vie alle sekunnin, malli on jo kopioitu). */
    private static final long IDLE_MS = 30_000;
    private volatile long lastUse;
    private final android.os.Handler main = new android.os.Handler(android.os.Looper.getMainLooper());
    private final Runnable idleRelease = this::releaseIfIdle;
    /** Enintään näin monta sanaa kuvaa kohden (noin 0,1–0,3 s sanaa kohden puhelimessa). */
    private static final int SECOND_MAX = 80;

    Ocr(Activity activity, WebView web) {
        this.activity = activity;
        String abi = android.os.Build.SUPPORTED_ABIS[0], libs = activity.getApplicationInfo().nativeLibraryDir;
        paddleFailed = abi.startsWith("x86") && (libs == null || !libs.contains("x86"));
        this.web = web;
        for (int i = 0; i < LANES; i++) {
            lanes[i] = Executors.newSingleThreadExecutor();
        }
    }

    @JavascriptInterface
    public void scan(String source) {
        activity.runOnUiThread(() -> start("camera".equals(source)));
    }

    private File photoFile() {
        File dir = new File(activity.getCacheDir(), "ocr");
        dir.mkdirs();
        return new File(dir, "photo.jpg");
    }

    /** Kamera tai kuvavalitsin jo avautumassa (B170-005: nopea kaksois- tai kolmoisnapautus avasi 2–3 valitsinta
     *  päällekkäin). Vain pääsäikeessä; nollautuu tuloksesta ja kun sovellus palaa näkyviin (onResume). */
    private boolean picking;

    /** MainActivity.onResume: valitsin tai kamera on suljettu (myös jos tulosta ei tullut). */
    void resumed() {
        picking = false;
    }

    private void start(boolean camera) {
        if (picking) {
            return;
        }
        picking = true;
        Intent intent;
        if (camera) {
            Uri uri = FileProvider.getUriForFile(activity, activity.getPackageName() + ".files", photoFile());
            intent = new Intent(MediaStore.ACTION_IMAGE_CAPTURE)
                    .putExtra(MediaStore.EXTRA_OUTPUT, uri)
                    .addFlags(Intent.FLAG_GRANT_WRITE_URI_PERMISSION | Intent.FLAG_GRANT_READ_URI_PERMISSION);
        } else if (Build.VERSION.SDK_INT >= 33) {
            intent = new Intent(MediaStore.ACTION_PICK_IMAGES).setType("image/*");
        } else {
            intent = new Intent(Intent.ACTION_GET_CONTENT).addCategory(Intent.CATEGORY_OPENABLE).setType("image/*");
        }
        try {
            activity.startActivityForResult(intent, camera ? REQUEST_CAMERA : REQUEST_GALLERY);
        } catch (ActivityNotFoundException e) {
            picking = false;
            sendError("noApp");
        }
    }

    /** MainActivity.onActivityResult: true, jos pyyntö oli tekstintunnistuksen. */
    boolean onResult(int requestCode, int resultCode, Intent data) {
        if (requestCode != REQUEST_CAMERA && requestCode != REQUEST_GALLERY) {
            return false;
        }
        picking = false;
        Uri uri = requestCode == REQUEST_CAMERA ? Uri.fromFile(photoFile()) : data == null ? null : data.getData();
        if (resultCode != Activity.RESULT_OK || uri == null) {
            send("null");
            return true;
        }
        // Kuva valittu: lukemisen animaatio alkaa vasta nyt, ei valitsimen takana (käyttäjä 24.12.)
        send("null", "ocrPicked");
        shareId++;  // vanha jaetun kuvan luku ei enää kelpaa
        worker.execute(() -> {
            Bitmap bitmap;
            try {
                bitmap = load(uri);
            } catch (IOException | RuntimeException | OutOfMemoryError e) {
                last = null;
                sendError("image");
                return;
            }
            recognize(bitmap, true);
        });
        return true;
    }

    /** Toisesta sovelluksesta jaettu kuva (1.7.0): osoite odottaa, kunnes sivu on valmis lukemaan (readShared). null = kelvoton. */
    private Uri offered;
    private boolean offerWaits;
    /** Jaetun kuvan järjestysnumero: uudempi kuva tai aikaraja hylkää vanhan luvun. */
    private volatile int shareId;
    private static final long SHARE_TIMEOUT_MS = 30_000;
    /** Tiedoston enimmäiskoko ja kuvapisteet ennen purkamista (suurimmat puhelinkamerat noin 200 Mpx). */
    private static final long SHARE_MAX_BYTES = 100_000_000L, SHARE_MAX_PIXELS = 250_000_000L;

    void offer(Uri uri) {
        offered = uri;
        offerWaits = true;
    }

    /** Sivu (app.js ocrShared): Kuva on auki, luku voi alkaa. Tiedosto luetaan suoraan, kopiota ei tehdä. Hidas lähettäjä
     *  (pilvikuva) lukee omassa säikeessään, ettei se estä seuraavaa kuvaa. */
    @JavascriptInterface
    public void readShared() {
        readShared(false);
    }

    /** Kuva-sivu on pois käytöstä: kuvasta etsitään vain oma QR-koodi (app.js ocrSharedQr), tekstiä ei lueta. */
    @JavascriptInterface
    public void readSharedQr() {
        readShared(true);
    }

    /** QR-koodin hakuun (sivun jsQR) riittää pienempi kopio. */
    private static final int QR_SIDE = 1600;

    private static String qrCopy(Bitmap b) {
        try {
            float k = Math.min(1f, (float) QR_SIDE / Math.max(b.getWidth(), b.getHeight()));
            Bitmap s = k == 1f ? b : Bitmap.createScaledBitmap(b, Math.max(1, Math.round(b.getWidth() * k)), Math.max(1, Math.round(b.getHeight() * k)), true);
            ByteArrayOutputStream out = new ByteArrayOutputStream();
            s.compress(Bitmap.CompressFormat.JPEG, 85, out);
            if (s != b) s.recycle();
            return Base64.encodeToString(out.toByteArray(), Base64.NO_WRAP);
        } catch (RuntimeException | OutOfMemoryError e) {
            return "";  // ilman QR-hakua
        }
    }

    private void readShared(boolean onlyQr) {
        activity.runOnUiThread(() -> {
            if (!offerWaits) return;  // kuva on jo otettu luettavaksi
            offerWaits = false;
            Uri uri = offered;
            offered = null;
            int id = ++shareId;
            if (uri == null) {
                if (onlyQr) send("\"\"", "ocrSharedQr"); else sharedError(id, "sharedBad");
                return;
            }
            if (!onlyQr) {
                send("null", "ocrPicked");
                main.postDelayed(() -> sharedError(id, "sharedGone"), SHARE_TIMEOUT_MS);
            }
            Thread reader = new Thread(() -> {
                Bitmap bitmap = null;
                String error = null;
                try {
                    bitmap = load(uri, true);
                } catch (TooBigException | OutOfMemoryError e) {
                    error = "sharedBig";
                } catch (java.io.FileNotFoundException | SecurityException e) {
                    error = "sharedGone";
                } catch (IOException | RuntimeException e) {
                    error = "sharedBad";
                }
                Bitmap photo = bitmap;
                String fault = error;
                // Oma QR-koodi ensin (B170-379): sivu etsii sen pienestä kopiosta samalla, kun teksti luetaan
                String small = photo == null ? "" : qrCopy(photo);
                main.post(() -> {
                    if (id != shareId || worker.isShutdown()) return;
                    if (onlyQr || !small.isEmpty()) send(JSONObject.quote(small), "ocrSharedQr");
                    if (onlyQr) {
                        shareId++;
                        return;
                    }
                    if (fault != null) {
                        sharedError(id, fault);
                        return;
                    }
                    shareId++;  // aikaraja ei enää koske
                    worker.execute(() -> recognize(photo, true));
                });
            }, "photo-share");
            reader.setDaemon(true);
            reader.start();
        });
    }

    private void sharedError(int id, String error) {
        if (id != shareId) return;
        shareId++;
        last = null;
        sendError(error);
    }

    private static final class TooBigException extends IOException { }

    /** Lukee enintään SHARE_MAX_BYTES tavua: lähettäjän ilmoittamaan kokoon ei luoteta. */
    private static final class LimitedStream extends java.io.FilterInputStream {
        private long left = SHARE_MAX_BYTES;
        boolean over;

        LimitedStream(InputStream in) { super(in); }

        @Override public int read() throws IOException {
            check();
            int b = super.read();
            if (b >= 0) left--;
            return b;
        }

        @Override public int read(byte[] b, int off, int len) throws IOException {
            check();
            int n = super.read(b, off, len);
            if (n > 0) left -= n;
            return n;
        }

        @Override public long skip(long n) throws IOException {
            check();
            long k = super.skip(n);
            left -= k;
            return k;
        }

        @Override public boolean markSupported() { return false; }

        private void check() throws IOException {
            if (left > 0) return;
            over = true;
            throw new TooBigException();
        }
    }

    /** Vain kehitysversiossa (debuggable): kuvatiedosto sovelluksen omasta kansiosta (Android/data/…/files/ocrbench)
     *  tunnistetaan ilman kuvanvalitsinta. Tunnistuksen testipenkki ajaa näin satoja kuvia (docs, ocrbench). */
    @JavascriptInterface
    public void scanPath(String name) {
        if ((activity.getApplicationInfo().flags & android.content.pm.ApplicationInfo.FLAG_DEBUGGABLE) == 0
                || name == null || name.contains("/") || name.contains("..")) {
            sendError("image");
            return;
        }
        File dir = activity.getExternalFilesDir("ocrbench");
        File file = dir == null ? null : new File(dir, name);
        worker.execute(() -> {
            Bitmap bitmap;
            try {
                bitmap = load(Uri.fromFile(file));
            } catch (IOException | RuntimeException e) {
                sendError("image");
                return;
            }
            recognize(bitmap, false);
        });
    }

    /** Sanojen valinta sormella (Valitse sanat itse): eleohjauksessa näytön reunasta alkava veto on Androidin
     *  Takaisin-ele, joka perui valinnan ja sulki kuvan (yötesti 2026-11-21, Samsung). Valintatilan ajaksi reunojen
     *  keskiosa (Android sallii enintään 200 dp reunaa kohden) suljetaan järjestelmäeleeltä; muualla reunassa ja
     *  Takaisin-painikkeella paluu toimii. Android 10+ (eleohjaus tuli 10:ssä). */
    private boolean edgeGuard;
    private final android.view.View.OnLayoutChangeListener guardLayout = (v, l, t, r, b, ol, ot, or, ob) -> applyEdgeGuard();

    @JavascriptInterface
    public void edgeGuard(boolean on) {
        main.post(() -> {
            if (Build.VERSION.SDK_INT < 29 || on == edgeGuard) return;
            edgeGuard = on;
            if (on) web.addOnLayoutChangeListener(guardLayout);
            else web.removeOnLayoutChangeListener(guardLayout);
            applyEdgeGuard();
        });
    }

    private void applyEdgeGuard() {
        if (Build.VERSION.SDK_INT < 29) return;
        if (!edgeGuard) {
            web.setSystemGestureExclusionRects(Collections.emptyList());
            return;
        }
        int w = web.getWidth(), h = web.getHeight();
        float dp = web.getResources().getDisplayMetrics().density;
        int band = Math.min(h, (int) (200 * dp)), edge = (int) (32 * dp), top = (h - band) / 2;
        List<Rect> rects = new ArrayList<>();
        rects.add(new Rect(0, top, edge, top + band));
        rects.add(new Rect(w - edge, top, w, top + band));
        web.setSystemGestureExclusionRects(rects);
    }

    /** Web-näkymän kääntöpainikkeet: viimeisin kuva käännettynä (90 = myötäpäivään) ja uusi tunnistus. */
    @JavascriptInterface
    public void rotate(int degrees) {
        worker.execute(() -> {
            if (last == null) {
                sendError("image");
                return;
            }
            recognize(rotated(last, degrees), false);
        });
    }

    /** Tunnistus; autoRotate: sivuttain tai ylösalaisin oleva teksti käännetään kerran oikein päin. */
    private void recognize(Bitmap bitmap, boolean autoRotate) {
        // ML Kit vaatii vähintään 32 × 32 pikseliä; pienempi kuva (yötesti 24.12.: 16 × 16) antoi yleisen virheen.
        // Oma viesti, eikä kääntöpainike lue enää edellistä kuvaa.
        if (bitmap.getWidth() < 32 || bitmap.getHeight() < 32) {
            last = null;
            sendError("tooSmall");
            return;
        }
        if (recognizer == null) {
            recognizer = TextRecognition.getClient(TextRecognizerOptions.DEFAULT_OPTIONS);
        }
        recognizing = true;
        int share = shareId;
        recognizer.process(InputImage.fromBitmap(bitmap, 0))
                .addOnSuccessListener(worker, text -> {
                    recognizing = false;
                    if (share != shareId) return;  // uusi kuva tuli lukemisen aikana
                    int turn = autoRotate ? uprightTurn(text) : 0;
                    if (turn != 0) {
                        recognize(rotated(bitmap, turn), false);
                        return;
                    }
                    last = bitmap;
                    int id = ++serial;
                    boolean usePaddle = !paddleFailed && !paddleWorker.isShutdown();
                    send(toJson(bitmap, text, id, usePaddle));
                    if (usePaddle) {
                        paddleRead(bitmap, id);
                    }
                })
                .addOnFailureListener(worker, e -> {
                    recognizing = false;
                    if (share == shareId) sendError("ocr");
                });
    }

    /** Kääntö, jolla teksti on vaakasuorassa: sanojen kulmat pyöristettyinä 90 asteeseen, yleisin kulma (vähintään
     *  kolmen merkin sanat ja yli puolet niistä), jottei yksittäinen vino sana käännä kuvaa. 0 = kuva on jo oikein. */
    private static int uprightTurn(Text text) {
        int[] counts = new int[4];
        int total = 0;
        for (Text.TextBlock block : text.getTextBlocks()) {
            for (Text.Line line : block.getLines()) {
                for (Text.Element element : line.getElements()) {
                    Point[] p = element.getCornerPoints();
                    if (p == null || p.length != 4 || element.getText().length() < 3) {
                        continue;
                    }
                    double a = Math.toDegrees(Math.atan2(p[1].y - p[0].y, p[1].x - p[0].x));
                    counts[(int) (Math.round(((a % 360) + 360) % 360 / 90.0) % 4)]++;
                    total++;
                }
            }
        }
        int best = 0;
        for (int i = 1; i < 4; i++) {
            if (counts[i] > counts[best]) {
                best = i;
            }
        }
        // Teksti kulmassa best * 90 astetta: kuvaa käännetään saman verran vastapäivään
        return best != 0 && total >= 3 && counts[best] * 2 > total ? -best * 90 : 0;
    }

    private static Bitmap rotated(Bitmap bitmap, int degrees) {
        Matrix matrix = new Matrix();
        matrix.postRotate(degrees);
        return Bitmap.createBitmap(bitmap, 0, 0, bitmap.getWidth(), bitmap.getHeight(), matrix, true);
    }

    /** Kuva pienennettynä (pidempi sivu enintään MAX_SIDE) ja EXIF-tiedon mukaan oikein päin käännettynä. */
    private Bitmap load(Uri uri) throws IOException {
        return load(uri, false);
    }

    /** shared: toisen sovelluksen antama tiedosto, johon ei luoteta (koko ja kuvapisteet rajataan ennen purkamista). */
    private Bitmap load(Uri uri, boolean shared) throws IOException {
        BitmapFactory.Options bounds = new BitmapFactory.Options();
        bounds.inJustDecodeBounds = true;
        try (InputStream in = open(uri)) {
            BitmapFactory.decodeStream(shared ? new LimitedStream(in) : in, null, bounds);
        }
        if (shared) {
            if (bounds.outWidth <= 0 || bounds.outHeight <= 0) throw new IOException("not a picture");
            if ((long) bounds.outWidth * bounds.outHeight > SHARE_MAX_PIXELS) throw new TooBigException();
        }
        BitmapFactory.Options options = new BitmapFactory.Options();
        options.inSampleSize = 1;
        while (Math.max(bounds.outWidth, bounds.outHeight) / (options.inSampleSize * 2) >= MAX_SIDE) {
            options.inSampleSize *= 2;
        }
        Bitmap bitmap;
        try (InputStream in = open(uri)) {
            // BitmapFactory nielee virran virheen: raja luetaan virrasta
            LimitedStream limited = shared ? new LimitedStream(in) : null;
            bitmap = BitmapFactory.decodeStream(shared ? limited : in, null, options);
            if (shared && limited.over) throw new TooBigException();
        }
        if (bitmap == null) {
            throw new IOException("decode");
        }
        // Läpinäkyvä tausta (PNG/WebP/GIF) valkoiseksi: muuten lukijat näkevät sen mustana, eikä musta teksti
        // läpinäkyvällä taustalla löydy lainkaan (yötesti 24.12.: 0 sanaa, sama teksti valkoisella luettiin oikein)
        if (bitmap.hasAlpha()) {
            Bitmap flat = Bitmap.createBitmap(bitmap.getWidth(), bitmap.getHeight(), Bitmap.Config.ARGB_8888);
            flat.eraseColor(Color.WHITE);
            new Canvas(flat).drawBitmap(bitmap, 0, 0, null);
            bitmap.recycle();
            bitmap = flat;
        }
        int rotation = 0;
        try (InputStream in = open(uri)) {
            switch (new ExifInterface(shared ? new LimitedStream(in) : in).getAttributeInt(ExifInterface.TAG_ORIENTATION, ExifInterface.ORIENTATION_NORMAL)) {
                case ExifInterface.ORIENTATION_ROTATE_90: rotation = 90; break;
                case ExifInterface.ORIENTATION_ROTATE_180: rotation = 180; break;
                case ExifInterface.ORIENTATION_ROTATE_270: rotation = 270; break;
                default: break;
            }
        } catch (IOException | RuntimeException e) {
            // Ei EXIF-tietoa: kuva sellaisenaan
        }
        float scale = Math.min(1f, (float) MAX_SIDE / Math.max(bitmap.getWidth(), bitmap.getHeight()));
        if (rotation == 0 && scale == 1f) {
            return bitmap;
        }
        Matrix matrix = new Matrix();
        matrix.postScale(scale, scale);
        matrix.postRotate(rotation);
        return Bitmap.createBitmap(bitmap, 0, 0, bitmap.getWidth(), bitmap.getHeight(), matrix, true);
    }

    private InputStream open(Uri uri) throws IOException {
        InputStream in = activity.getContentResolver().openInputStream(uri);
        if (in == null) {
            throw new IOException("open");
        }
        return in;
    }

    /** Sanat lukujärjestyksessä (tekstilohko, rivi, sana) sijainteineen kuvan pikseleinä. Vino teksti: kulmapisteistä
     *  (vasen ylä, oikea ylä, oikea ala, vasen ala) sanan oma leveys, korkeus ja kulma, jotta sanan päälle piirretty
     *  teksti kääntyy samaan asentoon. */
    private static String toJson(Bitmap bitmap, Text text, int serial, boolean paddle) {
        try {
            JSONArray words = new JSONArray();
            for (Text.TextBlock block : text.getTextBlocks()) {
                for (Text.Line line : block.getLines()) {
                    for (Text.Element element : line.getElements()) {
                        JSONObject word = new JSONObject().put("t", element.getText());
                        Point[] p = element.getCornerPoints();
                        Rect r = element.getBoundingBox();
                        if (p != null && p.length == 4) {
                            word.put("cx", (p[0].x + p[1].x + p[2].x + p[3].x) / 4.0)
                                    .put("cy", (p[0].y + p[1].y + p[2].y + p[3].y) / 4.0)
                                    .put("w", Math.hypot(p[1].x - p[0].x, p[1].y - p[0].y))
                                    .put("h", Math.hypot(p[3].x - p[0].x, p[3].y - p[0].y))
                                    .put("a", Math.toDegrees(Math.atan2(p[1].y - p[0].y, p[1].x - p[0].x)));
                        } else if (r != null) {
                            word.put("cx", r.exactCenterX()).put("cy", r.exactCenterY())
                                    .put("w", r.width()).put("h", r.height()).put("a", 0);
                        } else {
                            continue;
                        }
                        words.put(word);
                    }
                }
            }
            ByteArrayOutputStream jpeg = new ByteArrayOutputStream();
            bitmap.compress(Bitmap.CompressFormat.JPEG, 80, jpeg);
            return new JSONObject()
                    .put("width", bitmap.getWidth()).put("height", bitmap.getHeight()).put("serial", serial).put("paddle", paddle)
                    .put("image", "data:image/jpeg;base64," + Base64.encodeToString(jpeg.toByteArray(), Base64.NO_WRAP))
                    .put("words", words).toString();
        } catch (JSONException e) {
            return "{\"error\":\"ocr\"}";
        }
    }

    /** Paddlen luku samasta kuvasta; tulos ocrPaddleResult({serial, words: [{t, cx, cy, w, h, a, l}]}) (l = rivi).
     *  Virheessä tyhjä sanalista ja error, jotta web-näkymä jatkaa ML Kitin sanoilla. Uusi kuva ohittaa vanhan. */
    private void paddleRead(Bitmap bitmap, int id) {
        paddleWorker.execute(() -> {
            if (id != serial) {
                return;
            }
            JSONObject out = new JSONObject();
            try {
                out.put("serial", id);
                long l0 = System.currentTimeMillis();
                PaddleOcr p = paddle();
                out.put("loadMs", System.currentTimeMillis() - l0).put("mapped", paddleMapped);
                if (p == null) {
                    out.put("words", new JSONArray()).put("error", "model");
                } else {
                    int w = bitmap.getWidth(), h = bitmap.getHeight();
                    int[] px = new int[w * h];
                    bitmap.getPixels(px, 0, w, 0, 0, w, h);
                    long t0 = System.currentTimeMillis();
                    List<PaddleOcr.Word> words = p.read(px, w, h);
                    px = null;
                    if (id != serial) {
                        return;
                    }
                    JSONArray arr = new JSONArray();
                    for (PaddleOcr.Word x : words) {
                        arr.put(new JSONObject().put("t", x.t).put("cx", x.cx).put("cy", x.cy).put("w", x.w).put("h", x.h)
                                .put("a", x.a).put("l", x.line));
                    }
                    out.put("words", arr).put("ms", System.currentTimeMillis() - t0).put("detMs", p.lastDetMs).put("recMs", p.lastRecMs);
                }
            } catch (JSONException e) {
                return;
            } catch (Throwable e) {  // OrtException, OutOfMemoryError: jatketaan ML Kitin sanoilla
                try {
                    out.put("words", new JSONArray()).put("error", e.getClass().getSimpleName());
                } catch (JSONException ignored) {
                    return;
                }
            } finally {
                paddleUse = System.currentTimeMillis();
                main.removeCallbacks(paddleRelease);
                main.postDelayed(paddleRelease, PADDLE_IDLE_MS);
            }
            send(out.toString(), "ocrPaddleResult");
        });
    }

    /** Mallit APK:sta muistiin ensimmäisellä käytöllä (vain paddleWorker-säikeessä); epäonnistuminen muistetaan. */
    private PaddleOcr paddle() {
        if (paddle != null || paddleFailed) {
            return paddle;
        }
        try {
            List<String> keys = new ArrayList<>();
            try (java.io.BufferedReader r = new java.io.BufferedReader(new java.io.InputStreamReader(
                    activity.getAssets().open("paddle/keys.txt"), java.nio.charset.StandardCharsets.UTF_8))) {
                for (String line; (line = r.readLine()) != null; ) {
                    keys.add(line);
                }
            }
            int threads = tuneThreads > 0 ? tuneThreads : paddleThreads();
            // Mallit kuvataan muistiin suoraan APK:sta (pakkaamattomia, noCompress "ort"): ei 31 Mt:n kopiota Javan
            // muistiin eikä ONNX Runtimen omaa kopiota, ja lataus nopeutuu (malli ladataan nyt joka kuvalle). Jos
            // kuvaus ei onnistu, tavut luetaan suoraan puskuriin kuten ennen.
            java.nio.ByteBuffer det = tuneCopy ? null : mapped("paddle/det.ort"), rec = tuneCopy ? null : mapped("paddle/rec.ort");
            paddle = null;
            if (det != null && rec != null) {
                try {
                    paddle = new PaddleOcr(det, rec, keys, threads, true);
                } catch (Throwable e) {
                    paddle = null;  // kuvattuja tavuja ei hyväksytty: kopio alla
                }
            }
            paddleMapped = paddle != null;
            if (paddle == null) {
                paddle = new PaddleOcr(directCopy("paddle/det.ort"), directCopy("paddle/rec.ort"), keys, threads, false);
            }
        } catch (Throwable e) {
            paddleFailed = true;
            paddle = null;
        }
        return paddle;
    }

    /** Pakkaamaton asset muistiin kuvattuna (FileChannel.map APK:n kohdasta); null, jos ei onnistu (pakattu tms.). */
    private java.nio.ByteBuffer mapped(String name) {
        try (android.content.res.AssetFileDescriptor fd = activity.getAssets().openFd(name);
             java.io.FileInputStream in = fd.createInputStream()) {
            return in.getChannel().map(java.nio.channels.FileChannel.MapMode.READ_ONLY, fd.getStartOffset(), fd.getLength());
        } catch (IOException | RuntimeException e) {
            return null;
        }
    }

    private java.nio.ByteBuffer directCopy(String name) throws IOException {
        byte[] b = asset(name);
        java.nio.ByteBuffer buf = java.nio.ByteBuffer.allocateDirect(b.length);
        buf.put(b).flip();
        return buf;
    }

    private byte[] asset(String name) throws IOException {
        try (InputStream in = activity.getAssets().open(name)) {
            ByteArrayOutputStream o = new ByteArrayOutputStream(1 << 20);
            byte[] buf = new byte[65536];
            for (int n; (n = in.read(buf)) > 0; ) {
                o.write(buf, 0, n);
            }
            return o.toByteArray();
        }
    }

    /** Paddlen säikeet = suurten ytimien määrä (ytimet, joiden huippukellotaajuus on pienintä suurempi), 2–4.
     *  Puhelimissa, joissa on 2 suurta ja 6 pientä ydintä (Motorola g73, OnePlus Nord N10, Nothing Phone 2a), 4 säiettä
     *  oli hitaampi kuin 2: pienet ytimet jarruttavat koko laskua ja vievät suorittimen sivun muulta työltä (testi
     *  23.12.: Motorola 20 -> 10,5 s, OnePlus 10 -> 8,8 s, koko kuva 28–36 -> 17 s). Samsung Z Flip5 (5 suurta): 4. */
    static int paddleThreads() {
        int n = Runtime.getRuntime().availableProcessors();
        long[] f = new long[n];
        long min = Long.MAX_VALUE;
        try {
            for (int i = 0; i < n; i++) {
                java.io.File file = new java.io.File("/sys/devices/system/cpu/cpu" + i + "/cpufreq/cpuinfo_max_freq");
                try (java.io.BufferedReader r = new java.io.BufferedReader(new java.io.FileReader(file))) {
                    f[i] = Long.parseLong(r.readLine().trim());
                }
                min = Math.min(min, f[i]);
            }
        } catch (Throwable e) {
            return Math.max(1, Math.min(2, n));
        }
        int big = 0;
        for (long v : f) if (v > min) big++;
        if (big == 0) big = n / 2;  // kaikki samanlaisia
        return Math.max(Math.min(2, n), Math.min(4, big));
    }

    /** Vain kehitysversiossa (debuggable): Paddlen asetukset testejä varten, {tile, batch, mapped, threads}. */
    private volatile int tuneThreads;
    private volatile boolean tuneCopy;

    @JavascriptInterface
    public String tune(String json) {
        if ((activity.getApplicationInfo().flags & android.content.pm.ApplicationInfo.FLAG_DEBUGGABLE) == 0) {
            return "";
        }
        try {
            JSONObject j = new JSONObject(json);
            if (j.has("tile")) PaddleOcr.TILE = j.getInt("tile");
            if (j.has("batch")) PaddleOcr.REC_BATCH = j.getInt("batch");
            if (j.has("threads")) tuneThreads = j.getInt("threads");
            if (j.has("mapped")) tuneCopy = !j.getBoolean("mapped");
        } catch (JSONException e) {
            // ennallaan
        }
        paddleWorker.execute(() -> {
            if (paddle != null) {
                paddle.close();
                paddle = null;
            }
        });
        return "tile=" + PaddleOcr.TILE + " batch=" + PaddleOcr.REC_BATCH + " threads=" + tuneThreads + "/" + paddleThreads() + " copy=" + tuneCopy + " cores=" + Runtime.getRuntime().availableProcessors();
    }

    /** Web-näkymästä, kun kuva on luettu loppuun (käyttäjä 23.12.: kaikki lukijat pois muistista heti käännöksen
     *  jälkeen). Vapautus jonotetaan kunkin lukijan omaan säikeeseen, joten se ei osu kesken lukua; jos uusi kuva on jo
     *  tullut (serial vaihtunut), mitään ei vapauteta. Viimeisin kuva (last) jää kääntöpainikkeita varten. */
    @JavascriptInterface
    public void release(int id) {
        main.post(() -> releaseAll(id));
    }

    /** MainActivity.onTrimMemory: sovellus taustalle tai muisti vähissä -> kaikki lukijat pois (id -1 = mikä tahansa). */
    void trim() {
        main.post(() -> releaseAll(-1));
    }

    private void releaseAll(int id) {
        if (worker.isShutdown() || paddleWorker.isShutdown() || tessWorker.isShutdown()) {
            return;
        }
        main.removeCallbacks(paddleRelease);
        main.removeCallbacks(idleRelease);
        paddleWorker.execute(() -> {
            if (paddle != null && (id < 0 || id == serial)) {
                paddle.close();
                paddle = null;
            }
        });
        tessWorker.execute(() -> {
            if (id >= 0 && id != serial) {
                return;
            }
            for (int i = 0; i < LANES; i++) {
                final int ln = i;
                lanes[ln].execute(() -> {
                    if (apis[ln] != null) {
                        apis[ln].recycle();
                        apis[ln] = null;
                    }
                });
            }
        });
        worker.execute(() -> {
            if (recognizer != null && !recognizing && (id < 0 || id == serial)) {
                recognizer.close();
                recognizer = null;
            }
        });
    }

    private void releasePaddleIfIdle() {
        if (paddleWorker.isShutdown()) {
            return;
        }
        paddleWorker.execute(() -> {
            if (paddle != null && System.currentTimeMillis() - paddleUse >= PADDLE_IDLE_MS - 500) {
                paddle.close();
                paddle = null;
            }
        });
    }

    /** Toinen luku: {serial, lang, words: [{i, cx, cy, w, h, a}]} (kuvan pikseleinä kuten ocrResultissa). Tulos
     *  ocrSecondResult({serial, lang, words: [{i, t}]}); jos kuva on jo vaihtunut, mitään ei lähetetä. */
    @JavascriptInterface
    public void second(String json) {
        final JSONObject req;
        try {
            req = new JSONObject(json);
        } catch (JSONException e) {
            return;
        }
        if (tessWorker.isShutdown()) {
            return;  // sovellus suljettu
        }
        tessWorker.execute(() -> {
            int id = req.optInt("serial", -1);
            Bitmap image = last;
            JSONArray words = req.optJSONArray("words");
            if (id != serial || image == null || words == null) {
                return;
            }
            if (tessFailed || !modelReady()) {
                // Malli ei käytettävissä (kopiointi tai alustus epäonnistui): tyhjä tulos, jotta sivun tilarivin
                // "toinen luku" -merkintä poistuu eikä jää näkyviin (julkaisukatselmointi 1.0.0)
                try {
                    send(new JSONObject().put("serial", id).put("lang", req.optString("lang")).put("words", new JSONArray()).toString(), "ocrSecondResult");
                } catch (JSONException e) {
                    // ei tulosta
                }
                return;
            }
            int n = Math.min(words.length(), SECOND_MAX);
            String[] texts = new String[n];
            java.util.concurrent.CountDownLatch done = new java.util.concurrent.CountDownLatch(LANES);
            for (int lane = 0; lane < LANES; lane++) {
                final int ln = lane;
                lanes[ln].execute(() -> {
                    try {
                        TessBaseAPI api = api(ln);
                        for (int k = ln; api != null && k < n && id == serial; k += LANES) {
                            JSONObject w = words.optJSONObject(k);
                            Bitmap crop = w == null ? null : crop(image, w.optDouble("cx"), w.optDouble("cy"), w.optDouble("w"), w.optDouble("h"), w.optDouble("a", 0));
                            if (crop == null) {
                                continue;
                            }
                            api.setImage(crop);
                            String text = api.getUTF8Text();
                            api.clear();
                            crop.recycle();
                            texts[k] = text == null ? "" : text.trim();
                        }
                    } finally {
                        done.countDown();
                    }
                });
            }
            try {
                done.await();
            } catch (InterruptedException e) {
                return;
            } finally {
                lastUse = System.currentTimeMillis();
                main.removeCallbacks(idleRelease);
                main.postDelayed(idleRelease, IDLE_MS);
            }
            if (id != serial) {
                return;
            }
            JSONArray out = new JSONArray();
            try {
                for (int k = 0; k < n; k++) {
                    if (texts[k] != null) {
                        out.put(new JSONObject().put("i", words.optJSONObject(k).optInt("i")).put("t", texts[k]));
                    }
                }
                send(new JSONObject().put("serial", id).put("lang", req.optString("lang")).put("words", out).toString(),
                        "ocrSecondResult");
            } catch (JSONException e) {
                // ei tulosta
            }
        });
    }

    /** Malli kopioidaan APK:sta sovelluksen kansioon ensimmäisellä kerralla (Tesseract lukee tiedostosta); vain
     *  tessWorker-säikeessä. Epäonnistuminen muistetaan, eikä toista lukua sen jälkeen yritetä. */
    private boolean modelReady() {
        try {
            File dir = new File(activity.getFilesDir(), "tesseract/tessdata");
            File model = new File(dir, "smi.traineddata");
            long size;
            try (android.content.res.AssetFileDescriptor fd = activity.getAssets().openFd("tessdata/smi.traineddata")) {
                size = fd.getLength();
            } catch (IOException e) {
                size = -1;
            }
            if (!model.exists() || (size > 0 && model.length() != size)) {
                dir.mkdirs();
                File tmp = new File(dir, "smi.traineddata.tmp");
                try (InputStream in = activity.getAssets().open("tessdata/smi.traineddata");
                     OutputStream o = new FileOutputStream(tmp)) {
                    byte[] buf = new byte[65536];
                    for (int n; (n = in.read(buf)) > 0; ) {
                        o.write(buf, 0, n);
                    }
                }
                if (!tmp.renameTo(model)) {
                    throw new IOException("rename");
                }
            }
            return true;
        } catch (IOException | RuntimeException e) {
            tessFailed = true;
            return false;
        }
    }

    /** Pääsäikeestä: vapautus jonotetaan tessWorkerin kautta, joten se ei koskaan osu kesken lukua (lukijan jono). */
    private void releaseIfIdle() {
        if (tessWorker.isShutdown()) {
            return;
        }
        tessWorker.execute(() -> {
            if (System.currentTimeMillis() - lastUse < IDLE_MS - 500) {
                return;
            }
            for (int i = 0; i < LANES; i++) {
                final int ln = i;
                lanes[ln].execute(() -> {
                    if (apis[ln] != null) {
                        apis[ln].recycle();
                        apis[ln] = null;
                    }
                });
            }
        });
    }

    /** Lukijan oma Tesseract (luodaan ensimmäisellä käytöllä, vain lukijan omassa säikeessä). */
    private TessBaseAPI api(int lane) {
        if (apis[lane] != null || tessFailed) {
            return apis[lane];
        }
        try {
            TessBaseAPI api = new TessBaseAPI();
            if (!api.init(new File(activity.getFilesDir(), "tesseract").getAbsolutePath(), "smi", TessBaseAPI.OEM_LSTM_ONLY)) {
                api.recycle();
                tessFailed = true;
                return null;
            }
            api.setPageSegMode(TessBaseAPI.PageSegMode.PSM_SINGLE_LINE);
            apis[lane] = api;
        } catch (RuntimeException e) {
            tessFailed = true;
        }
        return apis[lane];
    }

    /** Sana kuvasta Tesseractille: kierretty vaakasuoraan sanan keskipisteen ympäri, marginaalit (0,35 × korkeus
     *  sivuille, 0,3 ylös ja alas), korkeus 64 px, harmaa -> mustavalkoinen (kynnys 2. ja 98. prosenttipisteen
     *  puolivälissä; tumma tausta käännetään), 12 px valkoinen reuna. Sama käsittely kuin testipenkissä. */
    static Bitmap crop(Bitmap src, double cx, double cy, double w, double h, double angle) {
        if (!(w > 1 && h > 1) || Double.isNaN(cx) || Double.isNaN(cy)) {
            return null;
        }
        double cw = w + h * 0.7, ch = h * 1.6, k = 64 / ch;
        int ow = (int) Math.max(8, Math.min(2000, Math.round(cw * k))), oh = 64;
        Bitmap c = Bitmap.createBitmap(ow, oh, Bitmap.Config.ARGB_8888);
        Canvas canvas = new Canvas(c);
        canvas.drawColor(Color.WHITE);
        Matrix m = new Matrix();
        m.postTranslate((float) -cx, (float) -cy);
        m.postRotate((float) -angle);
        m.postScale((float) k, (float) k);
        m.postTranslate(ow / 2f, oh / 2f);
        canvas.drawBitmap(src, m, new Paint(Paint.FILTER_BITMAP_FLAG));
        int[] px = new int[ow * oh];
        c.getPixels(px, 0, ow, 0, 0, ow, oh);
        int[] hist = new int[256];
        long sum = 0;
        for (int i = 0; i < px.length; i++) {
            int p = px[i];
            int g = (299 * ((p >> 16) & 255) + 587 * ((p >> 8) & 255) + 114 * (p & 255)) / 1000;
            px[i] = g;
            hist[g]++;
            sum += g;
        }
        boolean invert = sum / px.length < 110;
        int lo = percentile(hist, px.length, invert ? 0.98 : 0.02), hi = percentile(hist, px.length, invert ? 0.02 : 0.98);
        if (invert) {
            lo = 255 - lo;
            hi = 255 - hi;
        }
        double t = (lo + hi) / 2.0;
        int bw = ow + 24, bh = oh + 24;
        int[] out = new int[bw * bh];
        java.util.Arrays.fill(out, Color.WHITE);
        for (int y = 0; y < oh; y++) {
            for (int x = 0; x < ow; x++) {
                int g = px[y * ow + x];
                if (invert) {
                    g = 255 - g;
                }
                out[(y + 12) * bw + x + 12] = g > t ? Color.WHITE : Color.BLACK;
            }
        }
        c.recycle();
        return Bitmap.createBitmap(out, bw, bh, Bitmap.Config.ARGB_8888);
    }

    private static int percentile(int[] hist, int n, double q) {
        long target = Math.round(q * (n - 1)), seen = 0;
        for (int g = 0; g < 256; g++) {
            seen += hist[g];
            if (seen > target) {
                return g;
            }
        }
        return 255;
    }

    private void sendError(String code) {
        send("{\"error\":" + JSONObject.quote(code) + "}");
    }

    private void send(String json) {
        send(json, "ocrResult");
    }

    private void send(String json, String fn) {
        web.post(() -> web.evaluateJavascript("window." + fn + " && " + fn + "(" + json + ")", null));
    }

    void close() {
        if (recognizer != null) {
            recognizer.close();
        }
        worker.shutdown();
        serial++;  // keskeneräinen toinen luku lopettaa
        main.removeCallbacks(idleRelease);
        main.removeCallbacks(paddleRelease);
        paddleWorker.execute(() -> {
            if (paddle != null) {
                paddle.close();
                paddle = null;
            }
        });
        paddleWorker.shutdown();
        tessWorker.shutdown();
        for (int i = 0; i < LANES; i++) {
            final int ln = i;
            lanes[ln].execute(() -> {
                if (apis[ln] != null) {
                    apis[ln].recycle();
                    apis[ln] = null;
                }
            });
            lanes[ln].shutdown();
        }
    }
}
