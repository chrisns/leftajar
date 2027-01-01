package com.leftajar.guard;

import android.app.AppOpsManager;
import android.content.Context;
import android.os.Process;
import android.provider.Settings;

/** The two permissions that only a person can give, in Android's own settings. */
final class May {
    static boolean see(Context c) { return c.getSystemService(AppOpsManager.class).unsafeCheckOpNoThrow(AppOpsManager.OPSTR_GET_USAGE_STATS, Process.myUid(), c.getPackageName()) == AppOpsManager.MODE_ALLOWED; }
    static boolean cover(Context c) { return Settings.canDrawOverlays(c); }
}
