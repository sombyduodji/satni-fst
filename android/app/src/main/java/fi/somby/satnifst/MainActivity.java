package fi.somby.satnifst;

import android.app.Activity;
import android.content.ActivityNotFoundException;
import android.content.Intent;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.view.Gravity;
import android.view.View;
import android.view.WindowInsets;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.FrameLayout;

import androidx.core.content.ContextCompat;
import androidx.webkit.ProxyConfig;
import androidx.webkit.ProxyController;
import androidx.webkit.WebViewFeature;

import org.json.JSONObject;

import java.io.IOException;
import java.io.InputStream;
import java.util.HashMap;
import java.util.Map;

/**
 * Sátni FST Androidille: sama web-käyttöliittymä kuin PWA:ssa ja työpöytäversiossa (web/).
 *
 * Tiedostot luetaan APK:n assets-kansiosta osoitteella https://appassets.androidplatform.net/,
 * koska file://-osoitteista selain ei salli sanakirjan lataamista eikä välimuistia (sama syy kuin
 * työpöytäversion satni://-osoitteessa). Ulkoiset linkit (Giellatekno, sähköposti) avataan muissa
 * sovelluksissa, ja takaisin-painike kulkee sovelluksen omassa historiassa (#/sana/...).
 * Muista sovelluksista jaettu teksti (Jaa -> Sátni FST) avataan suoraan hakuna (openShared, web/app.js).
 * Valokuvan tekstistä voi hakea sanoja (tekstintunnistus, ks. Ocr).
 */
public class MainActivity extends Activity {
    static final int REQUEST_FILE = 43;  // Ocr: 41, 42
    static final int REQUEST_SAVE = 44;  // varmuuskopion tallennus
    private android.webkit.ValueCallback<Uri[]> fileCallback;

    private static final String HOST = "appassets.androidplatform.net";
    private static final String START_URL = "https://" + HOST + "/index.html";

    private static final Map<String, String> MIME_TYPES = new HashMap<>();
    static {
        MIME_TYPES.put("html", "text/html");
        MIME_TYPES.put("js", "text/javascript");
        MIME_TYPES.put("css", "text/css");
        MIME_TYPES.put("json", "application/json");
        MIME_TYPES.put("webmanifest", "application/manifest+json");
        MIME_TYPES.put("wasm", "application/wasm");
        MIME_TYPES.put("png", "image/png");
        MIME_TYPES.put("svg", "image/svg+xml");
        MIME_TYPES.put("gz", "application/octet-stream");  // sanakirja, ks. openAsset
    }

    private WebView web;
    private View statusBar;
    private Ocr ocr;
    /** WebViewin renderöijä kuoli (onRenderProcessGone): vanhaa WebViewiä ei tallenneta eikä tuhota uudelleen. */
    private boolean webGone;
    /** Renderöijän kuolemien ajat (prosessin elinajan): toistuvissa kaatumisissa ei uudelleenluontisilmukkaa (yötesti 13.12.). */
    private static final java.util.ArrayDeque<Long> renderGone = new java.util.ArrayDeque<>();

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        applyOrientation(getResources().getConfiguration());
        if (FullActivity.dataAtRisk(this)) {  // ennen WebViewiä: se tyhjentäisi omat tiedot heti (B170-145)
            startActivity(new Intent(this, FullActivity.class));
            finish();
            return;
        }
        web = new WebView(this);
        // Android 15 piirtää sovelluksen tilarivin ja navigointipalkin alle: sisältö niiden väliin.
        // Reunus asetetaan ympäröivälle kehykselle, koska WebView ei huomioi omaa reunustaan.
        FrameLayout root = new FrameLayout(this);
        root.addView(web, new FrameLayout.LayoutParams(FrameLayout.LayoutParams.MATCH_PARENT, FrameLayout.LayoutParams.MATCH_PARENT));
        // Tilarivin alue yläpalkin värillä, jottei se näy erillisenä harmaana raitana
        statusBar = new View(this);
        root.addView(statusBar, new FrameLayout.LayoutParams(FrameLayout.LayoutParams.MATCH_PARENT, 0, Gravity.TOP));
        applyBars();
        root.setClipToPadding(false);  // tilarivin väri piirretään reunuksen alueelle
        setContentView(root);
        root.setOnApplyWindowInsetsListener((view, insets) -> {
            lastInsets = insets;
            view.post(() -> applyInsets(view, statusBar));  // sijainti tiedetään vasta asettelun jälkeen
            // Reunus on jo tässä: uudempi WebView (noin 140:stä) antaisi samat palkit vielä sivulle (env(safe-area-inset-bottom)),
            // ja alapalkin alle jäi kaksinkertainen väli (B170-385)
            return Build.VERSION.SDK_INT >= 30 ? WindowInsets.CONSUMED : insets;
        });

        WebSettings settings = web.getSettings();
        settings.setJavaScriptEnabled(true);
        settings.setDomStorageEnabled(true);  // asetukset, historia ja suosikit (localStorage)
        settings.setAllowFileAccess(false);
        settings.setAllowContentAccess(false);
        // Safe Browsing pois myös koodissa (manifestin EnableSafeBrowsing=false lisäksi; yötesti 20.12., Android 16):
        // sovellus lataa vain omia sivujaan, joten tarkistus ei suojaa mitään eikä sen pidä ottaa yhteyttä Googleen
        if (Build.VERSION.SDK_INT >= 26) settings.setSafeBrowsingEnabled(false);
        // Ääntäminen soitetaan vasta, kun ääni on haettu verkosta (napautuksen jälkeen)
        settings.setMediaPlaybackRequiresUserGesture(false);
        // Tekstin koko (Asetukset → Kieli ja ulkoasu, app.js: applyTextSize): tallennettu valinta heti, ennen sivun
        // latautumista, ettei teksti hyppää; -1 = laitteen fonttikoko (Asetukset → Näyttö → Fonttikoko)
        applyTextZoom(getPreferences(MODE_PRIVATE).getInt(PREF_TEXT_ZOOM, -1));
        // WebView:n oletusminimi 8 px rajataan ennen tekstin zoomausta: 200 %:lla alapalkin sovitettu 7,2 px nousi 16 px:iin
        // ja "Sanastot" katkesi (outo testi 11.12.); sovitus (app.js fitNavLabels) pitää näkyvän koon itse vähintään 8 px:ssä
        settings.setMinimumLogicalFontSize(6);
        settings.setMinimumFontSize(6);

        // Ei venytystä reunojen yli vierittäessä (sovellus ei ole verkkosivu)
        web.setOverScrollMode(android.view.View.OVER_SCROLL_NEVER);
        web.setWebViewClient(new Client());
        // Sivun tiedostonvalinta (<input type=file>): Avaa tiedosto (.satni) ja Avaa linkki -ikkunan QR-koodin kuva.
        // Ilman tätä WebView ei avannut mitään (puhelintesti 10.12.).
        web.setWebChromeClient(new android.webkit.WebChromeClient() {
            @Override
            public boolean onShowFileChooser(WebView view, android.webkit.ValueCallback<Uri[]> callback, FileChooserParams params) {
                if (fileCallback != null) fileCallback.onReceiveValue(null);
                fileCallback = callback;
                Intent intent = new Intent(Intent.ACTION_OPEN_DOCUMENT);
                intent.addCategory(Intent.CATEGORY_OPENABLE);
                String[] types = params.getAcceptTypes();
                boolean image = types != null && types.length > 0 && types[0] != null && types[0].startsWith("image/");
                // .satni-tiedostoilla ei ole omaa MIME-tyyppiä: kaikki tiedostot näkyviin
                intent.setType(image ? "image/*" : "*/*");
                try {
                    startActivityForResult(intent, REQUEST_FILE);
                } catch (ActivityNotFoundException e) {
                    fileCallback = null;
                    callback.onReceiveValue(null);
                    return false;
                }
                return true;
            }
        });
        // Vain sovelluksen omat sivut latautuvat WebViewiin (ulkoiset linkit avataan muissa sovelluksissa)
        ocr = new Ocr(this, web);
        // DEV: WebView DevTools puhelintesteihin (APK ei ole debuggable, joten ei automaattisesti); BETA ja julkaisu ilman
        if (BuildConfig.WEB_DEBUG) WebView.setWebContentsDebuggingEnabled(true);
        web.addJavascriptInterface(ocr, "SatniOcr");
        web.addJavascriptInterface(new AppBridge(), "SatniApp");
        // Sanakirja laitteen omalla SQLitellä (NativeDb, app.js openNativeDatabase); virheessä sovellus käyttää sql.js:ää
        web.addJavascriptInterface(new NativeDb(this), "SatniNativeDb");
        // Kuunteluharjoituksen tila sivulle (DrillService soittaa myös näytön ollessa pois päältä)
        DrillService.listener = json -> web.post(() ->
                web.evaluateJavascript("window.satniDrill && satniDrill.event(" + json + ")", null));
        // Android 13+: takaisin-ele tulee tätä kautta (onBackPressed ei aina tule kutsutuksi)
        if (Build.VERSION.SDK_INT >= 33) {
            getOnBackInvokedDispatcher().registerOnBackInvokedCallback(
                    android.window.OnBackInvokedDispatcher.PRIORITY_DEFAULT, this::goBackOrFinish);
        }
        cleanOldCache();
        // Jaettu teksti tai tiedosto vain uudella käynnistyksellä (puhelintesti 13.12., 1.5.1): kun Android oli lopettanut
        // sovelluksen taustalla, tehtävän alkuperäinen SEND-intentti tuli uudelleen ja vanha jaettu sana haettiin taas,
        // ja käyttäjän paikka (restoreState) jäi palauttamatta. Viimeisimmistä avattu tai palautettu ikkuna ei jaa uudelleen.
        boolean fresh = savedInstanceState == null
                && (getIntent().getFlags() & Intent.FLAG_ACTIVITY_LAUNCHED_FROM_HISTORY) == 0;
        pendingPhoto = fresh && sharedPhoto(getIntent());
        String shared = fresh && !pendingPhoto ? sharedText(getIntent()) : null;
        boolean voices = fresh && !pendingPhoto && voicesFile(getIntent());
        pendingFile = fresh && !pendingPhoto && !voices ? fileText(getIntent()) : null;
        // Sivu ei silloin avaa painiketta, jota napautettiin käynnistyksen aikana (web/alku.js)
        boolean opens = pendingPhoto || voices || pendingFile != null;
        // Sivu ladataan vasta, kun verkkorajaus on voimassa (muuten ensimmäinen kysely ehtii ulos)
        guardNetwork(() -> {
            if (isFinishing() || isDestroyed()) return;
            if (shared != null) {
                web.loadUrl(START_URL + "?text=" + Uri.encode(shared));
            } else if (savedInstanceState == null) {
                web.loadUrl(START_URL + (opens ? "?avaus" : ""));
            } else if (web.restoreState(savedInstanceState) == null) {
                // Koko tila jäi pois (liian iso, pitkä istunto): ainakin sama sivu (#/sana/...) takaisin (puhelintesti 18.12.)
                String last = savedInstanceState.getString(STATE_URL);
                web.loadUrl(last != null && last.startsWith("https://" + HOST + "/") ? last : START_URL);
            }
        });
    }

    /** Rajaus asetettu tässä prosessissa (koskee kaikkia WebViewejä, säilyy prosessin loppuun). */
    private static boolean netGuarded;

    /**
     * WebView saa ottaa yhteyden vain osoitteisiin, joita sovellus itse käyttää (käyttäjä 19.12.: ei verkkokutsuja ilman
     * pyyntöä). Verkkotarkastuksessa 19.12. WebView kysyi itse lomakekentistä Googlen automaattitäytön palvelimelta
     * (content-autofill.googleapis.com) käynnistyksessä ja Kieliopin avautuessa; mikään WebView-asetus ei poista sitä.
     * Siksi kaikki muu ohjataan suljettuun välityspalvelimeen (127.0.0.1:9, ei suoraa yhteyttä varalle), ja vain
     * alla luetellut osoitteet ohittavat sen. Uusi verkko-osoite sovelluksen koodissa → lisää tähän.
     */
    private void guardNetwork(Runnable start) {
        if (netGuarded || !WebViewFeature.isFeatureSupported(WebViewFeature.PROXY_OVERRIDE)) { start.run(); return; }
        // Odotus on yleensä millisekunteja. Jos vahvistus viipyy, näkyy latauskuvake (300 ms jälkeen, ettei se välähdä),
        // ja 3 s jälkeen sivu ladataan joka tapauksessa, ettei sovellus jää tyhjäksi (yötesti 20.12.); silloin
        // ensimmäiset WebView:n omat kyselyt voivat ehtiä ulos ennen rajausta.
        android.os.Handler h = new android.os.Handler(android.os.Looper.getMainLooper());
        android.widget.ProgressBar spin = new android.widget.ProgressBar(this);
        spin.setIndeterminate(true);
        spin.setVisibility(View.GONE);
        if (web.getParent() instanceof FrameLayout) ((FrameLayout) web.getParent()).addView(spin,
                new FrameLayout.LayoutParams(FrameLayout.LayoutParams.WRAP_CONTENT, FrameLayout.LayoutParams.WRAP_CONTENT, Gravity.CENTER));
        Runnable show = () -> spin.setVisibility(View.VISIBLE);
        boolean[] done = {false};
        Runnable then = () -> {
            if (done[0]) return;
            done[0] = true;
            h.removeCallbacksAndMessages(null);
            if (spin.getParent() instanceof FrameLayout) ((FrameLayout) spin.getParent()).removeView(spin);
            start.run();
        };
        h.postDelayed(show, 300);
        h.postDelayed(then, 3000);
        ProxyConfig.Builder b = new ProxyConfig.Builder()
                .addProxyRule("127.0.0.1:9")
                .addBypassRule(HOST)                        // sovelluksen omat sivut (luetaan APK:sta)
                .addBypassRule("sombyduodji.github.io")     // äänipaketit ja sanaäänet (satni-audio, satni-audio-sme)
                .addBypassRule("api-giellalt.uit.no")       // Divvunin puhesynteesi (sana ilman ladattua ääntä)
                .addBypassRule("satni-beta.somby.fi");      // BETA-sovellus: uuden BETAn tarkistus (Asetuksista päälle)
        String dev = Uri.parse(BuildConfig.DEV_URL).getHost();
        if (dev != null && !dev.isEmpty()) b.addBypassRule(dev);  // DEV-versio: DEV-palvelin
        try {
            ProxyController.getInstance().setProxyOverride(b.build(), ContextCompat.getMainExecutor(this), () -> {
                netGuarded = true;
                then.run();
            });
        } catch (RuntimeException e) {
            then.run();  // rajaus ei onnistunut: sovellus toimii silti
        }
    }

    /** Sovellus on jo auki (launchMode singleTask): uusi jaettu teksti haetaan samassa ikkunassa. */
    @Override
    protected void onNewIntent(Intent intent) {
        super.onNewIntent(intent);
        setIntent(intent);
        if (sharedPhoto(intent)) {
            if (pageReady) openPhoto();
            else pendingPhoto = true;
            return;
        }
        if (voicesFile(intent)) return;  // kopioidaan taustalla, sivu avaa sen kun kopio on valmis
        String file = fileText(intent);
        if (file != null) {
            openListFile(file);
            return;
        }
        String shared = sharedText(intent);
        if (shared == null) {
            return;
        }
        String text = JSONObject.quote(shared);
        web.evaluateJavascript("window.openShared ? openShared(" + text + ")"
                + " : location.replace('index.html?text=' + encodeURIComponent(" + text + "))", null);
    }

    /** Jaettu kuva odottaa sivun latausta (sivu kertoo itse, milloin luku voi alkaa: Ocr.readShared). */
    private boolean pendingPhoto;
    private boolean photoMany;

    /** Kuva jaettiin toisesta sovelluksesta (SEND tai SEND_MULTIPLE, tyyppi image/*): osoite talteen Ocr:lle. Tyyppi ratkaisee:
     *  teksti, jonka mukana on kuva (text/plain), haetaan tekstinä kuten ennenkin. Vain toisen sovelluksen content-osoite kelpaa;
     *  muusta tulee ilmoitus. Lähettäjän antamaa tiedostonimeä tai polkua ei käytetä. */
    private boolean sharedPhoto(Intent intent) {
        if (intent == null || intent.getType() == null || !intent.getType().toLowerCase(java.util.Locale.ROOT).startsWith("image/")) return false;
        boolean many = Intent.ACTION_SEND_MULTIPLE.equals(intent.getAction());
        if (!many && !Intent.ACTION_SEND.equals(intent.getAction())) return false;
        Uri u = null;
        photoMany = false;
        try {
            if (many) {
                java.util.ArrayList<?> list = intent.getParcelableArrayListExtra(Intent.EXTRA_STREAM);
                if (list != null && !list.isEmpty() && list.get(0) instanceof Uri) u = (Uri) list.get(0);
                photoMany = list != null && list.size() > 1;
            } else {
                Object o = intent.getParcelableExtra(Intent.EXTRA_STREAM);
                if (o instanceof Uri) u = (Uri) o;
            }
            if (u == null && intent.getClipData() != null && intent.getClipData().getItemCount() > 0) u = intent.getClipData().getItemAt(0).getUri();
        } catch (RuntimeException e) {
            u = null;  // vioittunut intentti
        }
        ocr.offer(foreignUri(u) || ownPicture(u) ? u : null);
        return true;
    }

    private void openPhoto() {
        web.evaluateJavascript("window.ocrShared && ocrShared(" + photoMany + ")", null);
    }

    /** Omien listojen tiedosto (.satni), joka avattiin tai jaettiin sovellukseen: sivu avaa sen, kun se on ladattu. */
    private String pendingFile;
    // Omat listat ovat enintään 400 kt (sivu tarkistaa); varmuuskopio (.satnibackup, 10.12.) enintään 5 Mt
    // Suurin varmuuskopio ~8 milj. merkkiä (200 listaa × 500 sanaa), saamen kirjaimet 2 tavua (sovellustesti 19.12.)
    private static final int LIST_FILE_MAX = 20_000_000;
    /** fileText: tiedosto oli liian suuri tai sitä ei voitu lukea (nolla-merkki alussa: oikea tiedosto alkaa "{"). */
    private static final String FILE_BIG = "\u0000big", FILE_UNREADABLE = "\u0000read";
    /** Varmuuskopion tallennus (saveFile): teksti odottaa, kunnes käyttäjä valitsee paikan. */
    private String pendingSave;
    /** Äänitiedosto (.satnivoices) tallennettavaksi tai jaettavaksi: sivu kirjoittaa sen paloina (binBegin/binChunk/binEnd). */
    private java.io.File binFile, pendingSaveFile;
    private java.io.OutputStream binOut;
    private long binSize;
    private static final long VOICES_MAX = 2_000_000_000L;
    private static final byte[] VOICES_MAGIC = "SATNIVOICES\n".getBytes(java.nio.charset.StandardCharsets.US_ASCII);
    /** Sovellukseen avattu äänitiedosto: kopio välimuistissa, sivu hakee sen osoitteesta satni-opened-voices. */
    private boolean pendingVoices;

    /** Sivu ladattu (onPageFinished): taustalla kopioitu äänitiedosto avataan heti, muuten latauksen jälkeen. */
    private volatile boolean pageReady;

    /** Vanhat väliaikaiset tiedostot pois (tietoturvakatsaus 11.12.: kameran kuva, jaettu lista, varmuuskopio ja
     *  avattu äänitiedosto jäivät välimuistiin): kansiot share, ocr ja open, yli 10 min vanhat (meneillään oleva jako säilyy). */
    private void cleanOldCache() {
        final java.io.File cache = getCacheDir();
        new Thread(() -> {
            long old = System.currentTimeMillis() - 10 * 60 * 1000L;
            for (String d : new String[] {"share", "ocr", "open"}) {
                java.io.File[] fs = new java.io.File(cache, d).listFiles();
                if (fs == null) continue;
                for (java.io.File f : fs) if (f.isFile() && f.lastModified() < old) //noinspection ResultOfMethodCallIgnored
                    f.delete();
            }
        }, "cache-clean").start();
    }

    /** Vain toisen sovelluksen content-osoite (tietoturvakatsaus 11.12.): ei file:-osoitteita eikä tämän sovelluksen
     *  omia tarjoajia, joiden kautta toinen sovellus saisi Sátnin avaamaan omia yksityisiä tiedostojaan. */
    private boolean foreignUri(Uri u) {
        if (u == null || !"content".equals(u.getScheme())) return false;
        String a = u.getAuthority();
        return a != null && !a.startsWith(getPackageName() + ".") && !a.equals(getPackageName());
    }

    /** Kuva, jonka tämä sovellus itse jakoi (shareImage) ja jonka käyttäjä valitsi avattavaksi samassa sovelluksessa
     *  (B170-380). Vain tuo yksi tiedosto, ei muita sovelluksen omia tiedostoja. */
    private boolean ownPicture(Uri u) {
        try {
            return u != null && u.equals(androidx.core.content.FileProvider.getUriForFile(this, getPackageName() + ".files", sharedPicture()));
        } catch (RuntimeException e) {
            return false;
        }
    }

    private java.io.File sharedPicture() { return new java.io.File(new java.io.File(getCacheDir(), "share"), "arvit.png"); }

    private java.io.File openedVoices() { return new java.io.File(new java.io.File(getCacheDir(), "open"), "opened.satnivoices"); }

    /** Avattu (VIEW) tai jaettu (SEND) äänitiedosto: tunnistetaan alusta (nopea, käyttöliittymäsäikeessä); kopio
     *  välimuistiin taustasäikeessä (tietoturvakatsaus 11.12.: 2 Gt:n kopio jumitti sovelluksen), sitten sivu avaa sen. */
    private boolean voicesFile(Intent intent) {
        if (intent == null) return false;
        Uri u = null;
        if (Intent.ACTION_VIEW.equals(intent.getAction())) u = intent.getData();
        else if (Intent.ACTION_SEND.equals(intent.getAction())) { Object o = intent.getParcelableExtra(Intent.EXTRA_STREAM); if (o instanceof Uri) u = (Uri) o; }
        if (!foreignUri(u)) return false;
        byte[] head = new byte[VOICES_MAGIC.length];
        try (InputStream in = getContentResolver().openInputStream(u)) {
            if (in == null) return false;
            int got = 0, n;
            while (got < head.length && (n = in.read(head, got, head.length - got)) > 0) got += n;
            if (got < head.length || !java.util.Arrays.equals(head, VOICES_MAGIC)) return false;
        } catch (Exception e) {
            return false;
        }
        final Uri src = u;
        new Thread(() -> {
            boolean ok = false;
            java.io.File f = openedVoices();
            try (InputStream in = getContentResolver().openInputStream(src)) {
                if (in != null && (f.getParentFile().isDirectory() || f.getParentFile().mkdirs())) {
                    long total = 0;
                    int n;
                    try (java.io.OutputStream out = new java.io.BufferedOutputStream(new java.io.FileOutputStream(f))) {
                        byte[] buf = new byte[1 << 16];
                        ok = true;
                        while ((n = in.read(buf)) > 0) { out.write(buf, 0, n); total += n; if (total > VOICES_MAX) { ok = false; break; } }
                    }
                }
            } catch (Exception e) {
                ok = false;
            }
            if (!ok) { //noinspection ResultOfMethodCallIgnored
                f.delete(); }
            final boolean done = ok;
            runOnUiThread(() -> {
                if (!done) return;
                if (pageReady) web.evaluateJavascript("window.vxOpenNative && vxOpenNative()", null);
                else pendingVoices = true;
            });
        }, "voices-copy").start();
        return true;
    }

    private void openListFile(String text) {
        // Liian suuri tai lukukelvoton tiedosto: viesti sivulla (sovellustesti 19.12.: aiemmin ei mitään)
        if (FILE_BIG.equals(text) || FILE_UNREADABLE.equals(text)) {
            web.evaluateJavascript("window.omOpenFileFail && omOpenFileFail(" + (FILE_BIG.equals(text) ? "'big'" : "'read'") + ")", null);
            return;
        }
        web.evaluateJavascript("window.omOpenFileText && omOpenFileText(" + JSONObject.quote(text) + ")", null);
    }

    /** Avattu (VIEW) tai jaettu (SEND, liite) tiedosto tekstinä, enintään LIST_FILE_MAX tavua (muuten FILE_BIG,
     *  lukuvirheessä FILE_UNREADABLE); null, jos intentissä ei ole tiedostoa. */
    private String fileText(Intent intent) {
        if (intent == null) return null;
        Uri u = null;
        if (Intent.ACTION_VIEW.equals(intent.getAction())) {
            u = intent.getData();
            if (!foreignUri(u)) return null;
        } else if (Intent.ACTION_SEND.equals(intent.getAction()) && intent.getCharSequenceExtra(Intent.EXTRA_TEXT) == null) {
            Object o = intent.getParcelableExtra(Intent.EXTRA_STREAM);
            if (o instanceof Uri) u = (Uri) o;
        }
        if (!foreignUri(u)) return null;
        try (InputStream in = getContentResolver().openInputStream(u)) {
            if (in == null) return FILE_UNREADABLE;
            java.io.ByteArrayOutputStream out = new java.io.ByteArrayOutputStream();
            byte[] buf = new byte[8192];
            int n;
            // Avaa sovelluksella (octet-stream, 11.12.): tunnistus alusta, ennen kuin koko tiedosto luetaan. Sátni FST:n
            // tiedosto (.satni, .satnibackup) on JSON, jonka alussa on "satni"; muu tiedosto -> "" (sivu kertoo sen)
            int got = 0;
            while (got < 256 && (n = in.read(buf, got, 256 - got)) > 0) got += n;
            String head = new String(buf, 0, got, "UTF-8").replace("\uFEFF", "").trim();
            if (!head.startsWith("{") || !head.contains("\"satni\"")) return "";
            out.write(buf, 0, got);
            while ((n = in.read(buf)) > 0) {
                out.write(buf, 0, n);
                if (out.size() > LIST_FILE_MAX) return FILE_BIG;
            }
            return out.toString("UTF-8");
        } catch (Exception e) {
            return FILE_UNREADABLE;
        }
    }

    /** Jaa-toiminnon (SEND) teksti tai avattu listalinkki (VIEW https://…/satni-fst/app/#/lista/…), muuten null. */
    private static String sharedText(Intent intent) {
        if (intent != null && Intent.ACTION_VIEW.equals(intent.getAction()) && intent.getData() != null
                && "https".equals(intent.getData().getScheme())) {
            String url = intent.getData().toString();
            return url.length() > 16000 ? null : url;
        }
        if (intent == null || !Intent.ACTION_SEND.equals(intent.getAction())) {
            return null;
        }
        CharSequence text = intent.getCharSequenceExtra(Intent.EXTRA_TEXT);
        if (text == null || text.toString().trim().isEmpty()) return null;
        // Raja jo täällä: megatavujen teksti toisesta sovelluksesta ei jumita sivua. 16 000 (tietoturvakatsaus 11.12.:
        // 4 000 katkaisi 500 sanan listalinkin; sivu rajaa tavallisen tekstin itse 4 000 merkkiin)
        String s = text.toString();
        return s.length() > 16000 ? s.substring(0, 16000) : s;
    }

    private WindowInsets lastInsets;

    /**
     * Reunus vain sen verran kuin tilarivi, navigointipalkki ja näppäimistö oikeasti peittävät sovellusta.
     * Android 15 piirtää sovelluksen palkkien alle (tarvitaan reunus). Vanhemmissa ja osassa puhelimia
     * Android sijoittaa sovelluksen jo valmiiksi palkkien ja kameran reiän alapuolelle, vaikka ilmoittaa
     * palkit silti: silloin reunus olisi ylimääräinen tyhjä alue. Peitto = palkki miinus se, kuinka
     * paljon sisältö on jo valmiiksi siirretty ikkunan reunasta.
     */
    private void applyInsets(View view, View statusBar) {
        if (lastInsets == null) {
            return;
        }
        int top, bottom, left, right;
        if (Build.VERSION.SDK_INT >= 30) {
            // Kameran reikä mukana: Android 16 voi ilmoittaa tilarivin sitä matalammaksi (63 px, reikä 128 px)
            android.graphics.Insets bars = lastInsets.getInsets(
                    WindowInsets.Type.systemBars() | WindowInsets.Type.displayCutout() | WindowInsets.Type.ime());
            top = bars.top; bottom = bars.bottom; left = bars.left; right = bars.right;
        } else {
            top = lastInsets.getSystemWindowInsetTop(); bottom = lastInsets.getSystemWindowInsetBottom();
            left = lastInsets.getSystemWindowInsetLeft(); right = lastInsets.getSystemWindowInsetRight();
        }
        View window = view.getRootView();
        int[] v = new int[2], w = new int[2];
        view.getLocationInWindow(v);
        window.getLocationInWindow(w);
        int offsetTop = v[1] - w[1];
        int offsetBottom = (w[1] + window.getHeight()) - (v[1] + view.getHeight());
        top = Math.max(0, top - offsetTop);
        bottom = Math.max(0, bottom - offsetBottom);
        if (view.getPaddingTop() != top || view.getPaddingBottom() != bottom
                || view.getPaddingLeft() != left || view.getPaddingRight() != right) {
            view.setPadding(left, top, right, bottom);
        }
        statusBar.getLayoutParams().height = top;
        statusBar.setTranslationY(-top);  // reunuksen alueelle, WebViewin yläpuolelle
        statusBar.requestLayout();
    }

    /** Sovelluksen versionumero; DEV-versiossa myös koontinumero (versionName on sama kaikissa DEV-koonneissa,
     *  joten muuten ei näe, onko puhelimessa uusin APK, 2026-11-19). null, jos tietoa ei saada. */
    private String appVersion() {
        try {
            android.content.pm.PackageInfo pi = getPackageManager().getPackageInfo(getPackageName(), 0);
            String version = pi.versionName;
            @SuppressWarnings("deprecation") int code = pi.versionCode;
            if (version != null && version.toUpperCase(java.util.Locale.ROOT).contains("-DEV")) version += " · " + code;
            return version;
        } catch (android.content.pm.PackageManager.NameNotFoundException e) {
            return null;
        }
    }

    /** Tietoa-ikkunaan sovelluksen versionumero (teksti käyttöliittymän kielellä, ks. web/i18n.js). Sivu lukee version
     *  yleensä jo latautuessaan (SatniApp.version(), boot.js); tämä varmistaa vain, ja tekstit piirretään uudelleen vain,
     *  jos versio puuttui. Aiemmin uudelleenpiirto joka latauksen jälkeen pyyhki sivulle lisätyn sisällön (yötesti 04.12.). */
    private void showVersion(WebView view) {
        String version = appVersion();
        if (version == null) return;
        String v = version.replace("\\", "\\\\").replace("'", "\\'");
        view.evaluateJavascript("if (window.SATNI_VERSION !== '" + v + "') { window.SATNI_VERSION = '" + v + "';"
                + " window.SATNI_PLATFORM = 'android'; if (window.applyStaticTexts) applyStaticTexts(); }", null);
    }

    // Näppäimistö takaisin, kun ikkuna saa kohdistuksen takaisin (OnePlus OxygenOS 16: Gboardin näppäimistön vaihto
    // välilyönnin pitkällä painalluksella sulki näppäimistön; Android 15 ja 16 -emulaattoreissa sitä ei tapahdu).
    // Vain jos näppäimistö oli auki ikkunan menettäessä kohdistuksen, sovellus ei käynyt taustalla välillä ja keskeytys
    // oli lyhyt (kuten kielen valinta Gboardin ikkunasta): pidemmän keskeytyksen (keskustelukupla, jaettu näyttö)
    // jälkeen näppäimistö ei avaudu itsestään.
    private static final long RESTORE_MAX_MS = 15000;
    private boolean imeOpenWhenFocusLost;
    private boolean pausedSinceFocusLost;
    private long focusLostAt;

    @Override
    public void onWindowFocusChanged(boolean hasFocus) {
        super.onWindowFocusChanged(hasFocus);
        if (!hasFocus) {
            imeOpenWhenFocusLost = imeVisible();
            pausedSinceFocusLost = false;
            focusLostAt = android.os.SystemClock.uptimeMillis();
            if (imeOpenWhenFocusLost) {
                web.evaluateJavascript("window.__satniImeField = document.activeElement"
                        + " && /^(INPUT|TEXTAREA)$/.test(document.activeElement.tagName) ? document.activeElement : null", null);
            }
            return;
        }
        if (imeOpenWhenFocusLost && !pausedSinceFocusLost
                && android.os.SystemClock.uptimeMillis() - focusLostAt < RESTORE_MAX_MS) {
            web.postDelayed(this::restoreKeyboard, 300);  // näppäimistö ehtii palata itsestään, jos se palaa
        }
        imeOpenWhenFocusLost = false;
    }

    @Override
    protected void onResume() {
        super.onResume();
        refreshSayVoices();
        if (ocr != null) ocr.resumed();  // B170-005
        DrillService.resend();  // näyttö takaisin päälle: harjoituskortti vastaamaan soittoa
    }

    @Override
    protected void onPause() {
        super.onPause();
        pausedSinceFocusLost = true;
    }

    private void restoreKeyboard() {
        if (imeVisible()) {
            return;
        }
        // Sama kenttä uudelleen valituksi vain, jos kohdistus ei ole siirtynyt muualle (esim. käyttäjän napautus)
        web.evaluateJavascript("(function () { var f = window.__satniImeField, a = document.activeElement;"
                + " window.__satniImeField = null;"
                + " if (!f || !f.isConnected || f.disabled || f.offsetParent === null) return false;"
                + " if (a !== f && a && a !== document.body) return false;"
                + " if (a !== f) f.focus({ preventScroll: true });"
                + " return document.activeElement === f; })()", result -> {
            if ("true".equals(result)) {
                web.requestFocus();
                android.view.inputmethod.InputMethodManager imm = getSystemService(android.view.inputmethod.InputMethodManager.class);
                if (imm != null) {
                    imm.showSoftInput(web, android.view.inputmethod.InputMethodManager.SHOW_IMPLICIT);
                }
            }
        });
    }

    /** Onko näppäimistö näkyvissä. Android 11+: ikkunan reunusten tieto; vanhemmat: näkyvä alue on yli 15 %
     *  ikkunaa matalampi (näppäimistö peittää alaosan, windowSoftInputMode = adjustResize). */
    private boolean imeVisible() {
        if (Build.VERSION.SDK_INT >= 30) {
            WindowInsets insets = web.getRootWindowInsets();
            return insets != null && insets.isVisible(WindowInsets.Type.ime());
        }
        View root = web.getRootView();
        android.graphics.Rect visible = new android.graphics.Rect();
        root.getWindowVisibleDisplayFrame(visible);
        int height = root.getHeight();
        return height > 0 && height - visible.bottom > height * 0.15;
    }

    /** Puhelimen fonttikoon muutos ei käynnistä näkymää uudelleen (manifestin configChanges: fontScale), joten sivu ja
     *  sen tila (kuva, valitut sanat, kuunteluharjoitus, peli) säilyvät; tekstin koko päivitetään tässä. Ennen sivu latautui
     *  uudelleen ja esim. kuvahaun kuva katosi (yötesti 2026-11-21, Samsung). */
    @Override
    public void onConfigurationChanged(android.content.res.Configuration newConfig) {
        super.onConfigurationChanged(newConfig);
        applyBars();  // järjestelmän teema vaihtui sovelluksen ollessa auki (uiMode)
        applyOrientation(newConfig);  // taittopuhelin avattu tai suljettu: puhelin- tai taulutettuasento
        applyTextZoom(getPreferences(MODE_PRIVATE).getInt(PREF_TEXT_ZOOM, -1));
        // Alapalkin tekstit sovitetaan uuteen kokoon (outo testi 11.12.: 200 %:lla "Sanas…", kunnes sovellus käynnistettiin uudelleen)
        web.evaluateJavascript("window.satniTextZoomChanged && satniTextZoomChanged()", null);
    }

    /** Pystylukitus vain puhelimille (käyttäjä 14.12., 1.6.0): manifestin portrait jäi 11.12. alkaen myös taulutettuihin,
     *  ja Android 15:ssä ja vanhemmissa vaakataulutetulla sovellus näkyi kapeana palkkina. Leveä näyttö (lyhyempi sivu
     *  vähintään 600 dp: taulutetut, avatut taittopuhelimet) kääntyy vapaasti, myös pelissä (korkeutta riittää). */
    /** Harjoituksen välimuistiääni: vain kirjaimia, numeroita ja .-_ nimessä (ei polkuja). */
    java.io.File drillClipFile(String name) {
        if (name == null || !name.matches("[A-Za-z0-9._-]{1,80}") || name.startsWith(".")) return null;
        java.io.File d = new java.io.File(getCacheDir(), "drill");
        if (!d.isDirectory() && !d.mkdirs()) return null;
        return new java.io.File(d, name);
    }

    private void applyOrientation(android.content.res.Configuration c) {
        setRequestedOrientation(c.smallestScreenWidthDp >= 600 ? android.content.pm.ActivityInfo.SCREEN_ORIENTATION_UNSPECIFIED
                : android.content.pm.ActivityInfo.SCREEN_ORIENTATION_PORTRAIT);
    }

    @Override
    protected void onSaveInstanceState(Bundle outState) {
        super.onSaveInstanceState(outState);
        if (webGone) return;
        String url = web.getUrl();
        if (url != null && url.length() < 2000) outState.putString(STATE_URL, url);  // pieni varapaluu, jos koko tila jää pois
        // WebViewn tila (selaushistoria) kasvaa jokaisesta sivun sisäisestä siirtymästä (#/sana/...). Noin 50–60 siirtymän
        // jälkeen se oli ~527 kt, ja taustalle siirtäminen kaatoi sovelluksen (TransactionTooLargeException; Android
        // sallii tallennetulle tilalle noin 1 Mt yhteensä; 1.6.0-sovellustesti 17.12., Motorola). Liian iso tila jätetään
        // pois: onCreate avaa silloin aloitussivun (restoreState palauttaa null) kaatumisen sijaan.
        Bundle st = new Bundle();
        web.saveState(st);
        android.os.Parcel p = android.os.Parcel.obtain();
        try {
            p.writeBundle(st);
            if (p.dataSize() <= MAX_WEB_STATE_BYTES) outState.putAll(st);
            else android.util.Log.w("SatniFST", "WebView state " + p.dataSize() + " B too large, not saved");
        } finally {
            p.recycle();
        }
    }

    /** Suurin tallennettava WebViewn tila; Androidin raja on noin 1 Mt koko tapahtumalle. */
    private static final int MAX_WEB_STATE_BYTES = 300 * 1024;
    private static final Object COPY_LOCK = new Object();

    /** Omien tietojen kopio; ei Androidin varmuuskopioon (localStorage on siellä jo itse). */
    private java.io.File copyFile() {
        return new java.io.File(getNoBackupFilesDir(), FullActivity.COPY);
    }

    /** Nykyisen sivun osoite tallennetussa tilassa (varapaluu, kun koko WebViewn tila on liian iso). */
    private static final String STATE_URL = "satni_url";

    @Override
    protected void onActivityResult(int requestCode, int resultCode, Intent data) {
        if (requestCode == REQUEST_SAVE && pendingSaveFile != null) {
            java.io.File src = pendingSaveFile;
            pendingSaveFile = null;
            Uri uri = resultCode == Activity.RESULT_OK && data != null ? data.getData() : null;
            boolean ok = false;
            if (uri != null) {
                try (InputStream in = new java.io.FileInputStream(src); java.io.OutputStream out = getContentResolver().openOutputStream(uri, "wt")) {
                    if (out != null) {
                        byte[] buf = new byte[1 << 16];
                        int n;
                        while ((n = in.read(buf)) > 0) out.write(buf, 0, n);
                        ok = true;
                    }
                } catch (Exception e) {
                    ok = false;
                }
            }
            //noinspection ResultOfMethodCallIgnored
            src.delete();
            final boolean done = ok;
            web.evaluateJavascript("window.vxSaved && vxSaved(" + done + ")", null);
            return;
        }
        if (requestCode == REQUEST_SAVE) {
            String text = pendingSave;
            pendingSave = null;
            Uri uri = resultCode == Activity.RESULT_OK && data != null ? data.getData() : null;
            boolean ok = false;
            if (uri != null && text != null) {
                try (java.io.OutputStream out = getContentResolver().openOutputStream(uri, "wt")) {
                    if (out != null) { out.write(text.getBytes("UTF-8")); ok = true; }
                } catch (Exception e) {
                    ok = false;
                }
            }
            web.evaluateJavascript("window.bkSaved && bkSaved(" + ok + ")", null);
            return;
        }
        if (requestCode == REQUEST_FILE) {
            android.webkit.ValueCallback<Uri[]> cb = fileCallback;
            fileCallback = null;
            if (cb != null) {
                Uri uri = resultCode == Activity.RESULT_OK && data != null ? data.getData() : null;
                cb.onReceiveValue(uri == null ? null : new Uri[] { uri });
            }
            return;
        }
        if (!ocr.onResult(requestCode, resultCode, data)) {
            super.onActivityResult(requestCode, resultCode, data);
        }
    }

    /** Takaisin: ensin suljetaan avoin ikkuna, tekstintunnistusnäkymä tai valikko (☰); kuvasta avatusta sanasta palataan
     *  kuvaan; sitten edellinen haku (#/sana/...) tai aloitussivu;
     *  vasta sen jälkeen sovellus suljetaan. */
    private void goBackOrFinish() {
        web.evaluateJavascript("(window.closeOpenDialog && closeOpenDialog()) || (window.closeFormPop && closeFormPop()) || (window.closeSuggestions && closeSuggestions()) || (window.closeOcr && closeOcr())"
                + " || (window.backToOcr && backToOcr())"
                + " || (window.closeDrawer ? closeDrawer() : false)", result -> {
            if ("true".equals(result)) {
                return;
            }
            if (web.canGoBack()) {
                web.goBack();
            } else {
                finish();
            }
        });
    }

    @Override
    @SuppressWarnings("deprecation")
    public void onBackPressed() {
        goBackOrFinish();  // Android 12 ja vanhemmat
    }

    /** Sovellus taustalle (TRIM_MEMORY_UI_HIDDEN) tai muisti vähissä (RUNNING_LOW, RUNNING_CRITICAL): tekstintunnistuksen lukijat pois muistista
     *  (käyttäjä 23.12.), jottei Android sulje sovellusta taustalla. Seuraava kuva lataa ne uudelleen. */
    @Override
    public void onTrimMemory(int level) {
        super.onTrimMemory(level);
        if (level >= TRIM_MEMORY_RUNNING_LOW && ocr != null) {
            ocr.trim();
        }
    }

    @Override
    protected void onDestroy() {
        if (web == null) {  // tallennustila täynnä: FullActivity avattiin tämän sijaan
            super.onDestroy();
            return;
        }
        DrillService.listener = null;
        // Sovellus suljettiin (takaisin viimeisestä näkymästä): harjoitus loppuu
        if (isFinishing()) DrillService.control(this, DrillService.ACTION_STOP);
        ocr.close();
        if (localTts != null) localTts.shutdown();
        if (!webGone) web.destroy();
        super.onDestroy();
    }

    /**
     * Android-käännös purkaa .gz-päätteiset assetit ja tallentaa ne ilman päätettä: data/satni-web.db.gz
     * on APK:ssa data/satni-web.db. Web-käyttöliittymä purkaa tiedoston vain, jos se on yhä pakattu.
     */
    private InputStream openAsset(String path) throws IOException {
        try {
            return getAssets().open(path);
        } catch (IOException e) {
            if (!path.endsWith(".gz")) {
                throw e;
            }
            return getAssets().open(path.substring(0, path.length() - 3));
        }
    }

    private WebResourceResponse devAudio(String path, WebResourceRequest request) {
        Map<String, String> h = new HashMap<>();
        h.put("Cache-Control", "no-store");
        try {
            java.net.HttpURLConnection c = (java.net.HttpURLConnection) new java.net.URL(BuildConfig.DEV_URL + path).openConnection();
            c.setConnectTimeout(15000);
            c.setReadTimeout(30000);
            String range = request.getRequestHeaders().get("Range");
            if (range != null) c.setRequestProperty("Range", range);
            int code = c.getResponseCode();
            if (code >= 300) return new WebResourceResponse("text/plain", "utf-8", code < 400 ? 404 : code, "Error", h, null);
            if (c.getContentLengthLong() > 0 && c.getContentEncoding() == null) h.put("Content-Length", String.valueOf(c.getContentLengthLong()));
            return new WebResourceResponse("application/octet-stream", null, code, code == 206 ? "Partial Content" : "OK", h, c.getInputStream());
        } catch (IOException e) {
            return new WebResourceResponse("text/plain", "utf-8", 503, "Unavailable", h, null);
        }
    }

    private class Client extends WebViewClient {
        /**
         * Renderöijä kuoli (Android lopetti sen muistin vähyyden vuoksi tai se kaatui). Ilman tätä Android sulki koko
         * sovelluksen ("kill (OOM or update) wasn't handled by all associated webviews, killing application";
         * emulaattoritesti 12.12.). Kuollut WebView poistetaan ja Activity luodaan uudelleen: sivu latautuu alusta,
         * asetukset, listat ja historia ovat tallessa (localStorage).
         */
        @Override
        public boolean onRenderProcessGone(WebView view, android.webkit.RenderProcessGoneDetail detail) {
            if (view == web && !webGone) {
                webGone = true;
                if (view.getParent() instanceof android.view.ViewGroup) ((android.view.ViewGroup) view.getParent()).removeView(view);
                view.destroy();
                // Kuten työpöytäversiossa: enintään 3 uudelleenluontia minuutissa, sitten Activity suljetaan (muuten
                // jatkuvasti kaatuva renderöijä loisi Activityn uudelleen sekunnin välein loputtomasti)
                long now = android.os.SystemClock.elapsedRealtime();
                while (!renderGone.isEmpty() && now - renderGone.peekFirst() > 60_000) renderGone.pollFirst();
                renderGone.addLast(now);
                if (renderGone.size() <= 3) recreate(); else finish();
            }
            return true;
        }

        @Override
        public boolean shouldOverrideUrlLoading(WebView view, WebResourceRequest request) {
            Uri url = request.getUrl();
            if (HOST.equals(url.getHost())) {
                return false;
            }
            // Vain verkkolinkit ja sähköposti järjestelmälle (tietoturvakatselmus 2026-12-04, kuten työpöytäversio):
            // file:// kaatoi sovelluksen (FileUriExposedException), tel:/sms:/market: avautuivat
            String scheme = url.getScheme() == null ? "" : url.getScheme().toLowerCase(java.util.Locale.ROOT);
            if (!scheme.equals("https") && !scheme.equals("http") && !scheme.equals("mailto")) {
                return true;
            }
            try {
                startActivity(new Intent(Intent.ACTION_VIEW, url));
            } catch (RuntimeException e) {
                if (!(e instanceof ActivityNotFoundException)) return true;
                // Ei sovellusta, joka osaisi avata linkin. Sähköposti (virheilmoitus, palaute): web-käyttöliittymä
                // kertoo, ettei sähköpostisovellusta löytynyt, ja tarjoaa viestin kopioimista (käyttäjä 2026-11-25)
                if ("mailto".equals(url.getScheme())) {
                    view.evaluateJavascript("window.noMailApp && noMailApp(" + org.json.JSONObject.quote(url.toString()) + ")", null);
                }
            }
            return true;
        }

        @Override
        public void onPageFinished(WebView view, String url) {
            pageReady = true;
            showVersion(view);
            if (pendingPhoto) {
                pendingPhoto = false;
                openPhoto();
            }
            if (pendingFile != null) {
                openListFile(pendingFile);
                pendingFile = null;
            }
            if (pendingVoices) {
                pendingVoices = false;
                view.evaluateJavascript("window.vxOpenNative && vxOpenNative()", null);
            }
        }

        @Override
        public WebResourceResponse shouldInterceptRequest(WebView view, WebResourceRequest request) {
            Uri url = request.getUrl();
            if (!HOST.equals(url.getHost())) {
                return null;  // Ääntäminen: api-giellalt.uit.no verkosta
            }
            String path = url.getPath() == null || url.getPath().equals("/") ? "index.html" : url.getPath().substring(1);
            // Avattu äänitiedosto (voicesFile) sivulle; vain tämän sovelluksen sivu voi pyytää tätä osoitetta
            if (path.equals("satni-opened-voices")) {
                Map<String, String> h = new HashMap<>();
                h.put("Cache-Control", "no-store");
                java.io.File f = openedVoices();
                try {
                    h.put("Content-Length", String.valueOf(f.length()));
                    return new WebResourceResponse("application/octet-stream", null, 200, "OK", h, new java.io.FileInputStream(f));
                } catch (IOException e) {
                    return new WebResourceResponse("text/plain", "utf-8", 404, "Not Found", h, null);
                }
            }
            // DEV: ladattavat äänet testipalvelimelta (osoite vain DEV-koonnissa, DEV_URL); muissa versioissa tyhjä
            if (path.startsWith("satni-audio/pk/") && !BuildConfig.DEV_URL.isEmpty()) return devAudio(path, request);
            String ext = path.contains(".") ? path.substring(path.lastIndexOf('.') + 1) : "";
            String mime = MIME_TYPES.containsKey(ext) ? MIME_TYPES.get(ext) : "application/octet-stream";
            Map<String, String> headers = new HashMap<>();
            headers.put("Cache-Control", "no-cache");
            try {
                InputStream stream = openAsset(path);
                // Koko, jotta sanakirjan latauspalkki liikkuu (assetin available() = koko avattaessa)
                headers.put("Content-Length", String.valueOf(stream.available()));
                return new WebResourceResponse(mime, mime.startsWith("text/") ? "utf-8" : null, 200, "OK", headers, stream);
            } catch (IOException e) {
                return new WebResourceResponse("text/plain", "utf-8", 404, "Not Found", headers, null);
            }
        }
    }

    private static final String PREF_TEXT_ZOOM = "textZoom";

    /** Tekstin zoomaus prosentteina; -1 = laitteen fonttikoko (fontScale), rajattu 50–300 %. */
    /** Sovelluksen teema (Asetukset → Kieli ja ulkoasu): "light", "dark" tai "auto" = järjestelmän teema. */
    private static final String PREF_THEME = "theme";

    /** Tilarivi ja navigointipalkki sovelluksen omalla teemalla (25.12., Samsung: tumma sovellus vaaleassa puhelimessa jätti
     *  ylä- ja alareunaan valkoiset palkit; järjestelmän teeman vaihto sovelluksen ollessa auki samoin). */
    private Integer barColor;  // sivun yläreunan väri (setBarColor); null = teeman oma

    private void applyBars() {
        String theme = getPreferences(MODE_PRIVATE).getString(PREF_THEME, "auto");
        android.content.res.Configuration conf = new android.content.res.Configuration(getResources().getConfiguration());
        int mask = android.content.res.Configuration.UI_MODE_NIGHT_MASK;
        boolean dark = "dark".equals(theme) || (!"light".equals(theme)
                && (conf.uiMode & mask) == android.content.res.Configuration.UI_MODE_NIGHT_YES);
        conf.uiMode = (conf.uiMode & ~mask) | (dark ? android.content.res.Configuration.UI_MODE_NIGHT_YES
                : android.content.res.Configuration.UI_MODE_NIGHT_NO);
        android.content.Context themed = createConfigurationContext(conf);
        int bottom = themed.getColor(R.color.background), top = barColor != null ? barColor : bottom;  // ennen sivua ei erillistä palkkia
        if (statusBar != null) statusBar.setBackgroundColor(top);
        if (web != null) web.setBackgroundColor(bottom);  // ei valkoista välähdystä ennen sivua, kun sovellus on tumma ja puhelin vaalea
        android.view.Window w = getWindow();
        w.setBackgroundDrawable(new android.graphics.drawable.ColorDrawable(bottom));
        // Android 15+ piirtää sovelluksen reunasta reunaan, eikä palkkien värin asetus tee mitään: tausta tulee statusBarista ja
        // ikkunan taustaväristä (Google Playn suositus 28.12.)
        if (Build.VERSION.SDK_INT < 35) w.setStatusBarColor(top);
        View decor = w.getDecorView();
        // Tilarivin kuvakkeet taustan kirkkauden mukaan, navigointipalkin kuvakkeet teeman mukaan
        double lum = 0.299 * android.graphics.Color.red(top) + 0.587 * android.graphics.Color.green(top) + 0.114 * android.graphics.Color.blue(top);
        int flags = decor.getSystemUiVisibility(), status = View.SYSTEM_UI_FLAG_LIGHT_STATUS_BAR, light = 0;
        flags = lum < 140 ? flags & ~status : flags | status;
        if (Build.VERSION.SDK_INT >= 26) {  // vanhemmissa navigointipalkin kuvakkeet ovat aina valkoisia
            light = View.SYSTEM_UI_FLAG_LIGHT_NAVIGATION_BAR;
            if (Build.VERSION.SDK_INT < 35) w.setNavigationBarColor(bottom);
        } else w.setNavigationBarColor(dark ? bottom : 0xFF171E27);  // tumma palkki valkoisille painikkeille (B170-199)
        decor.setSystemUiVisibility(dark ? flags & ~light : flags | light);
    }

    private void applyTextZoom(int percent) {
        int zoom = percent < 0 ? Math.round(getResources().getConfiguration().fontScale * 100) : percent;
        web.getSettings().setTextZoom(Math.max(50, Math.min(300, zoom)));
    }

    /** Sivulle näkyvä silta (window.SatniApp): vain tekstin koko. Tallennetaan, jotta se on käytössä heti seuraavalla
     *  käynnistyksellä ennen sivun latautumista. */
    /** Laitteen oma puhesynteesi (omien listojen sanat, joille ei ole valmista ääntä); avataan vasta tarvittaessa. */
    private android.speech.tts.TextToSpeech localTts;
    private volatile boolean localTtsReady, localTtsFailed;
    private final Object localTtsLock = new Object();
    private static final long SAY_FILES_MAX = 60L * 1024 * 1024;  // puhutut tiedostot välimuistikansiossa

    private void prepareLocalTts() {
        runOnUiThread(() -> {
            if (localTts != null || isDestroyed()) return;
            localTts = new android.speech.tts.TextToSpeech(MainActivity.this, st -> {
                if (st != android.speech.tts.TextToSpeech.SUCCESS) { localTtsFailed = true; return; }
                localTts.setOnUtteranceProgressListener(new android.speech.tts.UtteranceProgressListener() {
                    @Override public void onStart(String id) { }
                    @Override public void onDone(String id) { sayEvent(id, true); }
                    @Override public void onError(String id) { sayEvent(id, false); }
                });
                localTtsReady = true;
                refreshSayVoices();
            });
            new Thread(this::trimSayFiles).start();
        });
    }

    /** Kielten äänet muistiin taustasäikeessä: haku kestää hitaalla puhelimella lähes 0,1 s kieltä kohden, eikä sivu saa
     *  odottaa sitä sanaa avatessa. Uudelleen, kun sovellukseen palataan (ääni on voitu vaihtaa puhelimen asetuksista). */
    private final java.util.Map<String, String> sayKnown = new java.util.concurrent.ConcurrentHashMap<>();
    private volatile String sayWanted = "fi";  // sivun viimeksi kysymä kieli haetaan ensin
    private volatile int sayRound;  // uusi haku korvaa edellisen uusinnat
    private void refreshSayVoices() { refreshSayVoices(0, ++sayRound); }
    private void refreshSayVoices(int n, int round) {
        if (!localTtsReady || round != sayRound) return;
        new Thread(() -> {
            java.util.List<String> left = new java.util.ArrayList<>(java.util.Arrays.asList("fi", "nb", "en"));
            boolean again = false;
            while (!left.isEmpty() && !isDestroyed() && round == sayRound) synchronized (localTtsLock) {
                String lang = left.remove(Math.max(0, left.indexOf(sayWanted)));
                android.speech.tts.Voice v = pickLocalVoice(lang);
                if (v != null) { sayKeep(lang, v.getName().replace('|', '_') + "|" + (v.isNetworkConnectionRequired() ? 1 : 0)); continue; }
                // Juuri käynnistynyt puhemoottori luettelee äänensä, mutta merkitsee ne hetken (Android 16: jopa 9 s) puuttuviksi.
                // "Ei ääntä" heti vain, jos se oli viimeksikin varma tulos; muuten entinen vastaus tai "wait" (B170-286)
                again = true;
                if (n >= SAY_SURE) sayKeep(lang, "");
                else if ("".equals(getPreferences(MODE_PRIVATE).getString("say_" + lang, null))) sayKnown.putIfAbsent(lang, "");
            }
            if (again && n < SAY_SURE + 3 && web != null) web.postDelayed(() -> { if (!isDestroyed()) refreshSayVoices(n + 1, round); }, n < SAY_SURE ? 500 : 3000);
        }).start();
    }
    private static final int SAY_SURE = 14;  // haku ilman ääntä näin monta kertaa puolen sekunnin välein: ääntä ei ole
    private void sayKeep(String lang, String voice) {
        sayKnown.put(lang, voice);
        android.content.SharedPreferences p = getPreferences(MODE_PRIVATE);
        if (!voice.equals(p.getString("say_" + lang, null))) p.edit().putString("say_" + lang, voice).apply();
    }

    private void sayEvent(String id, boolean ok) {
        String js;
        if (id != null && id.startsWith("say-")) {
            java.io.File f = drillClipFile(id);
            java.io.File part = f == null ? null : new java.io.File(f.getPath() + ".part");
            boolean good = ok && part != null && part.length() > 44 && part.renameTo(f);  // 44 = tyhjän WAV-tiedoston otsake
            if (!good && part != null) part.delete();
            js = "window.satniSayFile && satniSayFile(" + JSONObject.quote(id) + "," + JSONObject.quote(good ? "file:" + f.getAbsolutePath() : "") + ")";
        } else js = "window.satniSayDone && satniSayDone(" + ok + ")";
        runOnUiThread(() -> { if (web != null && !webGone) web.evaluateJavascript(js, null); });
    }

    /** Vanhimmat puhutut tiedostot pois, kun niitä on yli SAY_FILES_MAX. */
    private void trimSayFiles() {
        java.io.File[] fs = new java.io.File(getCacheDir(), "drill").listFiles((d, n) -> n.startsWith("say-"));
        if (fs == null) return;
        java.util.Map<java.io.File, Long> age = new java.util.HashMap<>();
        for (java.io.File f : fs) age.put(f, f.lastModified());
        java.util.Arrays.sort(fs, (a, b) -> Long.compare(age.get(b), age.get(a)));
        long sum = 0;
        for (java.io.File f : fs) { sum += f.length(); if (sum > SAY_FILES_MAX) f.delete(); }
    }

    /** Kielen ääni käyttöön: käyttäjän oletusääni, tai jos se vaatii verkon tai puuttuu laitteelta, saman kielen
     *  asennettu ääni. null = ei ääntä. Kutsutaan localTtsLockin sisällä. */
    private android.speech.tts.Voice pickLocalVoice(String lang) {
        java.util.Locale loc = "nb".equals(lang) ? new java.util.Locale("nb", "NO")
                : "en".equals(lang) ? java.util.Locale.UK : new java.util.Locale("fi", "FI");
        try {
            if (localTts.isLanguageAvailable(loc) < android.speech.tts.TextToSpeech.LANG_AVAILABLE) return null;
            if (localTts.setLanguage(loc) < android.speech.tts.TextToSpeech.LANG_AVAILABLE) return null;
            android.speech.tts.Voice v = localTts.getVoice();
            if (sayUsable(v, false)) return v;
            java.util.Set<android.speech.tts.Voice> all = localTts.getVoices();
            android.speech.tts.Voice best = null;
            if (all != null) for (android.speech.tts.Voice x : all) {
                if (!sayUsable(x, false) || !x.getLocale().getISO3Language().equals(loc.getISO3Language())) continue;
                if (best == null || x.getQuality() > best.getQuality()
                        || x.getQuality() == best.getQuality() && x.getName().compareTo(best.getName()) < 0) best = x;
            }
            if (best != null) { localTts.setVoice(best); return best; }
            if (v == null)  // moottori ei kerro ääniään, mutta tukee kieltä: sen oletusääni
                return new android.speech.tts.Voice("oletus-" + lang, loc, android.speech.tts.Voice.QUALITY_NORMAL,
                        android.speech.tts.Voice.LATENCY_NORMAL, false, new java.util.HashSet<>());
            return sayUsable(v, true) ? v : null;
        } catch (RuntimeException e) { return null; }  // jotkin puhemoottorit eivät tue ääniluetteloa
    }

    private static boolean sayUsable(android.speech.tts.Voice v, boolean net) {
        return v != null && (net || !v.isNetworkConnectionRequired())
                && (v.getFeatures() == null || !v.getFeatures().contains(android.speech.tts.TextToSpeech.Engine.KEY_FEATURE_NOT_INSTALLED));
    }

    private class AppBridge {
        /** Teeman valinta sivulta (app.js: applyTheme). */
        @android.webkit.JavascriptInterface
        public void setTheme(String theme) {
            String t = "dark".equals(theme) || "light".equals(theme) ? theme : "auto";
            runOnUiThread(() -> {
                if (t.equals(getPreferences(MODE_PRIVATE).getString(PREF_THEME, "auto"))) return;
                getPreferences(MODE_PRIVATE).edit().putString(PREF_THEME, t).apply();
                applyBars();
            });
        }

        /** Tilarivin väri: sivun yläreunan väri "#rrggbb" (app.js: tilarivi). */
        @android.webkit.JavascriptInterface
        public void setBarColor(String color) {
            if (color == null || !color.matches("#[0-9a-f]{6}")) return;
            int c = android.graphics.Color.parseColor(color);
            runOnUiThread(() -> {
                if (barColor != null && barColor == c) return;
                barColor = c;
                applyBars();
            });
        }

        /** Laitteen puhesynteesi valmiiksi (harjoituksen alussa), jotta ensimmäinen sana ehtii soida. */
        @android.webkit.JavascriptInterface
        public void sayPrepare() { prepareLocalTts(); }

        /** Laitteen ääni kielelle (fi, nb, en): "wait" = puhesynteesi käynnistyy, "" = ei ääntä, muuten "nimi|0" tai
         *  "nimi|1" (1 = tarvitsee verkon). Nimi on osa valmiin ääninäytteen tiedostonimeä, joten äänen vaihto näkyy heti. */
        @android.webkit.JavascriptInterface
        public String sayVoice(String lang) {
            if (localTtsFailed) return "";
            if ("fi".equals(lang) || "nb".equals(lang) || "en".equals(lang)) sayWanted = lang;
            // Puhesynteesi käyntiin vasta hetken päästä: ensimmäinen sana ehtii ruudulle (harjoitus kutsuu sayPrepare heti)
            if (!localTtsReady) { web.postDelayed(MainActivity.this::prepareLocalTts, 700); return "wait"; }
            String v = sayKnown.get(lang);
            return v == null ? "wait" : v;
        }

        /** Sana laitteen äänellä (fi, nb, en). false: puhesynteesiä tai kieltä ei ole, jolloin sivu näyttää vain tekstin.
         *  Puheen loppu kerrotaan sivulle: satniSayDone(true|false). */
        @android.webkit.JavascriptInterface
        public boolean sayLocal(String lang, String text) {
            if (!localTtsReady || text == null || text.isEmpty() || text.length() > 200) return false;
            synchronized (localTtsLock) {
                if (pickLocalVoice(lang) == null) return false;
                return localTts.speak(text, android.speech.tts.TextToSpeech.QUEUE_FLUSH, null, "satni-say")
                        == android.speech.tts.TextToSpeech.SUCCESS;
            }
        }

        /** Sana laitteen äänellä tiedostoksi harjoituksen soittimelle (soi näytön ollessa pois). Valmis tiedosto: polku heti.
         *  Muuten "wait", ja sivulle satniSayFile(nimi, polku); "" = ei onnistu. */
        @android.webkit.JavascriptInterface
        public String sayFile(String lang, String text, String name) {
            java.io.File f = drillClipFile(name);
            if (f == null || !name.startsWith("say-") || !name.endsWith(".wav")) return "";
            if (f.length() > 0) { f.setLastModified(System.currentTimeMillis()); return "file:" + f.getAbsolutePath(); }
            if (!localTtsReady || text == null || text.isEmpty() || text.length() > 200) return "";
            synchronized (localTtsLock) {
                if (pickLocalVoice(lang) == null) return "";
                return localTts.synthesizeToFile(text, null, new java.io.File(f.getPath() + ".part"), name)
                        == android.speech.tts.TextToSpeech.SUCCESS ? "wait" : "";
            }
        }

        @android.webkit.JavascriptInterface
        public void sayStop() {
            if (localTts != null) localTts.stop();
        }

        /** DEV-sovelluksen jakolinkkien osoite (sisäinen testipalvelin, build.gradle: test-hosts.properties); muissa "". */
        @android.webkit.JavascriptInterface
        public String devUrl() { return BuildConfig.DEV_URL; }

        /** Avaako sovellus jaetut linkit (LinkActivity)? Oletus: kyllä. Tämän laitteen valinta; säilyy päivityksissä. */
        @android.webkit.JavascriptInterface
        public boolean openLinks() {
            return getPackageManager().getComponentEnabledSetting(linkComponent()) != android.content.pm.PackageManager.COMPONENT_ENABLED_STATE_DISABLED;
        }

        /** Pois: https-linkit avautuvat selaimessa. Tiedostot, jaettu teksti ja kuvat sekä sovelluksessa liitetyt linkit toimivat ennallaan. */
        @android.webkit.JavascriptInterface
        public void setOpenLinks(boolean on) {
            getPackageManager().setComponentEnabledSetting(linkComponent(), on ? android.content.pm.PackageManager.COMPONENT_ENABLED_STATE_DEFAULT
                    : android.content.pm.PackageManager.COMPONENT_ENABLED_STATE_DISABLED, android.content.pm.PackageManager.DONT_KILL_APP);
        }

        private android.content.ComponentName linkComponent() { return new android.content.ComponentName(MainActivity.this, "fi.somby.satnifst.LinkActivity"); }

        /** Versionumero sivulle heti latautuessa (web/boot.js), ennen ensimmäistä piirtoa. */
        @android.webkit.JavascriptInterface
        public String version() {
            String v = appVersion();
            return v == null ? "" : v;
        }

        /** Harjoituksen ääni, jota ei ole sovelluksen mukana (ladattu Máhtte/Sunná, omien listojen äänet; käyttäjä 18.12.:
         *  näillä harjoitus soi natiivisoittimella kuten Biretillä, myös näytön ollessa pois). Sivu antaa tiedoston
         *  base64:nä; se tallennetaan välimuistikansioon ja palautetaan polku "file:/…" soittolistaan. */
        @android.webkit.JavascriptInterface
        public String drillClipPath(String name) {
            java.io.File f = drillClipFile(name);
            return f != null && f.length() > 0 ? "file:" + f.getAbsolutePath() : "";
        }
        @android.webkit.JavascriptInterface
        public String drillPutClip(String name, String b64) {
            java.io.File f = drillClipFile(name);
            if (f == null || b64 == null || b64.length() > 4_000_000) return "";
            try {
                byte[] b = android.util.Base64.decode(b64, android.util.Base64.DEFAULT);
                java.io.File tmp = new java.io.File(f.getPath() + ".part");
                try (java.io.FileOutputStream o = new java.io.FileOutputStream(tmp)) { o.write(b); }
                if (!tmp.renameTo(f)) { tmp.delete(); return ""; }
                return "file:" + f.getAbsolutePath();
            } catch (Exception e) { return ""; }
        }

        /** Kuunteluharjoitus (web/harjoitus.js): soittolista, miettimisaika ja ilmoituksen tekstit JSONina. */
        @android.webkit.JavascriptInterface
        public void drillStart(String config) {
            DrillService.start(MainActivity.this, config);
        }

        /** Peli pystyasennossa (käyttäjä 2026-11-23): peli on suunniteltu pystyyn, vaakatasossa vastaukset jäivät näytön
         *  alle. Lukitus kun pelinäkymä avautuu, vapautus kun se sulkeutuu (web/minipeli.js tarkkailee näkymää). */
        @android.webkit.JavascriptInterface
        public void lockPortrait(boolean on) {
            // Puhelin aina pystyssä (AndroidManifest, käyttäjä 11.12.), taulutettu vapaa (käyttäjä 14.12.)
            runOnUiThread(() -> applyOrientation(getResources().getConfiguration()));
        }

        /** Natiivi soitin vain Android 10+:lla: MediaPlayer soittaa Ogg Opus -tiedostoja vasta siitä alkaen. Vanhemmilla
         *  harjoitus soi sivun omalla soittimella (WebView soittaa Opusta kaikilla versioilla), ilman näytönsammutusta. */
        @android.webkit.JavascriptInterface
        public boolean drillSupported() {
            return Build.VERSION.SDK_INT >= 29;
        }

        /** Näyttö päällä kuunteluharjoituksen ajan (käyttäjän valinta); pois, kun harjoitus suljetaan. */
        @android.webkit.JavascriptInterface
        public void keepScreenOn(boolean on) {
            runOnUiThread(() -> {
                if (on) getWindow().addFlags(android.view.WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
                else getWindow().clearFlags(android.view.WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
            });
        }

        /** pause, play, next, stop */
        @android.webkit.JavascriptInterface
        public void drillControl(String cmd) {
            DrillService.control(MainActivity.this, cmd);
        }

        /** Árvit-tuloksen kuva (PNG base64) Androidin jakovalikkoon (käyttäjä 06.12.). Kuva välimuistiin ja FileProviderin
         *  kautta, lukulupa vain vastaanottajalle; mukana lyhyt teksti. Tarkistukset (käyttäjä 07.12.): enintään
         *  SHARE_MAX_BYTES, PNG-tunniste, kuva purkautuu ja on enintään SHARE_MAX_SIDE pikseliä kummaltakin sivulta,
         *  teksti enintään SHARE_MAX_TEXT merkkiä; muuten ei jaeta (sivu käyttää varatapaa). */
        private static final int SHARE_MAX_BYTES = 4 * 1024 * 1024, SHARE_MAX_SIDE = 4096, SHARE_MAX_TEXT = 1000;
        @android.webkit.JavascriptInterface
        public boolean shareImage(String base64Png, String text) {
            try {
                if (base64Png == null || base64Png.isEmpty() || base64Png.length() > SHARE_MAX_BYTES / 3 * 4 + 4) return false;
                if (text != null && text.length() > SHARE_MAX_TEXT) text = text.substring(0, SHARE_MAX_TEXT);
                byte[] png = android.util.Base64.decode(base64Png, android.util.Base64.DEFAULT);
                final byte[] SIG = {(byte) 0x89, 'P', 'N', 'G', 0x0D, 0x0A, 0x1A, 0x0A};
                if (png.length < 33 || png.length > SHARE_MAX_BYTES) return false;
                for (int i = 0; i < SIG.length; i++) if (png[i] != SIG[i]) return false;
                android.graphics.BitmapFactory.Options o = new android.graphics.BitmapFactory.Options();
                o.inJustDecodeBounds = true;
                android.graphics.BitmapFactory.decodeByteArray(png, 0, png.length, o);
                if (!"image/png".equals(o.outMimeType) || o.outWidth <= 0 || o.outHeight <= 0
                        || o.outWidth > SHARE_MAX_SIDE || o.outHeight > SHARE_MAX_SIDE) return false;
                java.io.File f = sharedPicture(), dir = f.getParentFile();
                if (!dir.isDirectory() && !dir.mkdirs()) return false;
                try (java.io.FileOutputStream out = new java.io.FileOutputStream(f)) { out.write(png); }
                android.net.Uri uri = androidx.core.content.FileProvider.getUriForFile(MainActivity.this, getPackageName() + ".files", f);
                Intent send = new Intent(Intent.ACTION_SEND).setType("image/png").putExtra(Intent.EXTRA_STREAM, uri)
                        .addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION);
                if (text != null && !text.isEmpty()) send.putExtra(Intent.EXTRA_TEXT, text);
                send.setClipData(android.content.ClipData.newRawUri("", uri));
                runOnUiThread(() -> startActivity(Intent.createChooser(send, null)));
                return true;
            } catch (Exception e) {
                return false;
            }
        }

        /** Teksti (listan linkki tai sanalista) Androidin jakovalikkoon (omat listat, 1.5.0). */
        @android.webkit.JavascriptInterface
        public boolean shareText(String text) {
            if (text == null || text.isEmpty() || text.length() > 20000) return false;
            Intent send = new Intent(Intent.ACTION_SEND).setType("text/plain").putExtra(Intent.EXTRA_TEXT, text);
            runOnUiThread(() -> startActivity(Intent.createChooser(send, null)));
            return true;
        }

        /** Äänitiedosto (.satnivoices) paloina: binBegin, binChunk (base64, 1 Mt), binEnd(jaa?, keskeytä?). */
        @android.webkit.JavascriptInterface
        public synchronized boolean binBegin(String name) {
            try {
                if (binOut != null) { try { binOut.close(); } catch (IOException e) { /* jo suljettu */ } binOut = null; }
                String safe = name == null ? "" : name.replaceAll("[^\\p{L}\\p{N}._ -]", "").trim();
                if (!safe.endsWith(".satnivoices")) safe = "satni-fst.satnivoices";
                java.io.File dir = new java.io.File(getCacheDir(), "share");
                if (!dir.isDirectory() && !dir.mkdirs()) return false;
                java.io.File[] old = dir.listFiles((d, n) -> n.endsWith(".satnivoices"));
                if (old != null) for (java.io.File f : old) //noinspection ResultOfMethodCallIgnored
                    f.delete();
                binFile = new java.io.File(dir, safe);
                binOut = new java.io.BufferedOutputStream(new java.io.FileOutputStream(binFile), 1 << 16);
                binSize = 0;
                return true;
            } catch (Exception e) {
                return false;
            }
        }

        @android.webkit.JavascriptInterface
        public synchronized boolean binChunk(String b64) {
            if (binOut == null || b64 == null) return false;
            try {
                byte[] b = android.util.Base64.decode(b64, android.util.Base64.DEFAULT);
                binSize += b.length;
                if (binSize > VOICES_MAX) return false;
                binOut.write(b);
                return true;
            } catch (Exception e) {
                return false;
            }
        }

        @android.webkit.JavascriptInterface
        public synchronized boolean binEnd(boolean share, boolean abort) {
            try {
                if (binOut == null || binFile == null) return false;
                binOut.close();
                binOut = null;
                java.io.File f = binFile;
                binFile = null;
                if (abort) { //noinspection ResultOfMethodCallIgnored
                    f.delete(); return false; }
                if (share) {
                    Uri uri = androidx.core.content.FileProvider.getUriForFile(MainActivity.this, getPackageName() + ".files", f);
                    Intent send = new Intent(Intent.ACTION_SEND).setType("application/octet-stream").putExtra(Intent.EXTRA_STREAM, uri)
                            .addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION);
                    send.setClipData(android.content.ClipData.newRawUri("", uri));
                    runOnUiThread(() -> startActivity(Intent.createChooser(send, null)));
                    return true;
                }
                runOnUiThread(() -> {
                    pendingSaveFile = f;
                    Intent intent = new Intent(Intent.ACTION_CREATE_DOCUMENT).addCategory(Intent.CATEGORY_OPENABLE)
                            .setType("application/octet-stream").putExtra(Intent.EXTRA_TITLE, f.getName());
                    try {
                        startActivityForResult(intent, REQUEST_SAVE);
                    } catch (ActivityNotFoundException e) {
                        pendingSaveFile = null;
                        web.evaluateJavascript("window.vxSaved && vxSaved(false)", null);
                    }
                });
                return true;
            } catch (Exception e) {
                return false;
            }
        }

        /** Kopio omista tiedoista (localStorage), jos täysi tallennustila hävittää ne (B170-145, web/boot.js); "" = ei kopiota, null = ei luettavissa. */
        @android.webkit.JavascriptInterface
        public String dataCopy() {
            synchronized (COPY_LOCK) {
                if (!copyFile().exists()) return "";
                try (InputStream in = new java.io.FileInputStream(copyFile())) {
                    java.io.ByteArrayOutputStream out = new java.io.ByteArrayOutputStream();
                    byte[] b = new byte[65536];
                    for (int n; (n = in.read(b)) > 0; ) out.write(b, 0, n);
                    return new String(out.toByteArray(), java.nio.charset.StandardCharsets.UTF_8);
                } catch (IOException e) {
                    return null;
                }
            }
        }

        /** Uusi kopio väliaikaisen tiedoston kautta: vanha säilyy, jos tila loppuu kesken. false = ei tallentunut tai
         *  vapaana alle 1 Mt (silloin WebView ei enää varmasti tallenna, eikä se kerro virheestä; B170-147). */
        @android.webkit.JavascriptInterface
        public boolean saveDataCopy(String json) {
            if (json == null || json.length() < 2) return false;
            synchronized (COPY_LOCK) {
                java.io.File f = copyFile(), tmp = new java.io.File(f.getPath() + ".tmp");
                try {
                    byte[] b = json.getBytes(java.nio.charset.StandardCharsets.UTF_8);
                    try (java.io.FileOutputStream out = new java.io.FileOutputStream(tmp)) {
                        out.write(b);
                        out.getFD().sync();
                    }
                    if (tmp.length() == b.length && tmp.renameTo(f)) return f.getUsableSpace() >= (1 << 20);
                } catch (IOException e) {
                    android.util.Log.w("SatniFST", "data copy: " + e.getMessage());
                }
                tmp.delete();
                return false;
            }
        }

        /** Varmuuskopio (.satnibackup) käyttäjän valitsemaan paikkaan (järjestelmän tallennusikkuna); valmis -> bkSaved. */
        @android.webkit.JavascriptInterface
        public boolean saveFile(String name, String text) {
            if (text == null || text.isEmpty() || text.length() > LIST_FILE_MAX) return false;
            String safe = name == null ? "" : name.replaceAll("[^\\p{L}\\p{N}._ -]", "").trim();
            if (!safe.endsWith(".satnibackup")) safe = "satni-fst.satnibackup";
            final String fileName = safe;
            runOnUiThread(() -> {
                pendingSave = text;
                Intent intent = new Intent(Intent.ACTION_CREATE_DOCUMENT).addCategory(Intent.CATEGORY_OPENABLE)
                        .setType("application/octet-stream").putExtra(Intent.EXTRA_TITLE, fileName);
                try {
                    startActivityForResult(intent, REQUEST_SAVE);
                } catch (ActivityNotFoundException e) {
                    pendingSave = null;
                    web.evaluateJavascript("window.bkSaved && bkSaved(false)", null);
                }
            });
            return true;
        }

        /** Oma lista tiedostona (.satni, JSON) jakovalikkoon: välimuistiin ja FileProviderin kautta, lukulupa vain
         *  vastaanottajalle. Nimestä pois polun merkit; enintään LIST_FILE_MAX tavua. */
        @android.webkit.JavascriptInterface
        public boolean shareFile(String name, String text) {
            try {
                if (text == null || text.isEmpty() || text.length() > LIST_FILE_MAX) return false;
                String safe = name == null ? "" : name.replaceAll("[^\\p{L}\\p{N}._ -]", "").trim();
                if (safe.isEmpty() || !(safe.endsWith(".satni") || safe.endsWith(".satnibackup"))) safe = "lista.satni";
                java.io.File dir = new java.io.File(getCacheDir(), "share");
                if (!dir.isDirectory() && !dir.mkdirs()) return false;
                java.io.File f = new java.io.File(dir, safe);
                try (java.io.FileOutputStream out = new java.io.FileOutputStream(f)) { out.write(text.getBytes("UTF-8")); }
                Uri uri = androidx.core.content.FileProvider.getUriForFile(MainActivity.this, getPackageName() + ".files", f);
                Intent send = new Intent(Intent.ACTION_SEND).setType("application/json").putExtra(Intent.EXTRA_STREAM, uri)
                        .addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION);
                send.setClipData(android.content.ClipData.newRawUri("", uri));
                runOnUiThread(() -> startActivity(Intent.createChooser(send, null)));
                return true;
            } catch (Exception e) {
                return false;
            }
        }

        /** Suosikit ja historia JSONina (app.js: saveSettings): julkaistu sovellus tarjoaa ne BETA:lle (ShareProvider). */
        @android.webkit.JavascriptInterface
        public void shareSave(String json) {
            getSharedPreferences(ShareProvider.PREFS, MODE_PRIVATE).edit().putString(ShareProvider.KEY, json).apply();
        }

        /** Vain BETA: suosikit ja historia Play-versiosta (tyhjä, jos sitä ei ole tai se on vanha versio ilman tukea). */
        @android.webkit.JavascriptInterface
        public String importFromMain() {
            if (!ShareProvider.BETA.equals(getPackageName())) return "";
            try (android.database.Cursor c = getContentResolver().query(
                    android.net.Uri.parse("content://" + ShareProvider.STABLE + ".share/data"), null, null, null, null)) {
                return c != null && c.moveToFirst() ? c.getString(0) : "";
            } catch (Exception e) {
                return "";
            }
        }

        @android.webkit.JavascriptInterface
        public void setTextZoom(int percent) {
            int value = percent < 0 ? -1 : Math.max(50, Math.min(300, percent));
            getPreferences(MODE_PRIVATE).edit().putInt(PREF_TEXT_ZOOM, value).apply();
            runOnUiThread(() -> applyTextZoom(value));
        }
    }
}
