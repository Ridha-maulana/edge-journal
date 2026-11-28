/* Gestur / tombol "Kembali" sistem (v5.13.1).
   Aplikasi tidak punya router, jadi setiap lapisan yang bisa ditutup (popup, menu, sub-halaman, tab selain Beranda) mendaftar lewat useBackLayer.
   Lapisan terbuka -> satu entri riwayat didorong; geser kembali (popstate) -> lapisan paling atas ditutup.
   Lapisan ditutup lewat tombol di layar -> entri riwayatnya dilepas. Di Beranda tanpa lapisan, tidak ada yang dicegat: HP keluar dari aplikasi seperti biasa. */
"use strict";
(function () {
    const stack = [];              /* lapisan terbuka, paling atas = terakhir */
    const ops = [];                /* antrean operasi riwayat ('push' | 'back'), dijalankan satu per satu */
    let depth = 0;                 /* jumlah entri riwayat yang kita dorong (pengaman: tidak pernah mundur melewati dasar) */
    let ignore = 0;                /* popstate buatan kita sendiri (bukan gerakan pengguna) */
    let busy = false, waiter = null, timer = 0;
    function run() {
        if (busy || !ops.length) return;
        const op = ops.shift();
        if (op === 'push') {
            try { history.pushState({ ejb: depth + 1 }, ''); depth++; } catch (e) { }
            run(); return;
        }
        let n = 1;
        while (ops[0] === 'back') { ops.shift(); n++; }
        n = Math.min(n, depth);
        if (!n) { run(); return; }
        busy = true; ignore++; depth -= n;
        waiter = () => { clearTimeout(timer); waiter = null; busy = false; run(); };
        timer = setTimeout(() => { if (waiter) { ignore = Math.max(0, ignore - 1); waiter(); } }, 600);
        try { history.go(-n); } catch (e) { ignore = Math.max(0, ignore - 1); waiter(); }
    }
    window.addEventListener('popstate', () => {
        if (ignore > 0) { ignore--; if (waiter) waiter(); return; }
        if (depth > 0) depth--;
        const L = stack.pop();
        if (L) { try { L.close(); } catch (e) { } }
    });
    /* Dipanggil oleh APK (MainActivity) saat tombol/gestur kembali ditekan: true = ada lapisan yang ditutup, false = biarkan HP menutup aplikasi */
    window.EJBackNative = function () {
        const L = stack.pop();
        if (!L) return false;
        ops.push('back'); run();
        try { L.close(); } catch (e) { }
        return true;
    };
    window.EJBack = {
        add(L) { stack.push(L); ops.push('push'); run(); },
        remove(L) { const i = stack.indexOf(L); if (i < 0) return; stack.splice(i, 1); ops.push('back'); run(); },
        get size() { return stack.length; }
    };
    /* sisa entri dari muat ulang (state tersimpan) dibersihkan supaya geser kembali pertama tidak sia-sia */
    try {
        const d = history.state && history.state.ejb | 0;
        if (d > 0) { depth = d; for (let i = 0; i < d; i++) ops.push('back'); run(); }
    } catch (e) { }
})();
/* open = true selama lapisan terbuka; onClose dipanggil saat pengguna menggeser kembali (harus menutup lapisan itu) */
function useBackLayer(open, onClose) {
    const ref = useRef(onClose); ref.current = onClose;
    useEffect(() => {
        if (!open || !window.EJBack) return;
        const L = { close: () => { if (ref.current) ref.current(); } };
        window.EJBack.add(L);
        return () => window.EJBack.remove(L);
    }, [open]);
}
