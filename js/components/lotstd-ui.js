/* v5.17.19: kartu Lot standar di halaman Risk Calculator */
(function () {
    const h = React.createElement, L = window.LOTSTD;
    function LotStdCard() {
        const [, tk] = React.useState(0), [ed, setEd] = React.useState(null);
        React.useEffect(() => { const f = () => tk(n => n + 1); window.addEventListener('ej-lot-change', f); window.addEventListener('ej-prefs-applied', f); return () => { window.removeEventListener('ej-lot-change', f); window.removeEventListener('ej-prefs-applied', f); }; }, []);
        const now = Date.now(), open = L.canEdit(now), cur = L.now(), hs = L.hist();
        const save = () => { const v = Number(String(ed).replace(',', '.')); if (L.set(v, now)) setEd(null); };
        return h('div', { className: 'ls-card' },
            h('div', { className: 'ls-top' }, h('div', null, h('small', null, 'Lot standar'), h('b', null, L.fmt(cur))),
                open ? h('span', { className: 'ls-tag on' }, 'Bisa diubah sampai tgl 5') : h('span', { className: 'ls-tag' }, 'Terkunci sampai ' + L.nextOpen(now))),
            ed === null ? h('button', { type: 'button', className: 'ls-btn', disabled: !open, onClick: () => setEd(String(cur)) }, open ? 'Ubah lot bulan ini' : 'Terkunci bulan ini')
                : h('div', { className: 'ls-ed' }, h('input', { inputMode: 'decimal', value: ed, autoFocus: true, onChange: e => setEd(e.target.value) }),
                    h('button', { type: 'button', className: 'p', onClick: save }, 'Simpan'), h('button', { type: 'button', onClick: () => setEd(null) }, 'Batal')),
            h('p', null, 'Tidak diubah = ikut bulan lalu. Posisi dengan lot beda dari standar tercatat Lot tak baku.'),
            hs.length ? h('div', { className: 'ls-h' }, hs.slice(0, 3).map(x => h('div', { key: x.t }, h('span', null, x.name), h('b', null, L.fmt(x.lot))))) : null);
    }
    window.LotStdCard = LotStdCard;
})();
