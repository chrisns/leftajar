package com.leftajar.guard;

import android.app.Activity;
import android.os.Bundle;
import android.widget.LinearLayout;

/** A quiet page of ours that comes in front of an app which has been put away, so that it stops. */
public class PutAway extends Activity {
    @Override protected void onCreate(Bundle b) {
        super.onCreate(b);
        LinearLayout p = Look.page(this);
        p.addView(Look.text(this, getIntent().hasExtra("title") ? getIntent().getStringExtra("title") : "Put away", 28, true));
        p.addView(Look.text(this, getIntent().hasExtra("body") ? getIntent().getStringExtra("body") : "You can close this window and go back to Chrome.", 18, false));
        p.addView(Look.button(this, "Close", this::finishAndRemoveTask));
        setContentView(Look.whole(this, p));
    }
}
