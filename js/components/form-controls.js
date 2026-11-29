/* Pilihan (TSelect) dan pemilih tanggal/waktu (DateField) */
"use strict";
function TSelect({ value, onChange, options, title }) {
    const [open, setOpen] = useState(false);
    useBackLayer(open, () => setOpen(false));
    const opts = options.map(o => typeof o === 'string' ? { v: o, l: o } : o);
    const cur = opts.find(o => o.v === value) || opts[0];
    return React.createElement(React.Fragment, null,
        React.createElement("button", { type: "button", className: "tsel", onClick: () => setOpen(true) },
            React.createElement("span", null, cur.l),
            React.createElement(ChevronDown, { size: 15 })),
        open && ReactDOM.createPortal(React.createElement("div", { className: "modal-backdrop center top sheet-layer", onClick: e => { if (e.target === e.currentTarget)
                setOpen(false); } },
            React.createElement("div", { className: "tsel-sheet" },
                React.createElement("div", { className: "tsel-title" }, title || 'Pilih'),
                opts.map(o => React.createElement("button", { type: "button", key: o.v, className: o.v === value ? 'on' : '', onClick: () => { setOpen(false); onChange(o.v); } },
                    React.createElement("span", null, o.l),
                    React.createElement("i", null))))), document.body));
}
/* Pilihan zona entry Metode Satu Warna (v5.11.5): dipakai di form Tambah trade, tampil dan terbuka seperti pilihan Symbol */
function ZoneSelect({ value, onChange, error }) {
    const [open, setOpen] = useState(false);
    useBackLayer(open, () => setOpen(false));
    const Z = (window.METODE && window.METODE.ZONES) || [];
    const cur = Z.find(z => z.id === value);
    const nm = z => z.name;
    return React.createElement(React.Fragment, null,
        React.createElement("button", { type: "button", className: "tsel zs-btn" + (cur ? " zs-" + cur.tone : "") + (error && !cur ? " zs-err" : ""), onClick: () => setOpen(true), "aria-haspopup": "listbox" },
            cur ? React.createElement(React.Fragment, null, React.createElement("i", { className: "zs-dot " + cur.tone }), React.createElement("span", { className: "zs-nm" }, nm(cur)), React.createElement("em", { className: "zs-chip " + cur.tone }, cur.range))
                : React.createElement("span", { className: "zs-ph" }, "Pilih zona entry\u2026"),
            React.createElement(ChevronDown, { size: 15 })),
        open && ReactDOM.createPortal(React.createElement("div", { className: "modal-backdrop center top sheet-layer", onClick: e => { if (e.target === e.currentTarget)
                setOpen(false); } },
            React.createElement("div", { className: "tsel-sheet", role: "listbox" },
                React.createElement("div", { className: "tsel-title" }, "Alasan entry \u00B7 zona Metode"),
                Z.map(z => React.createElement("button", { type: "button", key: z.id, role: "option", "aria-selected": z.id === value, className: z.id === value ? 'on' : '', onClick: () => { setOpen(false); onChange(z.id); } },
                    React.createElement("span", { className: "zs-opt" }, React.createElement("i", { className: "zs-dot " + z.tone }), React.createElement("span", { className: "zs-nm" }, z.name + (z.note ? ' \u00B7 ' + z.note : '')), React.createElement("em", { className: "zs-chip " + z.tone }, z.range)),
                    React.createElement("i", null))))), document.body));
}
/* Kode entry SOP (v5.13.4): 6 kode ENTRY-FT/RET/LANJ-H1/H2 + ENTRY-LUAR dari katalog ENC. Dipakai di form Tambah trade */
function EntrySelect({ value, onChange, error }) {
    const [open, setOpen] = useState(false);
    useBackLayer(open, () => setOpen(false));
    const E = window.ENC, cur = E.get(value);
    const opt = c => React.createElement("button", { type: "button", key: c.code, role: "option", "aria-selected": c.code === value, className: c.code === value ? 'on' : '', onClick: () => { setOpen(false); onChange(c.code); } },
        React.createElement("span", { className: "zs-opt" }, React.createElement("i", { className: "rv-dot", style: { background: c.col } }), React.createElement("span", { className: "rv-two" }, React.createElement("b", null, c.code), React.createElement("small", null, c.banned ? 'Zona terlarang > 161.8% \u00B7 Melanggar SOP' : c.alarm))),
        React.createElement("i", null));
    return React.createElement(React.Fragment, null,
        React.createElement("button", { type: "button", className: "tsel zs-btn" + (error && !cur ? " zs-err" : ""), onClick: () => setOpen(true), "aria-haspopup": "listbox" },
            cur ? React.createElement("span", { className: "rv-sel" }, React.createElement("i", { className: "rv-dot", style: { background: cur.col } }), React.createElement("b", null, cur.code), React.createElement("span", null, "\u2013 " + cur.zname + (cur.banned ? '' : ' \u00B7 ' + cur.hour)))
                : React.createElement("span", { className: "zs-ph" }, "Pilih kode entry\u2026"),
            React.createElement(ChevronDown, { size: 15 })),
        open && ReactDOM.createPortal(React.createElement("div", { className: "modal-backdrop center top sheet-layer", onClick: e => { if (e.target === e.currentTarget)
                setOpen(false); } },
            React.createElement("div", { className: "tsel-sheet", role: "listbox" },
                React.createElement("div", { className: "tsel-title" }, "Kode entry \u00B7 Metode Satu Warna"),
                E.GROUPS.map(g => React.createElement(React.Fragment, { key: g.id },
                    React.createElement("div", { className: "rv-gl" }, g.id === 'jenuh' ? 'Di luar SOP' : g.name + ' \u00B7 ' + g.range.replace(/ – /g, ' \u2013 ')),
                    g.items.map(opt))))), document.body));
}
/* Review posisi (v5.13.3): pilih jenis TP / SL / ERR lalu kode dari katalog (RVC). Dipakai di Tambah trade (Sudah ditutup), Edit trade dan Tutup posisi */
function ReviewSelect({ type, value, onChange, error }) {
    const [open, setOpen] = useState(false);
    useBackLayer(open, () => setOpen(false));
    const T = window.RVC.TYPES[type], cur = window.RVC.get(value);
    return React.createElement(React.Fragment, null,
        React.createElement("button", { type: "button", className: "tsel zs-btn" + (error && !cur ? " zs-err" : ""), disabled: !T, onClick: () => T && setOpen(true), "aria-haspopup": "listbox" },
            cur ? React.createElement("span", { className: "rv-sel" }, React.createElement("i", { className: "rv-dot", style: { background: cur.col } }), React.createElement("b", null, cur.code), React.createElement("span", null, "\u2013 " + cur.name))
                : React.createElement("span", { className: "zs-ph" }, T ? "Pilih kode " + T.tag + "\u2026" : "Pilih jenis review dulu"),
            React.createElement(ChevronDown, { size: 15 })),
        open && T && ReactDOM.createPortal(React.createElement("div", { className: "modal-backdrop center top sheet-layer", onClick: e => { if (e.target === e.currentTarget)
                setOpen(false); } },
            React.createElement("div", { className: "tsel-sheet", role: "listbox" },
                React.createElement("div", { className: "tsel-title" }, "Kode review \u00B7 " + T.name),
                window.RVC.list(type).map(c => React.createElement("button", { type: "button", key: c.code, role: "option", "aria-selected": c.code === value, className: c.code === value ? 'on' : '', onClick: () => { setOpen(false); onChange(c.code); } },
                    React.createElement("span", { className: "zs-opt" }, React.createElement("i", { className: "rv-dot", style: { background: c.col } }), React.createElement("span", { className: "rv-two" }, React.createElement("b", null, c.code), React.createElement("small", null, c.name))),
                    React.createElement("i", null))))), document.body));
}
function ReviewBlock({ type, value, required, error, onType, onCode }) {
    const h = React.createElement, R = window.RVC;
    return h("div", { className: "rv-blk" },
        h("div", { className: "rv-h" }, h("b", null, "Review posisi"), h("small", null, required ? "Wajib diisi saat posisi ditutup" : "Pilih kode TP, SL atau ERR")),
        h("div", { className: "at-lbl rv-lbl" }, "Jenis review", required && h("em", { className: "zs-req" }, "WAJIB")),
        h("div", { className: "at-chips rv3", role: "group", "aria-label": "Jenis review" }, R.ORDER.map(t => h("button", { type: "button", key: t, className: (type === t ? 'on ' : '') + 'm-' + (t === 'er' ? 'er' : t), "aria-pressed": type === t, onClick: () => onType(t) }, R.TYPES[t].tag, h("small", null, R.TYPES[t].name)))),
        h("div", { className: "at-lbl rv-lbl" }, "Kode & alasan", required && h("em", { className: "zs-req" }, "WAJIB")),
        h(ReviewSelect, { type: type, value: value, error: error, onChange: onCode }),
        error && !value && h("div", { className: "zs-em", role: "alert" }, "Pilih jenis dan kode review sebelum menyimpan"));
}
/* Baris pilihan datar: ikon bulat + judul + keterangan + nilai terpilih; sentuh untuk membuka lembar pilihan */
/* Baris ringkas yang bisa dibuka: sentuh untuk menampilkan isinya di bawah baris */
function AccRow({ icon, title, desc, open, onToggle, children }) {
    return React.createElement("div", { className: "acc-item" },
        React.createElement("button", { type: "button", className: "pick-row" + (open ? " open" : ""), "aria-expanded": !!open, onClick: onToggle },
            React.createElement("span", { className: "pick-ic" }, icon),
            React.createElement("span", { className: "pick-tx" }, React.createElement("b", null, title), desc && React.createElement("small", null, desc)),
            React.createElement(ChevronDown, { size: 18 })),
        open && React.createElement("div", { className: "acc-panel" }, children));
}
function PickRow({ icon, title, desc, sheet, note, value, options, onChange }) {
    const [open, setOpen] = useState(false);
    const opts = options.map(o => typeof o === 'string' ? { v: o, l: o } : o);
    const cur = opts.find(o => o.v === value) || opts[0];
    const per = 6, pages = [];
    for (let i = 0; i < opts.length; i += per) pages.push(opts.slice(i, i + per));
    const start = Math.max(0, pages.findIndex(pg => pg.some(o => o.v === value)));
    const list = pg => React.createElement("div", { className: "ap-list" }, pg.map(o => React.createElement("button", { type: "button", key: o.v, className: (o.v === value ? 'on ' : '') + 'ap-font', onClick: () => { setOpen(false); onChange(o.v); } },
        React.createElement("span", { className: "ap-nm" }, React.createElement("b", null, o.l)),
        React.createElement("i", { className: "ap-rad" }))));
    return React.createElement(React.Fragment, null,
        React.createElement("button", { type: "button", className: "pick-row", onClick: () => setOpen(true) },
            React.createElement("span", { className: "pick-ic" }, icon),
            React.createElement("span", { className: "pick-tx" }, React.createElement("b", null, title), desc && React.createElement("small", null, desc)),
            React.createElement("span", { className: "pick-val" }, cur.l),
            React.createElement(ChevronRight, { size: 18 })),
        open && React.createElement(ApDialog, { title: sheet || title, note: note, className: "ap-wide", onClose: () => setOpen(false) },
            pages.length > 1 ? React.createElement(ApPager, { pages: pages.map(list), titles: pages.map((_, i) => String(i + 1)), start: start }) : list(pages[0])));
}
function DateField({ value, onChange, withTime, withSec, min }) {
    const p2 = n => String(n).padStart(2, '0');
    const parse = v => { const x = v ? new Date(withTime ? v : v + 'T12:00') : new Date(); return isNaN(x) ? new Date() : x; };
    const [open, setOpen] = useState(false);
    useBackLayer(open, () => setOpen(false));
    const [d, setD] = useState(parse(value));
    const [cur, setCur] = useState(parse(value));
    const show = value ? (withTime ? `${fmtLong(value.slice(0, 10))}, ${value.slice(11, withSec ? 19 : 16)}` : fmtLong(value.slice(0, 10))) : 'Pilih tanggal';
    function openIt() { const x = parse(value); setD(x); setCur(new Date(x.getFullYear(), x.getMonth(), 1)); setOpen(true); }
    const y = cur.getFullYear(), m = cur.getMonth(), days = new Date(y, m + 1, 0).getDate(), off = (new Date(y, m, 1).getDay() + 6) % 7;
    const sel = `${d.getFullYear()}-${p2(d.getMonth() + 1)}-${p2(d.getDate())}`;
    const done = () => { onChange(withTime ? `${sel}T${p2(d.getHours())}:${p2(d.getMinutes())}${withSec ? ':' + p2(d.getSeconds()) : ''}` : sel); setOpen(false); };
    const col = (n, val, set) => Array.from({ length: n }, (_, i) => React.createElement("button", { type: "button", key: i, className: i === val ? 'on' : '', ref: i === val ? (el => { if (el && el.parentNode) {
            el.parentNode.scrollTop = el.offsetTop - el.parentNode.clientHeight / 2 + 18;
        } }) : null, onClick: () => set(i) }, p2(i)));
    return React.createElement(React.Fragment, null,
        React.createElement("button", { type: "button", className: "dfield", onClick: openIt },
            React.createElement("span", null, show),
            React.createElement(CalendarDays, { size: 16 })),
        open && ReactDOM.createPortal(React.createElement("div", { className: "modal-backdrop center top sheet-layer", onClick: e => { if (e.target === e.currentTarget)
                setOpen(false); } },
            React.createElement("div", { className: "dp-sheet" },
                React.createElement("div", { className: "dp-head" },
                    React.createElement("span", { className: "dp-nav" },
                        React.createElement("button", { type: "button", className: "icon-btn", onClick: () => setCur(new Date(y - 1, m, 1)) }, "\u00AB"),
                        React.createElement("button", { type: "button", className: "icon-btn", onClick: () => setCur(new Date(y, m - 1, 1)) },
                            React.createElement(ChevronLeft, { size: 16 }))),
                    React.createElement("strong", null, cur.toLocaleDateString('id-ID', { month: 'long', year: 'numeric' })),
                    React.createElement("span", { className: "dp-nav" },
                        React.createElement("button", { type: "button", className: "icon-btn", onClick: () => setCur(new Date(y, m + 1, 1)) },
                            React.createElement(ChevronRight, { size: 16 })),
                        React.createElement("button", { type: "button", className: "icon-btn", onClick: () => setCur(new Date(y + 1, m, 1)) }, "\u00BB"))),
                React.createElement("div", { className: "dp-week" }, ['Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab', 'Min'].map(x => React.createElement("span", { key: x }, x))),
                React.createElement("div", { className: "dp-grid" },
                    Array.from({ length: off }, (_, i) => React.createElement("i", { key: 'e' + i })),
                    Array.from({ length: days }, (_, i) => { const day = i + 1, iso = `${y}-${p2(m + 1)}-${p2(day)}`; return React.createElement("button", { type: "button", key: iso, disabled: !!min && iso < min, className: iso === sel ? 'on' : '', onClick: () => setD(new Date(y, m, day, d.getHours(), d.getMinutes())) }, day); })),
                withTime && React.createElement("div", { className: "dp-time" },
                    React.createElement("div", { className: "dp-col" }, col(24, d.getHours(), h => setD(new Date(d.getFullYear(), d.getMonth(), d.getDate(), h, d.getMinutes(), d.getSeconds())))),
                    React.createElement("b", null, ":"),
                    React.createElement("div", { className: "dp-col" }, col(60, d.getMinutes(), mi => setD(new Date(d.getFullYear(), d.getMonth(), d.getDate(), d.getHours(), mi, d.getSeconds())))),
                    withSec && React.createElement("b", null, ":"),
                    withSec && React.createElement("div", { className: "dp-col" }, col(60, d.getSeconds(), sc => setD(new Date(d.getFullYear(), d.getMonth(), d.getDate(), d.getHours(), d.getMinutes(), sc))))),
                React.createElement("div", { className: "dp-actions" },
                    React.createElement("button", { type: "button", onClick: () => setOpen(false) }, "Batal"),
                    React.createElement("button", { type: "button", onClick: done }, "Setel")))), document.body));
}
