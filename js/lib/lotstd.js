/* v5.17.19: lot standar. Default 0.01. Boleh diganti hanya tanggal 1-5 (WIB). Tidak diganti = ikut bulan lalu.
   v5.17.26: standar per akun: lot, SL (pips) dan TP (pips). SL/TP kosong = belum ada standar, tidak dihitung pelanggaran.
   Bentuk simpanan ej-lot-std: { v: [{t,lot}] riwayat lama untuk semua akun, a: { idAkun: [{t,lot,sl,tp}] } } */
(function () {
    const KEY = 'ej-lot-std', DEF = 0.01, WIB = 7 * 3600000;
    let ACC = null;
    const rd = () => { try { const o = JSON.parse(localStorage.getItem(KEY) || 'null'); return o && Array.isArray(o.v) ? { v: o.v, a: o.a && typeof o.a === 'object' ? o.a : {} } : { v: [], a: {} }; } catch (e) { return { v: [], a: {} }; } };
    const wr = o => { try { localStorage.setItem(KEY, JSON.stringify(o)); } catch (e) { } };
    const day = ts => new Date(ts + WIB).getUTCDate();
    const ym = ts => { const d = new Date(ts + WIB); return d.getUTCFullYear() + '-' + String(d.getUTCMonth() + 1).padStart(2, '0'); };
    const MN = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'];
    const pos = v => { v = Number(v); return v > 0 && isFinite(v) ? v : null; };
    const accOf = a => a === undefined ? ACC : a;
    /* standar yang berlaku pada waktu ts: { lot, sl, tp } */
    function std(ts, acc) {
        const o = rd(), id = accOf(acc); let lot = DEF, sl = null, tp = null;
        for (let i = 0; i < o.v.length; i++) { if (o.v[i].t <= ts) lot = o.v[i].lot; }
        const own = id && Array.isArray(o.a[id]) ? o.a[id] : [];
        for (let i = 0; i < own.length; i++) { if (own[i].t <= ts) { lot = own[i].lot; sl = pos(own[i].sl); tp = pos(own[i].tp); } }
        return { lot, sl, tp };
    }
    const at = (ts, acc) => std(ts, acc).lot;
    /* bisa diubah penuh (tanggal 1-5 WIB) */
    const canEdit = (now) => day(now == null ? Date.now() : now) <= 5;
    function nextOpen(now) { const d = new Date((now == null ? Date.now() : now) + WIB); return '1 ' + MN[(d.getUTCMonth() + 1) % 12]; }
    const ping = () => { try { window.dispatchEvent(new Event('ej-lot-change')); } catch (e) { } };
    /* vals = { lot, sl, tp } (yang tidak diisi ikut standar sekarang). force = true hanya dari konversi mata uang. */
    function set(vals, now, acc, force) {
        now = now == null ? Date.now() : now; if (typeof vals !== 'object' || vals === null) vals = { lot: vals };
        const id = accOf(acc); if (!id) return false;
        const cur = std(now, id), lot = vals.lot === undefined ? cur.lot : pos(vals.lot);
        const sl = vals.sl === undefined ? cur.sl : (vals.sl === null || vals.sl === '' ? null : pos(vals.sl));
        const tp = vals.tp === undefined ? cur.tp : (vals.tp === null || vals.tp === '' ? null : pos(vals.tp));
        if (!lot) return false;
        /* di luar tanggal 1-5 hanya boleh mengisi SL/TP yang belum punya standar (pengisian pertama), lot dan standar yang sudah ada tidak berubah */
        const first = Math.abs(lot - cur.lot) < 1e-12 && (sl === cur.sl || cur.sl === null) && (tp === cur.tp || cur.tp === null);
        if (!force && !canEdit(now) && !first) return false;
        if (vals.sl !== undefined && vals.sl !== null && vals.sl !== '' && sl === null) return false;
        if (vals.tp !== undefined && vals.tp !== null && vals.tp !== '' && tp === null) return false;
        const o = rd(); let L = (o.a[id] || []).slice();
        if (!force && canEdit(now)) L = L.filter(x => ym(x.t) !== ym(now));
        L.push({ t: now, lot, sl, tp }); L.sort((a, b) => a.t - b.t); o.a[id] = L; wr(o); ping(); return true;
    }
    /* riwayat per bulan (entri terakhir tiap bulan), terbaru dulu */
    function hist(acc) {
        const o = rd(), id = accOf(acc), own = id && Array.isArray(o.a[id]) ? o.a[id] : [];
        const src = own.length ? own : o.v.map(x => ({ t: x.t, lot: x.lot, sl: null, tp: null })), m = {};
        src.forEach(x => { m[ym(x.t)] = x; });
        return Object.keys(m).sort().reverse().map(k => { const x = m[k]; return { t: x.t, lot: x.lot, sl: pos(x.sl), tp: pos(x.tp), ym: k, name: MN[new Date(x.t + WIB).getUTCMonth()], year: new Date(x.t + WIB).getUTCFullYear() }; });
    }
    const fmt = n => String(Number(n));
    window.LOTSTD = { at, std, slAt: (ts, a) => std(ts, a).sl, tpAt: (ts, a) => std(ts, a).tp, canEdit, nextOpen, set, hist, now: acc => std(Date.now(), acc).lot, cur: acc => std(Date.now(), acc), fmt, DEF, setAcc: id => { ACC = id || null; }, acc: () => ACC, MN };
})();
