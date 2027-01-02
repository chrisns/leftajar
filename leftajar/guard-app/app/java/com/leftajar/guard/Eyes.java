package com.leftajar.guard;

import android.accessibilityservice.AccessibilityService;
import android.graphics.Bitmap;
import android.graphics.Rect;
import android.os.Build;
import android.view.Display;
import android.view.accessibility.AccessibilityEvent;
import android.view.accessibility.AccessibilityNodeInfo;
import android.view.accessibility.AccessibilityWindowInfo;
import java.io.ByteArrayOutputStream;
import java.util.ArrayList;
import java.util.List;
import java.util.Set;

/**
 * Where each app's window is, and a picture of one. Only with the accessibility permission, which a grown-up gives in Android's settings.
 * It looks at no words, and the one thing it presses is Back, to leave a screen that is shut and that Android lets nobody cover. Without it the guard covers the whole screen, as before, and there are no pictures.
 */
public class Eyes extends AccessibilityService {
    static final class Window { final String app; final Rect at; Window(String app, Rect at) { this.app = app; this.at = at; } @Override public boolean equals(Object o) { return o instanceof Window && ((Window) o).app.equals(app) && ((Window) o).at.equals(at); } @Override public int hashCode() { return app.hashCode() * 31 + at.hashCode(); } @Override public String toString() { return app + " " + at.toShortString(); } }
    /** The only apps that may be pictured: nobody can call, talk or write to anybody in them. The extension has the same list, in contract/src/apps.ts. */
    static final Set<String> may = java.util.Collections.singleton("org.videolan.vlc");
    private static final int most = 2_900_000;
    /** at: left, top, width and height of its window, in thousandths of the screen. */
    interface Seen { void picture(byte[] jpeg, int[] at); void none(String why); }
    private static volatile Eyes running;
    static Eyes open() { return running; }

    @Override protected void onServiceConnected() { running = this; }
    @Override public boolean onUnbind(android.content.Intent i) { running = null; return false; }
    @Override public void onDestroy() { running = null; super.onDestroy(); }
    @Override public void onAccessibilityEvent(AccessibilityEvent e) { Guard.glance(); }
    /** Whose window is in use, or "". */
    String active() { AccessibilityNodeInfo root = getRootInActiveWindow(); return root == null || root.getPackageName() == null ? "" : root.getPackageName().toString(); }
    /** Whose window has the keyboard, or "": then it is none of Android's, so Chrome is in use or the shelf. */
    String focused() {
        for (AccessibilityWindowInfo w : getWindows()) if (w.isFocused() && w.getType() == AccessibilityWindowInfo.TYPE_APPLICATION) {
            AccessibilityNodeInfo root = w.getRoot();
            return root == null || root.getPackageName() == null ? "" : root.getPackageName().toString();
        }
        return "";
    }
    void back() { performGlobalAction(GLOBAL_ACTION_BACK); }
    @Override public void onInterrupt() { }

    /** Front first. A window that will not say whose it is has the app "". */
    List<Window> windows() {
        List<Window> out = new ArrayList<>();
        for (AccessibilityWindowInfo w : getWindows()) {
            if (w.getType() != AccessibilityWindowInfo.TYPE_APPLICATION) continue;
            AccessibilityNodeInfo root = w.getRoot();
            Rect at = new Rect();
            w.getBoundsInScreen(at);
            if (!at.isEmpty()) out.add(new Window(root == null || root.getPackageName() == null ? "" : root.getPackageName().toString(), at));
        }
        return out;
    }
    /**
     * One app's window, and only when nothing else of Android's that is not in `may` is over it, before and after. Our own page may be: with that in the way a child could have no pictures taken. An app that can make a call is
     * never in `may`, and a window that will not say whose it is counts as one that is not.
     */
    void picture(String app, Seen seen) {
        List<Window> before = windows();
        Rect at = clear(before, app, may);
        if (at == null) { seen.none("not clear"); return; }
        takeScreenshot(Display.DEFAULT_DISPLAY, getMainExecutor(), new TakeScreenshotCallback() {
            @Override public void onFailure(int code) { seen.none("Android said " + code); }
            @Override public void onSuccess(ScreenshotResult r) {
                Bitmap all = null, copy = null;
                try {
                    if (!windows().equals(before)) { seen.none("it moved"); return; }
                    all = Bitmap.wrapHardwareBuffer(r.getHardwareBuffer(), r.getColorSpace());
                    copy = all == null ? null : all.copy(Bitmap.Config.ARGB_8888, false);
                    Rect in = new Rect(at);
                    if (copy == null || !in.intersect(0, 0, copy.getWidth(), copy.getHeight())) { seen.none("no picture"); return; }
                    Bitmap cut = Bitmap.createBitmap(copy, in.left, in.top, in.width(), in.height());
                    int w = copy.getWidth(), h = copy.getHeight();
                    for (int quality : new int[] { 60, 30 }) {
                        ByteArrayOutputStream out = new ByteArrayOutputStream();
                        cut.compress(Bitmap.CompressFormat.JPEG, quality, out);
                        if (out.size() > most) continue;
                        seen.picture(out.toByteArray(), new int[] { in.left * 1000 / w, in.top * 1000 / h, in.width() * 1000 / w, in.height() * 1000 / h });
                        return;
                    }
                    seen.none("too big");
                } finally { r.getHardwareBuffer().close(); }
            }
        });
    }
    static Rect clear(List<Window> front, String app, Set<String> may) {
        if (!may.contains(app)) return null;
        for (Window w : front) if (w.app.equals(app)) { for (Window o : front) { if (o == w) return w.at; if (!may.contains(o.app) && !o.app.equals("com.leftajar.guard") && Rect.intersects(o.at, w.at)) return null; } }
        return null;
    }
}
