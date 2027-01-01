package com.leftajar.guard;

import android.content.Context;
import android.graphics.Color;
import android.graphics.Typeface;
import android.graphics.drawable.GradientDrawable;
import android.view.Gravity;
import android.view.View;
import android.widget.Button;
import android.widget.LinearLayout;
import android.widget.ScrollView;
import android.widget.TextView;

/** The few pieces that every screen of ours is made of. */
final class Look {
    static final int ink = Color.rgb(28, 38, 43), paper = Color.rgb(246, 243, 236), blue = Color.rgb(31, 78, 95);
    static int px(Context c, int dp) { return Math.round(dp * c.getResources().getDisplayMetrics().density); }
    static LinearLayout page(Context c) {
        LinearLayout in = new LinearLayout(c);
        in.setOrientation(LinearLayout.VERTICAL);
        in.setGravity(Gravity.CENTER);
        in.setPadding(px(c, 32), px(c, 32), px(c, 32), px(c, 32));
        return in;
    }
    /** So that nothing is out of reach in a small window. */
    static View whole(Context c, LinearLayout in) {
        ScrollView s = new ScrollView(c);
        s.setFillViewport(true);
        s.setBackgroundColor(paper);
        s.addView(in);
        return s;
    }
    static TextView text(Context c, String words, int size, boolean bold) {
        TextView t = new TextView(c);
        t.setText(words);
        t.setTextSize(size);
        t.setTextColor(ink);
        t.setGravity(Gravity.CENTER);
        t.setMaxWidth(px(c, 560));
        t.setPadding(0, px(c, 6), 0, px(c, 6));
        if (bold) t.setTypeface(Typeface.DEFAULT_BOLD);
        return t;
    }
    static Button button(Context c, String words, Runnable press) {
        Button b = new Button(c);
        b.setText(words);
        b.setAllCaps(false);
        b.setTextSize(18);
        b.setTextColor(Color.WHITE);
        GradientDrawable g = new GradientDrawable();
        g.setColor(blue);
        g.setCornerRadius(px(c, 10));
        b.setBackground(g);
        b.setPadding(px(c, 24), px(c, 12), px(c, 24), px(c, 12));
        LinearLayout.LayoutParams p = new LinearLayout.LayoutParams(-2, -2);
        p.topMargin = px(c, 14);
        b.setLayoutParams(p);
        b.setOnClickListener(v -> press.run());
        return b;
    }
}
