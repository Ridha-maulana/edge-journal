package com.ridha.edgejournal;

import android.content.Context;
import android.content.pm.PackageManager;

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
     face=false: hanya biometrik kuat (sidik jari); face=true: boleh biometrik lemah juga (kunci wajah biasa) */
@CapacitorPlugin(name = "EjBiometric")
public class EjBiometricPlugin extends Plugin {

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
        } catch (Throwable e) {
            r.put("fp", false);
            r.put("face", false);
            r.put("any", false);
        }
        call.resolve(r);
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
