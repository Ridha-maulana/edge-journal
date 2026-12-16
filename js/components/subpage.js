/* Kepala halaman dalam (tombol kembali + judul) untuk Tampilan aplikasi dan halaman-halaman Profil (v5.9.97) */
"use strict";
Object.assign(ICONS, {
    LogOut: [["path", { d: "M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" }], ["polyline", { points: "16 17 21 12 16 7" }], ["line", { x1: 21, x2: 9, y1: 12, y2: 12 }]],
    Paintbrush: [["path", { d: "m14.622 17.897-10.68-2.913" }], ["path", { d: "M18.376 2.622a1 1 0 1 1 3.002 3.002L17.36 9.643a.5.5 0 0 0 0 .707l.944.944a2.41 2.41 0 0 1 0 3.408l-.944.944a.5.5 0 0 1-.707 0L8.354 7.348a.5.5 0 0 1 0-.707l.944-.944a2.41 2.41 0 0 1 3.408 0l.944.944a.5.5 0 0 0 .707 0z" }], ["path", { d: "M9 8c-1.804 2.71-3.97 3.46-6.583 3.948a.507.507 0 0 0-.302.819l7.32 8.883a1 1 0 0 0 1.185.204C12.735 20.405 16 16.792 16 15" }]]
});
/* v5.17.31: kepala halaman dalam bergaya Statistik: tombol kembali berbingkai, judul besar di kiri, baris keterangan, garis tipis.
   Di halaman Tool, judul = menu (pop up bawah) untuk pindah ke tool lain. window.__toolNav diisi oleh halaman Tools. */
function useSubOpen() {
    React.useLayoutEffect(() => {
        window.__subN = (window.__subN || 0) + 1; document.body.classList.add('sub-open');
        return () => { window.__subN = Math.max(0, (window.__subN || 1) - 1); if (!window.__subN) { document.body.classList.remove('sub-open'); try { window.dispatchEvent(new Event('ej-nav-show')); } catch (e) { } } };
    }, []);
}
function ToolMenu({ nav, cur, onClose }) {
    const h = React.createElement;
    return h(PickSheet, { title: 'Pilih tool', sub: 'Pindah ke tool lain tanpa kembali ke daftar', onClose,
        body: h('div', { role: 'listbox' }, nav.items.map(it => h('button', { type: 'button', key: it.id, role: 'option', 'aria-selected': it.id === cur, className: 'pk-r pk-tool' + (it.id === cur ? ' on' : ''), onClick: () => { onClose(); if (it.id !== cur) nav.go(it.id); } },
            h('i', { className: 'ic' }, h(Icon, { name: it.icon, size: 18 })),
            h('span', { className: 't' }, h('b', null, it.title), h('small', null, it.sb)),
            h('span', { className: 'rdo' })))) });
}
function PageHead({ title, sub, onBack, tool, right, backLabel, curId }) {
    const h = React.createElement;
    const [open, setOpen] = useState(false);
    const nav = tool ? window.__toolNav : null, cur = nav ? (curId || nav.cur) : null;
    const it = nav && nav.items.find(x => x.id === cur);
    const line = sub || (it ? it.cat + ' \u00B7 ' + it.sb : '');
    return h('div', { className: 'hub-hd sp-hd2' },
        h('div', { className: 'hub-row' },
            h('button', { type: 'button', className: 'icon-btn hub-back', 'aria-label': backLabel || 'Kembali', onClick: onBack }, h(ChevronLeft, { size: 18 })),
            nav ? h('button', { type: 'button', className: 'hub-ttl', 'aria-haspopup': 'dialog', 'aria-expanded': open, onClick: () => setOpen(true) }, h('h3', { className: String(title).length > 19 ? 'sm' : '' }, title), h(ChevronDown, { size: 18 }))
                : h('div', { className: 'hub-ttl st' }, h('h3', { className: String(title).length > 19 ? 'sm' : '' }, title)),
            right || null),
        line ? h('p', { className: 'hub-sub' }, line) : null,
        open && nav && h(ToolMenu, { nav, cur, onClose: () => setOpen(false) }));
}
function SubHead({ title, sub, onBack, tool, right, backLabel }) {
    useBackLayer(true, onBack);
    useSubOpen();
    useEffect(() => {
        const k = e => { if (e.key === 'Escape' && !document.querySelector('.modal-backdrop,.al-page,.al-sheet-layer,.pk-sheet,.al-sh')) onBack(); };
        document.addEventListener('keydown', k);
        return () => document.removeEventListener('keydown', k);
    }, []);
    return React.createElement(PageHead, { title, sub, onBack, tool, right, backLabel });
}
