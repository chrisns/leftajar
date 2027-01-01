package com.leftajar.guard;

import android.content.Context;
import android.content.SharedPreferences;
import java.util.HashSet;
import java.util.Set;

/** The little that outlives a restart. Nothing of what a child does is among it. */
final class Keep {
    static SharedPreferences in(Context c) { return c.getSharedPreferences("guard", Context.MODE_PRIVATE); }
    static synchronized String code(Context c) {
        String code = in(c).getString("code", null);
        if (code == null) in(c).edit().putString("code", code = Secret.code()).commit();
        return code;
    }
    static boolean joined(Context c) { return in(c).getBoolean("joined", false); }
    static void join(Context c) { in(c).edit().putBoolean("joined", true).commit(); }
    static Set<String> homework(Context c) { return new HashSet<>(in(c).getStringSet("homework", new HashSet<>())); }
    static void homework(Context c, Set<String> apps) { in(c).edit().putStringSet("homework", new HashSet<>(apps)).apply(); }
}
