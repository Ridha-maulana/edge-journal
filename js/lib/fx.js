/* v5.17.26: kurs mata uang online + konversi akun.
   Sumber kurs: ExchangeRate-API (open.er-api.com, akses terbuka tanpa kunci). Hasil disimpan di HP (ej-fx) dan dipakai lagi saat offline.
   Tidak ada kurs bawaan: bila belum pernah berhasil mengambil kurs, hasil kosong, bukan angka karangan. USC = USD x 100. */
(function () {
    'use strict';
    const KEY = 'ej-fx', BAK = 'ej-fx-bak', URL = 'https://open.er-api.com/v6/latest/USD', TTL = 6 * 3600000;
    const rd = () => { try { const o = JSON.parse(localStorage.getItem(KEY) || 'null'); return o && o.rates && o.rates.IDR > 0 ? o : null; } catch (e) { return null; } };
    let st = rd(), busy = null, err = '';
    const emit = () => { try { window.dispatchEvent(new Event('ej-fx-change')); } catch (e) { } };
    /* jumlah mata uang c untuk 1 USD */
    function perUsd(c) { if (c === 'USD') return 1; if (c === 'USC') return 100; const r = st && st.rates && st.rates[c]; return r > 0 ? r : null; }
    function rate(from, to) { if (from === to) return 1; const a = perUsd(from), b = perUsd(to); return a && b ? b / a : null; }
    function refresh(force) {
        if (!force && st && Date.now() - st.t < TTL) return Promise.resolve(st);
        if (busy) return busy;
        busy = new Promise(res => {
            let to = 0; const ac = typeof AbortController === 'function' ? new AbortController() : null;
            if (ac) to = setTimeout(() => ac.abort(), 12000);
            fetch(URL, ac ? { signal: ac.signal, cache: 'no-store' } : { cache: 'no-store' }).then(r => r.json()).then(j => {
                if (!j || j.result !== 'success' || !j.rates || !(j.rates.IDR > 0)) throw new Error('bad');
                const rates = {}; (window.CURRENCIES || []).forEach(c => { if (j.rates[c.v]) rates[c.v] = j.rates[c.v]; });
                ['USD', 'EUR', 'GBP', 'IDR', 'JPY', 'AUD', 'CAD', 'CHF', 'SGD', 'MYR', 'CNY'].forEach(c => { if (!rates[c] && j.rates[c]) rates[c] = j.rates[c]; });
                st = { t: Date.now(), rates }; err = '';
                try { localStorage.setItem(KEY, JSON.stringify(st)); } catch (e) { }
            }).catch(() => { err = st ? 'Tidak ada internet. Memakai kurs terakhir.' : 'Kurs belum bisa diambil. Hubungkan internet lalu coba lagi.'; })
                .then(() => { clearTimeout(to); busy = null; emit(); res(st); });
        });
        return busy;
    }
    const info = () => ({ ok: !!st, t: st ? st.t : 0, err, busy: !!busy, fresh: !!st && Date.now() - st.t < TTL });
    function useFx() {
        const [, tk] = React.useState(0);
        React.useEffect(() => { const f = () => tk(n => n + 1); window.addEventListener('ej-fx-change', f); refresh(false); return () => window.removeEventListener('ej-fx-change', f); }, []);
        return info();
    }
    const hhmm = t => t ? new Date(t).toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' }).replace('.', ':') : '';

    /* cadangan akun sebelum konversi (2 terakhir), dipakai tombol Batalkan */
    const bakRd = () => { try { const a = JSON.parse(localStorage.getItem(BAK) || '[]'); return Array.isArray(a) ? a : []; } catch (e) { return []; } };
    function bakAdd(acc, why) {
        const a = bakRd(); a.unshift({ t: Date.now(), why, id: acc.id, acc: JSON.parse(JSON.stringify(acc)) });
        let b = a.slice(0, 2);
        while (b.length) { try { localStorage.setItem(BAK, JSON.stringify(b)); return true; } catch (e) { b = b.slice(0, b.length - 1); } }
        return false;
    }
    const bakLast = id => bakRd().find(x => x.id === id) || null;
    function bakDrop(id) { try { localStorage.setItem(BAK, JSON.stringify(bakRd().filter(x => x.id !== id))); } catch (e) { } }

    /* hitung hasil konversi tanpa mengubah apa pun. Mengembalikan patch akun.
       keep = 'new' (angka riwayat ikut mata uang baru) atau 'old' (angka riwayat disimpan juga dalam mata uang lama, tampil di jurnal) */
    function convertPatch(acc, to, keep, k) {
        const from = acc.currency || 'USD', r = k == null ? rate(from, to) : k; if (!(r > 0)) return null;
        const dec = to === 'IDR' || to === 'JPY' ? 0 : 2;
        const rnd = (v, d) => { const m = Math.pow(10, d == null ? 8 : d); return Math.round(v * m) / m; };
        const trades = (acc.trades || []).map(t => {
            const n = { ...t };
            const p = Number(t.pnl), f = Number(t.fees);
            if (keep === 'old' && t.status !== 'open' && !t.o) n.o = { c: from, pnl: isFinite(p) ? p : 0, fees: isFinite(f) ? f : 0 };
            if (isFinite(p) && t.pnl !== undefined && t.pnl !== null) n.pnl = rnd(p * r, 6);
            if (isFinite(f) && t.fees !== undefined && t.fees !== null && t.fees !== '') n.fees = rnd(f * r, 6);
            return n;
        });
        const cap = (acc.capitalHistory || []).map(c => ({ ...c, amount: rnd(Number(c.amount) * r, 6) }));
        const patch = { currency: to, balance: rnd((Number(acc.balance) || 0) * r, 6), trades, fxm: rnd((Number(acc.fxm) > 0 ? Number(acc.fxm) : 1) * r, 10) };
        if (acc.capitalHistory) patch.capitalHistory = cap;
        patch._r = r; patch._dec = dec;
        return patch;
    }
    window.FX = { rate, refresh, info, useFx, hhmm, perUsd, convertPatch, bakAdd, bakLast, bakDrop, SRC: 'ExchangeRate-API' };
})();
