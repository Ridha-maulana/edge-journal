/* v5.17.22: pop up izin HP setelah login (pemasangan baru) dan bila ada izin yang tercabut. Tiap baris = satu izin. Hanya di APK. */
(function () {
    const h = React.createElement, Ic = (n, s) => h(Icon, { name: n, size: s || 20 });
    const ROWS = [
        { k: 'notif', ic: 'AlAlarm', t: 'Notifikasi', d: 'Alarm dan pengingat tampil di HP.', b: 'Izinkan' },
        { k: 'exact', ic: 'AlAlarm', t: 'Alarm tepat waktu', d: 'Alarm bunyi pas jam :14, tidak telat.', b: 'Buka' },
        { k: 'full', ic: 'Shield', t: 'Layar penuh', d: 'Alarm menyala di layar kunci.', b: 'Buka' },
        { k: 'batt', ic: 'Zap', t: 'Tanpa batasan baterai', d: 'Supaya sistem tidak mematikan alarm saat aplikasi tertutup.', b: 'Buka' },
        { k: 'rev', ic: 'SlidersHorizontal', t: 'Jangan jeda aplikasi', d: 'Matikan "Jeda aktivitas apl jika tidak digunakan" agar izin tidak dicabut sendiri.', b: 'Buka' }
    ];
    function PermSheet({ st, onAll, onOne, onClose }) {
        const rows = ROWS.filter(r => st[r.k] !== undefined), left = rows.filter(r => !st[r.k]).length;
        return h('div', { className: 'an-bd' },
            h('div', { className: 'an-sh fx', role: 'dialog', 'aria-label': 'Izin aplikasi' },
                h('div', { className: 'an-gr' }),
                h('div', { className: 'an-hd' }, h('div', null, h('h3', null, 'Aktifkan izin HP'), h('small', { style: { display: 'block', marginBottom: '10px' } }, left ? left + ' izin belum aktif' : 'Semua izin aktif'))),
                h('div', { className: 'an-sc' },
                    h('p', { className: 'pm-lead' }, 'Supaya alarm sesi dan analisa berbunyi walau aplikasi tertutup. Tiap izin dibuka di pengaturan HP, tinggal nyalakan lalu kembali.'),
                    rows.map(r => h('div', { key: r.k, className: 'pm-row' + (st[r.k] ? ' ok' : '') },
                        h('span', { className: 'pm-ic' }, st[r.k] ? Ic('Check', 20) : Ic(r.ic, 20)),
                        h('div', { className: 'pm-tx' }, h('b', null, r.t), h('small', null, r.d)),
                        st[r.k] ? h('span', { className: 'pm-on' }, 'Aktif') : h('button', { type: 'button', className: 'pm-bt', onClick: () => onOne && onOne(r.k) }, r.b)))),
                h('div', { className: 'an-ft' }, h('div', { className: 'an-2b' },
                    left ? h('button', { type: 'button', className: 'p', onClick: onAll }, 'Izinkan semua') : h('button', { type: 'button', className: 'p', onClick: onClose }, 'Selesai'),
                    left ? h('button', { type: 'button', className: 'pm-skip', onClick: onClose }, 'Nanti saja') : null))));
    }
    window.PermSheet = PermSheet;

    const KS = 'ej-perm-seen', KO = 'ej-perm-ok';
    const rd = k => { try { return localStorage.getItem(k); } catch (e) { return null; } };
    const wr = (k, v) => { try { localStorage.setItem(k, v); } catch (e) { } };
    const gate = () => !!document.querySelector('.app-shell') && !document.querySelector('.pin-screen');

    function PermRoot() {
        const A = window.EJAlarm;
        const [st, setSt] = React.useState(null), [open, setOpen] = React.useState(false), chain = React.useRef(false), want = React.useRef(false);
        const check = React.useCallback(async (auto) => {
            if (!A || !A.isEj) return null;
            const s = await A.permStatus(); if (!s) return null;
            const keys = ROWS.map(r => r.k).filter(k => s[k] !== undefined), miss = keys.filter(k => !s[k]), okNow = keys.filter(k => s[k]);
            let prev = []; try { prev = JSON.parse(rd(KO) || '[]'); } catch (e) { }
            const revoked = miss.filter(k => prev.indexOf(k) >= 0);
            wr(KO, JSON.stringify(Array.from(new Set(prev.concat(okNow)))));
            setSt(s);
            if (auto && miss.length && (!rd(KS) || revoked.length)) { want.current = true; }
            return { s, miss };
        }, []);
        React.useEffect(() => {
            let alive = true, done = false;
            const run = async () => {
                if (!alive || open || !gate()) return;
                await check(true); done = true;
                if (want.current) { want.current = false; wr(KS, '1'); setOpen(true); }
            };
            const t0 = setTimeout(run, 2500), iv = setInterval(() => { if (!done) run(); }, 4000);
            const vis = () => { if (document.visibilityState === 'visible') run(); };
            const onOpen = async () => { await check(false); setOpen(true); };
            document.addEventListener('visibilitychange', vis); window.addEventListener('ej-open-perm', onOpen);
            return () => { alive = false; clearTimeout(t0); clearInterval(iv); document.removeEventListener('visibilitychange', vis); window.removeEventListener('ej-open-perm', onOpen); };
        }, [open]);
        /* kembali dari pengaturan HP: cek ulang, lanjut ke izin berikutnya bila "Izinkan semua" */
        React.useEffect(() => {
            if (!open) return;
            const back = async () => {
                if (document.visibilityState === 'hidden') return;
                const r = await check(false); if (!r) return;
                if (chain.current) { const n = ROWS.find(x => r.s[x.k] === false); if (n) { setTimeout(() => A.permOpen(n.k), 500); } else chain.current = false; }
            };
            document.addEventListener('visibilitychange', back); window.addEventListener('focus', back);
            return () => { document.removeEventListener('visibilitychange', back); window.removeEventListener('focus', back); };
        }, [open]);
        if (!open || !st) return null;
        return h(PermSheet, {
            st,
            onOne: k => { chain.current = false; A.permOpen(k); },
            onAll: () => { const n = ROWS.find(r => st[r.k] === false); if (n) { chain.current = true; A.permOpen(n.k); } },
            onClose: () => { chain.current = false; setOpen(false); }
        });
    }
    const mount = () => { const el = document.createElement('div'); el.id = 'perm-root'; document.body.appendChild(el); ReactDOM.createRoot(el).render(h(PermRoot)); };
    if (document.body) mount(); else document.addEventListener('DOMContentLoaded', mount);
})();
