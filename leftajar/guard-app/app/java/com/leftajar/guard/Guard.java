package com.leftajar.guard;

import android.app.ActivityOptions;
import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.Service;
import android.app.usage.UsageEvents;
import android.app.usage.UsageStatsManager;
import android.content.Context;
import android.content.Intent;
import android.content.pm.PackageManager;
import android.content.pm.ResolveInfo;
import android.content.pm.ServiceInfo;
import android.graphics.Rect;
import android.graphics.PixelFormat;
import android.hardware.display.DisplayManager;
import android.media.AudioAttributes;
import android.media.AudioFocusRequest;
import android.media.AudioManager;
import android.media.AudioPlaybackConfiguration;
import android.os.Build;
import android.os.Handler;
import android.os.HandlerThread;
import android.os.IBinder;
import android.os.Looper;
import android.os.PowerManager;
import android.os.SystemClock;
import android.util.Base64;
import android.util.Log;
import android.view.Display;
import android.view.Gravity;
import android.view.View;
import android.view.WindowManager;
import android.widget.LinearLayout;
import java.util.ArrayDeque;
import java.util.ArrayList;
import java.util.Arrays;
import java.util.HashMap;
import java.util.HashSet;
import java.util.Iterator;
import java.util.LinkedHashSet;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.TreeMap;
import org.json.JSONArray;
import org.json.JSONException;
import org.json.JSONObject;

/** Looks at what is open a few times a second, tells the extension, and covers what it may not be. */
public class Guard extends Service {
    static final int port = 8767;
    private static final String tag = "LeftajarGuard";
    private static final long every = 300, tellEvery = 20_000, listEvery = 60_000;
    /** With no word from Chrome for this long the code is shown again, or a laptop whose extension was put back could never be joined. */
    private static final long codeAfter = 600_000;
    /** Without a cover, after a press, for a child to shut a window that will not go by itself. */
    private static final long breath = 6000, betweenBreaths = 30_000;
    /** No icon of their own on some Android versions, and from each of them the guard could be stopped. */
    private static final long overlap = 3000;
    private static final Set<String> doors = new HashSet<>(Arrays.asList("com.android.settings", "com.android.vending", "com.google.android.packageinstaller", "com.android.packageinstaller"));
    private static volatile Guard running;

    static void begin(Context c) { try { c.startForegroundService(new Intent(c, Guard.class)); } catch (RuntimeException e) { Log.w(tag, "Could not start", e); } }
    /** The windows changed. Called on the main thread. */
    static void glance() { Guard g = running; if (g != null) g.leave(false); }
    static boolean up() { Guard g = running; return g != null && g.line.up(); }
    static boolean showCode(Context c) { Guard g = running; return !Keep.joined(c) || (g != null && !g.line.up() && SystemClock.elapsedRealtime() - g.heardAt > codeAfter); }

    private final Handler main = new Handler(Looper.getMainLooper());
    private final Watcher watcher = new Watcher();
    private final Allowed allowed = new Allowed();
    private HandlerThread thread;
    private Handler worker;
    private Line line;
    private UsageStatsManager use;
    private AudioManager audio;
    // Only on the worker's thread.
    private Set<String> taken = new HashSet<>();
    private long readTo, toldAt, listedAt;
    /** Seen open, and in no list of apps with an icon. */
    private final Set<String> plain = new HashSet<>();
    /** Open though they may not be, and since when. */
    private final Map<String, Long> shutSince = new HashMap<>();
    private String told = "", listed = "";
    private volatile Map<String, String> names = new TreeMap<>();
    private volatile long heardAt;
    // Only on the main thread.
    /** One for each screen, by Android's number for it: a monitor that is plugged in is a screen of its own, and a cover is only ever on one. */
    private final Map<Integer, View> covers = new TreeMap<>();
    private final List<View> banners = new ArrayList<>();
    private String covering = "";
    private AudioFocusRequest focus;
    private long breathFrom = -betweenBreaths, frontAt, leftAt = -betweenBreaths, leaveFrom, sankAt = -60_000;
    /** What to say when the settings have been left. Main thread only. */
    private Allowed.Words leaving;
    /** Who had the keyboard at the last look, and when that became a shut app. Main thread only. */
    private String focused = "";
    private long wentTo;
    private int held;
    private int sinks;
    private String sinking = "";
    private final ArrayDeque<String> toSay = new ArrayDeque<>();
    private final Set<String> said = new LinkedHashSet<>();
    private String help;

    @Override public IBinder onBind(Intent i) { return null; }
    @Override public int onStartCommand(Intent i, int f, int id) { return START_STICKY; }
    @Override public void onCreate() {
        super.onCreate();
        NotificationManager n = getSystemService(NotificationManager.class);
        n.createNotificationChannel(new NotificationChannel("guard", "Leftajar Guard", NotificationManager.IMPORTANCE_LOW));
        Notification note = new Notification.Builder(this, "guard").setContentTitle("Leftajar Guard is on").setSmallIcon(android.R.drawable.ic_lock_idle_alarm).setOngoing(true).build();
        if (Build.VERSION.SDK_INT >= 34) startForeground(1, note, ServiceInfo.FOREGROUND_SERVICE_TYPE_SPECIAL_USE); else startForeground(1, note);
        use = getSystemService(UsageStatsManager.class);
        audio = getSystemService(AudioManager.class);
        allowed.begin(Keep.joined(this), Keep.homework(this));
        readTo = System.currentTimeMillis() - 12 * 60 * 60_000L;
        heardAt = SystemClock.elapsedRealtime();
        thread = new HandlerThread("looking");
        thread.start();
        worker = new Handler(thread.getLooper());
        line = new Line(port, Keep.code(this), new Line.Hears() {
            @Override public void joined() { Keep.join(Guard.this); worker.post(() -> { told = listed = ""; look(false); }); }
            @Override public void heard(String text) { heardAt = SystemClock.elapsedRealtime(); hear(text); worker.post(() -> look(false)); }
            @Override public void lost() { Log.i(tag, "line lost"); }
        });
        line.start();
        running = this;
        worker.post(() -> look(true));
    }
    @Override public void onDestroy() {
        running = null;
        line.end();
        thread.quit();
        main.post(() -> { uncover(); hideBanner(); });
        super.onDestroy();
    }

    // ---------- What is open ----------
    private void look(boolean again) {
        try { lookOnce(); } catch (RuntimeException e) { Log.w(tag, "A look failed", e); }
        if (again) worker.postDelayed(() -> look(true), every);
    }
    private void lookOnce() {
        long now = SystemClock.elapsedRealtime();
        boolean see = May.see(this);
        if (names.isEmpty() || now - listedAt > listEvery) { names = apps(); listedAt = now; plain.clear(); }
        if (see) {
            long clock = System.currentTimeMillis();
            if (readTo > clock) { readTo = clock - overlap; watcher.back(clock); }
            UsageEvents events = use.queryEvents(readTo, System.currentTimeMillis() + 1000);
            UsageEvents.Event e = new UsageEvents.Event();
            long newest = readTo;
            // Android can log one a little after a later one, so the last seconds are read again and each event is taken once.
            Set<String> read = new HashSet<>();
            while (events != null && events.getNextEvent(e)) {
                newest = Math.max(newest, e.getTimeStamp() - overlap);
                String key = e.getTimeStamp() + " " + e.getEventType() + " " + e.getPackageName() + "/" + e.getClassName();
                read.add(key);
                if (taken.contains(key)) continue;
                watcher.event(e.getEventType(), e.getPackageName(), String.valueOf(e.getClassName()), e.getTimeStamp());
            }
            taken = read;
            readTo = newest;
        }
        Set<String> live = new LinkedHashSet<>(watcher.live()), open = new LinkedHashSet<>(watcher.open());
        // An app that was put on a moment ago is not in the list yet.
        for (String app : live) if (!names.containsKey(app) && plain.add(app)) listedAt = 0;
        if (listedAt == 0) { names = apps(); listedAt = now; }
        live.retainAll(names.keySet());
        open.retainAll(names.keySet());
        String front = watcher.front();
        boolean setUp = Keep.joined(this);
        Set<String> homework = allowed.homework();
        String sounding = null;
        // One is told: what is shut before fun, and fun before homework.
        for (String app : watcher.sounds(players(), homework, now)) if (names.containsKey(app) && (sounding == null || mayNot(app, setUp, now) != null || (homework.contains(sounding) && mayNot(sounding, setUp, now) == null))) sounding = app;
        shutSince.keySet().removeIf((app) -> !open.contains(app) || mayNot(app, setUp, now) == null);
        for (String app : open) if (mayNot(app, setUp, now) != null) shutSince.putIfAbsent(app, System.currentTimeMillis());
        String shut = null;
        for (String app : live) if (mayNot(app, setUp, now) != null && (shut == null || app.equals(front))) shut = app;
        for (String app : watcher.floating(System.currentTimeMillis())) if (names.containsKey(app) && mayNot(app, setUp, now) != null) {
            main.post(() -> sink(app));
            // On a Chromebook that is also a whole window, left behind Chrome or beside another app, and a film may play on in it. So it is covered like one in use.
            if (shut == null && chromebook() && !hides(app)) shut = app;
        }
        boolean quieten = shut != null || (sounding != null && mayNot(sounding, setUp, now) != null);
        String over = shut;
        Allowed.Words words = shut == null ? null : mayNot(shut, setUp, now);
        // One window of settings that is still in sight, also far behind the others on a Chromebook, and Android shows no cover on anything.
        Set<String> seen = watcher.floating(System.currentTimeMillis());
        seen.addAll(watcher.live());
        boolean veil = false;
        for (String app : seen) veil |= hides(app) || holds(app, "android.permission.HIDE_NON_SYSTEM_OVERLAY_WINDOWS");
        boolean veiled = veil;
        long since = shutSince.getOrDefault(over, 0L);
        main.post(() -> { if (over == null || !hides(over)) leaveFrom = 0; if (over == null) { uncover(); if (leaving != null && (SystemClock.elapsedRealtime() - leftAt > 5000 || elsewhere() || (!inside() && front(leaving)))) leaving = null; } else if (hides(over)) { uncover(); if (!leave(true) && due(over, since)) front(words); } else if (veiled) { uncover(); if (due(over, since)) front(words); } else cover(over, words); hush(quieten); });
        if (!getSystemService(PowerManager.class).isInteractive()) live.clear();
        tell(now, see, open, live, sounding);
    }
    /** null: it may be open. Before it is set up a grown-up needs the settings, and has to be able to get to them. */
    private Allowed.Words mayNot(String app, boolean setUp, long now) { return !setUp && doors.contains(app) ? null : allowed.shut(app, now); }

    private Map<String, String> apps() {
        PackageManager p = getPackageManager();
        Map<String, String> out = new TreeMap<>();
        for (ResolveInfo r : p.queryIntentActivities(new Intent(Intent.ACTION_MAIN).addCategory(Intent.CATEGORY_LAUNCHER), 0)) {
            String name = String.valueOf(r.loadLabel(p)).strip();
            out.putIfAbsent(r.activityInfo.packageName, name.isEmpty() ? r.activityInfo.packageName : name.substring(0, Math.min(100, name.length())));
        }
        for (String d : doors) out.putIfAbsent(d, d.endsWith("installer") ? "Adding and removing apps" : d.endsWith("vending") ? "Play Store" : "Settings");
        out.remove(getPackageName());
        return out;
    }
    /** Android's number for each player that is heard. Not every sound has one. */
    private Set<Integer> players() {
        Set<Integer> out = new HashSet<>();
        if (!audio.isMusicActive()) return out;
        for (AudioPlaybackConfiguration c : audio.getActivePlaybackConfigurations()) {
            int usage = c.getAudioAttributes().getUsage();
            if (usage == AudioAttributes.USAGE_MEDIA || usage == AudioAttributes.USAGE_GAME || usage == AudioAttributes.USAGE_UNKNOWN) out.add(c.hashCode());
        }
        if (out.isEmpty()) out.add(0);
        return out;
    }
    private void tell(long now, boolean see, Set<String> open, Set<String> using, String sounding) {
        if (!line.up()) return;
        try {
            JSONObject s = new JSONObject().put("kind", "state").put("version", getPackageManager().getPackageInfo(getPackageName(), 0).versionName)
                .put("sees", see).put("covers", May.cover(this)).put("pictures", Eyes.open() != null).put("open", new JSONArray(open)).put("using", new JSONArray(using)).put("sounding", sounding == null ? JSONObject.NULL : sounding);
            String text = s.toString(), list = names.toString();
            if (text.equals(told) && list.equals(listed) && now - toldAt < tellEvery) return;
            if (!list.equals(listed)) {
                JSONArray all = new JSONArray();
                for (Map.Entry<String, String> a : names.entrySet()) all.put(new JSONObject().put("app", a.getKey()).put("name", a.getValue()));
                s.put("apps", all);
            }
            line.tell(s.toString());
            told = text; listed = list; toldAt = now;
        } catch (JSONException | PackageManager.NameNotFoundException e) { throw new IllegalStateException(e); }
    }

    // ---------- What it is told ----------
    private void hear(String text) {
        try {
            JSONObject all = new JSONObject(text);
            if ("picture".equals(all.optString("kind"))) { picture(all.getString("id"), all.getString("app")); return; }
            if (!"allow".equals(all.optString("kind"))) return;
            long now = SystemClock.elapsedRealtime();
            JSONArray covers = all.getJSONArray("covers");
            Map<String, Allowed.One> out = new HashMap<>();
            JSONObject apps = all.getJSONObject("apps");
            for (Iterator<String> i = apps.keys(); i.hasNext();) {
                String app = i.next();
                JSONObject a = apps.getJSONObject(app);
                JSONObject c = a.has("cover") ? covers.getJSONObject(a.getInt("cover")) : null;
                out.put(app, new Allowed.One(now + a.getLong("ms"), a.has("stay") ? now + a.getLong("stay") : 0,
                    c == null ? null : new Allowed.Words(c.getString("title"), c.getString("body"), word(c, "opens"), word(c, "ask"))));
            }
            Set<String> before = allowed.homework();
            allowed.hear(out);
            Set<String> homework = allowed.homework();
            if (!homework.equals(before)) Keep.homework(this, homework);
            String line = word(all, "help");
            JSONArray say = all.getJSONArray("say");
            main.post(() -> { help = line; for (int i = 0; i < say.length(); i++) say(say.optJSONObject(i)); });
        } catch (JSONException e) { Log.w(tag, "A message made no sense", e); }
    }
    private static String word(JSONObject o, String name) { return o.isNull(name) ? null : o.optString(name); }

    private void picture(String id, String app) { main.post(() -> {
        Eyes eyes = Eyes.open();
        if (eyes == null || !covers.isEmpty()) { pictured(id, app, null, new int[4], 0); return; }
        eyes.picture(app, new Eyes.Seen() {
            @Override public void picture(byte[] jpeg, int[] at, int display) { pictured(id, app, jpeg, at, display); }
            @Override public void none(String why) { Log.i(tag, "no picture: " + why); pictured(id, app, null, new int[4], 0); }
        });
    }); }
    private void pictured(String id, String app, byte[] jpeg, int[] at, int display) { worker.post(() -> {
        int screen = 0;
        List<Display> all = screens();
        for (int i = 0; i < all.size(); i++) if (all.get(i).getDisplayId() == display) screen = i;
        try {
            line.tell(new JSONObject().put("kind", "picture").put("id", id).put("app", app).put("jpeg", jpeg == null ? JSONObject.NULL : Base64.encodeToString(jpeg, Base64.NO_WRAP))
                .put("at", new JSONArray(Arrays.asList(at[0], at[1], at[2], at[3]))).put("screen", screen).toString());
        } catch (JSONException e) { throw new IllegalStateException(e); }
    }); }

    // ---------- What a child sees ----------
    private WindowManager windows() { return getSystemService(WindowManager.class); }
    /** Every screen, Android's own first. */
    private List<Display> screens() {
        List<Display> out = new ArrayList<>(Arrays.asList(getSystemService(DisplayManager.class).getDisplays()));
        out.sort((a, b) -> a.getDisplayId() - b.getDisplayId());
        return out;
    }
    private void drop(View v) { try { windows().removeViewImmediate(v); } catch (RuntimeException e) { Log.w(tag, "It went with its screen", e); } }
    private void cover(String app, Allowed.Words w) {
        if (!May.cover(this)) return;
        String key = app + "\n" + w.title + "\n" + w.body + "\n" + w.opens + "\n" + help;
        if (SystemClock.elapsedRealtime() - breathFrom < breath) { take(); return; }
        boolean same = key.equals(covering);
        List<Display> screens = screens();
        // One that was unplugged, and one that was plugged in while an app is shut: looked for each time.
        covers.entrySet().removeIf((c) -> { boolean gone = screens.stream().noneMatch((s) -> s.getDisplayId() == c.getKey()); if (gone) drop(c.getValue()); return gone; });
        for (Display s : screens) {
            if (same && covers.containsKey(s.getDisplayId())) continue;
            Context on = createDisplayContext(s);
            View next = coverPage(on, app, w);
            try {
                on.getSystemService(WindowManager.class).addView(next, new WindowManager.LayoutParams(-1, -1, WindowManager.LayoutParams.TYPE_APPLICATION_OVERLAY,
                    WindowManager.LayoutParams.FLAG_LAYOUT_IN_SCREEN | WindowManager.LayoutParams.FLAG_LAYOUT_NO_LIMITS, PixelFormat.OPAQUE));
            } catch (RuntimeException e) { Log.w(tag, "Could not cover screen " + s.getDisplayId(), e); continue; }
            View old = covers.put(s.getDisplayId(), next);
            if (old != null) drop(old);
            Log.i(tag, "covered screen " + s.getDisplayId());
        }
        covering = key;
    }
    private View coverPage(Context on, String app, Allowed.Words w) {
        LinearLayout p = Look.page(on);
        p.addView(Look.text(on, w.title, 30, true));
        p.addView(Look.text(on, w.body, 19, false));
        if (w.opens != null) p.addView(Look.text(on, "It opens again at " + w.opens + ".", 19, false));
        // On a Chromebook our page does not put a window away, and no button of ours can. The shelf can, and it is never covered.
        if (chromebook()) p.addView(Look.text(on, "To do something else, press " + names.getOrDefault(app, "its picture") + " on the shelf below until its window is gone.", 19, false));
        else p.addView(Look.button(on, "Put it away", () -> putAway()));
        if (w.ask != null) p.addView(Look.button(on, w.ask.equals("time") ? "Ask for 15 more minutes" : "Ask a grown-up to open it", () -> ask(w.ask, app)));
        if (help != null) p.addView(Look.text(on, help, 16, false));
        return Look.whole(on, p);
    }
    /**
     * Android's own settings, and any app that asks to, hide every cover while they are in front. Our page comes in front of those instead,
     * as often as they come back. Parts of Android do the same with a permission of their own: the box that asks for a permission, and the sheet
     * to share something. Left open beside a shut app, they too leave it with no cover.
     */
    private boolean hides(String app) { return doors.contains(app) || holds(app, "android.permission.HIDE_OVERLAY_WINDOWS"); }
    private boolean holds(String app, String permission) { return getPackageManager().checkPermission(permission, app) == PackageManager.PERMISSION_GRANTED; }
    /**
     * On a Chromebook our page is one window beside another, and a quick child could press on in the settings as far as "Force stop". So each
     * step there is taken back at once, and our page says why when the last one has gone. Were it first, the settings would stay as they were
     * behind it. false: our page has to do it, without the accessibility permission or when going back has not helped for three seconds.
     */
    private boolean inside() { Eyes e = Eyes.open(); String app = e == null ? "" : e.active(); return names.containsKey(app) && hides(app) && mayNot(app, Keep.joined(this), SystemClock.elapsedRealtime()) != null; }
    /** In an app that may be open. */
    private boolean elsewhere() { Eyes e = Eyes.open(); String app = e == null ? "" : e.active(); return names.containsKey(app) && !hides(app) && mayNot(app, Keep.joined(this), SystemClock.elapsedRealtime()) == null; }
    private int leftWindow = -1;
    private boolean leave(boolean look) {
        Eyes eyes = Eyes.open();
        if (eyes == null) return false;
        long now = SystemClock.elapsedRealtime();
        if (look) {
            if (leaveFrom == 0) leaveFrom = now; // they have only now been opened, and may take a moment to draw
        }
        String app = eyes.active();
        Allowed.Words w = names.containsKey(app) && hides(app) ? mayNot(app, Keep.joined(this), now) : null;
        if (w != null) {
            leaving = w;
            // Android takes a press of Back in its own time. A second one for the same window lands on whatever came after it.
            int window = eyes.window();
            if (!eyes.hangs() && (window != leftWindow || now - leftAt >= 2000)) { leftWindow = window; eyes.back(); leftAt = SystemClock.elapsedRealtime(); Log.i(tag, "went back"); }
        }
        return SystemClock.elapsedRealtime() - leaveFrom < 3000;
    }
    /**
     * Our page answers each time the child goes to the shut app, and only then. Its window may stay open behind for hours, and a page that kept
     * coming back for that would keep them from Chrome and their homework. Android's log is silent when a window that stayed live comes back in
     * front on a Chromebook, so with the accessibility permission we also look who has the keyboard. Without it we cannot tell, and then the
     * settings, where the guard could be stopped, get our page for as long as they are open.
     */
    private boolean due(String app, long since) {
        Eyes eyes = Eyes.open();
        if (eyes == null && doors.contains(app) && !app.equals("com.android.vending")) return true;
        String now = eyes == null ? "" : eyes.focused();
        // Twice running: the keyboard can pass through it for an instant while another window opens.
        held = now.equals(focused) && names.containsKey(now) && mayNot(now, Keep.joined(this), SystemClock.elapsedRealtime()) != null ? held + 1 : 0;
        if (held == 1) wentTo = System.currentTimeMillis();
        focused = now;
        return Math.max(since, Math.max(wentTo, watcher.came(app))) > Math.max(watcher.came(getPackageName() + "/" + PutAway.class.getName()), watcher.came(getPackageName() + "/" + OnEach.class.getName()));
    }
    /** On every screen: Android's log does not say which one an app is on. */
    private void pages(Intent page) {
        List<Display> screens = screens();
        page.setClass(this, screens.size() > 1 ? OnEach.class : PutAway.class).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK | (screens.size() > 1 ? Intent.FLAG_ACTIVITY_MULTIPLE_TASK : Intent.FLAG_ACTIVITY_CLEAR_TASK));
        if (screens.size() > 1) PutAway.closeAll(); // or there would be one more of them each time
        for (Display s : screens) try {
            Rect all = new Rect(createDisplayContext(s).getSystemService(WindowManager.class).getMaximumWindowMetrics().getBounds());
            all.inset(4, 4);
            // Where there are windows: as good as the whole screen. Asked for all of it, a real Chromebook showed the page with nothing on it.
            ActivityOptions where = ActivityOptions.makeBasic().setLaunchBounds(all);
            if (screens.size() > 1) where.setLaunchDisplayId(s.getDisplayId());
            startActivity(page, where.toBundle());
        } catch (RuntimeException e) { Log.w(tag, "No page on screen " + s.getDisplayId(), e); }
    }
    private boolean front(Allowed.Words w) {
        long now = SystemClock.elapsedRealtime();
        if (now - frontAt < 1000 || !May.cover(this)) return false; // without that permission Android lets nobody come in front from behind
        frontAt = now;
        pages(new Intent().putExtra("title", w.title).putExtra("body", w.body));
        Log.i(tag, "in front");
        return true;
    }
    /**
     * A film in a small window floats over everything, and our cover over the whole screen would hide homework too. Android keeps only
     * one such window, so an empty one of ours takes its place and closes. Android 11 then opens the film out, and it is covered like any other. Three times for each time it floats, and then only its sound is stopped.
     */
    private void sink(String app) {
        long now = SystemClock.elapsedRealtime();
        if (now - sankAt > 60_000 || !app.equals(sinking)) { sinks = 0; sinking = app; }
        if (now - sankAt < 4000 || sinks >= 3 || !May.cover(this)) return;
        sankAt = now;
        sinks++;
        startActivity(new Intent(this, Sink.class).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_CLEAR_TASK));
        Log.i(tag, "small window");
    }
    private void take() { covers.values().forEach(this::drop); covers.clear(); covering = ""; }
    private void uncover() { if (!covers.isEmpty()) Log.i(tag, "uncovered"); take(); }
    /** A film plays on under a cover until somebody else wants the sound. Then it stops. Asked again if it starts once more. */
    private void hush(boolean wanted) {
        if (!wanted) { if (focus != null) { audio.abandonAudioFocusRequest(focus); focus = null; } return; }
        if (focus != null && !audio.isMusicActive()) return;
        if (focus != null) audio.abandonAudioFocusRequest(focus);
        focus = new AudioFocusRequest.Builder(AudioManager.AUDIOFOCUS_GAIN).setAudioAttributes(new AudioAttributes.Builder().setUsage(AudioAttributes.USAGE_MEDIA).build()).build();
        audio.requestAudioFocus(focus);
    }
    private boolean chromebook() { return getPackageManager().hasSystemFeature("org.chromium.arc") || getPackageManager().hasSystemFeature("org.chromium.arc.device_management"); }
    private void putAway() {
        // Our own page in front stops most apps. Where windows lie side by side it may not, and then there is a moment to shut the window.
        pages(new Intent());
        long now = SystemClock.elapsedRealtime();
        if (now - breathFrom > betweenBreaths) main.postDelayed(() -> { if (!covers.isEmpty()) { breathFrom = SystemClock.elapsedRealtime(); take(); show("Shut its window now. The cover comes back in a few seconds."); } }, 1200);
    }
    private void ask(String what, String app) {
        if (!line.up()) { show("Chrome does not answer. Go and ask."); return; }
        try {
            String text = new JSONObject().put("kind", "ask").put("for", what).put("app", app).toString();
            worker.post(() -> line.tell(text)); // Android stops an app that uses a line from its main thread
        } catch (JSONException e) { throw new IllegalStateException(e); }
    }
    private void say(JSONObject s) {
        if (s == null || !said.add(s.optString("id"))) return;
        if (said.size() > 300) { Iterator<String> i = said.iterator(); i.next(); i.remove(); }
        show(s.optString("text"));
    }
    private void show(String text) { toSay.add(text); if (banners.isEmpty()) nextBanner(); }
    private void nextBanner() {
        hideBanner();
        String text = toSay.poll();
        if (text == null || !May.cover(this)) return;
        for (Display s : screens()) banner(createDisplayContext(s), text);
        if (!banners.isEmpty()) { Log.i(tag, "said something"); main.postDelayed(this::nextBanner, 9000); }
    }
    private void banner(Context on, String text) {
        LinearLayout p = Look.page(on);
        p.setPadding(Look.px(on, 20), Look.px(on, 12), Look.px(on, 20), Look.px(on, 12));
        p.setBackgroundColor(Look.paper);
        p.setElevation(Look.px(on, 8));
        p.addView(Look.text(on, text, 18, true));
        WindowManager.LayoutParams w = new WindowManager.LayoutParams(-2, -2, WindowManager.LayoutParams.TYPE_APPLICATION_OVERLAY,
            WindowManager.LayoutParams.FLAG_NOT_FOCUSABLE | WindowManager.LayoutParams.FLAG_NOT_TOUCHABLE, PixelFormat.TRANSLUCENT);
        w.gravity = Gravity.TOP | Gravity.CENTER_HORIZONTAL;
        w.y = Look.px(on, 24);
        try { on.getSystemService(WindowManager.class).addView(p, w); banners.add(p); } catch (RuntimeException e) { Log.w(tag, "Could not say it", e); }
    }
    private void hideBanner() { banners.forEach(this::drop); banners.clear(); }
}
