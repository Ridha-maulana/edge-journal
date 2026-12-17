/* Pilihan (TSelect) dan pemilih tanggal/waktu (DateField) */
"use strict";
/* Ikon baris pilihan (v5.17.40): dipetakan dari judul + nilai pilihan; tanpa pemetaan = baris polos */
const PK_IC = { Status: { all: 'Layers', open: 'Activity', closed: 'ClipboardCheck' }, Arah: { all: 'ArrowUpDown', Long: 'TrendingUp', Short: 'TrendingDown' },
    Periode: { 'All time': 'Infinity', 'Year-to-date': 'CalendarCheck', Weekly: 'CalendarDays', Monthly: 'Calendar', 'Custom date range': 'CalendarRange' } };
const PK_VIEW = { Sesi: 'Clock', Hari: 'Calendar', Minggu: 'CalendarDays', Bulan: 'CalendarCheck', Tahun: 'Layers', Ringkasan: 'ChartPie', 'Semua waktu': 'Infinity', 'Custom date range': 'CalendarRange' };
function pkIcon(title, o) {
    if (o.ic) return o.ic;
    const m = PK_IC[title];
    if (m && m[o.v]) return m[o.v];
    if (title === 'Symbol') return /XAU|GOLD/.test(String(o.v)) ? 'Coins' : 'Candles';
    if (/otomatis/i.test(title || '')) return /ulang/.test(o.l) ? 'RotateCcw' : /keluar/.test(o.l) ? 'LockKeyhole' : 'Clock';
    return null;
}
function TSelect({ value, onChange, options, title, trigger, sheet, sub }) {
    const [open, setOpen] = useState(false);
    useBackLayer(open, () => setOpen(false));
    const opts = options.map(o => typeof o === 'string' ? { v: o, l: o } : o);
    const cur = opts.find(o => o.v === value) || opts[0];
    return React.createElement(React.Fragment, null,
        trigger ? trigger(cur, () => setOpen(true)) : React.createElement("button", { type: "button", className: "tsel", onClick: () => setOpen(true) },
            React.createElement("span", null, cur.s || cur.l),
            React.createElement(ChevronDown, { size: 15 })),
        open && React.createElement(PickSheet, { title: title || 'Pilih', sub: sub || '', onClose: () => setOpen(false),
            body: React.createElement("div", { role: "listbox" }, opts.map(o => React.createElement("button", { type: "button", key: o.v, role: "option", "aria-selected": o.v === value, className: "pk-r" + (pkIcon(title, o) ? " pk-tool" : "") + (o.v === value ? " on" : ""), onClick: () => { setOpen(false); onChange(o.v); } },
                pkIcon(title, o) ? React.createElement("i", { className: "ic" }, React.createElement(Icon, { name: pkIcon(title, o), size: 18 })) : null,
                React.createElement("span", { className: "t" }, React.createElement("b", null, o.l), o.d ? React.createElement("small", null, o.d) : null),
                React.createElement("span", { className: "rdo" })))) }));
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
/* Pop-up pilihan gaya Alarm (v5.14.6): naik dari bawah, menutup menu bawah, gagang bisa ditarik naik / turun.
   Dipakai Kode entry, TP, ERR (pilih satu) dan alasan SL (pilih banyak). groups = [{ name, col, note, items: [{ code, t, s, col }] }] */
/* Pop up bawah: konfirmasi file sudah tersimpan (gambar ke galeri, PDF ke folder Download); tinggi dan bentuk sama dengan menu Tool.
   Dibuka lewat window.dispatchEvent(new CustomEvent('ej-saved', { detail: { kind: 'image' | 'file', name, share } })). */
function SavedSheet({ kind, name, onClose, onShare }) {
    const h = React.createElement, img = kind === 'image';
    return h(PickSheet, { title: img ? "Gambar tersimpan" : "File tersimpan", sub: img ? "Sudah masuk ke galeri HP kamu" : "Sudah masuk ke folder Download HP kamu", onClose,
        body: h("div", { className: "sv-in" },
            h("div", { className: "sv-ok" }, h(Icon, { name: "Check", size: 40 })),
            h("div", { className: "sv-f" },
                h("i", { className: "ic" }, h(Icon, { name: img ? "Image" : "FileText", size: 20 })),
                h("span", { className: "t" }, h("b", null, name), h("small", null, img ? "Galeri \u00B7 folder Edge Journal" : "Folder Download")))),
        bar: [h("button", { type: "button", key: "ok", className: "cd-save", onClick: onClose }, "Selesai"),
            img && onShare ? h("button", { type: "button", key: "sh", className: "cd-hide", onClick: () => { onClose(); setTimeout(onShare, 60); } }, "Bagikan ke aplikasi lain") : h("div", { key: "ph", className: "sv-ph", "aria-hidden": "true" })] });
}
function SavedHost() {
    const [it, setIt] = useState(null);
    useEffect(() => { const f = e => setIt(e.detail || null); window.addEventListener('ej-saved', f); return () => window.removeEventListener('ej-saved', f); }, []);
    return it ? React.createElement(SavedSheet, { kind: it.kind, name: it.name, onShare: it.share, onClose: () => setIt(null) }) : null;
}
function PickSheet({ title, sub, groups, multi, value, onClose, onPick, onDone, body, bar, full, detail }) {
    const h = React.createElement;
    const [sel, setSel] = useState(() => multi ? (value || []).slice() : []);
    useBackLayer(true, onClose);
    useEffect(() => { const k = e => { if (e.key === 'Escape') onClose(); }; document.addEventListener('keydown', k); return () => document.removeEventListener('keydown', k); }, []);
    const shRef = useRef(null), dr = useRef(null), mode = useRef(full ? 'full' : 'mid'), suppress = useRef(0);
    const MID = '76dvh', FULL = 'calc(100dvh - var(--sat, env(safe-area-inset-top, 0px)) - 8px)';
    const hpx = (el, css) => { const o = el.style.height, tr = el.style.transition; el.style.transition = 'none'; el.style.height = css; const v = el.getBoundingClientRect().height; el.style.height = o; el.getBoundingClientRect(); el.style.transition = tr; return v; };
    function goMode(m) { const el = shRef.current; if (!el) return; mode.current = m; el.classList.remove('drag'); el.style.height = m === 'full' ? FULL : MID; }
    function dStart(e) {
        if (e.pointerType === 'mouse' && e.button > 0) return;
        const t = e.target; if (!t.closest || !t.closest('.al-grab,.al-sh')) return;
        const el = shRef.current; if (!el || dr.current) return;
        const d = dr.current = { id: e.pointerId, y: e.clientY, h0: el.getBoundingClientRect().height, mid: hpx(el, MID), full: hpx(el, FULL), moved: false, v: 0, ly: e.clientY, lt: performance.now(), grab: !!t.closest('.al-grab') };
        const mv = ev => {
            if (ev.pointerId !== d.id) return;
            const dy = ev.clientY - d.y;
            if (!d.moved) { if (Math.abs(dy) < 8) return; d.moved = true; el.classList.add('drag'); }
            const now = performance.now(); if (now > d.lt) { d.v = (ev.clientY - d.ly) / (now - d.lt) * .5 + d.v * .5; d.ly = ev.clientY; d.lt = now; }
            el.style.height = Math.max(d.mid * .35, Math.min(d.full, d.h0 - dy)) + 'px';
            if (ev.cancelable) ev.preventDefault();
        };
        const up = ev => {
            if (ev.pointerId !== d.id) return;
            document.removeEventListener('pointermove', mv); document.removeEventListener('pointerup', up); document.removeEventListener('pointercancel', up);
            dr.current = null;
            if (!d.moved) { if (d.grab && ev.type === 'pointerup') goMode(mode.current === 'full' ? 'mid' : 'full'); return; }
            suppress.current = performance.now();
            const hh = el.getBoundingClientRect().height;
            if (ev.type === 'pointercancel') return goMode(mode.current);
            if (d.v < -.45) return goMode('full');
            if (d.v > .45) { if (mode.current === 'mid' || hh < d.mid * .8) return onClose(); return goMode('mid'); }
            if (hh > (d.mid + d.full) / 2) goMode('full'); else if (hh > d.mid * .72) goMode('mid'); else onClose();
        };
        document.addEventListener('pointermove', mv, { passive: false }); document.addEventListener('pointerup', up); document.addEventListener('pointercancel', up);
    }
    const toggle = c => setSel(p => p.includes(c) ? p.filter(x => x !== c) : [...p, c]);
    const tick = h("svg", { viewBox: "0 0 20 20", "aria-hidden": "true" }, h("path", { d: "M4.5 10.5l3.5 3.5 7.5-8" }));
    const done = () => { if (sel.length) onDone(sel); };
    const row = i => { const on = multi ? sel.includes(i.code) : value === i.code;
        if (detail) return h("div", { key: i.code, className: "pk-r pk-d" }, h("i", { className: "dt", style: { background: i.col } }),
            h("span", { className: "t" }, h("b", null, i.t), i.s ? h("small", null, i.s) : null, i.e ? h("small", null, h("em", null, "Evaluasi "), i.e) : null));
        return h("button", { type: "button", key: i.code, role: "option", "aria-selected": on, className: "pk-r" + (on ? " on" : ""), onClick: () => multi ? toggle(i.code) : onPick(i.code) },
            h("i", { className: "dt", style: { background: i.col } }),
            h("span", { className: "t" }, h("b", null, i.t), i.s ? h("small", null, i.s) : null),
            multi ? h("span", { className: "ckb" }, tick) : h("span", { className: "rdo" })); };
    return ReactDOM.createPortal(h("div", { className: "modal-backdrop sheet-layer ap-bs al-bs", onClick: e => { if (e.target === e.currentTarget) onClose(); } },
        h("div", { ref: shRef, className: "tsel-sheet ap-bsheet al-sheet pk-sheet", role: "dialog", "aria-modal": "true", "aria-label": title, onPointerDown: dStart, style: full ? { height: FULL } : undefined,
            onClickCapture: e => { if (performance.now() - suppress.current < 350) { e.stopPropagation(); e.preventDefault(); } } },
            h("div", { className: "al-grab", role: "button", tabIndex: 0, "aria-label": "Tarik untuk memperbesar atau memperkecil", onKeyDown: e => { if (e.key === 'Enter') goMode(mode.current === 'full' ? 'mid' : 'full'); } }),
            h("div", { className: "al-sh" },
                h("button", { type: "button", className: "al-ib", "aria-label": "Tutup", onClick: onClose }, h("svg", { width: 22, height: 22, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 1.8, strokeLinecap: "round" }, h("path", { d: "M18 6L6 18M6 6l12 12" }))),
                h("div", { className: "al-shc" }, h("b", null, title), h("small", null, multi ? sub + (sel.length ? ' · ' + sel.length + ' dipilih' : '') : sub)),
                multi ? h("button", { type: "button", className: "al-ib ok", "aria-label": "Selesai", disabled: !sel.length, onClick: done }, h("svg", { width: 22, height: 22, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 2.2, strokeLinecap: "round", strokeLinejoin: "round" }, h("path", { d: "M5 12.5l4.5 4.5L19 7.5" }))) : h("span", { className: "al-ib ph" })),
            body ? h("div", { className: "pk-body" }, body) : h("div", { className: "pk-body", role: detail ? undefined : "listbox", "aria-multiselectable": !!multi },
                groups.map(g => h(React.Fragment, { key: g.name },
                    h("div", { className: "pk-g" }, h("i", { style: { background: g.col } }), g.name, g.note ? h("small", null, g.note) : null),
                    g.items.map(row)))),
            bar ? h("div", { className: "pk-bar cd-bar" }, bar) : multi && h("div", { className: "pk-bar" }, h("button", { type: "button", disabled: !sel.length, onClick: done }, sel.length ? "Selesai · " + sel.length + " dipilih" : "Pilih minimal 1 alasan")))), document.body);
}
/* Kode entry SOP (v5.13.5): 10 kode ENTRY-FT/RET/LANJ/TER/EXT0-H1/H2 dari katalog ENC. Dipakai di form Tambah trade. v5.14.6: pop-up gaya Alarm */
function EntrySelect({ value, onChange, error }) {
    const [open, setOpen] = useState(false);
    const E = window.ENC, cur = E.get(value);
    const groups = E.GROUPS.map(g => ({ name: g.name + ' · ' + g.range + (g.id === 'jenuh' || g.id === 'balik' ? ' (pelanggaran SOP)' : ''), col: g.items[0].col, note: '', items: g.items.map(e => ({ code: e.code, t: e.code, s: e.alarm, col: e.col })) }));
    return React.createElement(React.Fragment, null,
        React.createElement("button", { type: "button", className: "tsel zs-btn" + (error && !cur ? " zs-err" : ""), onClick: () => setOpen(true), "aria-haspopup": "dialog" },
            cur ? React.createElement("span", { className: "rv-sel" }, React.createElement("i", { className: "rv-dot", style: { background: cur.col } }), React.createElement("b", null, cur.code), React.createElement("span", null, "– " + cur.zname + ' · ' + cur.hour))
                : React.createElement("span", { className: "zs-ph" }, "Pilih kode entry…"),
            React.createElement(ChevronDown, { size: 15 })),
        open && React.createElement(PickSheet, { title: "Kode entry", sub: "Metode Satu Warna · pilih satu", groups: groups, value: value, onClose: () => setOpen(false), onPick: c => { setOpen(false); onChange(c); } }));
}
/* Review posisi (v5.13.3): pilih jenis TP / SL / ERR lalu kode dari katalog (RVC). v5.14.6: TP dan ERR pilih satu lewat pop-up berkelompok, SL pilih banyak alasan (ReasonSelect) */
function ReviewSelect({ type, value, onChange, error }) {
    const [open, setOpen] = useState(false);
    const T = window.RVC.TYPES[type], cur = window.RVC.get(value);
    return React.createElement(React.Fragment, null,
        React.createElement("button", { type: "button", className: "tsel zs-btn" + (error && !cur ? " zs-err" : ""), disabled: !T, onClick: () => T && setOpen(true), "aria-haspopup": "dialog" },
            cur ? React.createElement("span", { className: "rv-sel" }, React.createElement("i", { className: "rv-dot", style: { background: cur.col } }), React.createElement("b", null, cur.code), React.createElement("span", null, "– " + cur.name))
                : React.createElement("span", { className: "zs-ph" }, T ? "Pilih kode " + T.tag + "…" : "Pilih jenis review dulu"),
            React.createElement(ChevronDown, { size: 15 })),
        open && T && React.createElement(PickSheet, { title: type === 'tp' ? "Kode Take Profit" : "Kode Pelanggaran SOP", sub: type === 'tp' ? "Pilih satu · dikelompokkan per zona" : "Pilih satu · dikelompokkan", groups: window.RVC.groups(type), value: value, onClose: () => setOpen(false), onPick: c => { setOpen(false); onChange(c); } }));
}
/* Penyebab SL (v5.14.6): pilih satu atau lebih alasan; zona dan jam entry sudah ada di Kode entry jadi tidak diulang */
function ReasonSelect({ codes, entry, error, onChange }) {
    const h = React.createElement, R = window.RVC, [open, setOpen] = useState(false);
    const e = window.ENC.get(entry), list = codes.filter(c => R.get(c));
    const pickable = list.filter(c => { const m = R.get(c); return m && !m.legacy; });
    return h(React.Fragment, null,
        h("div", { className: "sl-ctx" }, h("i", { style: { background: e ? e.col : '#6b7280' } }), h("div", null, h("small", null, "Setup dari Kode entry (tidak perlu dipilih lagi)"), e ? h(React.Fragment, null, h("b", null, e.code), " · " + e.zname + " [" + e.hour + "]") : h("b", null, "Kode entry belum dipilih"))),
        h("div", { className: "at-lbl rv-lbl" }, "Penyebab SL", h("em", { className: "zs-req" }, "PILIH 1 ATAU LEBIH")),
        list.length > 0 && h("div", { className: "sl-chips" }, list.map(c => { const m = R.get(c); return h("span", { key: c, className: "sl-chip" }, h("i", { style: { background: m.col } }), m.name, h("button", { type: "button", "aria-label": "Hapus alasan " + m.name, onClick: () => onChange(list.filter(x => x !== c)) }, "×")); })),
        h("button", { type: "button", className: "sl-add" + (error && !list.length ? " zs-err" : ""), onClick: () => setOpen(true), "aria-haspopup": "dialog" }, list.length ? "+ Tambah atau ubah alasan" : "+ Pilih alasan SL"),
        list.length > 0 && h("p", { className: "sl-cnt" }, list.length + " alasan dipilih"),
        open && h(PickSheet, { title: "Penyebab Stop Loss", sub: "Pilih satu atau lebih", multi: true, groups: R.groups('sl'), value: pickable, onClose: () => setOpen(false), onDone: sel => { setOpen(false); onChange(sel); } }));
}
function ReviewBlock({ type, value, values, entry, required, error, onType, onCode, onReasons }) {
    const h = React.createElement, R = window.RVC;
    const codes = R.codesOf({ rv: value, rvs: values });
    return h("div", { className: "rv-blk" },
        h("div", { className: "rv-h" }, h("b", null, "Review posisi"), h("small", null, required ? "Wajib diisi saat posisi ditutup" : "Pilih kode TP, SL atau ERR")),
        h("div", { className: "at-lbl rv-lbl" }, "Jenis review", required && h("em", { className: "zs-req" }, "WAJIB")),
        h("div", { className: "at-chips rv3", role: "group", "aria-label": "Jenis review" }, R.ORDER.map(t => h("button", { type: "button", key: t, className: (type === t ? 'on ' : '') + 'm-' + (t === 'er' ? 'er' : t), "aria-pressed": type === t, onClick: () => onType(t) }, R.TYPES[t].tag, h("small", null, R.TYPES[t].name)))),
        type === 'sl' && onReasons
            ? h(ReasonSelect, { codes: codes, entry: entry, error: error, onChange: onReasons })
            : h(React.Fragment, null,
                h("div", { className: "at-lbl rv-lbl" }, "Kode & alasan", required && h("em", { className: "zs-req" }, "WAJIB")),
                h(ReviewSelect, { type: type, value: value, error: error, onChange: onCode })),
        error && !codes.length && h("div", { className: "zs-em", role: "alert" }, "Pilih jenis dan kode review sebelum menyimpan"));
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
        open && React.createElement(PickSheet, { title: withTime ? "Pilih tanggal dan jam" : "Pilih tanggal", sub: show === 'Pilih tanggal' ? '' : `${fmtLong(sel)}${withTime ? ', ' + p2(d.getHours()) + ':' + p2(d.getMinutes()) + (withSec ? ':' + p2(d.getSeconds()) : '') : ''}`, onClose: () => setOpen(false),
            bar: React.createElement("button", { type: "button", className: "cd-save", onClick: done }, "Setel"),
            body: React.createElement("div", { className: "dp-in" },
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
                    withSec && React.createElement("div", { className: "dp-col" }, col(60, d.getSeconds(), sc => setD(new Date(d.getFullYear(), d.getMonth(), d.getDate(), d.getHours(), d.getMinutes(), sc)))))
            ) }));
}
