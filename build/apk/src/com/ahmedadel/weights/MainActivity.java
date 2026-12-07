package com.ahmedadel.weights;

import android.Manifest;
import android.app.Activity;
import android.content.ContentValues;
import android.content.Intent;
import android.content.pm.PackageInfo;
import android.content.pm.PackageManager;
import android.content.pm.Signature;
import android.app.AlertDialog;
import android.view.ViewGroup;
import android.widget.FrameLayout;
import android.graphics.Color;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.os.Environment;
import android.os.Handler;
import android.os.Looper;
import android.print.PrintAttributes;
import android.print.PrintManager;
import android.provider.MediaStore;
import android.speech.RecognitionListener;
import android.speech.RecognizerIntent;
import android.speech.SpeechRecognizer;
import android.util.Base64;
import android.view.View;
import android.view.WindowManager;
import android.webkit.*;
import android.widget.Toast;

import java.io.*;
import java.util.ArrayList;

public class MainActivity extends Activity {
    static final String HOST = "appassets.androidplatform.net";
    WebView web;
    String shim = "";
    SpeechRecognizer sr;
    Handler ui = new Handler(Looper.getMainLooper());
    ValueCallback<Uri[]> fileCb;
    PermissionRequest pendingPerm;
    boolean srWantStart = false;
    String srLang = "ar-EG"; boolean srInterim = true; int srMax = 4;

    static class SaveSlot { OutputStream os; Uri uri; File file; SaveSlot(OutputStream o, Uri u, File f) { os = o; uri = u; file = f; } }
    java.util.HashMap<String, SaveSlot> openSaves = new java.util.HashMap<String, SaveSlot>();
    int saveSeq = 0;
    byte[] cert;
    FrameLayout root;
    boolean locked = false, skipRelock = false, permAsked = false;
    long bgAt = 0;
    Runnable lockPoll;

    static final String PIN_SALT = "a154782fc53e33fb";
    static final String PIN_HASH = "26018826218a3c339e4fd8163e66cd7c7905150aa7d3ed6eed594c68d228acb9";
    int pinFails = 0;
    long pinLockUntil = 0;

    void applySecure() { getWindow().addFlags(WindowManager.LayoutParams.FLAG_SECURE); }
    void lockEngage() {
        locked = true;
        if (lockPoll != null) lockPoll.run();
    }
    void unlock() {
        locked = false;
        if (web != null) try { web.evaluateJavascript("window.__apkLock&&window.__apkLock(0)", null); } catch (Exception e) {}
        afterUnlock();
    }
    String pinCheck(String pin) {
        StringBuilder nb = new StringBuilder();
        for (int i = 0; i < pin.length(); i++) {
            char c = pin.charAt(i);
            if (c >= '\u0660' && c <= '\u0669') c = (char) ('0' + (c - '\u0660'));
            else if (c >= '\u06F0' && c <= '\u06F9') c = (char) ('0' + (c - '\u06F0'));
            nb.append(c);
        }
        pin = nb.toString();
        long now = System.currentTimeMillis();
        if (now < pinLockUntil) return "{\"ok\":false,\"wait\":" + ((pinLockUntil - now + 999) / 1000) + "}";
        boolean ok;
        try { ok = PIN_HASH.equals(Crypt.hex(java.security.MessageDigest.getInstance("SHA-256").digest((PIN_SALT + ":" + pin).getBytes("UTF-8")))); }
        catch (Exception e) { ok = false; }
        if (ok) { pinFails = 0; return "{\"ok\":true}"; }
        pinFails++;
        if (pinFails >= 5) { pinFails = 0; pinLockUntil = System.currentTimeMillis() + 30000; return "{\"ok\":false,\"wait\":30}"; }
        return "{\"ok\":false,\"wait\":0,\"left\":" + (5 - pinFails) + "}";
    }
    void afterUnlock() {
        if (permAsked) return;
        permAsked = true;
        if (Build.VERSION.SDK_INT >= 23 && checkSelfPermission(Manifest.permission.RECORD_AUDIO) != PackageManager.PERMISSION_GRANTED)
            requestPermissions(new String[]{Manifest.permission.RECORD_AUDIO}, 1);
    }
    static final String OK_FP = "a6e72493a17c5c3392cd8ed2" + "04507794266660b06eeeaabee15787e2" + "25d1f352";

    boolean verifyOrigin() {
        try {
            Signature[] sg;
            if (Build.VERSION.SDK_INT >= 28) {
                PackageInfo pi = getPackageManager().getPackageInfo(getPackageName(), PackageManager.GET_SIGNING_CERTIFICATES);
                if (pi.signingInfo == null || pi.signingInfo.hasMultipleSigners()) return false;
                sg = pi.signingInfo.getApkContentsSigners();
            } else {
                PackageInfo pi = getPackageManager().getPackageInfo(getPackageName(), PackageManager.GET_SIGNATURES);
                sg = pi.signatures;
            }
            if (sg == null || sg.length != 1) return false;
            byte[] c = sg[0].toByteArray();
            String fp = Crypt.hex(java.security.MessageDigest.getInstance("SHA-256").digest(c));
            if (!OK_FP.equals(fp)) return false;
            cert = c;
            return true;
        } catch (Exception e) { return false; }
    }

    String readAsset(String n) throws IOException {
        try {
            InputStream in0 = getAssets().open(n);
            ByteArrayOutputStream o0 = new ByteArrayOutputStream();
            byte[] b0 = new byte[8192]; int r0;
            while ((r0 = in0.read(b0)) > 0) o0.write(b0, 0, r0);
            in0.close();
            return new String(Crypt.decrypt(o0.toByteArray(), cert), "UTF-8");
        } catch (IOException e) { throw e; }
        catch (Exception e) { throw new IOException("bad asset"); }
    }

    String readAssetPlainUnused(String n) throws IOException {
        InputStream in = getAssets().open(n);
        ByteArrayOutputStream o = new ByteArrayOutputStream();
        byte[] b = new byte[8192]; int r;
        while ((r = in.read(b)) > 0) o.write(b, 0, r);
        in.close();
        return o.toString("UTF-8");
    }

    @Override protected void onCreate(Bundle s) {
        super.onCreate(s);
        if (!verifyOrigin()) {
            new AlertDialog.Builder(this)
                .setTitle("نسخة غير أصلية")
                .setMessage("النسخة دي مش النسخة الأصلية الموقّعة من المطوّر (م/ احمد عادل القبلاوي). حمّل البرنامج من المصدر الأصلي.")
                .setCancelable(false)
                .setPositiveButton("خروج", new android.content.DialogInterface.OnClickListener() {
                    public void onClick(android.content.DialogInterface d, int w) { finish(); } })
                .show();
            return;
        }
        getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
        getWindow().setStatusBarColor(Color.parseColor("#0f2a1a"));
        getWindow().setNavigationBarColor(Color.parseColor("#0f2a1a"));
        try { shim = readAsset("s.bin"); } catch (IOException e) {}
        web = new WebView(this);
        web.setBackgroundColor(Color.parseColor("#0f2a1a"));
        applySecure();
        root = new FrameLayout(this);
        root.setBackgroundColor(Color.parseColor("#0f2a1a"));
        root.addView(web, new FrameLayout.LayoutParams(ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.MATCH_PARENT));
        setContentView(root);
        WebSettings st = web.getSettings();
        st.setJavaScriptEnabled(true);
        st.setDomStorageEnabled(true);
        st.setMediaPlaybackRequiresUserGesture(false);
        st.setAllowFileAccess(false);
        st.setAllowContentAccess(false);
        st.setAllowFileAccessFromFileURLs(false);
        st.setAllowUniversalAccessFromFileURLs(false);
        st.setMixedContentMode(WebSettings.MIXED_CONTENT_NEVER_ALLOW);
        WebView.setWebContentsDebuggingEnabled(false);
        st.setSupportZoom(false);
        web.addJavascriptInterface(new Bridge(), "AndroidApp");
        web.setWebViewClient(new WebViewClient() {
            @Override public WebResourceResponse shouldInterceptRequest(WebView v, WebResourceRequest r) {
                Uri u = r.getUrl();
                if (!HOST.equals(u.getHost())) return null;
                String p = u.getPath();
                if (p == null || p.equals("/") || p.isEmpty()) p = "/index.html";
                try {
                    if (p.equals("/index.html")) {
                        String h = readAsset("a.bin");
                        int i = h.indexOf("<head>");
                        String inj = "<script>" + shim + "</script>";
                        h = i >= 0 ? h.substring(0, i + 6) + inj + h.substring(i + 6) : inj + h;
                        return new WebResourceResponse("text/html", "UTF-8", new ByteArrayInputStream(h.getBytes("UTF-8")));
                    }
                    String n = p.substring(1);
                    if (n.equals("a.bin") || n.equals("s.bin") || n.equals("shim.js") || n.equals("sw.js")) throw new IOException();
                    String mime = MimeTypeMap.getSingleton().getMimeTypeFromExtension(MimeTypeMap.getFileExtensionFromUrl(n));
                    return new WebResourceResponse(mime == null ? "application/octet-stream" : mime, null, getAssets().open(n));
                } catch (IOException e) {
                    return new WebResourceResponse("text/plain", "UTF-8", 404, "Not Found", null, new ByteArrayInputStream(new byte[0]));
                }
            }
            @Override public boolean shouldOverrideUrlLoading(WebView v, WebResourceRequest r) {
                Uri u = r.getUrl();
                if (HOST.equals(u.getHost())) return false;
                String sc = u.getScheme();
                if (sc == null || !(sc.equals("https") || sc.equals("http") || sc.equals("mailto") || sc.equals("tel"))) return true;
                try { startActivity(new Intent(Intent.ACTION_VIEW, u)); } catch (Exception e) {}
                return true;
            }
        });
        web.setWebChromeClient(new WebChromeClient() {
            @Override public void onPermissionRequest(final PermissionRequest req) {
                if (req.getOrigin() == null || !HOST.equals(req.getOrigin().getHost())) { req.deny(); return; }
                if (checkSelfPermission(Manifest.permission.RECORD_AUDIO) == PackageManager.PERMISSION_GRANTED) {
                    req.grant(req.getResources());
                } else {
                    pendingPerm = req; skipRelock = true;
                    requestPermissions(new String[]{Manifest.permission.RECORD_AUDIO}, 2);
                }
            }
            @Override public boolean onShowFileChooser(WebView w, ValueCallback<Uri[]> cb, FileChooserParams p) {
                if (fileCb != null) fileCb.onReceiveValue(null);
                fileCb = cb;
                skipRelock = true;
                try { startActivityForResult(p.createIntent(), 7); }
                catch (Exception e) { fileCb = null; return false; }
                return true;
            }
            @Override public boolean onCreateWindow(WebView v, boolean d, boolean g, android.os.Message m) { return false; }
        });
        lockPoll = new Runnable() { public void run() {
            if (!locked || web == null) return;
            try { web.evaluateJavascript("window.__apkLock&&window.__apkLock(1)", null); } catch (Exception e) {}
            ui.postDelayed(this, 500);
        }};
        web.loadUrl("https://" + HOST + "/index.html");
        lockEngage();
    }

    @Override protected void onActivityResult(int rq, int rs, Intent d) {
        if (rq == 7 && fileCb != null) {
            fileCb.onReceiveValue(WebChromeClient.FileChooserParams.parseResult(rs, d));
            fileCb = null;
        }
    }

    @Override public void onRequestPermissionsResult(int rq, String[] p, int[] r) {
        boolean ok = r.length > 0 && r[0] == PackageManager.PERMISSION_GRANTED;
        if (pendingPerm != null) {
            if (ok) pendingPerm.grant(pendingPerm.getResources()); else pendingPerm.deny();
            pendingPerm = null;
        }
        if (rq == 3 && srWantStart) { srWantStart = false; if (ok) doStartSr(); else js("__srEvt('error','not-allowed')", "__srEvt('end','')"); }
    }

    @Override public void onBackPressed() {
        if (locked) { finish(); return; }
        if (web == null) { finish(); return; }
        web.evaluateJavascript("(function(){try{return window.__apkBack?String(!!window.__apkBack()):'';}catch(e){return '';}})()",
            new ValueCallback<String>() { public void onReceiveValue(String v) {
                if (v == null || !v.contains("true")) finish();
            }});
    }

    @Override protected void onStop() { super.onStop(); if (!locked) bgAt = System.currentTimeMillis(); }
    @Override protected void onStart() {
        super.onStart();
        if (web != null && !locked && !skipRelock && bgAt > 0 && System.currentTimeMillis() - bgAt > 60000) lockEngage();
        skipRelock = false;
    }
    @Override protected void onPause() { super.onPause(); if (web != null) web.onPause(); }
    @Override protected void onResume() { super.onResume(); if (web != null) web.onResume(); }
    @Override protected void onDestroy() { if (sr != null) { sr.destroy(); sr = null; } super.onDestroy(); }

    void js(String... calls) { for (String c : calls) web.evaluateJavascript("window." + c, null); }
    static String esc(String s) { return s.replace("\\", "\\\\").replace("'", "\\'").replace("\n", " ").replace("\r", " "); }

    void doStartSr() {
        if (sr != null) { sr.destroy(); sr = null; }
        if (!SpeechRecognizer.isRecognitionAvailable(this)) { js("__srEvt('error','service-not-allowed')", "__srEvt('end','')"); return; }
        sr = SpeechRecognizer.createSpeechRecognizer(this);
        sr.setRecognitionListener(new RecognitionListener() {
            boolean gotErr = false;
            public void onReadyForSpeech(Bundle b) { js("__srEvt('start','')", "__srEvt('audiostart','')"); }
            public void onBeginningOfSpeech() { js("__srEvt('speechstart','')"); }
            public void onRmsChanged(float f) {}
            public void onBufferReceived(byte[] b) {}
            public void onEndOfSpeech() {}
            public void onError(int e) {
                String m;
                switch (e) {
                    case SpeechRecognizer.ERROR_NETWORK: case SpeechRecognizer.ERROR_NETWORK_TIMEOUT: m = "network"; break;
                    case SpeechRecognizer.ERROR_AUDIO: m = "audio-capture"; break;
                    case SpeechRecognizer.ERROR_INSUFFICIENT_PERMISSIONS: m = "not-allowed"; break;
                    case SpeechRecognizer.ERROR_NO_MATCH: case SpeechRecognizer.ERROR_SPEECH_TIMEOUT: m = "no-speech"; break;
                    case SpeechRecognizer.ERROR_RECOGNIZER_BUSY: m = "aborted"; break;
                    default: m = "aborted";
                }
                js("__srEvt('error','" + m + "')", "__srEvt('end','')");
            }
            void emit(Bundle b, boolean fin) {
                ArrayList<String> l = b.getStringArrayList(SpeechRecognizer.RESULTS_RECOGNITION);
                if (l == null || l.isEmpty()) return;
                StringBuilder sb = new StringBuilder("[");
                sb.append("\"").append(jq(l.get(0))).append("\",").append(fin ? "true" : "false");
                if (fin) for (int i = 1; i < l.size() && i < 4; i++) sb.append(",\"").append(jq(l.get(i))).append("\"");
                sb.append("]");
                web.evaluateJavascript("window.__srEvt('result','" + esc(sb.toString()) + "')", null);
            }
            public void onPartialResults(Bundle b) { emit(b, false); }
            public void onResults(Bundle b) { emit(b, true); js("__srEvt('end','')"); }
            public void onEvent(int t, Bundle b) {}
        });
        Intent i = new Intent(RecognizerIntent.ACTION_RECOGNIZE_SPEECH);
        i.putExtra(RecognizerIntent.EXTRA_LANGUAGE_MODEL, RecognizerIntent.LANGUAGE_MODEL_FREE_FORM);
        i.putExtra(RecognizerIntent.EXTRA_LANGUAGE, srLang);
        i.putExtra(RecognizerIntent.EXTRA_PARTIAL_RESULTS, srInterim);
        i.putExtra(RecognizerIntent.EXTRA_MAX_RESULTS, srMax);
        i.putExtra(RecognizerIntent.EXTRA_CALLING_PACKAGE, getPackageName());
        sr.startListening(i);
    }
    static String jq(String s) { return s.replace("\\", "\\\\").replace("\"", "\\\"").replace("\n", " "); }

    class Bridge {
        @JavascriptInterface public void srStart(final String lang, final boolean interim, final int max) {
            ui.post(new Runnable() { public void run() {
                srLang = lang; srInterim = interim; srMax = max;
                if (checkSelfPermission(Manifest.permission.RECORD_AUDIO) != PackageManager.PERMISSION_GRANTED) {
                    srWantStart = true; requestPermissions(new String[]{Manifest.permission.RECORD_AUDIO}, 3);
                } else doStartSr();
            }});
        }
        @JavascriptInterface public void share(final String title, final String text) {
            ui.post(new Runnable() { public void run() {
                try {
                    Intent i = new Intent(Intent.ACTION_SEND);
                    i.setType("text/plain");
                    i.putExtra(Intent.EXTRA_SUBJECT, title);
                    i.putExtra(Intent.EXTRA_TEXT, text);
                    skipRelock = true;
                    startActivity(Intent.createChooser(i, title));
                } catch (Exception e) {}
            }});
        }
        @JavascriptInterface public void openExternal(final String url) {
            ui.post(new Runnable() { public void run() {
                try {
                    Uri u = Uri.parse(url);
                    String sc = u.getScheme();
                    if (sc != null && (sc.equals("https") || sc.equals("http")))
                        { skipRelock = true; startActivity(new Intent(Intent.ACTION_VIEW, u)); }
                } catch (Exception e) {}
            }});
        }
        @JavascriptInterface public boolean isLocked() { return locked; }
        @JavascriptInterface public String pinTry(final String pin) {
            final String r = pinCheck(pin == null ? "" : pin);
            if (r.contains("\"ok\":true")) ui.post(new Runnable() { public void run() { unlock(); } });
            return r;
        }
        @JavascriptInterface public void srStop() { ui.post(new Runnable() { public void run() { if (sr != null) sr.stopListening(); }}); }
        @JavascriptInterface public void srCancel() { ui.post(new Runnable() { public void run() { if (sr != null) { sr.cancel(); } }}); }
        @JavascriptInterface public void print() {
            ui.post(new Runnable() { public void run() {
                try {
                    skipRelock = true;
                    PrintManager pm = (PrintManager) getSystemService(PRINT_SERVICE);
                    String name = "تقرير-الأوزان";
                    PrintAttributes pa = new PrintAttributes.Builder()
                        .setMediaSize(PrintAttributes.MediaSize.ISO_A4)
                        .setMinMargins(PrintAttributes.Margins.NO_MARGINS).build();
                    pm.print(name, web.createPrintDocumentAdapter(name), pa);
                } catch (Exception e) { Toast.makeText(MainActivity.this, "تعذرت الطباعة", Toast.LENGTH_LONG).show(); }
            }});
        }
        @JavascriptInterface public String saveBegin(final String name, final String mime) {
            try {
                String safe = name.replaceAll("[\\\\/:*?\"<>|]", "_");
                OutputStream os = null;
                Uri uri = null;
                File file = null;
                if (Build.VERSION.SDK_INT >= 29) {
                    ContentValues cv = new ContentValues();
                    cv.put(MediaStore.Downloads.DISPLAY_NAME, safe);
                    cv.put(MediaStore.Downloads.MIME_TYPE, mime);
                    cv.put(MediaStore.Downloads.RELATIVE_PATH, Environment.DIRECTORY_DOWNLOADS);
                    uri = getContentResolver().insert(MediaStore.Downloads.EXTERNAL_CONTENT_URI, cv);
                    if (uri == null) return "";
                    os = getContentResolver().openOutputStream(uri);
                } else {
                    File d = Environment.getExternalStoragePublicDirectory(Environment.DIRECTORY_DOWNLOADS);
                    d.mkdirs();
                    file = new File(d, safe);
                    os = new FileOutputStream(file);
                }
                if (os == null) return "";
                SaveSlot slot = new SaveSlot(os, uri, file);
                String id;
                synchronized (openSaves) { id = "f" + (++saveSeq); openSaves.put(id, slot); }
                return id;
            } catch (Exception e) { return ""; }
        }
        @JavascriptInterface public boolean saveChunk(String id, String b64) {
            SaveSlot slot;
            synchronized (openSaves) { slot = openSaves.get(id); }
            if (slot == null) return false;
            try { slot.os.write(Base64.decode(b64, Base64.NO_WRAP)); return true; } catch (Exception e) { return false; }
        }
        @JavascriptInterface public void saveEnd(final String id, final String name) {
            SaveSlot slot;
            synchronized (openSaves) { slot = openSaves.remove(id); }
            boolean ok = false;
            if (slot != null) { try { slot.os.close(); ok = true; } catch (Exception e) {} }
            final boolean fok = ok;
            ui.post(new Runnable() { public void run() {
                Toast.makeText(MainActivity.this, fok ? ("اتحفظ في التنزيلات: " + name) : "تعذر حفظ الملف", Toast.LENGTH_LONG).show();
            }});
        }
        @JavascriptInterface public void saveAbort(final String id) {
            SaveSlot slot;
            synchronized (openSaves) { slot = openSaves.remove(id); }
            if (slot == null) return;
            try { slot.os.close(); } catch (Exception e) {}
            try {
                if (slot.uri != null) getContentResolver().delete(slot.uri, null, null);
                else if (slot.file != null) slot.file.delete();
            } catch (Exception e) {}
        }
        @JavascriptInterface public void saveFile(final String name, final String mime, final String b64) {
            ui.post(new Runnable() { public void run() {
                try {
                    byte[] data = Base64.decode(b64, Base64.DEFAULT);
                    String safe = name.replaceAll("[\\\\/:*?\"<>|]", "_");
                    OutputStream os; Uri uri = null;
                    if (Build.VERSION.SDK_INT >= 29) {
                        ContentValues cv = new ContentValues();
                        cv.put(MediaStore.Downloads.DISPLAY_NAME, safe);
                        cv.put(MediaStore.Downloads.MIME_TYPE, mime);
                        cv.put(MediaStore.Downloads.RELATIVE_PATH, Environment.DIRECTORY_DOWNLOADS);
                        uri = getContentResolver().insert(MediaStore.Downloads.EXTERNAL_CONTENT_URI, cv);
                        os = getContentResolver().openOutputStream(uri);
                    } else {
                        File d = Environment.getExternalStoragePublicDirectory(Environment.DIRECTORY_DOWNLOADS);
                        d.mkdirs();
                        os = new FileOutputStream(new File(d, safe));
                    }
                    os.write(data); os.close();
                    Toast.makeText(MainActivity.this, "اتحفظ في التنزيلات: " + safe, Toast.LENGTH_LONG).show();
                } catch (Exception e) {
                    Toast.makeText(MainActivity.this, "تعذر حفظ الملف", Toast.LENGTH_LONG).show();
                }
            }});
        }
    }
}
