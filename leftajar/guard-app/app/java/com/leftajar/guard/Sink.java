package com.leftajar.guard;

import android.app.Activity;
import android.app.PictureInPictureParams;
import android.os.Handler;
import android.os.Looper;

/** Nothing to see. It becomes the one small window that Android allows, which puts away the one that was there, and then it goes. */
public class Sink extends Activity {
    private boolean asked;
    @Override protected void onResume() {
        super.onResume();
        if (asked) return;
        asked = true;
        try { enterPictureInPictureMode(new PictureInPictureParams.Builder().build()); } catch (RuntimeException e) { finishAndRemoveTask(); return; }
        new Handler(Looper.getMainLooper()).postDelayed(this::finishAndRemoveTask, 900);
    }
}
