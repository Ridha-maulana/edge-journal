/* v5.17.19: lot standar. Default 0.01. Boleh diganti hanya tanggal 1-5 (WIB). Tidak diganti = ikut bulan lalu. */
(function () {
    const KEY = 'ej-lot-std', DEF = 0.01, WIB = 7 * 3600000;
    const rd = () => { try { const o = JSON.parse(localStorage.getItem(KEY) || 'null'); return o && Array.isArray(o.v) ? o : { v: [] }; } catch (e) { return { v: [] }; } };
    const wr = o => { try { localStorage.setItem(KEY, JSON.stringify(o)); } catch (e) { } };
    const day = ts => new Date(ts + WIB).getUTCDate();
    const ym = ts => { const d = new Date(ts + WIB); return d.getUTCFullYear() + '-' + String(d.getUTCMonth() + 1).padStart(2, '0'); };
    const MN = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'];
    /* lot standar yang berlaku pada waktu ts */
    function at(ts) { const v = rd().v; let r = DEF; for (let i = 0; i < v.length; i++) { if (v[i].t <= ts) r = v[i].lot; } return r; }
    const canEdit = (now) => day(now == null ? Date.now() : now) <= 5;
    function nextOpen(now) { const d = new Date((now == null ? Date.now() : now) + WIB); return '1 ' + MN[(d.getUTCMonth() + 1) % 12]; }
    function set(lot, now) {
        now = now == null ? Date.now() : now; lot = Number(lot);
        if (!(lot > 0) || !canEdit(now)) return false;
        const o = rd(); o.v = o.v.filter(x => ym(x.t) !== ym(now)); o.v.push({ t: now, lot }); o.v.sort((a, b) => a.t - b.t); wr(o); try { window.dispatchEvent(new Event('ej-lot-change')); } catch (e) { } return true;
    }
    /* riwayat per bulan, terbaru dulu */
    function hist() { return rd().v.slice().reverse().map(x => ({ t: x.t, lot: x.lot, ym: ym(x.t), name: MN[new Date(x.t + WIB).getUTCMonth()] })); }
    const fmt = n => { const s = String(Number(n)); return s; };
    window.LOTSTD = { at, canEdit, nextOpen, set, hist, now: () => at(Date.now()), fmt, DEF };
})();
