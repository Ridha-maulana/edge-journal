package com.ridha.edgejournal;

import android.content.Context;
import android.content.pm.PackageManager;
import android.hardware.fingerprint.FingerprintManager;
import android.os.CancellationSignal;

import androidx.biometric.BiometricManager;
import androidx.biometric.BiometricPrompt;
import androidx.core.content.ContextCompat;
import androidx.fragment.app.FragmentActivity;

import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;

/* Sidik jari / wajah untuk Kunci aplikasi (v5.16.2, APK 1.8.0).
   Aplikasi tidak menyimpan atau membaca data biometrik: jendela bawaan Android yang mencocokkan, aplikasi hanya menerima "berhasil" atau "tidak".
   status()        : { fp, face, any } apa yang tersedia dan sudah terdaftar di HP
   authenticate({face,title,subtitle,cancel}) : { ok, reason } reason = cancel | lockout | unavailable | error
     face=false: hanya biometrik kuat (sidik jari); face=true: boleh biometrik lemah juga (kunci wajah biasa)

   APK 1.13.0: listen() / stopListen() mendengarkan sensor sidik jari TANPA kartu, langsung di halaman PIN.
   Lingkaran sensor dan animasinya digambar sistem HP. listen() selesai dengan { ok, reason } (reason = cancel | timeout |
   lockout | unavailable | error); jari yang tidak cocok dikirim sebagai event "fpFail" dan sensor tetap mendengarkan. */
@CapacitorPlugin(name = "EjBiometric")
public class EjBiometricPlugin extends Plugin {

    private CancellationSignal signal;   // sensor yang sedang didengarkan (selalu diubah di thread UI)
    private PluginCall waiting;

    @PluginMethod
    public void status(PluginCall call) {
        JSObject r = new JSObject();
        try {
            Context c = getContext();
            PackageManager pm = c.getPackageManager();
            BiometricManager bm = BiometricManager.from(c);
            boolean weak = bm.canAuthenticate(BiometricManager.Authenticators.BIOMETRIC_WEAK) == BiometricManager.BIOMETRIC_SUCCESS;
            boolean strong = bm.canAuthenticate(BiometricManager.Authenticators.BIOMETRIC_STRONG) == BiometricManager.BIOMETRIC_SUCCESS;
            boolean hasFp = pm.hasSystemFeature("android.hardware.fingerprint");
            boolean hasFace = pm.hasSystemFeature("android.hardware.biometrics.face");
            r.put("fp", hasFp && strong);
            r.put("face", hasFace && weak);
            r.put("any", weak);
            r.put("inline", true);
        } catch (Throwable e) {
            r.put("fp", false);
            r.put("face", false);
            r.put("any", false);
        }
        call.resolve(r);
    }

    @SuppressWarnings("deprecation")
    @PluginMethod
    public void listen(final PluginCall call) {
        if (getActivity() == null) { done(call, false, "error"); return; }
        getActivity().runOnUiThread(new Runnable() {
            @Override
            public void run() {
                stopNow();
                try {
                    FingerprintManager fm = (FingerprintManager) getContext().getSystemService(Context.FINGERPRINT_SERVICE);
                    if (fm == null || !fm.isHardwareDetected() || !fm.hasEnrolledFingerprints()) { done(call, false, "unavailable"); return; }
                    final CancellationSignal mine = new CancellationSignal();
                    signal = mine;
                    waiting = call;
                    fm.authenticate(null, mine, 0, new FingerprintManager.AuthenticationCallback() {
                        @Override
                        public void onAuthenticationSucceeded(FingerprintManager.AuthenticationResult result) {
                            finish(mine, true, "");
                        }

                        @Override
                        public void onAuthenticationError(int code, CharSequence msg) {
                            String why = "error";
                            if (code == FingerprintManager.FINGERPRINT_ERROR_LOCKOUT || code == FingerprintManager.FINGERPRINT_ERROR_LOCKOUT_PERMANENT) why = "lockout";
                            else if (code == FingerprintManager.FINGERPRINT_ERROR_CANCELED || code == FingerprintManager.FINGERPRINT_ERROR_USER_CANCELED) why = "cancel";
                            else if (code == FingerprintManager.FINGERPRINT_ERROR_TIMEOUT) why = "timeout";
                            finish(mine, false, why);
                        }

                        @Override
                        public void onAuthenticationFailed() {
                            if (signal == mine) notifyListeners("fpFail", new JSObject());
                        }
                    }, null);
                } catch (Throwable e) {
                    signal = null;
                    waiting = null;
                    done(call, false, "error");
                }
            }
        });
    }

    @PluginMethod
    public void stopListen(final PluginCall call) {
        if (getActivity() == null) { call.resolve(); return; }
        getActivity().runOnUiThread(new Runnable() {
            @Override
            public void run() {
                stopNow();
                call.resolve();
            }
        });
    }

    /* selesaikan listen() sekali saja; panggilan dari pendengaran lama diabaikan */
    private void finish(CancellationSignal mine, boolean ok, String reason) {
        if (signal != mine) return;
        PluginCall call = waiting;
        signal = null;
        waiting = null;
        if (call != null) done(call, ok, reason);
    }

    private void stopNow() {
        CancellationSignal old = signal;
        if (old == null) return;
        finish(old, false, "cancel");
        old.cancel();
    }

    @Override
    protected void handleOnPause() {
        super.handleOnPause();
        stopNow();
    }

    @PluginMethod
    public void authenticate(final PluginCall call) {
        final boolean face = Boolean.TRUE.equals(call.getBoolean("face", false));
        final String title = call.getString("title", "Buka Edge Journal");
        final String sub = call.getString("subtitle", "");
        final String cancel = call.getString("cancel", "Pakai kunci aplikasi");
        if (getActivity() == null || !(getActivity() instanceof FragmentActivity)) { done(call, false, "error"); return; }
        final FragmentActivity a = (FragmentActivity) getActivity();
        a.runOnUiThread(new Runnable() {
            @Override
            public void run() {
                stopNow();
                try {
                    final int allowed = face ? BiometricManager.Authenticators.BIOMETRIC_WEAK : BiometricManager.Authenticators.BIOMETRIC_STRONG;
                    if (BiometricManager.from(a).canAuthenticate(allowed) != BiometricManager.BIOMETRIC_SUCCESS) { done(call, false, "unavailable"); return; }
                    BiometricPrompt.PromptInfo.Builder b = new BiometricPrompt.PromptInfo.Builder()
                        .setTitle(title)
                        .setNegativeButtonText(cancel)
                        .setAllowedAuthenticators(allowed);
                    if (sub != null && sub.length() > 0) b.setSubtitle(sub);
                    BiometricPrompt p = new BiometricPrompt(a, ContextCompat.getMainExecutor(a), new BiometricPrompt.AuthenticationCallback() {
                        @Override
                        public void onAuthenticationSucceeded(BiometricPrompt.AuthenticationResult result) {
                            done(call, true, "");
                        }

                        @Override
                        public void onAuthenticationError(int code, CharSequence msg) {
                            String why = "error";
                            if (code == BiometricPrompt.ERROR_NEGATIVE_BUTTON || code == BiometricPrompt.ERROR_USER_CANCELED || code == BiometricPrompt.ERROR_CANCELED) why = "cancel";
                            else if (code == BiometricPrompt.ERROR_LOCKOUT || code == BiometricPrompt.ERROR_LOCKOUT_PERMANENT) why = "lockout";
                            done(call, false, why);
                        }
                    });
                    p.authenticate(b.build());
                } catch (Throwable e) {
                    done(call, false, "error");
                }
            }
        });
    }

    private synchronized void done(PluginCall call, boolean ok, String reason) {
        JSObject r = new JSObject();
        r.put("ok", ok);
        r.put("reason", reason);
        call.resolve(r);
    }
}
