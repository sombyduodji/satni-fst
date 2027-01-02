// Copyright (C) 2027 Juha Somby <satni@somby.fi>
// Lisenssi: GNU GPL, versio 3 (LICENSE) ja lisälupa Google ML Kitille. Ks. CREDITS.md.
package fi.somby.satnifst;

import android.app.Activity;
import android.content.Intent;
import android.os.Bundle;

/**
 * Ottaa vastaan jaetut https-linkit (suodattimet koontiversion manifestissa) ja antaa ne heti MainActivitylle. Oma
 * aktiviteetti eikä alias: käyttäjä voi kytkeä tämän pois (MainActivity.setOpenLinks), ja Android sulkee silloin tehtävän,
 * jonka avasi pois kytketty komponentti. Aliaksella linkistä avattu sovellus sulkeutui kesken ensikäynnistyksen (1.1.2027).
 */
public class LinkActivity extends Activity {
    @Override
    protected void onCreate(Bundle state) {
        super.onCreate(state);
        Intent in = getIntent();
        if (in != null && in.getData() != null && "https".equals(in.getData().getScheme())) {
            startActivity(new Intent(Intent.ACTION_VIEW, in.getData(), this, MainActivity.class).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK));
        }
        finish();
    }
}
