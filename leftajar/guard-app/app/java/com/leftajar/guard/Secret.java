package com.leftajar.guard;

import java.nio.charset.StandardCharsets;
import java.security.GeneralSecurityException;
import java.security.MessageDigest;
import java.security.SecureRandom;
import javax.crypto.Mac;
import javax.crypto.spec.SecretKeySpec;

/** The code that a grown-up types into Chrome once, and the signature that every message carries. No Android classes. */
final class Secret {
    private static final String letters = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
    private static final SecureRandom random = new SecureRandom();
    /** 80 bits, in letters and numbers that do not look alike. */
    static String code() { StringBuilder s = new StringBuilder(); for (int i = 0; i < 16; i++) s.append(letters.charAt(random.nextInt(32))); return s.toString(); }
    static String nonce() { byte[] b = new byte[16]; random.nextBytes(b); return hex(b); }
    static String sign(String key, String text) {
        try {
            Mac mac = Mac.getInstance("HmacSHA256");
            mac.init(new SecretKeySpec(key.getBytes(StandardCharsets.UTF_8), "HmacSHA256"));
            return hex(mac.doFinal(text.getBytes(StandardCharsets.UTF_8)));
        } catch (GeneralSecurityException e) { throw new IllegalStateException(e); }
    }
    static boolean same(String a, String b) { return MessageDigest.isEqual(a.getBytes(StandardCharsets.UTF_8), b.getBytes(StandardCharsets.UTF_8)); }
    static String hex(byte[] all) { StringBuilder s = new StringBuilder(); for (byte b : all) s.append(Character.forDigit(b >> 4 & 15, 16)).append(Character.forDigit(b & 15, 16)); return s.toString(); }
}
