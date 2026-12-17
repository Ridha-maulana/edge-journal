/* Performa Close (v5.13.3): hasil posisi menurut kode review saat posisi ditutup (TP / SL / ERR, katalog RVC).
   Tampilannya mengikuti Performa Posisi: matriks jenis x (Sesi | Hari | Minggu | Bulan | Tahun), batang perbandingan per kolom,
   dan "Keterangan kode". Ketuk kotak di matriks (boleh banyak) -> rincian kode kotak itu muncul di Keterangan kode; kalau tidak ada yang diketuk, Keterangan kode tidak tampil. Hanya kode yang ada isinya yang ditampilkan (v5.13.6). */
"use strict";
const CP_RGB = { tp: '34,181,115', sl: '239,107,123', er: '240,180,41' };
function ClosePerf({ account, trades, rangeText, hubHead, flat, onRange, rangeOn, onAll }) {
    const h = React.createElement, R = window.RVC;
    const eppV = useEpp('close');
    const recs = useMemo(() => epBuild(trades), [trades]);
    const [dim, setDim] = useState('Sesi');
    const [menu, setMenu] = useState(false);
    const [sels, setSels] = useState([]); /* kotak yang diketuk (boleh banyak): [{ id: jenis, key: kolom }] */
    useBackLayer(menu, () => setMenu(false));
    const [sc, setSc] = useState({ i: 0 });
    const scrRef = useRef(null), menuRef = useRef(null), legRef = useRef(null);
    useEffect(() => {
        if (!menu) return;
        const off = e => { if (e.target.closest && e.target.closest('.pk-sheet')) return; if (menuRef.current && !menuRef.current.contains(e.target)) setMenu(false); };
        const esc = e => { if (e.key === 'Escape') setMenu(false); };
        document.addEventListener('pointerdown', off); document.addEventListener('keydown', esc);
        return () => { document.removeEventListener('pointerdown', off); document.removeEventListener('keydown', esc); };
    }, [menu]);
    const prevN = useRef(0);
    useEffect(() => { if (scrRef.current) scrRef.current.scrollLeft = 0; setSc({ i: 0 }); setSels([]); }, [dim]);
    useEffect(() => { if (sels.length > prevN.current && legRef.current) { try { legRef.current.scrollIntoView({ behavior: 'smooth', block: 'start' }); } catch (e) { } } prevN.current = sels.length; }, [sels]);
    const rangeLbl = !rangeText || rangeText === 'All time' ? 'Semua periode' : rangeText;
    const coded = useMemo(() => recs.filter(r => R.get(r.rv)), [recs]);
    const noRv = recs.length - coded.length;
    if (!coded.length) return h('div', { className: (flat ? 'pg' : 'pe-card') + ' ep' },
        hubHead({ sub: `Kode review · ${rangeLbl}` }),
        h('p', { className: 'pe-empty' }, recs.length
            ? 'Belum ada eksekusi yang punya kode review. Pilih kode TP, SL atau ERR saat menutup posisi, atau lewat Edit eksekusi untuk eksekusi lama.'
            : (rangeOn ? 'Belum ada eksekusi closed pada rentang tanggal ini.' : 'Belum ada eksekusi closed. Tutup posisi dan pilih kode review untuk melihat alasan TP, SL dan pelanggaran SOP.')),
        rangeOn && onRange && h('div', { className: 'ep-ea' }, h('button', { type: 'button', onClick: onRange }, 'Ubah tanggal'), onAll && h('button', { type: 'button', onClick: onAll }, 'Semua waktu')));

    const IDS = R.ORDER, T = R.TYPES;
    const tn = n => n > 0 ? 'pos' : n < 0 ? 'neg' : 'zero';
    const cols = epCols(dim, coded), nCol = cols.length, vis = nCol > 3 ? 5 : 3;
    const fm = n => money(n, account.currency);
    const sg = n => n > 0 ? `+${fm(n)}` : n < 0 ? `−${fm(Math.abs(n))}` : fm(0);
    const sgc = v => Math.abs(v) >= 1000 ? `${v > 0 ? '+' : '−'}${curSym(account.currency)}${kfmt(Math.abs(v))}` : sg(v);
    const pf = v => { const a = Math.abs(v), t = (vis === 5 && a >= 1000) ? `${(a / 1000).toFixed(1)}k` : a.toFixed(1); return `${v > 0 ? '+' : v < 0 ? '−' : ''}${t}`; };
    const sgx = eppV ? pf : (vis === 5 ? sgc : sg);
    const mv = s => eppV ? s.pips : s.net;
    const inCol = (r, c) => epKeyOf(dim, r) === c.key;
    const grid = IDS.map(t => cols.map(c => epStat(coded.filter(r => R.typeOf(r.rv) === t && inCol(r, c)))));
    const tots = cols.map(c => epStat(coded.filter(r => inCol(r, c))));
    const maxAbs = Math.max(1, ...grid.flat().map(s => Math.abs(mv(s))));
    const isSel = (t, key) => sels.some(x => x.id === t && x.key === key);
    const selGroups = epGroup(sels, IDS).map(o => ({ ...o, ci: cols.findIndex(c => c.key === o.key) })).filter(o => o.ci >= 0);
    const nSel = selGroups.reduce((a, o) => a + o.ids.length, 0);
    const onScroll = () => {
        const el = scrRef.current; if (!el || nCol <= vis) return;
        const step = el.scrollWidth / nCol;
        const i = Math.max(0, Math.min(nCol - vis, Math.round(el.scrollLeft / step)));
        setSc(p => p.i === i ? p : { i });
    };
    const pick = (t, c) => setSels(p => p.some(x => x.id === t && x.key === c.key) ? p.filter(x => !(x.id === t && x.key === c.key)) : [...p, { id: t, key: c.key }]);
    const cell = (t, ti, ci) => {
        const s = grid[ti][ci], c = cols[ci];
        if (!s.n) return h('div', { key: t, className: 'ep-cx em' }, '–');
        const a = .14 + Math.min(1, Math.abs(mv(s)) / maxAbs) * .5, on = isSel(t, c.key);
        return h('div', { key: t, className: 'ep-cx rv-cx' + (on ? ' rv-pick' : ''), role: 'button', tabIndex: 0, 'aria-pressed': !!on, 'aria-label': `${T[t].tag} ${c.label}: lihat rincian kode`, style: { background: `rgba(${CP_RGB[t]},${a.toFixed(3)})` }, onClick: () => pick(t, c), onKeyDown: e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); pick(t, c); } } },
            h('b', null, `${s.n} · ${Math.round(s.n / tots[ci].n * 100)}%`), h('small', null, sgx(mv(s))));
    };
    const matrix = h('div', { className: 'ep-mxw' + (vis === 5 ? ' w5' : '') },
        h('div', { className: 'ep-mxl' },
            h('div', { className: 'hd' }),
            IDS.map(t => h('div', { key: t, className: 'zl' }, h('i', { style: { background: T[t].col } }), T[t].tag)),
            h('div', { className: 'tl' }, 'Total')),
        h('div', { className: 'ep-scrw' },
            h('div', { className: 'ep-scr', ref: scrRef, onScroll },
                h('div', { className: 'ep-trk' }, cols.map((c, ci) => h('div', { key: c.key, className: 'ep-col' },
                    h('div', { className: 'ep-ch' }, c.label),
                    IDS.map((t, ti) => cell(t, ti, ci)),
                    h('div', { className: 'ep-cx tt' }, h('span', { className: 'n' }, tots[ci].n), h('span', { className: tn(mv(tots[ci])) }, sgx(mv(tots[ci])))))))),
            nCol > vis && sc.i > 0 && h('i', { className: 'ep-fade l' }),
            nCol > vis && sc.i < nCol - vis && h('i', { className: 'ep-fade r' })));
    const sbar = nCol > vis && h('div', { className: 'ep-sbar' + (vis === 5 ? ' w5' : '') },
        h('span', null, `${cols[sc.i].label}–${cols[Math.min(nCol - 1, sc.i + vis - 1)].label}`),
        h('div', { className: 'tr' }, h('i', { className: 'th', style: { width: `${vis / nCol * 100}%`, left: `${sc.i / nCol * 100}%` } })),
        h('span', null, sc.i >= nCol - vis ? '‹ geser' : 'geser ›'));
    const dimLow = dim.toLowerCase();
    const mix = cols.map((c, ci) => {
        const t = tots[ci].n; if (!t) return null;
        return h('div', { key: c.key, className: 'ep-mx' },
            h('div', { className: 'lab' }, h('span', null, c.label), h('small', null, `${t} posisi`)),
            h('div', { className: 'stk' }, IDS.map((k, ti) => { const g = grid[ti][ci]; return g.n ? h('i', { key: k, className: isSel(k, c.key) ? 'rv-ring' : '', style: { flex: g.n, background: T[k].col } }, Math.round(g.n / t * 100) + '%') : null; })));
    });
    const dots = h('div', { className: 'ep-legend' }, IDS.map(k => h('span', { key: k }, h('i', { style: { background: T[k].col } }), T[k].tag)));
    const hint = nSel
        ? h('button', { type: 'button', className: 'rv-chip', onClick: () => setSels([]), 'aria-label': 'Tutup semua rincian kode' }, h('i', { style: { background: '#22b573' } }), `${nSel} kotak dipilih \u00B7 rincian di Keterangan kode`, h('em', null, '\u2193'))
        : h('p', { className: 'rv-hint' }, 'Ketuk persen di tabel untuk melihat rincian kode');

    /* ======= Keterangan kode ======= */
    const cnt = (code, c) => coded.filter(r => (r.rvs && r.rvs.length ? r.rvs.includes(code) : r.rv === code) && (!c || inCol(r, c))).length; /* v5.14.6: SL boleh banyak alasan, tiap alasan dihitung */
    const codeRow = (cd, n, of) => {
        const pc = of ? Math.round(n / of * 100) : 0;
        return h('div', { key: cd.code, className: 'rv-lg' + (n === 0 ? ' z' : '') },
            h('i', { style: { background: cd.col } }),
            h('div', null, h('b', null, cd.code), h('small', null, cd.name), of ? h('span', { className: 'bar' }, h('u', { style: { width: pc + '%', background: cd.col } })) : null),
            h('em', null, n, of ? h('small', null, ` · ${pc}%`) : null));
    };
    /* hanya kode yang ada isinya yang ditampilkan; satu judul per kolom, isinya semua jenis yang diketuk di kolom itu */
    const legendSel = () => selGroups.map(({ key, ids, ci }) => {
        const c = cols[ci], n0 = ids.reduce((a, k) => a + grid[IDS.indexOf(k)][ci].n, 0);
        return h('div', { key },
            epHead(h, ids.map(k => T[k].col), `${c.label} \u00B7 ${ids.map(k => T[k].name).join(" - ")}`, `${n0} dari ${tots[ci].n} posisi`),
            ids.map(k => R.list(k).map(cd => ({ cd, n: cnt(cd.code, c) })).filter(o => o.n > 0).map(o => codeRow(o.cd, o.n, n0))));
    });

    /* ======= tab bar: pilihan waktu ======= */
    const colCount = d => epCols(d, coded).length;
    const views = onRange ? ['Sesi', 'Hari', 'Minggu', 'Bulan', 'Tahun', 'Custom date range'] : ['Sesi', 'Hari', 'Minggu', 'Bulan', 'Tahun'];
    const pickView = v => { if (v === 'Custom date range') { setMenu(false); if (onRange) onRange(); return; } setDim(v); setMenu(false); };
    const tabs = h('div', { className: 'ep-tabs ep-sel', ref: menuRef },
        h('div', { className: 'ep-sl2' }, h('b', null, 'Lihat per'), h('small', null, 'Atur pengelompokan')),
        h('button', { type: 'button', className: 'sel', 'aria-haspopup': 'listbox', 'aria-expanded': menu, onClick: () => setMenu(m => !m) }, h('span', null, dim), h(Icon, { name: 'ChevronDown', size: 16, className: menu ? 'up' : '' })),
        menu && h(PickSheet, { title: 'Lihat per', sub: 'Atur pengelompokan', onClose: () => setMenu(false),
            body: h('div', { role: 'listbox' }, views.map(v => h(React.Fragment, { key: v },
                (v === 'Custom date range') && h('div', { className: 'pk-sep' }),
                v === 'Custom date range'
                    ? h('button', { type: 'button', role: 'option', 'aria-selected': !!rangeOn, className: 'pk-r pk-tool' + (rangeOn ? ' on' : ''), onClick: () => pickView(v) }, h('i', { className: 'ic' }, h(Icon, { name: 'CalendarRange', size: 18 })), h('span', { className: 't' }, h('b', null, 'Custom date range'), rangeOn ? h('small', null, rangeLbl) : null), h('span', { className: 'rdo' }))
                    : h('button', { type: 'button', role: 'option', 'aria-selected': v === dim, className: 'pk-r pk-tool' + (v === dim ? ' on' : ''), onClick: () => pickView(v) }, h('i', { className: 'ic' }, h(Icon, { name: PK_VIEW[v] || 'Calendar', size: 18 })), h('span', { className: 't' }, h('b', null, v)), (v !== 'Sesi' ? h('small', { className: 'pk-v' }, colCount(v) + ' kolom') : null), h('span', { className: 'rdo' }))))) }));

    return h('div', { className: (flat ? 'pg' : 'pe-card') + ' ep' },
        hubHead({ sub: `Kode review · ${coded.length} eksekusi · ${rangeLbl}` }),
        tabs,
        h('div', { className: 'ep-sl' }, `Review × ${dimLow} (posisi · persen · ${eppV ? 'pips' : 'P&L'})`),
        matrix, sbar,
        h('div', { className: 'ep-legend' }, IDS.map(k => h('span', { key: k }, h('i', { style: { background: T[k].col } }), T[k].tag)), h('span', null, 'Makin pekat = makin besar')),
        h('div', { className: 'ep-sl', style: { marginTop: 16 } }, `Perbandingan TP, SL dan ERR per ${dimLow}`),
        hint, mix, dots,
        nSel > 0 && h('div', { className: 'ep-sl rv-legt', ref: legRef, style: { marginTop: 22 } }, 'Keterangan kode'),
        nSel > 0 && legendSel(),
        h('p', { className: 'pe-note' }, 'Setiap posisi closed punya kode review: TP, SL atau ERR (pelanggaran SOP). Satu posisi SL bisa punya beberapa alasan, jadi jumlah persen alasan SL boleh lebih dari 100%. Persen dihitung dari semua posisi pada kolom itu.' + (noRv > 0 ? ` ${noRv} posisi lama tanpa kode tidak masuk tabel, tapi tetap dihitung di total P&L. Kodenya bisa diisi lewat Edit eksekusi.` : '')));
}
