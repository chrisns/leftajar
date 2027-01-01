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
    private static final class One { String app; int live, paused; long since; }
    private final Map<String, One> screens = new LinkedHashMap<>();
    private String front = "";

    synchronized void event(int type, String app, String screen, long at) {
        if (type == STARTUP || type == SHUTDOWN) { screens.clear(); return; }
        if (type != RESUMED && type != PAUSED && type != STOPPED) return;
        String id = app + "/" + screen;
        One one = screens.get(id);
        if (one == null) {
            if (type == STOPPED) return;
            one = new One();
            one.app = app;
            screens.put(id, one);
        }
        if (type == RESUMED) { one.live++; one.since = at; front = app; }
        else if (type == PAUSED) { one.live = Math.max(0, one.live - 1); one.paused++; }
        else if (one.live == 0) one.paused = 0;
        else if (one.paused > 0 && at - one.since < SWAP) one.paused--;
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
    /** The last to come to the front, also once it has gone. A sound with no app open is taken to be its. */
    synchronized String front() { return front; }
}
