package com.example.target;

import android.app.Activity;
import android.media.AudioAttributes;
import android.media.AudioFocusRequest;
import android.media.AudioFormat;
import android.media.AudioManager;
import android.media.AudioTrack;
import android.os.Bundle;
import android.widget.TextView;

/** A pretend game for the checks. With "sound" it plays a tone, and like a good player stops when somebody else takes the sound. */
public class Target extends Activity {
    private AudioTrack tone;
    @Override protected void onCreate(Bundle b) {
        super.onCreate(b);
        TextView t = new TextView(this);
        t.setText("PRETEND " + getPackageName());
        t.setTextSize(40);
        setContentView(t);
        if (getIntent().hasExtra("small")) t.post(() -> enterPictureInPictureMode(new android.app.PictureInPictureParams.Builder().build()));
        if (getIntent().hasExtra("asks")) requestPermissions(new String[] { "android.permission.CAMERA" }, 1);
        if (getIntent().hasExtra("shares")) startActivity(android.content.Intent.createChooser(new android.content.Intent(android.content.Intent.ACTION_SEND).setType("text/plain").putExtra("android.intent.extra.TEXT", "Hello"), "Share"));
        if (getPackageName().endsWith("shy") && android.os.Build.VERSION.SDK_INT >= 31) getWindow().setHideOverlayWindows(true);
        if (!getIntent().hasExtra("sound")) return;
        short[] wave = new short[44100];
        for (int i = 0; i < wave.length; i++) wave[i] = (short) (3000 * Math.sin(i * 440 * 2 * Math.PI / 44100));
        AudioAttributes media = new AudioAttributes.Builder().setUsage(AudioAttributes.USAGE_MEDIA).build();
        tone = new AudioTrack(media, new AudioFormat.Builder().setSampleRate(44100).setEncoding(AudioFormat.ENCODING_PCM_16BIT).setChannelMask(AudioFormat.CHANNEL_OUT_MONO).build(), wave.length * 2, AudioTrack.MODE_STATIC, AudioManager.AUDIO_SESSION_ID_GENERATE);
        tone.write(wave, 0, wave.length);
        tone.setLoopPoints(0, wave.length, -1);
        getSystemService(AudioManager.class).requestAudioFocus(new AudioFocusRequest.Builder(AudioManager.AUDIOFOCUS_GAIN).setAudioAttributes(media).setOnAudioFocusChangeListener(c -> { if (c < 0) tone.pause(); }).build());
        tone.play();
    }
    @Override protected void onDestroy() { super.onDestroy(); if (tone != null) tone.release(); }
}
