package com.leftajar.guard;

import android.app.Activity;
import android.os.Bundle;
import android.widget.LinearLayout;
import java.util.ArrayList;
import java.util.HashSet;
import java.util.Set;

/** A quiet page of ours that comes in front of an app which has been put away, so that it stops. */
public class PutAway extends Activity {
    /** With two screens there is one on each. Main thread only. */
    private static final Set<PutAway> up = new HashSet<>();
    static void closeAll() { for (PutAway p : new ArrayList<>(up)) p.finishAndRemoveTask(); }
    @Override protected void onDestroy() { up.remove(this); super.onDestroy(); }
    @Override protected void onCreate(Bundle b) {
        super.onCreate(b);
        up.add(this);
        LinearLayout p = Look.page(this);
        p.addView(Look.text(this, getIntent().hasExtra("title") ? getIntent().getStringExtra("title") : "Put away", 28, true));
        p.addView(Look.text(this, getIntent().hasExtra("body") ? getIntent().getStringExtra("body") : "You can close this window and go back to Chrome.", 18, false));
        p.addView(Look.button(this, "Close", PutAway::closeAll));
        setContentView(Look.whole(this, p));
    }
}
