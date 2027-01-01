package com.leftajar.guard;

import java.util.HashMap;
import java.util.LinkedHashSet;
import java.util.Map;
import java.util.Set;

/**
 * What the extension has said of each app, and what that means now. All by a clock that runs in sleep and that nobody can set.
 * What it has not heard of is shut. No Android classes.
 */
final class Allowed {
    static final class Words {
        final String title, body, opens, ask;
        Words(String title, String body, String opens, String ask) { this.title = title; this.body = body; this.opens = opens; this.ask = ask; }
    }
    static final class One {
        final long until, stay; final Words after;
        One(long until, long stay, Words after) { this.until = until; this.stay = stay; this.after = after; }
    }
    static final Words unheard = new Words("Waiting for Leftajar", "Apps open again when Leftajar in Chrome answers. Open Chrome and give it a minute. If it does not help, tell a grown-up.", null, null);
    static final Words unjoined = new Words("The guard is not set up yet", "It is not your fault. A grown-up can open Leftajar Guard and join it to Chrome.", null, null);

    private Map<String, One> said = new HashMap<>();
    /** Homework apps from before a restart. A fault of ours must not shut them. */
    private Set<String> kept = new LinkedHashSet<>();
    private boolean heard, joined;

    synchronized void begin(boolean joined, Set<String> kept) { this.joined = joined; this.kept = new LinkedHashSet<>(kept); }
    /** The whole of it each time. */
    synchronized void hear(Map<String, One> all) { said = new HashMap<>(all); heard = joined = true; }
    /** null: it may be open. */
    synchronized Words shut(String app, long now) {
        if (!joined) return unjoined;
        One one = said.get(app);
        if (one == null) return !heard && kept.contains(app) ? null : unheard;
        if (now < one.until || now < one.stay) return null;
        return one.after == null ? unheard : one.after;
    }
    synchronized Set<String> homework() {
        Set<String> out = new LinkedHashSet<>();
        for (Map.Entry<String, One> e : said.entrySet()) if (e.getValue().stay > 0) out.add(e.getKey());
        return out;
    }
}
