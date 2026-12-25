package com.ridha.edgejournal;

import android.app.Activity;
import android.content.SharedPreferences;
import android.graphics.Color;
import android.graphics.drawable.ColorDrawable;
import android.content.Intent;
import android.os.Build;
import android.os.Bundle;
import android.view.View;
import android.view.ViewTreeObserver;
import android.os.SystemClock;
import android.view.Window;
import android.view.WindowManager;

import androidx.activity.OnBackPressedCallback;
import androidx.core.graphics.Insets;
import androidx.core.view.ViewCompat;
import androidx.core.view.WindowCompat;
import androidx.core.view.WindowInsetsCompat;
import androidx.core.view.WindowInsetsControllerCompat;

import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {
    /* true bila mode layar penuh berhasil dipasang; tinggi bilah status (px) diisi oleh pendengar inset */
    public static volatile boolean edge = false;
    public static volatile int statusTopPx = 0;
    /* APK 1.15.0: splash Android ditahan sampai halaman web memanggil EjTheme.ready() (paling lama SPLASH_MAX_MS), supaya tidak ada layar kosong di antaranya */
    public static volatile boolean splashReady = false;
    private static final long SPLASH_MAX_MS = 2500L;

    @Override
    public void onCreate(Bundle savedInstanceState) {
        registerPlugin(EjThemePlugin.class);
        registerPlugin(EjAlarmPlugin.class);
        registerPlugin(EjBiometricPlugin.class);
        registerPlugin(EjMediaPlugin.class);
        int bg = 0;
        boolean has = false;
        try {
            SharedPreferences p = getSharedPreferences("ejtheme", MODE_PRIVATE);
            if (p.contains("bg")) { bg = p.getInt("bg", 0); has = true; }
            /* Latar jendela (tampil setelah splash, sebelum halaman web siap) ikut warna tema aplikasi, bukan hitam. */
            if (has) getWindow().setBackgroundDrawable(new ColorDrawable(bg));
        } catch (Throwable e) { has = false; }
        splashReady = false;
        super.onCreate(savedInstanceState);
        try { holdSplash(); } catch (Throwable e) { }
        showOverLock(getIntent());
        try { if (getIntent() != null && getIntent().getBooleanExtra("ej_ana_go", false)) EjAlarmService.markGo(); } catch (Throwable e) { }
        try { applyRefresh(this, getSharedPreferences("ejtheme", MODE_PRIVATE).getInt("hz", 0)); } catch (Throwable e) { }
        try {
            if (has && getBridge() != null && getBridge().getWebView() != null) getBridge().getWebView().setBackgroundColor(bg);
        } catch (Throwable e) { }
        /* v5.15.9 / APK 1.7.3: sembunyikan garis scrollbar bawaan Android di sisi kanan layar (CSS tidak bisa menghilangkannya) */
        try {
            if (getBridge() != null && getBridge().getWebView() != null) {
                getBridge().getWebView().setVerticalScrollBarEnabled(false);
                getBridge().getWebView().setHorizontalScrollBarEnabled(false);
            }
        } catch (Throwable e) { }
        try {
            enableEdgeToEdge(has, bg);
        } catch (Throwable e) {
            edge = false;
        }
        installBack();
    }

    private void holdSplash() {
        final View content = findViewById(android.R.id.content);
        if (content == null) return;
        final long t0 = SystemClock.uptimeMillis();
        content.getViewTreeObserver().addOnPreDrawListener(new ViewTreeObserver.OnPreDrawListener() {
            @Override
            public boolean onPreDraw() {
                if (!splashReady && SystemClock.uptimeMillis() - t0 < SPLASH_MAX_MS) return false;
                content.getViewTreeObserver().removeOnPreDrawListener(this);
                return true;
            }
        });
    }

    /* Tombol / gestur Kembali: tanya halaman web dulu (js/lib/back.js, EJBackNative). Bila ada popup / sub-halaman / tab yang bisa ditutup, web yang menutupnya;
       bila tidak (Beranda), pengendali bawaan Capacitor jalan seperti biasa (aplikasi ditutup). */
    private void installBack() {
        try {
            getOnBackPressedDispatcher().addCallback(this, new OnBackPressedCallback(true) {
                @Override
                public void handleOnBackPressed() {
                    final OnBackPressedCallback self = this;
                    try {
                        if (getBridge() == null || getBridge().getWebView() == null) { passBack(self); return; }
                        getBridge().getWebView().evaluateJavascript(
                            "(function(){try{return !!(window.EJBackNative&&window.EJBackNative())}catch(e){return false}})()",
                            v -> { if (!"true".equals(v)) passBack(self); });
                    } catch (Throwable e) { passBack(self); }
                }
            });
        } catch (Throwable e) { }
    }

    private void passBack(OnBackPressedCallback cb) {
        cb.setEnabled(false);
        try { getOnBackPressedDispatcher().onBackPressed(); } catch (Throwable e) { finish(); }
        cb.setEnabled(true);
    }

    /* Minta laju layar (Hz) untuk jendela ini; 0 = biarkan sistem memilih. Memilih mode layar terdekat yang ukurannya sama. */
    public static void applyRefresh(Activity a, int hz) {
        try {
            WindowManager.LayoutParams lp = a.getWindow().getAttributes();
            if (hz <= 0) {
                lp.preferredRefreshRate = 0f;
                if (Build.VERSION.SDK_INT >= 23) lp.preferredDisplayModeId = 0;
            } else {
                lp.preferredRefreshRate = (float) hz;
                if (Build.VERSION.SDK_INT >= 23) {
                    android.view.Display d = a.getWindowManager().getDefaultDisplay();
                    android.view.Display.Mode cur = d.getMode();
                    int best = 0; float diff = 1000f;
                    for (android.view.Display.Mode m : d.getSupportedModes()) {
                        if (m.getPhysicalWidth() != cur.getPhysicalWidth() || m.getPhysicalHeight() != cur.getPhysicalHeight()) continue;
                        float df = Math.abs(m.getRefreshRate() - hz);
                        if (df < diff) { diff = df; best = m.getModeId(); }
                    }
                    if (best != 0) lp.preferredDisplayModeId = best;
                }
            }
            a.getWindow().setAttributes(lp);
        } catch (Throwable e) { }
    }

    @Override
    protected void onNewIntent(Intent intent) {
        super.onNewIntent(intent);
        setIntent(intent);
        showOverLock(intent);
        try { if (intent != null && intent.getBooleanExtra("ej_ana_go", false)) EjAlarmService.markGo(); } catch (Throwable e) { }
    }

    /* Dibuka oleh alarm yang berbunyi: tampil di atas layar kunci dan menyalakan layar */
    private void showOverLock(Intent it) {
        try {
            if (it == null || !it.getBooleanExtra("ej_alarm_ring", false)) return;
            if (Build.VERSION.SDK_INT >= 27) {
                setShowWhenLocked(true);
                setTurnScreenOn(true);
            } else {
                getWindow().addFlags(WindowManager.LayoutParams.FLAG_SHOW_WHEN_LOCKED | WindowManager.LayoutParams.FLAG_TURN_SCREEN_ON);
            }
            getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
        } catch (Throwable e) { }
    }

    /* Halaman web digambar sampai ke belakang bilah status (transparan), seperti launcher HP.
       Bagian bawah (tombol navigasi) dan keyboard diberi ruang lewat padding, jadi isian tidak tertutup. */
    private void enableEdgeToEdge(boolean has, int bg) {
        Window w = getWindow();
        w.setSoftInputMode(WindowManager.LayoutParams.SOFT_INPUT_ADJUST_RESIZE);
        WindowCompat.setDecorFitsSystemWindows(w, false);
        w.setStatusBarColor(Color.TRANSPARENT);
        if (has) {
            w.setNavigationBarColor(bg);
            boolean light = lum(bg) > 0.5;
            WindowInsetsControllerCompat c = WindowCompat.getInsetsController(w, w.getDecorView());
            if (c != null) {
                c.setAppearanceLightStatusBars(light);
                c.setAppearanceLightNavigationBars(light);
            }
        }
        View content = findViewById(android.R.id.content);
        if (content == null) return;
        ViewCompat.setOnApplyWindowInsetsListener(content, (v, insets) -> {
            try {
                Insets sb = insets.getInsets(WindowInsetsCompat.Type.statusBars() | WindowInsetsCompat.Type.displayCutout());
                Insets nb = insets.getInsets(WindowInsetsCompat.Type.navigationBars());
                Insets ime = insets.getInsets(WindowInsetsCompat.Type.ime());
                statusTopPx = sb.top;
                v.setPadding(nb.left, 0, nb.right, Math.max(nb.bottom, ime.bottom));
            } catch (Throwable e) { }
            return WindowInsetsCompat.CONSUMED;
        });
        ViewCompat.requestApplyInsets(content);
        edge = true;
    }

    private static double lum(int c) {
        double r = Color.red(c) / 255.0, g = Color.green(c) / 255.0, b = Color.blue(c) / 255.0;
        return 0.2126 * r + 0.7152 * g + 0.0722 * b;
    }
}
