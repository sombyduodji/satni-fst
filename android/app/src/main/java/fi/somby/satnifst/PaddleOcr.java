// Copyright (C) 2026 Juha Somby <satni@somby.fi>
// Lisenssi: GNU GPL, versio 3 (LICENSE). Ks. CREDITS.md.
package fi.somby.satnifst;

import ai.onnxruntime.OnnxTensor;
import ai.onnxruntime.OrtEnvironment;
import ai.onnxruntime.OrtException;
import ai.onnxruntime.OrtSession;

import java.nio.FloatBuffer;
import java.util.ArrayList;
import java.util.Arrays;
import java.util.Collections;
import java.util.List;

/**
 * PaddleOCR PP-OCRv6 small (Apache-2.0, PaddlePaddle) ONNX Runtimella (MIT): tekstirivien haku (DB) ja luku (CTC).
 * Ei Android-riippuvuuksia, jotta saman koodin voi ajaa PC:llä testipenkissä (tools/paddle_bench); Ocr.java antaa
 * kuvan ARGB-pikseleinä. Asetukset kuten RapidOCR:n oletuksissa, joilla tutkimuksen vertailu tehtiin
 * (ocr-tutkimus 23.12.2026: saamessa paras yksittäinen lukija): haku pienempi sivu vähintään 736 px, kynnys 0,3,
 * laatikon kynnys 0,5, laajennus 1,6, 2×2-laajennus; luku korkeus 48, leveys vähintään 320, rivin keskivarmuus
 * vähintään 0,5. Sanojen paikat lasketaan CTC-askelista (merkin sarake rivikuvassa).
 */
final class PaddleOcr implements AutoCloseable {
    /** Sana kuvan pikseleinä kuten ML Kitin tuloksessa: keskipiste, leveys ja korkeus tekstin suunnassa, kulma asteina. */
    static final class Word {
        String t;
        double cx, cy, w, h, a;
        int line;
    }

    // Rivien haku paloina (B170-002, 23.12.): koko 2000 px:n kuvan haku piti puhelimissa ~1,1 Gt natiivimuistia.
    // Pienempi hakukuva hukkasi pientä tekstiä käyttäjän kuvista (1280 px: -11 % sanoja), joten haku tehdään täydellä
    // tarkkuudella enintään TILE × TILE -paloissa, jotka menevät TILE_MARGIN verran päällekkäin; kustakin palasta
    // käytetään vain keskiosa (reunoilla koko pala). PC (natiivihuippu ilman JVM:ää, käyttäjän 41 kuvaa): ~1,4 -> ~0,9 Gt;
    // oikolukijan hyväksymiä sanoja 5 207 -> 5 310, tunnetun tekstin kuvat (150) 97,97 = 97,97 %, penkki 285 kuvaa ennallaan.
    /** Viimeisimmän luvun vaiheet (ms) testejä varten: rivien haku ja rivien luku. */
    volatile long lastDetMs, lastRecMs;
    static volatile int TILE = 1024;  // kehitysversiossa säädettävä (Ocr.tune)
    private static final int TILE_MARGIN = 96;
    private static final int MAX_SIDE = 2000, DET_MIN_SIDE = 736, REC_H = 48, REC_MIN_W = 320, MAX_CANDIDATES = 1000;
    private static final float DET_THRESH = 0.3f, BOX_THRESH = 0.5f, UNCLIP = 1.6f, TEXT_SCORE = 0.5f;

    private final OrtEnvironment env;
    private final OrtSession det, rec;
    private final String[] chars;

    /** keys: mallin merkit (keys.txt, rivi kohden); indeksi 0 on CTC:n tyhjä ja viimeinen välilyönti. */
    /** Mallien tavut (suora ByteBuffer, tavallisesti APK:n tiedosto muistiin kuvattuna): ONNX Runtime käyttää niitä
     *  suoraan ilman omaa kopiota (ORT-muoto), joten puskurit pidetään tallessa istuntojen ajan. R8 poistaa kentän,
     *  jota ei lueta (B170-122: kuvan luku kaatui): siksi close() lukee nämä, ja proguard-rules.pro säilyttää ne. */
    private final java.nio.ByteBuffer detBuf, recBuf;

    /** keys: mallin merkit (keys.txt, rivi kohden); indeksi 0 on CTC:n tyhjä ja viimeinen välilyönti.
     *  direct: mallin painot luetaan suoraan puskurista (muistiin kuvattu tiedosto: sivut jaettuja ja vapautettavissa). */
    PaddleOcr(java.nio.ByteBuffer detModel, java.nio.ByteBuffer recModel, List<String> keys, int threads, boolean direct) throws OrtException {
        env = OrtEnvironment.getEnvironment();
        // Ei Microsoftin 1DS-käyttötilastoja (ONNX Runtime 1.32; Androidissa lähettäjä on lisäksi poistettu manifestista)
        try {
            env.setTelemetry(false);
        } catch (OrtException e) {
            // ei tilastoja tässä koonnissa
        }
        OrtSession.SessionOptions o = new OrtSession.SessionOptions();
        o.setIntraOpNumThreads(Math.max(1, threads));
        o.setOptimizationLevel(OrtSession.SessionOptions.OptLevel.ALL_OPT);
        // Ei muistiareenaa eikä muistikuvioita (B170-002): muisti palautuu jokaisen ajon jälkeen eikä huippu jää varatuksi
        o.setCPUArenaAllocator(false);
        o.setMemoryPatternOptimization(false);
        if (direct) {
            o.addConfigEntry("session.use_ort_model_bytes_directly", "1");
            o.addConfigEntry("session.use_ort_model_bytes_for_initializers", "1");
        }
        detBuf = detModel;
        recBuf = recModel;
        OrtSession d = env.createSession(detModel, o);
        OrtSession r;
        try {
            r = env.createSession(recModel, o);
        } catch (OrtException e) {
            d.close();
            throw e;
        }
        det = d;
        rec = r;
        chars = new String[keys.size() + 2];
        chars[0] = "";
        for (int i = 0; i < keys.size(); i++) chars[i + 1] = keys.get(i);
        chars[chars.length - 1] = " ";
    }

    @Override
    public void close() {
        try {
            det.close();
        } catch (OrtException e) {
            // suljettu jo
        }
        try {
            rec.close();
        } catch (OrtException e) {
            // suljettu jo
        }
        detBuf.rewind();  // vasta istuntojen jälkeen: puskurit elossa siihen asti (B170-122)
        recBuf.rewind();
    }

    /** Kuvan sanat lukujärjestyksessä. argb: w × h pikseliä (Bitmap.getPixels). */
    List<Word> read(int[] argb, int w, int h) throws OrtException {
        // RapidOCR: pidempi sivu enintään 2000 px
        double s = Math.min(1.0, (double) MAX_SIDE / Math.max(w, h));
        int[] img = argb;
        int iw = w, ih = h;
        if (s < 1) {
            iw = Math.max(1, (int) (w * s));
            ih = Math.max(1, (int) (h * s));
            img = resizeArgb(argb, w, h, iw, ih);
        }
        long t0 = System.currentTimeMillis();
        List<float[][]> boxes = detect(img, iw, ih);
        long t1 = System.currentTimeMillis();
        lastDetMs = t1 - t0;
        List<Word> out = new ArrayList<>();
        List<Prep> preps = new ArrayList<>(boxes.size());
        for (float[][] box : boxes) preps.add(prep(img, iw, ih, box));
        img = null;
        List<List<Word>> lines = recognizeAll(preps);
        int line = 0;
        for (List<Word> ws : lines) {
            if (ws == null || ws.isEmpty()) continue;
            for (Word x : ws) {
                x.line = line;
                x.cx /= s;
                x.cy /= s;
                x.w /= s;
                x.h /= s;
            }
            out.addAll(ws);
            line++;
        }
        lastRecMs = System.currentTimeMillis() - t1;
        return out;
    }

    // --- Rivien haku (DB) ---

    private List<float[][]> detect(int[] img, int w, int h) throws OrtException {
        double ratio = Math.min(w, h) < DET_MIN_SIDE ? (double) DET_MIN_SIDE / Math.min(w, h) : 1.0;
        int rh = Math.max(32, (int) Math.round((int) (h * ratio) / 32.0) * 32);
        int rw = Math.max(32, (int) Math.round((int) (w * ratio) / 32.0) * 32);
        float[] input = new float[3 * rh * rw];
        toChw(img, w, h, 0, 0, w, h, rw, rh, input, rw, false);
        float[] prob = new float[rh * rw];
        int tw = tileSize(rw), th = tileSize(rh);
        float[] tin = tw == rw && th == rh ? input : new float[3 * th * tw];
        String inName = det.getInputNames().iterator().next();
        for (int ty : tileStarts(rh, th)) {
            for (int tx : tileStarts(rw, tw)) {
                if (tin != input) {
                    for (int c = 0; c < 3; c++) {
                        for (int y = 0; y < th; y++) {
                            System.arraycopy(input, c * rh * rw + (ty + y) * rw + tx, tin, c * th * tw + y * tw, tw);
                        }
                    }
                }
                try (OnnxTensor t = OnnxTensor.createTensor(env, FloatBuffer.wrap(tin), new long[]{1, 3, th, tw});
                     OrtSession.Result r = det.run(Collections.singletonMap(inName, t))) {
                    FloatBuffer fb = ((OnnxTensor) r.get(0)).getFloatBuffer();
                    int y0 = ty == 0 ? 0 : TILE_MARGIN, y1 = ty + th == rh ? th : th - TILE_MARGIN;
                    int x0 = tx == 0 ? 0 : TILE_MARGIN, x1 = tx + tw == rw ? tw : tw - TILE_MARGIN;
                    for (int y = y0; y < y1; y++) {
                        fb.position(y * tw + x0);
                        fb.get(prob, (ty + y) * rw + tx + x0, x1 - x0);
                    }
                }
            }
        }
        input = null;
        tin = null;
        // Kynnys ja 2×2-laajennus (cv2.dilate, ankkuri (1,1): naapurit vasemmalla ja ylhäällä)
        boolean[] mask = new boolean[rh * rw];
        for (int y = 0; y < rh; y++) {
            for (int x = 0; x < rw; x++) {
                int i = y * rw + x;
                mask[i] = prob[i] > DET_THRESH || (x > 0 && prob[i - 1] > DET_THRESH)
                        || (y > 0 && prob[i - rw] > DET_THRESH) || (x > 0 && y > 0 && prob[i - rw - 1] > DET_THRESH);
            }
        }
        List<float[][]> boxes = new ArrayList<>();
        int[] label = new int[rh * rw];
        int[] stack = new int[rh * rw];
        int comps = 0;
        // Raja koskee hyväksyttyjä rivejä, ei alueita (B170-175): tekstitön, rakeinen pala antaa heikkoa usvaa, joka hajoaa
        // yli tuhanneksi pikkualueeksi, ja haku loppui ennen kuvan tekstiä (kamerakuvat noin 2000 px).
        for (int start = 0; start < mask.length && boxes.size() < MAX_CANDIDATES; start++) {
            if (!mask[start] || label[start] != 0) continue;
            comps++;
            // 8-yhtenäinen alue; reunapikselit (4-naapuri alueen ulkopuolella) kuperaa verhoa varten
            List<int[]> edge = new ArrayList<>();
            int sp = 0;
            stack[sp++] = start;
            label[start] = comps;
            while (sp > 0) {
                int i = stack[--sp], x = i % rw, y = i / rw;
                boolean border = x == 0 || y == 0 || x == rw - 1 || y == rh - 1
                        || !mask[i - 1] || !mask[i + 1] || !mask[i - rw] || !mask[i + rw];
                if (border) edge.add(new int[]{x, y});
                for (int dy = -1; dy <= 1; dy++) {
                    for (int dx = -1; dx <= 1; dx++) {
                        int nx = x + dx, ny = y + dy;
                        if ((dx | dy) == 0 || nx < 0 || ny < 0 || nx >= rw || ny >= rh) continue;
                        int j = ny * rw + nx;
                        if (mask[j] && label[j] == 0) {
                            label[j] = comps;
                            stack[sp++] = j;
                        }
                    }
                }
            }
            double[] rect = minAreaRect(edge);
            if (rect == null || Math.min(rect[2], rect[3]) < 3) continue;
            float[][] pts = miniBox(rect);
            if (scoreFast(prob, rw, rh, pts) < BOX_THRESH) continue;
            // Laajennus (pyclipper, pyöreät kulmat): suorakulmio kasvaa etäisyyden verran joka sivulta
            double d = rect[2] * rect[3] * UNCLIP / (2 * (rect[2] + rect[3]));
            double[] grown = {rect[0], rect[1], rect[2] + 2 * d, rect[3] + 2 * d, rect[4]};
            if (Math.min(grown[2], grown[3]) < 5) continue;
            float[][] b = miniBox(grown);
            for (float[] p : b) {
                p[0] = (float) Math.max(0, Math.min(w, Math.round(p[0] / rw * w)));
                p[1] = (float) Math.max(0, Math.min(h, Math.round(p[1] / rh * h)));
            }
            b = clockwise(b);
            for (float[] p : b) {
                p[0] = (int) Math.min(Math.max(p[0], 0), w - 1);
                p[1] = (int) Math.min(Math.max(p[1], 0), h - 1);
            }
            if ((int) dist(b[0], b[1]) <= 3 || (int) dist(b[0], b[3]) <= 3) continue;
            boxes.add(b);
        }
        // Lukujärjestys: y:n mukaan, rivi vaihtuu 10 px:n erolla, rivin sisällä x:n mukaan (RapidOCR sorted_boxes)
        boxes.sort((a, b) -> Float.compare(a[0][1], b[0][1]));
        int[] lineOf = new int[boxes.size()];
        for (int i = 1; i < boxes.size(); i++) {
            lineOf[i] = lineOf[i - 1] + (boxes.get(i)[0][1] - boxes.get(i - 1)[0][1] >= 10 ? 1 : 0);
        }
        Integer[] order = new Integer[boxes.size()];
        for (int i = 0; i < order.length; i++) order[i] = i;
        Arrays.sort(order, (a, b) -> lineOf[a] != lineOf[b] ? Integer.compare(lineOf[a], lineOf[b])
                : Float.compare(boxes.get(a)[0][0], boxes.get(b)[0][0]));
        List<float[][]> sorted = new ArrayList<>();
        for (int i : order) sorted.add(boxes.get(i));
        return sorted;
    }

    /** Palan koko (32:n monikerta): vähiten paloja, joiden keskiosat (TILE_MARGIN pois kummaltakin puolelta) peittävät
     *  välin, ja palat niin pieniä kuin niillä riittää (vähemmän päällekkäistä laskentaa: 2048 px -> 3 × 832 eikä
     *  3 × 1024). Enintään TILE. */
    static int tileSize(int n) {
        if (n <= TILE) return n;
        int k = (n - 2 * TILE_MARGIN + TILE - 2 * TILE_MARGIN - 1) / (TILE - 2 * TILE_MARGIN);
        int t = (n + (k - 1) * 2 * TILE_MARGIN + k - 1) / k;
        return Math.min(TILE, (t + 31) / 32 * 32);
    }

    /** Palojen alut: viimeinen pala päättyy reunaan, keskiosat (TILE_MARGIN pois) peittävät koko välin. */
    static int[] tileStarts(int n, int t) {
        if (t >= n) return new int[]{0};
        int step = t - 2 * TILE_MARGIN;
        List<Integer> s = new ArrayList<>();
        for (int x = 0; x + t < n; x += step) s.add(x);
        s.add(n - t);
        int[] out = new int[s.size()];
        for (int i = 0; i < out.length; i++) out[i] = s.get(i);
        return out;
    }

    /** cv2.minAreaRect: {cx, cy, leveys, korkeus, kulma rad} kuperan verhon kiertävillä mittapuilla. */
    static double[] minAreaRect(List<int[]> pts) {
        if (pts.size() < 3) return null;
        pts.sort((a, b) -> a[0] != b[0] ? Integer.compare(a[0], b[0]) : Integer.compare(a[1], b[1]));
        int n = pts.size(), k = 0;
        int[][] hull = new int[2 * n][];
        for (int i = 0; i < n; i++) {
            while (k >= 2 && cross(hull[k - 2], hull[k - 1], pts.get(i)) <= 0) k--;
            hull[k++] = pts.get(i);
        }
        for (int i = n - 2, t = k + 1; i >= 0; i--) {
            while (k >= t && cross(hull[k - 2], hull[k - 1], pts.get(i)) <= 0) k--;
            hull[k++] = pts.get(i);
        }
        k--;
        if (k < 3) {
            // Suora jana: leveys pituus, korkeus 0
            return new double[]{0, 0, 0, 0, 0};
        }
        double best = Double.MAX_VALUE;
        double[] res = null;
        for (int i = 0; i < k; i++) {
            int[] p = hull[i], q = hull[(i + 1) % k];
            double ex = q[0] - p[0], ey = q[1] - p[1], len = Math.hypot(ex, ey);
            if (len == 0) continue;
            ex /= len;
            ey /= len;
            double minU = Double.MAX_VALUE, maxU = -Double.MAX_VALUE, minV = Double.MAX_VALUE, maxV = -Double.MAX_VALUE;
            for (int j = 0; j < k; j++) {
                double u = hull[j][0] * ex + hull[j][1] * ey, v = -hull[j][0] * ey + hull[j][1] * ex;
                minU = Math.min(minU, u);
                maxU = Math.max(maxU, u);
                minV = Math.min(minV, v);
                maxV = Math.max(maxV, v);
            }
            double area = (maxU - minU) * (maxV - minV);
            if (area < best) {
                best = area;
                double cu = (minU + maxU) / 2, cv = (minV + maxV) / 2;
                res = new double[]{cu * ex - cv * ey, cu * ey + cv * ex, maxU - minU, maxV - minV, Math.atan2(ey, ex)};
            }
        }
        return res;
    }

    private static long cross(int[] o, int[] a, int[] b) {
        return (long) (a[0] - o[0]) * (b[1] - o[1]) - (long) (a[1] - o[1]) * (b[0] - o[0]);
    }

    /** cv2.boxPoints + RapidOCR get_mini_boxes: kulmat järjestyksessä vasen ylä, oikea ylä, oikea ala, vasen ala. */
    private static float[][] miniBox(double[] r) {
        double c = Math.cos(r[4]), s = Math.sin(r[4]), hw = r[2] / 2, hh = r[3] / 2;
        float[][] p = new float[4][];
        double[][] o = {{-hw, -hh}, {hw, -hh}, {hw, hh}, {-hw, hh}};
        for (int i = 0; i < 4; i++) {
            p[i] = new float[]{(float) (r[0] + o[i][0] * c - o[i][1] * s), (float) (r[1] + o[i][0] * s + o[i][1] * c)};
        }
        Arrays.sort(p, (a, b) -> Float.compare(a[0], b[0]));
        float[] i1, i2, i3, i4;
        if (p[1][1] > p[0][1]) {
            i1 = p[0];
            i4 = p[1];
        } else {
            i1 = p[1];
            i4 = p[0];
        }
        if (p[3][1] > p[2][1]) {
            i2 = p[2];
            i3 = p[3];
        } else {
            i2 = p[3];
            i3 = p[2];
        }
        return new float[][]{i1.clone(), i2.clone(), i3.clone(), i4.clone()};
    }

    /** order_points_clockwise (imutils): x:n mukaan kahtia, kumpikin pari y:n mukaan. */
    private static float[][] clockwise(float[][] pts) {
        float[][] p = pts.clone();
        Arrays.sort(p, (a, b) -> Float.compare(a[0], b[0]));
        float[] tl, bl, tr, br;
        if (p[0][1] <= p[1][1]) {
            tl = p[0];
            bl = p[1];
        } else {
            tl = p[1];
            bl = p[0];
        }
        if (p[2][1] <= p[3][1]) {
            tr = p[2];
            br = p[3];
        } else {
            tr = p[3];
            br = p[2];
        }
        return new float[][]{tl, tr, br, bl};
    }

    /** box_score_fast: todennäköisyyden keskiarvo nelikulmion sisällä (kärjet kokonaisluvuiksi kuten cv2.fillPoly). */
    private static float scoreFast(float[] prob, int w, int h, float[][] box) {
        float minX = Float.MAX_VALUE, maxX = -Float.MAX_VALUE, minY = Float.MAX_VALUE, maxY = -Float.MAX_VALUE;
        for (float[] p : box) {
            minX = Math.min(minX, p[0]);
            maxX = Math.max(maxX, p[0]);
            minY = Math.min(minY, p[1]);
            maxY = Math.max(maxY, p[1]);
        }
        int x0 = clamp((int) Math.floor(minX), 0, w - 1), x1 = clamp((int) Math.ceil(maxX), 0, w - 1);
        int y0 = clamp((int) Math.floor(minY), 0, h - 1), y1 = clamp((int) Math.ceil(maxY), 0, h - 1);
        int[][] q = new int[4][];
        for (int i = 0; i < 4; i++) q[i] = new int[]{(int) (box[i][0] - x0), (int) (box[i][1] - y0)};
        double sum = 0;
        int n = 0;
        for (int y = y0; y <= y1; y++) {
            for (int x = x0; x <= x1; x++) {
                if (inside(q, x - x0, y - y0)) {
                    sum += prob[y * w + x];
                    n++;
                }
            }
        }
        return n == 0 ? 0 : (float) (sum / n);
    }

    private static boolean inside(int[][] q, int x, int y) {
        boolean pos = false, neg = false;
        for (int i = 0; i < 4; i++) {
            int[] a = q[i], b = q[(i + 1) % 4];
            long c = (long) (b[0] - a[0]) * (y - a[1]) - (long) (b[1] - a[1]) * (x - a[0]);
            if (c > 0) pos = true;
            if (c < 0) neg = true;
        }
        return !(pos && neg);
    }

    // --- Rivin luku (CTC) ---

    /** Rivikuva valmiina luettavaksi: normalisoitu CHW omalla leveydellään inW (vähintään REC_MIN_W). */
    private static final class Prep {
        float[] input;
        int inW, rw, lw, lh;
        boolean vertical;
        float[][] b;
    }

    /** Rivit luetaan erissä (enintään REC_BATCH riviä, samankokoiset yhdessä, täytettynä erän leveimpään kuten
     *  PaddleOCR:n rec_batch_num): vähemmän ajokertoja ja parempi rinnakkaisuus. Erän koko rajataan myös leveyden
     *  mukaan (tulos on askeleet × 18 710 merkkiä riviä kohden). REC_BATCH 1 = rivi kerrallaan, oletus: erä 6 ei
     *  nopeuttanut testipenkissä (1,23 -> 1,22 s / kuva), vei 185 Mt enemmän muistia ja täyttö muutti tuloksia (23.12.). */
    static volatile int REC_BATCH = 1;
    private static final int REC_BATCH_WIDTH = 6 * 640;

    private List<List<Word>> recognizeAll(List<Prep> preps) throws OrtException {
        List<List<Word>> out = new ArrayList<>(Collections.nCopies(preps.size(), (List<Word>) null));
        List<Integer> order = new ArrayList<>();
        for (int i = 0; i < preps.size(); i++) if (preps.get(i) != null) order.add(i);
        order.sort((a, b) -> Integer.compare(preps.get(a).inW, preps.get(b).inW));
        String inName = rec.getInputNames().iterator().next();
        int plane = REC_H;
        for (int k = 0; k < order.size(); ) {
            int n = 1, maxW = preps.get(order.get(k)).inW;
            while (k + n < order.size() && n < Math.max(1, REC_BATCH)) {
                int w2 = Math.max(maxW, preps.get(order.get(k + n)).inW);
                if (w2 * (n + 1) > REC_BATCH_WIDTH) break;
                maxW = w2;
                n++;
            }
            float[] input = new float[n * 3 * REC_H * maxW];
            for (int j = 0; j < n; j++) {
                Prep p = preps.get(order.get(j + k));
                for (int c = 0; c < 3; c++) {
                    for (int y = 0; y < REC_H; y++) {
                        System.arraycopy(p.input, (c * REC_H + y) * p.inW, input, ((j * 3 + c) * REC_H + y) * maxW, p.inW);
                    }
                }
            }
            try (OnnxTensor t = OnnxTensor.createTensor(env, FloatBuffer.wrap(input), new long[]{n, 3, plane, maxW});
                 OrtSession.Result r = rec.run(Collections.singletonMap(inName, t))) {
                OnnxTensor o = (OnnxTensor) r.get(0);
                long[] shape = o.getInfo().getShape();
                int T = (int) shape[1], C = (int) shape[2];
                FloatBuffer fb = o.getFloatBuffer();
                // Askel kerrallaan taulukkoon (bulk get): 18 710 merkin argmax nopeammin kuin get(i) jokaiselle
                float[] row = new float[C];
                for (int j = 0; j < n; j++) {
                    int[] idx = new int[T];
                    float[] conf = new float[T];
                    for (int st = 0; st < T; st++) {
                        fb.position((j * T + st) * C);
                        fb.get(row, 0, C);
                        int best = 0;
                        float bv = -Float.MAX_VALUE;
                        for (int c = 0; c < C; c++) {
                            if (row[c] > bv) {
                                bv = row[c];
                                best = c;
                            }
                        }
                        idx[st] = best;
                        conf[st] = bv;
                    }
                    out.set(order.get(j + k), decode(preps.get(order.get(j + k)), idx, conf, T, maxW));
                }
            }
            k += n;
        }
        return out;
    }

    private Prep prep(int[] img, int w, int h, float[][] b) {
        int cw = (int) Math.max(dist(b[0], b[1]), dist(b[2], b[3]));
        int ch = (int) Math.max(dist(b[0], b[3]), dist(b[1], b[2]));
        if (cw < 1 || ch < 1) return null;
        // Rivikuva (get_rotate_crop_image); pystyrivi (korkeus ≥ 1,5 × leveys) käännetään vastapäivään
        int[] crop = new int[cw * ch];
        for (int y = 0; y < ch; y++) {
            for (int x = 0; x < cw; x++) {
                double u = (double) x / cw, v = (double) y / ch;
                double sx = b[0][0] + (b[1][0] - b[0][0]) * u + (b[3][0] - b[0][0]) * v;
                double sy = b[0][1] + (b[1][1] - b[0][1]) * u + (b[3][1] - b[0][1]) * v;
                crop[y * cw + x] = sample(img, w, h, sx, sy);
            }
        }
        boolean vertical = ch >= 1.5 * cw;
        int lw = cw, lh = ch;
        if (vertical) {
            int[] r = new int[cw * ch];
            for (int i = 0; i < cw; i++) {
                for (int j = 0; j < ch; j++) r[i * ch + j] = crop[j * cw + (cw - 1 - i)];
            }
            crop = r;
            lw = ch;
            lh = cw;
        }
        double ratio = (double) lw / lh;
        Prep p = new Prep();
        p.inW = (int) (REC_H * Math.max((double) REC_MIN_W / REC_H, ratio));
        p.rw = Math.min(p.inW, (int) Math.ceil(REC_H * ratio));
        p.input = new float[3 * REC_H * p.inW];
        toChw(crop, lw, lh, 0, 0, lw, lh, p.rw, REC_H, p.input, p.inW, true);
        p.lw = lw;
        p.lh = lh;
        p.vertical = vertical;
        p.b = b;
        return p;
    }

    /** CTC-purku: idx/conf askelittain; inW = syötteen leveys (erän leveys), josta sarakkeen kohta lasketaan. */
    private List<Word> decode(Prep p, int[] idx, float[] conf, int T, int inW) {
        int lw = p.lw, rw = p.rw;
        boolean vertical = p.vertical;
        float[][] b = p.b;
        p.input = null;
        // Toistot ja tyhjät pois; merkin sarake talteen
        StringBuilder text = new StringBuilder();
        List<Integer> cols = new ArrayList<>();
        List<String> got = new ArrayList<>();
        double sum = 0;
        for (int s = 0; s < T; s++) {
            if (idx[s] == 0 || (s > 0 && idx[s] == idx[s - 1]) || idx[s] >= chars.length) continue;
            got.add(chars[idx[s]]);
            cols.add(s);
            sum += conf[s];
        }
        if (got.isEmpty() || sum / got.size() < TEXT_SCORE) return Collections.emptyList();
        // Merkin keskikohta rivikuvan pikseleinä: sarake × (syötteen leveys / askeleet) × (rivikuvan leveys / skaalattu leveys)
        int n = got.size();
        double[] cx = new double[n];
        for (int i = 0; i < n; i++) cx[i] = Math.min(lw, (cols.get(i) + 0.5) * inW / T * lw / rw);
        double step = n > 1 ? (cx[n - 1] - cx[0]) / (n - 1) : lw;
        // Rivin akselit kuvassa: lukusuunta (origo, vektori, pituus) ja poikittainen
        double ox, oy, rx, ry, rlen, px, py;
        if (!vertical) {
            ox = b[0][0];
            oy = b[0][1];
            rx = b[1][0] - b[0][0];
            ry = b[1][1] - b[0][1];
            px = b[3][0] - b[0][0];
            py = b[3][1] - b[0][1];
        } else {
            ox = b[0][0];
            oy = b[0][1];
            rx = b[3][0] - b[0][0];
            ry = b[3][1] - b[0][1];
            px = b[1][0] - b[0][0];
            py = b[1][1] - b[0][1];
        }
        rlen = Math.hypot(rx, ry);
        double across = Math.hypot(px, py), angle = Math.toDegrees(Math.atan2(ry, rx));
        List<Word> words = new ArrayList<>();
        int i = 0;
        while (i < n) {
            if (got.get(i).equals(" ")) {
                i++;
                continue;
            }
            int j = i;
            StringBuilder sb = new StringBuilder();
            while (j < n && !got.get(j).equals(" ")) sb.append(got.get(j++));
            double left = i == 0 ? Math.max(0, cx[0] - step / 2) : (cx[i - 1] + cx[i]) / 2;
            double right = j == n ? Math.min(lw, cx[n - 1] + step / 2) : (cx[j - 1] + cx[j]) / 2;
            double mid = (left + right) / 2 / lw;
            Word wd = new Word();
            wd.t = sb.toString();
            wd.cx = ox + rx * mid + px * 0.5;
            wd.cy = oy + ry * mid + py * 0.5;
            wd.w = (right - left) / lw * rlen;
            wd.h = across;
            wd.a = angle;
            words.add(wd);
            i = j;
        }
        return words;
    }

    // --- Kuvan käsittely ---

    /** Bilineaarinen skaalaus (cv2.INTER_LINEAR, pikselin keskipisteet) ja normalisointi CHW-muotoon BGR-järjestyksessä:
     *  haku (x/255 − 0,5)/0,5 kuten RapidOCR, luku samoin; leveys outW, täytetään nollilla stride-leveyteen. */
    private static void toChw(int[] src, int sw, int sh, int x0, int y0, int cw, int ch, int outW, int outH,
                              float[] dst, int stride, boolean rec) {
        int plane = outH * stride;
        for (int y = 0; y < outH; y++) {
            double fy = (y + 0.5) * ch / outH - 0.5;
            int yA = (int) Math.floor(fy);
            double wy = fy - yA;
            int ya = clamp(yA, 0, ch - 1) + y0, yb = clamp(yA + 1, 0, ch - 1) + y0;
            for (int x = 0; x < outW; x++) {
                double fx = (x + 0.5) * cw / outW - 0.5;
                int xA = (int) Math.floor(fx);
                double wx = fx - xA;
                int xa = clamp(xA, 0, cw - 1) + x0, xb = clamp(xA + 1, 0, cw - 1) + x0;
                int p00 = src[ya * sw + xa], p01 = src[ya * sw + xb], p10 = src[yb * sw + xa], p11 = src[yb * sw + xb];
                int o = y * stride + x;
                for (int c = 0; c < 3; c++) {
                    int sh2 = c == 0 ? 0 : c == 1 ? 8 : 16;  // B, G, R
                    double v = ((p00 >> sh2) & 255) * (1 - wx) * (1 - wy) + ((p01 >> sh2) & 255) * wx * (1 - wy)
                            + ((p10 >> sh2) & 255) * (1 - wx) * wy + ((p11 >> sh2) & 255) * wx * wy;
                    dst[c * plane + o] = (float) ((v / 255.0 - 0.5) / 0.5);
                }
            }
        }
    }

    private static int sample(int[] img, int w, int h, double x, double y) {
        int x0 = (int) Math.floor(x), y0 = (int) Math.floor(y);
        double fx = x - x0, fy = y - y0;
        int xa = clamp(x0, 0, w - 1), xb = clamp(x0 + 1, 0, w - 1), ya = clamp(y0, 0, h - 1), yb = clamp(y0 + 1, 0, h - 1);
        int p00 = img[ya * w + xa], p01 = img[ya * w + xb], p10 = img[yb * w + xa], p11 = img[yb * w + xb];
        int out = 0xff000000;
        for (int sh = 0; sh <= 16; sh += 8) {
            double v = ((p00 >> sh) & 255) * (1 - fx) * (1 - fy) + ((p01 >> sh) & 255) * fx * (1 - fy)
                    + ((p10 >> sh) & 255) * (1 - fx) * fy + ((p11 >> sh) & 255) * fx * fy;
            out |= clamp((int) Math.round(v), 0, 255) << sh;
        }
        return out;
    }

    private static int[] resizeArgb(int[] src, int sw, int sh, int dw, int dh) {
        int[] out = new int[dw * dh];
        for (int y = 0; y < dh; y++) {
            for (int x = 0; x < dw; x++) {
                out[y * dw + x] = sample(src, sw, sh, (x + 0.5) * sw / dw - 0.5, (y + 0.5) * sh / dh - 0.5);
            }
        }
        return out;
    }

    private static double dist(float[] a, float[] b) {
        return Math.hypot(a[0] - b[0], a[1] - b[1]);
    }

    private static int clamp(int v, int lo, int hi) {
        return v < lo ? lo : v > hi ? hi : v;
    }
}
