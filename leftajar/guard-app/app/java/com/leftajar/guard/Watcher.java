package com.leftajar.guard;

import java.util.LinkedHashMap;
import java.util.LinkedHashSet;
import java.util.Map;
import java.util.Set;

/**
 * Works out which apps are open from Android's log of app use. On a Chromebook several are at once.
 * No Android classes, so check/Check.java can try it on any computer.
 */
final class Watcher {
    static final int RESUMED = 1, PAUSED = 2, STOPPED = 23, SHUTDOWN = 26, STARTUP = 27;
    /** A screen that gives way to another of the same name stops this soon after that one came. */
    private static final long SWAP = 5000;
    /** Now and then Android logs one screen coming to the front twice, with no pause between. Counted twice, it would seem open for ever. */
    private static final long TWICE = 1500;
    private static final class One { String app; int live, paused; long since, pausedAt; }
    /** An app that was left stops within a second or two. One still there after this is in sight: a film in its small floating window. */
    private static final long FLOATS = 3000;
    /** Between two songs, or while a film waits for more. */
    private static final long SILENCE = 3000;
    private String sounds;
    private long soundedAt;
    private final Map<String, One> screens = new LinkedHashMap<>();
    private String front = "";
    /** When an app, or one screen of it, last came to the front. */
    private final Map<String, Long> came = new LinkedHashMap<>();

    synchronized void event(int type, String app, String screen, long at) {
        if (type == STARTUP || type == SHUTDOWN) { screens.clear(); return; }
        if (type != RESUMED && type != PAUSED && type != STOPPED) return;
        String id = app + "/" + screen;
        if (type == RESUMED) { came.merge(app, at, Math::max); came.merge(id, at, Math::max); }
        One one = screens.get(id);
        if (one == null) {
            if (type == STOPPED) return;
            one = new One();
            one.app = app;
            screens.put(id, one);
        }
        if (type == RESUMED && one.live > 0 && one.pausedAt < one.since && at - one.since < TWICE) { one.since = at; front = app; }
        else if (type == RESUMED) { one.live++; one.since = at; front = app; }
        else if (type == PAUSED) { one.live = Math.max(0, one.live - 1); one.paused++; one.pausedAt = at; }
        else if (one.live == 0) one.paused = 0;
        else if (one.paused > 0 && (at - one.since < SWAP || one.pausedAt > one.since)) one.paused--;
        // An app that is killed stops with no pause.
        else { one.live--; one.paused = 0; }
        if (one.live == 0 && one.paused == 0) screens.remove(id);
    }
    /** Live: it runs as the one in use. Another may be too. */
    synchronized Set<String> live() { return apps(false); }
    /** Live, or behind something and maybe still in sight. */
    synchronized Set<String> open() { return apps(true); }
    private Set<String> apps(boolean paused) {
        Set<String> out = new LinkedHashSet<>();
        for (One o : screens.values()) if (o.live > 0 || paused) out.add(o.app);
        return out;
    }
    /** Still in sight, though another is in use. Android has no word for it in this log. */
    synchronized Set<String> floating(long now) {
        Set<String> out = new LinkedHashSet<>();
        for (One o : screens.values()) if (o.live == 0 && now - o.pausedAt > FLOATS) out.add(o.app);
        out.removeAll(live());
        return out;
    }
    /**
     * Whose sound it is. Android does not tell us. It is the one that was in front when the sound began, and stays so until it is quiet:
     * a film that plays on with its window closed is not the homework that was opened after it.
     */
    synchronized String sound(boolean playing, long now) {
        if (!playing) { if (now - soundedAt > SILENCE) sounds = null; return null; }
        if (sounds == null) { Set<String> live = live(), open = open(); sounds = live.contains(front) || open.isEmpty() ? front : open.iterator().next(); }
        soundedAt = now;
        return sounds;
    }
    /** 0: never seen. */
    synchronized long came(String appOrScreen) { return came.getOrDefault(appOrScreen, 0L); }
    /** The last to come to the front, also once it has gone. A sound with no app open is taken to be its. */
    synchronized String front() { return front; }
}
