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

    private static Set<Integer> ids(Integer... i) { return new HashSet<>(Arrays.asList(i)); }

    public static void main(String[] args) {
        Set<String> none = set();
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
        // As Android 13 logged it, in milliseconds made up within the seconds it gave.
        w = new Watcher();
        w.event(R, "settings", "Home", 55_100); w.event(R, "settings", "Network", 55_400); w.event(R, "settings", "Home", 55_700);
        w.event(P, "settings", "Home", 56_000); w.event(P, "settings", "Network", 56_100); w.event(R, "settings", "Home", 56_500);
        w.event(S, "settings", "Network", 57_100); w.event(P, "settings", "Home", 57_500); w.event(S, "settings", "Home", 58_000);
        is(w.open(), set(), "logged twice, closed once");
        w.event(R, "film", "A", 60_000); w.event(R, "film", "A", 70_000); w.event(P, "film", "A", 80_000); w.event(S, "film", "A", 80_500);
        is(w.live(), set("film"), "two windows of one app, and one is shut");

        w = new Watcher();
        w.event(R, "film", "A", 0);
        is(w.sounds(ids(1), none, 1000), set("film"), "whose sound");
        w.event(P, "film", "A", 2000); w.event(R, "book", "B", 2001);
        is(w.floating(4000), set(), "only just left"); is(w.floating(6000), set("film"), "a small window over a book");
        w.event(S, "film", "A", 7000);
        is(w.floating(20_000), set(), "gone"); is(w.sounds(ids(1), set("book"), 20_000), set("film"), "a film that plays on is not the book");
        is(w.sounds(ids(1, 2), set("book"), 20_500), set("film", "book"), "and the book has a sound of its own beside it");
        is(w.sounds(ids(), set("book"), 21_000), set(), "quiet"); is(w.sounds(ids(3), set("book"), 22_000), set("film"), "the next film, with its window shut");
        w.sounds(ids(), set("book"), 26_000); is(w.sounds(ids(4), set("book"), 27_000), set("book"), "a sound of the book's own");
        w.event(P, "book", "B", 27_500); w.event(R, "film", "A", 27_501);
        is(w.sounds(ids(5), set("book"), 28_000), set("film"), "a film that takes over from the book at once");
        w.back(10_000); w.event(R, "book", "C", 10_500);
        is(w.came("book") > w.came("film"), true, "the clock was put back");

        // On a Chromebook: the film's window is left open, our page is opened and shut, and then Chrome is used. Nothing of Android's is in use, and the film is still in sight.
        w = new Watcher();
        w.event(R, "film", "A", 0); w.event(P, "film", "A", 30_000); w.event(R, "guard", "Main", 30_050); w.event(P, "guard", "Main", 35_000); w.event(S, "guard", "Main", 35_400);
        is(w.live(), set(), "nothing in use"); is(w.floating(36_000), set("film"), "left open behind Chrome");
        w.event(R, "film", "A", 50_000); w.event(P, "film", "A", 51_000); w.event(S, "film", "A", 51_500);
        is(w.open(), set(), "put away with the shelf");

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
