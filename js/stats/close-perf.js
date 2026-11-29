/* Performa Close (v5.13.3): hasil posisi menurut kode review saat posisi ditutup (TP / SL / ERR, katalog RVC).
   Tampilannya mengikuti Performa Posisi: matriks jenis x (Sesi | Hari | Minggu | Bulan | Tahun), batang perbandingan per kolom,
   dan "Keterangan kode". Ketuk angka di matriks -> rincian kode kolom itu muncul di Keterangan kode (batang tidak berubah). */
"use strict";
const CP_RGB = { tp: '34,181,115', sl: '239,107,123', er: '240,180,41' };
function ClosePerf({ account, trades, rangeText, hubHead, flat, onRange, rangeOn, onAll }) {
    const h = React.createElement, R = window.RVC;
    const eppV = useEpp('close');
    const recs = useMemo(() => epBuild(trades), [trades]);
    const [dim, setDim] = useState('Sesi');
    const [menu, setMenu] = useState(false);
    const [sel, setSel] = useState(null);
    useBackLayer(menu, () => setMenu(false));
    const [sc, setSc] = useState({ i: 0 });
    const scrRef = useRef(null), menuRef = useRef(null), legRef = useRef(null);
    useEffect(() => {
        if (!menu) return;
        const off = e => { if (menuRef.current && !menuRef.current.contains(e.target)) setMenu(false); };
        const esc = e => { if (e.key === 'Escape') setMenu(false); };
        document.addEventListener('pointerdown', off); document.addEventListener('keydown', esc);
        return () => { document.removeEventListener('pointerdown', off); document.removeEventListener('keydown', esc); };
    }, [menu]);
    useEffect(() => { if (scrRef.current) scrRef.current.scrollLeft = 0; setSc({ i: 0 }); setSel(null); }, [dim]);
    useEffect(() => { if (sel && legRef.current) { try { legRef.current.scrollIntoView({ behavior: 'smooth', block: 'start' }); } catch (e) { } } }, [sel]);
    const rangeLbl = !rangeText || rangeText === 'All time' ? 'Semua periode' : rangeText;
    const coded = useMemo(() => recs.filter(r => R.get(r.rv)), [recs]);
    const noRv = recs.length - coded.length;
    if (!coded.length) return h('div', { className: (flat ? 'pg' : 'pe-card') + ' ep' },
        hubHead({ sub: `Kode review · ${rangeLbl}` }),
        h('p', { className: 'pe-empty' }, recs.length
            ? 'Belum ada trade yang punya kode review. Pilih kode TP, SL atau ERR saat menutup posisi, atau lewat Edit trade untuk trade lama.'
            : (rangeOn ? 'Belum ada trade closed pada rentang tanggal ini.' : 'Belum ada trade closed. Tutup posisi dan pilih kode review untuk melihat alasan TP, SL dan pelanggaran SOP.')),
        rangeOn && onRange && h('div', { className: 'ep-ea' }, h('button', { type: 'button', onClick: onRange }, 'Ubah tanggal'), onAll && h('button', { type: 'button', onClick: onAll }, 'Semua waktu')));

    const IDS = R.ORDER, T = R.TYPES;
    const tn = n => n > 0 ? 'pos' : n < 0 ? 'neg' : 'zero';
    const cols = epCols(dim, coded), nCol = cols.length, vis = nCol > 3 ? 5 : 3;
    const fm = n => money(n, account.currency);
    const sg = n => n > 0 ? `+${fm(n)}` : n < 0 ? `−${fm(Math.abs(n))}` : fm(0);
    const sgc = v => Math.abs(v) >= 1000 ? `${v > 0 ? '+' : '−'}$${(Math.abs(v) / 1000).toFixed(1)}k` : sg(v);
    const pf = v => { const a = Math.abs(v), t = (vis === 5 && a >= 1000) ? `${(a / 1000).toFixed(1)}k` : a.toFixed(1); return `${v > 0 ? '+' : v < 0 ? '−' : ''}${t}`; };
    const sgx = eppV ? pf : (vis === 5 ? sgc : sg);
    const mv = s => eppV ? s.pips : s.net;
    const inCol = (r, c) => epKeyOf(dim, r) === c.key;
    const grid = IDS.map(t => cols.map(c => epStat(coded.filter(r => R.typeOf(r.rv) === t && inCol(r, c)))));
    const tots = cols.map(c => epStat(coded.filter(r => inCol(r, c))));
    const maxAbs = Math.max(1, ...grid.flat().map(s => Math.abs(mv(s))));
    const selCi = sel ? cols.findIndex(c => c.key === sel.key) : -1;
    const sl = selCi >= 0 ? sel : null;
    const onScroll = () => {
        const el = scrRef.current; if (!el || nCol <= vis) return;
        const step = el.scrollWidth / nCol;
        const i = Math.max(0, Math.min(nCol - vis, Math.round(el.scrollLeft / step)));
        setSc(p => p.i === i ? p : { i });
    };
    const pick = (t, c) => setSel(p => p && p.t === t && p.key === c.key ? null : { t, key: c.key });
    const cell = (t, ti, ci) => {
        const s = grid[ti][ci], c = cols[ci];
        if (!s.n) return h('div', { key: t, className: 'ep-cx em' }, '–');
        const a = .14 + Math.min(1, Math.abs(mv(s)) / maxAbs) * .5, on = sl && sl.t === t && sl.key === c.key;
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
            h('div', { className: 'stk' }, IDS.map((k, ti) => { const g = grid[ti][ci]; return g.n ? h('i', { key: k, className: sl && sl.t === k && sl.key === c.key ? 'rv-ring' : '', style: { flex: g.n, background: T[k].col } }, Math.round(g.n / t * 100) + '%') : null; })));
    });
    const dots = h('div', { className: 'ep-legend' }, IDS.map(k => h('span', { key: k }, h('i', { style: { background: T[k].col } }), T[k].tag)));
    const hint = sl
        ? h('button', { type: 'button', className: 'rv-chip', onClick: () => setSel(null), 'aria-label': 'Tutup rincian kode' }, h('i', { style: { background: T[sl.t].col } }), `${cols[selCi].label} · ${T[sl.t].tag} · rincian di Keterangan kode`, h('em', null, '↓'))
        : h('p', { className: 'rv-hint' }, 'Ketuk persen di tabel untuk melihat rincian kode');

    /* ======= Keterangan kode ======= */
    const cnt = (code, c) => coded.filter(r => r.rv === code && (!c || inCol(r, c))).length;
    const codeRow = (cd, n, of) => {
        const pc = of ? Math.round(n / of * 100) : 0;
        return h('div', { key: cd.code, className: 'rv-lg' + (n === 0 ? ' z' : '') },
            h('i', { style: { background: cd.col } }),
            h('div', null, h('b', null, cd.code), h('small', null, cd.name), of ? h('span', { className: 'bar' }, h('u', { style: { width: pc + '%', background: cd.col } })) : null),
            h('em', null, n, of ? h('small', null, ` · ${pc}%`) : null));
    };
    const legendAll = IDS.map(k => {
        const tot = grid[IDS.indexOf(k)].reduce((a, s) => a + s.n, 0);
        return h('div', { key: k }, h('div', { className: 'rv-lgh' }, h('i', { style: { background: T[k].col } }), `${T[k].tag} · ${T[k].name}`, h('small', null, `${tot} posisi`)),
            R.list(k).map(cd => codeRow(cd, cnt(cd.code), 0)));
    });
    const legendSel = () => {
        const c = cols[selCi], k = sl.t, n0 = grid[IDS.indexOf(k)][selCi].n;
        return h(React.Fragment, null,
            h('div', { className: 'rv-lgh', style: { marginTop: 4 } }, h('i', { style: { background: T[k].col } }), `${c.label} · ${T[k].tag} · ${T[k].name}`, h('small', null, `${n0} dari ${tots[selCi].n} posisi`)),
            R.list(k).map(cd => codeRow(cd, cnt(cd.code, c), n0)),
            IDS.filter(x => x !== k).map(x => h('div', { key: x, className: 'rv-lgh rv-dim', style: { margin: '14px 0 0' } }, h('i', { style: { background: T[x].col } }), `${T[x].tag} · ${T[x].name}`, h('small', null, `${grid[IDS.indexOf(x)][selCi].n} posisi · ${c.label}`))));
    };

    /* ======= tab bar: pilihan waktu ======= */
    const colCount = d => epCols(d, coded).length;
    const views = onRange ? ['Sesi', 'Hari', 'Minggu', 'Bulan', 'Tahun', 'Custom date range'] : ['Sesi', 'Hari', 'Minggu', 'Bulan', 'Tahun'];
    const pickView = v => { if (v === 'Custom date range') { setMenu(false); if (onRange) onRange(); return; } setDim(v); setMenu(false); };
    const tabs = h('div', { className: 'ep-tabs ep-sel', ref: menuRef },
        h('div', { className: 'ep-sl2' }, h('b', null, 'Lihat per'), h('small', null, 'Atur pengelompokan')),
        h('button', { type: 'button', className: 'sel', 'aria-haspopup': 'listbox', 'aria-expanded': menu, onClick: () => setMenu(m => !m) }, h('span', null, dim), h(Icon, { name: 'ChevronDown', size: 16, className: menu ? 'up' : '' })),
        menu && h('div', { className: 'ep-dd', role: 'listbox' }, views.map(v => h(React.Fragment, { key: v },
            v === 'Custom date range' && h('i', { className: 'sep' }),
            v === 'Custom date range'
                ? h('button', { type: 'button', role: 'option', 'aria-selected': !!rangeOn, className: 'o cr' + (rangeOn ? ' act' : ''), onClick: () => pickView(v) }, h(Icon, { name: 'CalendarRange', size: 16 }), 'Custom date range', rangeOn ? h('small', null, rangeLbl) : null)
                : h('button', { type: 'button', role: 'option', 'aria-selected': v === dim, className: 'o' + (v === dim ? ' on' : ''), onClick: () => pickView(v) }, v, v !== 'Sesi' ? h('small', null, colCount(v) + ' kolom') : null)))));

    return h('div', { className: (flat ? 'pg' : 'pe-card') + ' ep' },
        hubHead({ sub: `Kode review · ${coded.length} trade · ${rangeLbl}` }),
        tabs,
        h('div', { className: 'ep-sl' }, `Review × ${dimLow} (posisi · persen · ${eppV ? 'pips' : 'P&L'})`),
        matrix, sbar,
        h('div', { className: 'ep-legend' }, IDS.map(k => h('span', { key: k }, h('i', { style: { background: T[k].col } }), T[k].tag)), h('span', null, 'Makin pekat = makin besar')),
        h('div', { className: 'ep-sl', style: { marginTop: 16 } }, `Perbandingan TP, SL dan ERR per ${dimLow}`),
        hint, mix, dots,
        h('div', { className: 'ep-sl rv-legt', ref: legRef, style: { marginTop: 22 } }, 'Keterangan kode'),
        sl ? legendSel() : legendAll,
        h('p', { className: 'pe-note' }, 'Setiap posisi closed punya satu kode review: TP, SL atau ERR (pelanggaran SOP). Persen dihitung dari semua posisi pada kolom itu.' + (noRv > 0 ? ` ${noRv} posisi lama tanpa kode tidak masuk tabel, tapi tetap dihitung di total P&L. Kodenya bisa diisi lewat Edit trade.` : '')));
}
