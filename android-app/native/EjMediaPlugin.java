package com.ridha.edgejournal;

import android.content.ContentResolver;
import android.content.ContentValues;
import android.net.Uri;
import android.os.Build;
import android.provider.MediaStore;
import android.util.Base64;

import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;

import java.io.OutputStream;

/* Simpan file langsung ke HP tanpa menu Berbagi (APK 1.12.0).
   kind = "image": ke galeri, folder Pictures/Edge Journal. kind = "file": ke folder Download.
   Android 10+ memakai MediaStore, jadi tidak perlu izin penyimpanan. Android 9 ke bawah: ok=false (aplikasi lalu memakai menu Berbagi). */
@CapacitorPlugin(name = "EjMedia")
public class EjMediaPlugin extends Plugin {
    @PluginMethod
    public void save(PluginCall call) {
        JSObject r = new JSObject();
        Uri uri = null;
        ContentResolver cr = null;
        try {
            if (Build.VERSION.SDK_INT < 29) { r.put("ok", false); r.put("reason", "sdk"); call.resolve(r); return; }
            String b64 = call.getString("data", "");
            String name = call.getString("name", "");
            String mime = call.getString("mime", "application/octet-stream");
            String kind = call.getString("kind", "file");
            if (b64 == null || b64.isEmpty() || name == null || !name.matches("[A-Za-z0-9._ -]{1,100}") || mime == null || !mime.matches("[a-z]+/[A-Za-z0-9.+-]+")) {
                r.put("ok", false); r.put("reason", "arg"); call.resolve(r); return;
            }
            boolean image = "image".equals(kind);
            byte[] bytes = Base64.decode(b64, Base64.DEFAULT);
            cr = getContext().getContentResolver();
            ContentValues v = new ContentValues();
            v.put(MediaStore.MediaColumns.DISPLAY_NAME, name);
            v.put(MediaStore.MediaColumns.MIME_TYPE, mime);
            v.put(MediaStore.MediaColumns.RELATIVE_PATH, image ? "Pictures/Edge Journal" : "Download");
            v.put(MediaStore.MediaColumns.IS_PENDING, 1);
            Uri base = image ? MediaStore.Images.Media.getContentUri(MediaStore.VOLUME_EXTERNAL_PRIMARY) : MediaStore.Downloads.getContentUri(MediaStore.VOLUME_EXTERNAL_PRIMARY);
            uri = cr.insert(base, v);
            if (uri == null) { r.put("ok", false); r.put("reason", "insert"); call.resolve(r); return; }
            OutputStream os = cr.openOutputStream(uri);
            if (os == null) throw new Exception("stream");
            try { os.write(bytes); os.flush(); } finally { os.close(); }
            ContentValues done = new ContentValues();
            done.put(MediaStore.MediaColumns.IS_PENDING, 0);
            cr.update(uri, done, null, null);
            r.put("ok", true);
            r.put("where", image ? "Pictures/Edge Journal" : "Download");
            call.resolve(r);
        } catch (Throwable e) {
            try { if (uri != null && cr != null) cr.delete(uri, null, null); } catch (Throwable x) { }
            r.put("ok", false);
            r.put("reason", String.valueOf(e.getMessage()));
            call.resolve(r);
        }
    }
}
