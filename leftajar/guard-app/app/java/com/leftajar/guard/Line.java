package com.leftajar.guard;

import java.io.BufferedInputStream;
import java.io.ByteArrayOutputStream;
import java.io.DataInputStream;
import java.io.IOException;
import java.io.InputStream;
import java.io.OutputStream;
import java.net.ServerSocket;
import java.net.Socket;
import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.util.Base64;
import java.util.Map;
import java.util.TreeMap;
import java.util.concurrent.Semaphore;

/**
 * The guard's end of the line: a WebSocket server, because that is what Chrome can speak. Anybody on the laptop, and perhaps on the home
 * network, can reach it. So nothing is said or believed without the code, and no message works twice. No Android classes.
 */
final class Line extends Thread {
    interface Hears { void joined(); void heard(String text); void lost(); }
    private static final int most = 300_000;
    private final int port; private final String code; private final Hears hears;
    /** Strangers can hold no more than these, and none for long. */
    private final Semaphore room = new Semaphore(8);
    private volatile ServerSocket door;
    private volatile boolean ended;
    private volatile Caller caller;

    Line(int port, String code, Hears hears) { super("line"); setDaemon(true); this.port = port; this.code = code; this.hears = hears; }

    @Override public void run() {
        while (!ended) try (ServerSocket s = new ServerSocket(port, 8)) {
            door = s;
            while (!ended) {
                Socket c = s.accept();
                if (!room.tryAcquire()) { c.close(); continue; }
                Thread t = new Thread(() -> { try { new Caller(c).serve(); } finally { room.release(); } }, "caller");
                t.setDaemon(true);
                t.start();
            }
        } catch (IOException e) { if (!ended) try { sleep(1000); } catch (InterruptedException i) { return; } }
    }
    void end() { ended = true; close(door); Caller c = caller; if (c != null) c.close(); }
    boolean up() { return caller != null; }
    /** Does nothing if nobody is there. They hear the whole of it when they come. */
    void tell(String text) { Caller c = caller; if (c != null) c.tell(text); }

    private final class Caller {
        private final Socket socket;
        private OutputStream out;
        private String session;
        private long in, sent;
        Caller(Socket socket) { this.socket = socket; }

        void serve() {
            try {
                socket.setSoTimeout(8000);
                socket.setTcpNoDelay(true);
                DataInputStream from = new DataInputStream(new BufferedInputStream(socket.getInputStream()));
                out = socket.getOutputStream();
                if (!open(from)) return;
                String ours = Secret.nonce();
                frame(1, ("{\"guard\":\"" + ours + "\"}").getBytes(StandardCharsets.UTF_8));
                String first = read(from);
                java.util.regex.Matcher m = java.util.regex.Pattern.compile("\\{\"extension\":\"([0-9a-f]{32})\"\\}").matcher(first == null ? "" : first);
                if (!m.matches()) return;
                session = Secret.sign(code, "leftajar-guard-1 " + ours + " " + m.group(1));
                // They cannot tell that we know the code until we say something. This says nothing else.
                tell("{\"kind\":\"hello\"}");
                // The extension speaks at every look, and is a stranger until it has.
                for (String text; (text = read(from)) != null;) {
                    if (text.length() < 64 || !Secret.same(text.substring(0, 64), Secret.sign(session, "extension " + in + " " + text.substring(64)))) return;
                    in++;
                    if (caller != this) {
                        Caller before = caller;
                        caller = this;
                        socket.setSoTimeout(100_000);
                        if (before != null) before.close();
                        hears.joined();
                    }
                    hears.heard(text.substring(64));
                }
            } catch (IOException | RuntimeException e) { /* gone, or no friend of ours */ }
            finally { close(); if (caller == this) { caller = null; hears.lost(); } }
        }
        void close() { Line.close(socket); }

        private boolean open(DataInputStream from) throws IOException {
            String first = line(from);
            Map<String, String> heads = new TreeMap<>(String.CASE_INSENSITIVE_ORDER);
            for (int i = 0; ; i++) {
                String l = line(from);
                if (l.isEmpty()) break;
                if (i > 60) return false;
                int at = l.indexOf(':');
                if (at > 0) heads.put(l.substring(0, at).trim(), l.substring(at + 1).trim());
            }
            String key = heads.get("Sec-WebSocket-Key");
            // A page on the web cannot say that it is an extension. Which extension is not asked: its id differs between the shop and a copy of one's own.
            if (!first.startsWith("GET ") || key == null || !heads.getOrDefault("Origin", "").startsWith("chrome-extension://")) {
                out.write("HTTP/1.1 403 No\r\nContent-Length: 0\r\nConnection: close\r\n\r\n".getBytes(StandardCharsets.US_ASCII));
                return false;
            }
            try {
                String answer = Base64.getEncoder().encodeToString(MessageDigest.getInstance("SHA-1").digest((key + "258EAFA5-E914-47DA-95CA-C5AB0DC85B11").getBytes(StandardCharsets.US_ASCII)));
                out.write(("HTTP/1.1 101 Yes\r\nUpgrade: websocket\r\nConnection: Upgrade\r\nSec-WebSocket-Accept: " + answer + "\r\n\r\n").getBytes(StandardCharsets.US_ASCII));
            } catch (java.security.NoSuchAlgorithmException e) { throw new IOException(e); }
            return true;
        }
        private synchronized void tell(String text) {
            try { frame(1, (Secret.sign(session, "guard " + sent++ + " " + text) + text).getBytes(StandardCharsets.UTF_8)); } catch (IOException e) { close(); }
        }
        private synchronized void frame(int kind, byte[] body) throws IOException {
            ByteArrayOutputStream b = new ByteArrayOutputStream(body.length + 10);
            b.write(128 | kind);
            if (body.length < 126) b.write(body.length);
            else if (body.length < 65536) { b.write(126); b.write(body.length >> 8); b.write(body.length); }
            else { b.write(127); for (int i = 7; i >= 0; i--) b.write((int) ((long) body.length >> 8 * i)); }
            b.write(body);
            out.write(b.toByteArray());
            out.flush();
        }
        /** The next whole message, or null when they hang up. */
        private String read(DataInputStream from) throws IOException {
            ByteArrayOutputStream whole = new ByteArrayOutputStream();
            while (true) {
                int first = from.read();
                if (first < 0) return null;
                int second = from.readUnsignedByte(), kind = first & 15;
                long length = second & 127;
                if (length == 126) length = from.readUnsignedShort(); else if (length == 127) length = from.readLong();
                if ((second & 128) == 0 || length < 0 || length + whole.size() > most) throw new IOException("Not a message");
                byte[] mask = new byte[4], body = new byte[(int) length];
                from.readFully(mask);
                from.readFully(body);
                for (int i = 0; i < body.length; i++) body[i] ^= mask[i & 3];
                if (kind == 8) return null;
                if (kind == 9) { frame(10, body); continue; }
                if (kind == 10) continue;
                whole.write(body);
                if ((first & 128) != 0) return new String(whole.toByteArray(), StandardCharsets.UTF_8);
            }
        }
    }
    private static String line(InputStream in) throws IOException {
        StringBuilder s = new StringBuilder();
        for (int c; (c = in.read()) != '\n';) { if (c < 0 || s.length() > 4000) throw new IOException("Not a request"); if (c != '\r') s.append((char) c); }
        return s.toString();
    }
    private static void close(java.io.Closeable c) { try { if (c != null) c.close(); } catch (IOException ignored) { } }
}
