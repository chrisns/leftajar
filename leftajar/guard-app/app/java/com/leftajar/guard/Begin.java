package com.leftajar.guard;

import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;

/** After a restart, and after an update of ours. */
public class Begin extends BroadcastReceiver {
    @Override public void onReceive(Context c, Intent i) { Guard.begin(c); }
}
