package fi.somby.satnifst;

import android.app.Activity;
import android.content.Context;
import android.content.Intent;
import android.os.Build;
import android.os.Bundle;
import android.view.Gravity;
import android.view.View;
import android.widget.Button;
import android.widget.LinearLayout;
import android.widget.ScrollView;
import android.widget.TextView;

import java.io.File;
import java.io.FileOutputStream;
import java.io.IOException;

/**
 * Tallennustila on aivan täynnä, ja omista tiedoista ei ole vielä kopiota (ensimmäinen käynnistys päivityksen jälkeen):
 * WebView loisi localStoragen tyhjänä uudelleen, ja omat listat, suosikit ja asetukset katoaisivat (B170-145).
 * Uusi asennus taas kaatuisi, koska WebView ei saa tehtyä kansiotaan. Pyydetään tilaa ennen kuin WebView avataan. Kun kopio on kerran tehty, tätä näkymää ei tarvita.
 */
public class FullActivity extends Activity {
    static final String COPY = "omat-tiedot.json";
    private static final int NEED = 1 << 20;

    static boolean dataAtRisk(Context c) {
        if (new File(c.getNoBackupFilesDir(), COPY).exists()) return false;
        File dir = c.getNoBackupFilesDir();
        if (dir.getUsableSpace() >= NEED) return false;
        // Luku voi olla väärä: varmistetaan kirjoittamalla, ettei sovellus jää turhaan kiinni
        File f = new File(dir, "tila.tmp");
        try (FileOutputStream out = new FileOutputStream(f)) {
            out.write(new byte[NEED]);
            out.getFD().sync();
            return false;
        } catch (IOException e) {
            return true;
        } finally {
            f.delete();
        }
    }

    @Override
    protected void onCreate(Bundle state) {
        super.onCreate(state);
        String l = getResources().getConfiguration().getLocales().get(0).getLanguage();
        String[] t = "fi".equals(l)
                ? new String[]{"Tallennustila on täynnä", "Vapauta tilaa laitteesta ennen kuin avaat sovelluksen. Muuten omat listat, suosikit ja asetukset voivat kadota.", "Yritä uudelleen"}
                : "nb".equals(l) || "no".equals(l) || "nn".equals(l)
                ? new String[]{"Lagringsplassen er full", "Frigjør plass på enheten før du åpner appen. Ellers kan egne lister, favoritter og innstillinger gå tapt.", "Prøv igjen"}
                : new String[]{"Storage is full", "Free up space on your device before you open the app. Otherwise your own lists, favourites and settings may be lost.", "Try again"};
        int p = Math.round(24 * getResources().getDisplayMetrics().density);
        LinearLayout box = new LinearLayout(this);
        box.setOrientation(LinearLayout.VERTICAL);
        box.setGravity(Gravity.CENTER);
        box.setPadding(p, p, p, p);
        TextView title = new TextView(this), text = new TextView(this);
        title.setText(t[0]);
        title.setTextSize(22);
        title.setGravity(Gravity.CENTER);
        if (Build.VERSION.SDK_INT >= 28) title.setAccessibilityHeading(true);
        text.setText(t[1]);
        text.setTextSize(17);
        text.setGravity(Gravity.CENTER);
        text.setPadding(0, p / 2, 0, p);
        Button again = new Button(this);
        again.setText(t[2]);
        again.setAllCaps(false);
        again.setOnClickListener((View v) -> {
            if (dataAtRisk(this)) return;
            startActivity(new Intent(this, MainActivity.class));
            finish();
        });
        box.addView(title);
        box.addView(text);
        box.addView(again, new LinearLayout.LayoutParams(LinearLayout.LayoutParams.WRAP_CONTENT, LinearLayout.LayoutParams.WRAP_CONTENT));
        ScrollView scroll = new ScrollView(this);
        scroll.setFillViewport(true);
        scroll.setFitsSystemWindows(true);
        scroll.addView(box);
        setContentView(scroll);
    }
}
