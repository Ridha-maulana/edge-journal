/* Pengaturan halaman Tools ikut tersimpan online (v5.17.2).
   Yang ikut: semua tampilan aplikasi (kunci ej3-*, kecuali email login), pengaturan Analisa entry (ej-ana-cfg), hasil analisa asli terakhir (ej-ana-real, v5.17.8) dan status Menunggu upload (ej-ana-pu, v5.17.36), lot standar (ej-lot-std, v5.17.19) dan zona waktu MT5 (edge-mt5-tz).
   Disimpan di data jurnal (edge-journal-v3, field "prefs") sehingga ikut sinkron ke akun online seperti alarm, kode dan metode.
   Yang tetap di HP ini: PIN dan biometrik (ej-pin-v1), pilihan nada dari HP (ej-alarm-tones-v1), status analisa berjalan dan hasil Mode uji (ej-ana-st).
   Cara kerja: setiap tulis ke kunci di atas dibaca lewat pembungkus setItem, 0,8 detik kemudian disalin ke field prefs. Saat data baru datang dari akun online, kunci ditulis ulang ke HP ini; bila tampilan ikut berubah, aplikasi dimuat ulang sekali. */
(function () {
    'use strict';
    const STORE = 'edge-journal-v3', RL = 'ej-prefs-rl';
    const want = k => typeof k === 'string' && ((k.indexOf('ej3-') === 0 && k !== 'ej3-login-email') || k === 'ej-ana-cfg' || k === 'ej-ana-real' || k === 'ej-ana-pu' || k === 'ej-ana-log' || k === 'ej-lot-std' || k === 'edge-mt5-tz');
    const KR = 'ej-ana-real', KL = 'ej-lot-std', KP = 'ej-ana-pu';
    const newerPu = (a, b) => { try { const x = JSON.parse(a), y = JSON.parse(b); if (!y) return true; if (!x) return false; return x.id === y.id ? (!!x.gone && !y.gone) || (x.ub || []).length > (y.ub || []).length : (x.t || 0) > (y.t || 0); } catch (e) { return true; } };
    /* lot standar (v5.17.19): gabung riwayat HP dan online, tidak ada yang hilang */
    /* v5.17.26: ikut menggabung standar per akun (a: { idAkun: [{t,lot,sl,tp}] }) */
    const mergeLot = (a, b) => { try { const m = {}, ac = {}; [a, b].forEach(x => { const o = x ? JSON.parse(x) : null; ((o && o.v) || []).forEach(e => { if (e && e.t > 0 && e.lot > 0) m[e.t] = e.lot; }); const A = (o && o.a) || {}; Object.keys(A).forEach(id => { const q = ac[id] = ac[id] || {}; (Array.isArray(A[id]) ? A[id] : []).forEach(e => { if (e && e.t > 0 && e.lot > 0) q[e.t] = { t: e.t, lot: e.lot, sl: e.sl > 0 ? e.sl : null, tp: e.tp > 0 ? e.tp : null }; }); }); }); const out = { v: Object.keys(m).map(Number).sort((x, y) => x - y).map(t => ({ t, lot: m[t] })), a: {} }; Object.keys(ac).forEach(id => { out.a[id] = Object.keys(ac[id]).map(Number).sort((x, y) => x - y).map(t => ac[id][t]); }); return JSON.stringify(out); } catch (e) { return a || b; } };
    /* catatan harian analisa (v5.18.5): gabung HP dan online, per tanggal dan sesi yang lebih baru menang */
    const KG = 'ej-ana-log';
    const mergeLog = (a, b) => { try { const out = {}; [a, b].forEach(x => { const o = x ? JSON.parse(x) : {}; Object.keys(o || {}).sort().forEach(d => { const q = out[d] = out[d] || {}; Object.keys(o[d] || {}).forEach(k => { if (!q[k] || (o[d][k].u || 0) > (q[k].u || 0)) q[k] = o[d][k]; }); }); }); const s = {}; Object.keys(out).sort().forEach(d => { s[d] = {}; Object.keys(out[d]).sort().forEach(k => { s[d][k] = out[d][k]; }); }); return JSON.stringify(s); } catch (e) { return a || b; } };
    /* hasil analisa asli: data online hanya menimpa bila lebih baru dari yang di HP (id sama: yang sudah dipakai menang). Tidak pernah dihapus hanya karena belum ada di akun online. */
    const newerAna = (a, b) => { try { const x = JSON.parse(a), y = JSON.parse(b); if (!y) return true; if (!x) return false; return x.id === y.id ? !!x.used && !y.used : (x.t || 0) > (y.t || 0); } catch (e) { return true; } };
    const ls = window.localStorage; if (!ls) return;
    const P = Storage.prototype, rawSet = P.setItem, rawRem = P.removeItem;
    let timer = 0;
    function collect() { const o = {}; try { for (let i = 0; i < ls.length; i++) { const n = ls.key(i); if (want(n)) o[n] = ls.getItem(n); } } catch (e) { } return o; }
    const same = (a, b) => { const ka = Object.keys(a || {}).sort(), kb = Object.keys(b || {}).sort(); return ka.length === kb.length && ka.every((k, i) => k === kb[i] && a[k] === b[k]); };
    function readStore() { try { const o = JSON.parse(ls.getItem(STORE) || 'null'); return o && Array.isArray(o.accounts) ? o : null; } catch (e) { return null; } }
    function mirror() {
        timer = 0;
        try {
            const o = readStore(); if (!o) return;
            const k = collect(); if (o.prefs && same(o.prefs.k, k)) return;
            o.prefs = { v: 1, k }; rawSet.call(ls, STORE, JSON.stringify(o));
            if (typeof markLocalChanged === 'function') markLocalChanged();
        } catch (e) { }
    }
    const later = () => { if (timer) clearTimeout(timer); timer = setTimeout(mirror, 800); };
    P.setItem = function (k, v) { rawSet.call(this, k, v); if (this === ls && want(k)) later(); };
    P.removeItem = function (k) { rawRem.call(this, k); if (this === ls && want(k)) later(); };
    /* data dari akun online: tulis ke HP ini */
    function apply() {
        try {
            const o = readStore(); if (!o) return;
            if (!o.prefs || !o.prefs.k || typeof o.prefs.k !== 'object') { later(); return; }
            const loc = collect(), cl = o.prefs.k; if (same(loc, cl)) return;
            let look = false;
            Object.keys(cl).forEach(k => { if (want(k) && typeof cl[k] === 'string' && loc[k] !== cl[k]) { if (k === KG) { const mg = mergeLog(cl[k], loc[k]); if (mg !== loc[k]) rawSet.call(ls, k, mg); if (mg !== cl[k]) later(); return; } if (k === KL) { const mg = mergeLot(cl[k], loc[k]); if (mg !== loc[k]) rawSet.call(ls, k, mg); if (mg !== cl[k]) later(); return; } if (k === KR && loc[k] && !newerAna(cl[k], loc[k])) { later(); return; } if (k === KP && loc[k] && !newerPu(cl[k], loc[k])) { later(); return; } rawSet.call(ls, k, cl[k]); if (k.indexOf('ej3-') === 0) look = true; } });
            Object.keys(loc).forEach(k => { if (!(k in cl)) { if (k === KR || k === KL || k === KP || k === KG) { later(); return; } rawRem.call(ls, k); if (k.indexOf('ej3-') === 0) look = true; } });
            try { window.dispatchEvent(new Event('ej-prefs-applied')); } catch (e) { }
            if (look) {
                let t = 0; try { t = +sessionStorage.getItem(RL) || 0; } catch (e) { }
                if (Date.now() - t > 15000) { try { sessionStorage.setItem(RL, String(Date.now())); } catch (e) { } location.reload(); }
            }
        } catch (e) { }
    }
    window.addEventListener('ej-state-applied', apply);
    window.ejPrefsMirror = mirror;
    setTimeout(apply, 600);
})();
