package com.leftajar.guard;

import java.util.Arrays;
import java.util.HashMap;
import java.util.HashSet;
import java.util.Map;
import java.util.Set;

/** Tried on this computer at every build: what is open, what is shut, and the signature. The line is tried against the real extension in test/. */
final class Check {
    private static int done;
    private static void is(Object found, Object wanted, String what) { done++; if (!wanted.equals(found)) throw new AssertionError(what + ": " + found + " and not " + wanted); }
    private static Set<String> set(String... s) { return new HashSet<>(Arrays.asList(s)); }

    public static void main(String[] args) {
        int R = Watcher.RESUMED, P = Watcher.PAUSED, S = Watcher.STOPPED;
        Watcher w = new Watcher();
        w.event(R, "game", "A", 0);
        is(w.live(), set("game"), "opened");
        w.event(P, "game", "A", 10_000); w.event(R, "book", "B", 10_001);
        is(w.live(), set("book"), "another in front"); is(w.open(), set("game", "book"), "the first may still be in sight");
        w.event(S, "game", "A", 10_500);
        is(w.open(), set("book"), "gone"); is(w.front(), "book", "front");
        w.event(R, "game", "A", 20_000);
        is(w.live(), set("game", "book"), "two at once on a Chromebook");
        w.event(S, "game", "A", 40_000);
        is(w.open(), set("book"), "killed, with no pause");
        w = new Watcher();
        w.event(R, "game", "A", 0); w.event(P, "game", "A", 9000); w.event(R, "game", "A", 9010); w.event(S, "game", "A", 9500);
        is(w.live(), set("game"), "one screen gave way to another of its name");
        w.event(P, "game", "A", 20_000); w.event(R, "game", "A", 30_000); w.event(S, "game", "A", 60_000);
        is(w.open(), set(), "left, come back to, and killed");
        w.event(R, "game", "A", 70_000); w.event(Watcher.STARTUP, "android", "", 80_000);
        is(w.open(), set(), "after a restart");
        w.event(S, "game", "A", 90_000); w.event(7, "game", "A", 90_000);
        is(w.open(), set(), "what never opened");

        Allowed a = new Allowed();
        a.begin(false, set());
        is(a.shut("game", 0), Allowed.unjoined, "not joined: shut");
        a.begin(true, set("sums"));
        is(a.shut("sums", 0) == null, true, "homework after a restart"); is(a.shut("game", 0), Allowed.unheard, "fun after a restart");
        Allowed.Words used = new Allowed.Words("Used up", "", null, "time");
        Map<String, Allowed.One> said = new HashMap<>();
        said.put("game", new Allowed.One(1000, 0, used)); said.put("sums", new Allowed.One(1000, 9000, null)); said.put("draw", new Allowed.One(1000, 0, null));
        a.hear(said);
        is(a.shut("game", 999) == null, true, "to the second"); is(a.shut("game", 1000), used, "and no longer");
        is(a.shut("draw", 1000), Allowed.unheard, "nothing more heard"); is(a.shut("sums", 8999) == null, true, "homework goes on"); is(a.shut("sums", 9000), Allowed.unheard, "until the night");
        is(a.shut("new", 0), Allowed.unheard, "one it has not heard of"); is(a.homework(), set("sums"), "homework");

        // RFC 4231, test case 2.
        is(Secret.sign("Jefe", "what do ya want for nothing?"), "5bdcc146bf60754e6a042426089575c75a003f089d2739839dec58b964ec3843", "signature");
        is(Secret.code().matches("[A-HJ-NP-Z2-9]{16}"), true, "code"); is(Secret.nonce().matches("[0-9a-f]{32}"), true, "nonce");
        System.out.println(done + " checks of the guard's own parts passed");
    }
}
