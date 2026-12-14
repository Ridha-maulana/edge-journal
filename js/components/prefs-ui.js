/* Tools > Pengaturan tersimpan (v5.17.2): daftar pengaturan yang ikut tersimpan online dan yang tetap di HP ini. Isinya diatur js/lib/prefs-sync.js */
(function () {
    'use strict';
    const h = React.createElement;
    const ON = [
        ['Analisa entry', 'Akun dan sesi, teks pertanyaan, saklar, mode uji'],
        ['Alarm', 'Jadwal, susulan, ulangi, label'],
        ['Tampilan aplikasi', 'Tema, font, latar, efek kartu, menu bawah, halaman utama'],
        ['Kode dan alasan', 'Daftar kode entry dan alasan SL'],
        ['Metode', 'Pilihan dan catatan'],
        ['Zona waktu MT5', 'Selisih waktu broker']
    ];
    const LOCAL = [
        ['Kunci PIN dan biometrik', 'Demi keamanan tidak ikut diunggah'],
        ['Nada dering alarm', 'Nada dari HP berbeda di tiap perangkat']
    ];
    const row = (r, tag, i) => h('div', { className: 'sv-r', key: r[0] }, h('div', null, h('b', null, r[0]), h('small', null, r[1])), h('em', null, tag));
    function ago(t) {
        if (!t) return '';
        const m = Math.max(0, Math.round((Date.now() - t) / 60000));
        return m < 1 ? 'baru saja' : m < 60 ? m + ' menit lalu' : m < 1440 ? Math.round(m / 60) + ' jam lalu' : Math.round(m / 1440) + ' hari lalu';
    }
    function PrefsPage({ onBack }) {
        const [st, setSt] = React.useState(() => (window.cloudSync && window.cloudSync.getStatus()) || {});
        React.useEffect(() => (window.cloudSync && window.cloudSync.subscribe) ? window.cloudSync.subscribe(s => setSt(s || {})) : undefined, []);
        const [, tick] = React.useState(0);
        React.useEffect(() => { const t = setInterval(() => tick(n => n + 1), 30000); return () => clearInterval(t); }, []);
        const ok = st.user && st.state === 'synced', busy = st.state === 'syncing' || st.state === 'dirty';
        const label = !st.user ? 'Belum masuk akun' : ok ? 'Tersinkron' : busy ? 'Menyinkronkan' : st.state === 'offline' ? 'Offline' : st.state === 'conflict' ? 'Perlu pilih data' : 'Belum tersinkron';
        return h('section', { className: 'an-page' },
            h(SubHead, { title: 'Pengaturan tersimpan', tool: true, onBack }),
            h('div', { className: 'sv-top' }, h('i', { style: ok ? null : { background: 'var(--c122)' } }), h('b', null, label), h('span', null, ok ? ago(st.lastSyncAt) : '')),
            h('div', { className: 'an-lb' }, 'Tersimpan online'),
            h('div', { className: 'sv-g' }, ON.map(r => row(r, 'online'))),
            h('div', { className: 'an-lb', style: { marginTop: 22 } }, 'Hanya di HP ini'),
            h('div', { className: 'sv-g' }, LOCAL.map(r => row(r, 'lokal'))),
            h('p', { className: 'pin-note', style: { marginTop: 14 } }, 'Pasang ulang atau ganti HP: masuk akun lalu semua pengaturan di atas kembali sendiri. PIN dan nada dering diatur ulang sekali.'),
            st.user && h('button', { type: 'button', className: 'sv-bt', disabled: busy, onClick: () => { try { if (window.ejPrefsMirror) window.ejPrefsMirror(); window.cloudSync.syncNow(); } catch (e) { } } }, busy ? 'Menyinkronkan' : 'Sinkronkan sekarang'));
    }
    window.PrefsPage = PrefsPage;
})();
