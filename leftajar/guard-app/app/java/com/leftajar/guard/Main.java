package com.leftajar.guard;

import android.app.Activity;
import android.content.Intent;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.os.Handler;
import android.os.Looper;
import android.provider.Settings;
import android.widget.LinearLayout;

/** For a grown-up setting it up, and for a child who wants to know what it is. It hides nothing but the code, once that has been used. */
public class Main extends Activity {
    private final Handler soon = new Handler(Looper.getMainLooper());
    private String drawn = "";

    @Override protected void onResume() {
        super.onResume();
        Guard.begin(this);
        draw.run();
    }
    @Override protected void onPause() { super.onPause(); soon.removeCallbacks(draw); }
    @Override protected void onCreate(Bundle b) {
        super.onCreate(b);
        if (Build.VERSION.SDK_INT >= 33 && b == null) requestPermissions(new String[] { "android.permission.POST_NOTIFICATIONS" }, 1);
    }
    private final Runnable draw = new Runnable() { @Override public void run() { show(); soon.postDelayed(this, 1000); } };

    private void show() {
        boolean see = May.see(this), cover = May.cover(this), up = Guard.up(), code = Guard.showCode(this);
        String now = see + " " + cover + " " + up + " " + code + " " + (Eyes.open() != null);
        if (now.equals(drawn)) return;
        drawn = now;
        LinearLayout p = Look.page(this);
        p.addView(Look.text(this, "Leftajar Guard", 30, true));
        p.addView(Look.text(this, "It sees which Android app is open, and covers one when its time is up. It reads no words in an app. If a grown-up turns pictures on, it takes them of VLC only, once a minute, and you can see each one under My pictures.", 17, false));
        if (!see) {
            p.addView(Look.text(this, "1. Let it see which app is open. Find Leftajar Guard in the list and turn it on.", 18, true));
            p.addView(Look.button(this, "Open that setting", () -> open(new Intent(Settings.ACTION_USAGE_ACCESS_SETTINGS))));
        } else if (!cover) {
            p.addView(Look.text(this, "2. Let it cover an app. Turn on \"Allow display over other apps\".", 18, true));
            p.addView(Look.button(this, "Open that setting", () -> open(new Intent(Settings.ACTION_MANAGE_OVERLAY_PERMISSION, Uri.parse("package:" + getPackageName())))));
        } else if (up) p.addView(Look.text(this, "Working. It is joined to Leftajar in Chrome.", 20, true));
        else if (!code) p.addView(Look.text(this, "Waiting for Leftajar in Chrome. Open Chrome and give it a minute.", 20, true));
        if (see && cover && code) {
            p.addView(Look.text(this, "Join it to Chrome. Open the Leftajar set-up page there, and type this code under \"Android apps\".", 18, true));
            p.addView(Look.text(this, Keep.code(this).replaceAll("(.{4})(?=.)", "$1-"), 34, true));
        }
        if (see && cover) {
            p.addView(Look.text(this, Eyes.open() != null ? "Pictures of VLC are on." : "Pictures of VLC are off. To turn them on, find Leftajar Guard under \"Downloaded apps\".", 16, false));
            if (Eyes.open() == null) p.addView(Look.button(this, "Open that setting", () -> open(new Intent(Settings.ACTION_ACCESSIBILITY_SETTINGS))));
        }
        setContentView(Look.whole(this, p));
    }
    private void open(Intent i) { try { startActivity(i); } catch (RuntimeException e) { startActivity(new Intent(Settings.ACTION_SETTINGS)); } }
}
