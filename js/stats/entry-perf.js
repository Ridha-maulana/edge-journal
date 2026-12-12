/* Performa per entri / posisi (v5.11.7): hasil trading dikelompokkan menurut zona entry Metode
   (Retest / Follow Trend / Lanjutan / Zona Jenuh / Zona Pembalikan). v5.13.5: ketuk kotak matriks (boleh beberapa) -> rincian 10 kode ENTRY-xx-H1/H2 muncul di Keterangan kode. Dua tab:
   - Per waktu : matriks zona × (Sesi | Hari | Minggu | Bulan | Tahun), 3 kolom kalau isinya <= 3, 5 kolom (bisa digeser) kalau lebih (v5.12.1)
   Judul kartu bisa dipilih: "Performa per entri" (baris = zona) atau "Performa per posisi" (baris = Target / Batas Risiko / Impas).
   - Ringkasan : penyumbang profit / penggerus, kontribusi P&L, kartu zona + detail (Wilson 95%, PF, ekspektasi) */
"use strict";
const EP_MON = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];
const EP_DAYS = ['Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sab–Min'];
const EP_ZIDS = ['retest', 'follow', 'lanjut', 'jenuh', 'balik'];
const EP_SHORT = { retest: 'Retest', follow: 'Follow Trend', lanjut: 'Lanjutan', jenuh: 'Zona Jenuh', balik: 'Zona Pembalikan', none: 'Belum ada zona' };
const EP_COL = { retest: '#f0b429', follow: '#0f8f55', lanjut: '#4be0a8', jenuh: '#ef6b7b', balik: '#f97316', none: '#6b7280' };
const EP_DIMS = ['Tahun', 'Bulan', 'Minggu', 'Hari', 'Sesi'];
const EP_DIM_SUB = { Tahun: 'Tiap tahun yang ada eksekusi', Bulan: 'Tiap bulan yang ada eksekusi', Minggu: 'Minggu ke-1 sampai ke-5 dalam bulan', Hari: 'Senin sampai Jumat (+ akhir pekan)', Sesi: 'Asia · London · New York' };
const EP_SAMPLE_MIN = 30, EP_SAMPLE_SOP = 100;
const EP_OUT = ['win', 'loss', 'be'], EP_OUT_STACK = ['win', 'be', 'loss'];
const EP_OUT_NAME = { win: 'Target', loss: 'Batas Risiko', be: 'Impas' };
const EP_OUT_COL = { win: '#22b573', loss: '#ef6b7b', be: '#6b7280' };
/* Keterangan kode (v5.13.8): kotak yang diketuk dikelompokkan per kolom (sesi / hari / ...). Satu kolom = satu judul, isi baris semua kotak di kolom itu. */
function epGroup(sels, rowIds) {
    const g = [];
    sels.forEach(x => { let o = g.find(y => y.key === x.key); if (!o) g.push(o = { key: x.key, ids: [] }); o.ids.push(x.id); });
    g.forEach(o => o.ids.sort((a, b) => rowIds.indexOf(a) - rowIds.indexOf(b)));
    return g;
}
function epHead(h, cols, title, right) {
    return h('div', { className: 'rv-lgh' + (cols.length > 2 ? ' long' : '') }, h('span', { className: 'dots' }, cols.map((c, i) => h('i', { key: i, style: { background: c } }))), h('span', { className: 'tt' }, h('span', { className: 'tl' }, title), h('small', null, right)));
}
const epOutOf = r => r.pnl > 0 ? 'win' : r.pnl < 0 ? 'loss' : 'be';

/* satu trade closed -> catatan ringkas (waktu WIB, sama dengan kartu Performa per bulan) */
function epBuild(trades) {
    const out = [];
    (trades || []).forEach(t => {
        if (t.status !== 'closed') return;
        try {
            const w = wib(t.date), y = Number(w.year), m = Number(w.mi), d = Number(w.day.slice(8, 10));
            if (!y || m < 0 || m > 11 || !d) return;
            const off = (new Date(y, m, 1).getDay() + 6) % 7;
            const di = (new Date(y, m, d, 12).getDay() + 6) % 7;
            out.push({
                z: METODE.zoneOf(t.zone) ? t.zone : '', en: window.ENC.canon(t.en), y: String(y), mk: `${y}-${String(m + 1).padStart(2, '0')}`, wk: Math.floor((d - 1 + off) / 7) + 1,
                di: Math.min(di, 5), rv: window.RVC ? (window.RVC.canon(t.rv) || '') : (t.rv || ''), rvs: window.RVC ? window.RVC.codesOf(t) : [], ses: sesOf(new Date(t.date).getTime()), pnl: Number(t.pnl) || 0, pips: Number(tradePips(t)) || 0
            });
        } catch (e) { /* tanggal rusak: lewati */ }
    });
    return out;
}
/* statistik satu kelompok. Win rate = untung / semua posisi closed (BE ikut penyebut, sama dengan Performa per bulan) */
function epStat(rs) {
    let w = 0, l = 0, be = 0, gp = 0, gl = 0, net = 0, pp = 0, wp = 0, lp = 0;
    rs.forEach(r => { net += r.pnl; pp += r.pips; if (r.pnl > 0) { w++; gp += r.pnl; wp += r.pips; } else if (r.pnl < 0) { l++; gl -= r.pnl; lp += r.pips; } else be++; });
    const n = rs.length, p = n ? w / n : 0, z = 1.96;
    let lo = 0, hi = 0;
    if (n) { const d = 1 + z * z / n, c = (p + z * z / (2 * n)) / d, hw = z * Math.sqrt(p * (1 - p) / n + z * z / (4 * n * n)) / d; lo = Math.max(0, c - hw) * 100; hi = Math.min(1, c + hw) * 100; }
    return { n, w, l, be, net, gp, gl, wr: p * 100, lo, hi, pf: gl > 0 ? gp / gl : (gp > 0 ? Infinity : null), exp: n ? net / n : 0, avgW: w ? gp / w : 0, avgL: l ? -gl / l : 0, pips: pp, avgP: n ? pp / n : 0, avgWP: w ? wp / w : 0, avgLP: l ? lp / l : 0 };
}
/* kolom matriks menurut pilihan waktu */
function epCols(dim, recs) {
    const multiYear = new Set(recs.map(r => r.y)).size > 1;
    if (dim === 'Tahun') return [...new Set(recs.map(r => r.y))].sort().map(k => ({ key: k, label: k }));
    if (dim === 'Bulan') return [...new Set(recs.map(r => r.mk))].sort().map(k => ({ key: k, label: EP_MON[Number(k.slice(5, 7)) - 1] + (multiYear ? ' ' + k.slice(2, 4) : '') }));
    if (dim === 'Minggu') { const mx = Math.max(0, ...recs.map(r => r.wk)); return Array.from({ length: mx }, (_, i) => ({ key: i + 1, label: 'Mgg ' + (i + 1) })); }
    if (dim === 'Hari') { const n = recs.some(r => r.di === 5) ? 6 : 5; return Array.from({ length: n }, (_, i) => ({ key: i, label: EP_DAYS[i] })); }
    return SESSIONS.map(s => s.name).filter(n => n !== 'Sepi' || recs.some(r => r.ses === 'Sepi')).map(n => ({ key: n, label: n }));
}
const epKeyOf = (dim, r) => dim === 'Tahun' ? r.y : dim === 'Bulan' ? r.mk : dim === 'Minggu' ? r.wk : dim === 'Hari' ? r.di : r.ses;

/* Pilihan tampilan P&L / Pips untuk Performa Entri dan Posisi (v5.12.10): disimpan per halaman, saklarnya ada di pop up menu */
const eppGet = m => { try { return localStorage.getItem('ej3-epp-' + m) === '1'; } catch (e) { return false; } };
const eppSet = (m, v) => { try { localStorage.setItem('ej3-epp-' + m, v ? '1' : '0'); } catch (e) { } window.dispatchEvent(new Event('ej-epp')); };
function useEpp(m) {
    const [v, setV] = useState(() => eppGet(m));
    useEffect(() => { const f = () => setV(eppGet(m)); f(); window.addEventListener('ej-epp', f); return () => window.removeEventListener('ej-epp', f); }, [m]);
    return v;
}
function EppSwitch({ mode }) {
    const on = useEpp(mode), flip = e => { e.stopPropagation(); eppSet(mode, !on); };
    return React.createElement("span", { className: 'epp-sw' + (on ? ' on' : ''), role: 'switch', 'aria-checked': on, 'aria-label': 'Tampilkan pips', tabIndex: 0, onClick: flip, onKeyDown: e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); flip(e); } } },
        React.createElement("small", null, 'Pips'), React.createElement("i", { className: 'fxm-sw' }));
}

function EntryPerf({ account, trades, rangeText, mode, hubHead, flat, onRange, rangeOn, onAll }) {
    const h = React.createElement;
    const fm = n => money(n, account.currency);
    const sg = n => n > 0 ? `+${fm(n)}` : n < 0 ? `−${fm(Math.abs(n))}` : fm(0);
    const tn = n => n > 0 ? 'pos' : n < 0 ? 'neg' : 'zero';
    const pp = v => `${v > 0 ? '+' : v < 0 ? '−' : ''}${Math.abs(v).toFixed(1)} pips`;
    const eppV = useEpp(mode);
    const [metric, setMetric] = useState(eppV ? 'pips' : 'pl');
    const isP = metric === 'pips';
    const mtog = h('div', { className: 'ep-mt', role: 'group', 'aria-label': 'Tampilkan' }, [['pl', 'P&L'], ['pips', 'Pips']].map(([k, l]) => h('button', { key: k, type: 'button', className: metric === k ? 'on' : '', 'aria-pressed': metric === k, onClick: () => setMetric(k) }, l)));
    const recs = useMemo(() => epBuild(trades), [trades]);
    const [tab, setTab] = useState('time');
    const [dim, setDim] = useState('Sesi');
    const [menu, setMenu] = useState(false);
    const [openZ, setOpenZ] = useState(null);
    const [sels, setSels] = useState([]); /* kotak matriks yang diketuk (boleh banyak): [{ id: zona, key: kolom }] */
    const legRef = useRef(null), prevN = useRef(0);
    useBackLayer(menu, () => setMenu(false));
    const [sc, setSc] = useState({ i: 0 });
    const scrRef = useRef(null), menuRef = useRef(null);

    useEffect(() => {
        if (!menu) return;
        const off = e => { if (menuRef.current && !menuRef.current.contains(e.target)) setMenu(false); };
        const esc = e => { if (e.key === 'Escape') setMenu(false); };
        document.addEventListener('pointerdown', off); document.addEventListener('keydown', esc);
        return () => { document.removeEventListener('pointerdown', off); document.removeEventListener('keydown', esc); };
    }, [menu]);
    useEffect(() => { if (scrRef.current) scrRef.current.scrollLeft = 0; setSc({ i: 0 }); setSels([]); }, [dim, tab, mode]);
    useEffect(() => { if (sels.length > prevN.current && legRef.current && legRef.current.scrollIntoView) { try { legRef.current.scrollIntoView({ block: 'start', behavior: 'smooth' }); } catch (e) { } } prevN.current = sels.length; }, [sels]);

    const zoned = useMemo(() => recs.filter(r => r.z), [recs]);
    const noZone = recs.length - zoned.length;
    const rangeLbl = !rangeText || rangeText === 'All time' ? 'Semua periode' : rangeText;
    const zInfo = id => METODE.zoneOf(id);

    const pos = mode === 'posisi';
    if (!recs.length) return h('div', { className: (flat ? 'pg' : 'pe-card') + ' ep' },
        hubHead({ sub: `${rangeLbl}` }),
        h('p', { className: 'pe-empty' }, rangeOn ? 'Belum ada eksekusi closed pada rentang tanggal ini.' : 'Belum ada eksekusi closed. Tutup posisi dan pilih zona entry Metode untuk melihat cara entry mana yang paling menguntungkan.'),
        rangeOn && onRange && h('div', { className: 'ep-ea' }, h('button', { type: 'button', onClick: onRange }, 'Ubah tanggal'), onAll && h('button', { type: 'button', onClick: onAll }, 'Semua waktu')));

    const byZone = id => recs.filter(r => (id === 'none' ? !r.z : r.z === id));
    const total = epStat(recs);

    /* ======= tab Per waktu ======= */
    const data = pos ? recs : zoned;
    const rowIds = pos ? EP_OUT : EP_ZIDS;
    const rowOf = r => pos ? epOutOf(r) : r.z;
    const rowName = id => pos ? EP_OUT_NAME[id] : EP_SHORT[id];
    const rowCol = id => pos ? EP_OUT_COL[id] : EP_COL[id];
    const cols = epCols(dim, data);
    const nCol = cols.length;
    const vis = nCol > 3 ? 5 : 3;
    const sgc = v => Math.abs(v) >= 1000 ? `${v > 0 ? '+' : '−'}${curSym(account.currency)}${kfmt(Math.abs(v))}` : sg(v);
    const pf = v => { const a = Math.abs(v), t = (vis === 5 && a >= 1000) ? `${(a / 1000).toFixed(1)}k` : a.toFixed(1); return `${v > 0 ? '+' : v < 0 ? '−' : ''}${t}`; };
    const sgx = eppV ? pf : (vis === 5 ? sgc : sg);
    const mv = s => eppV ? s.pips : s.net;
    const grid = rowIds.map(id => cols.map(c => epStat(data.filter(r => rowOf(r) === id && epKeyOf(dim, r) === c.key))));
    const tots = cols.map(c => epStat(data.filter(r => epKeyOf(dim, r) === c.key)));
    const maxAbs = Math.max(1, ...grid.flat().map(s => Math.abs(mv(s))));
    const onScroll = () => {
        const el = scrRef.current; if (!el || nCol <= vis) return;
        const step = el.scrollWidth / nCol;
        const i = Math.max(0, Math.min(nCol - vis, Math.round(el.scrollLeft / step)));
        setSc(p => p.i === i ? p : { i });
    };
    const isSel = (id, key) => sels.some(x => x.id === id && x.key === key);
    const togSel = (id, key) => setSels(p => p.some(x => x.id === id && x.key === key) ? p.filter(x => !(x.id === id && x.key === key)) : [...p, { id, key }]);
    const cell = (s, k, ci, id) => {
        if (!s.n) return h('div', { key: k, className: 'ep-cx em' }, '–');
        const ck = cols[ci].key, on = isSel(id, ck), pickC = () => togSel(id, ck);
        const sel = { role: 'button', tabIndex: 0, 'aria-pressed': !!on, 'aria-label': `${rowName(id)} ${cols[ci].label}: lihat rincian kode`, onClick: pickC, onKeyDown: e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); pickC(); } } };
        const cls = 'ep-cx rv-cx' + (on ? ' rv-pick' : '');
        if (pos && id === 'be') return h('div', Object.assign({ key: k, className: cls, style: { background: 'rgba(107,114,128,.28)' } }, sel), h('b', null, `${s.n} \u00B7 ${Math.round(s.n / tots[ci].n * 100)}%`), h('small', null, `impas ${eppV ? '0' : fm(0)}`));
        const a = .12 + Math.min(1, Math.abs(mv(s)) / maxAbs) * .5;
        return h('div', Object.assign({ key: k, className: cls, style: { background: mv(s) >= 0 ? `rgba(34,181,115,${a})` : `rgba(239,107,123,${a})` } }, sel),
            h('b', null, `${s.n} \u00B7 ${Math.round(pos ? s.n / tots[ci].n * 100 : s.wr)}%`), h('small', null, sgx(mv(s))));
    };
    const matrix = h('div', { className: 'ep-mxw' + (vis === 5 ? ' w5' : '') },
        h('div', { className: 'ep-mxl' },
            h('div', { className: 'hd' }),
            rowIds.map(id => h('div', { key: id, className: 'zl' + (pos ? ' po' : '') }, h('i', { style: { background: rowCol(id) } }), rowName(id))),
            h('div', { className: 'tl' }, 'Total')),
        h('div', { className: 'ep-scrw' },
            h('div', { className: 'ep-scr', ref: scrRef, onScroll },
                h('div', { className: 'ep-trk' }, cols.map((c, ci) => h('div', { key: c.key, className: 'ep-col' },
                    h('div', { className: 'ep-ch' }, c.label),
                    rowIds.map((id, zi) => cell(grid[zi][ci], id, ci, id)),
                    h('div', { className: 'ep-cx tt' }, h('span', { className: 'n' }, tots[ci].n), h('span', { className: tn(mv(tots[ci])) }, sgx(mv(tots[ci])))))))),
            nCol > vis && sc.i > 0 && h('i', { className: 'ep-fade l' }),
            nCol > vis && sc.i < nCol - vis && h('i', { className: 'ep-fade r' })));
    const sbar = nCol > vis && h('div', { className: 'ep-sbar' + (vis === 5 ? ' w5' : '') },
        h('span', null, `${cols[sc.i].label}–${cols[Math.min(nCol - 1, sc.i + vis - 1)].label}`),
        h('div', { className: 'tr' }, h('i', { className: 'th', style: { width: `${vis / nCol * 100}%`, left: `${sc.i / nCol * 100}%` } })),
        h('span', null, sc.i >= nCol - vis ? '‹ geser' : 'geser ›'));
    const dimLow = dim.toLowerCase();
    const stackIds = pos ? EP_OUT_STACK : EP_ZIDS;
    const mix = cols.map((c, ci) => {
        const t = tots[ci].n; if (!t) return null;
        return h('div', { key: c.key, className: 'ep-mx' },
            h('div', { className: 'lab' }, h('span', null, c.label), h('small', null, `${t} posisi`)),
            h('div', { className: 'stk' }, stackIds.map(id => { const g = grid[rowIds.indexOf(id)][ci]; return g.n ? h('i', { key: id, className: isSel(id, c.key) ? 'rv-ring' : '', style: { flex: g.n, background: rowCol(id), color: id === 'be' ? '#fff' : undefined } }, Math.round(g.n / t * 100) + '%') : null; })));
    });
    /* ===== Keterangan kode: hanya muncul kalau ada kotak yang diketuk; satu kelompok per kotak, urut ketukan ===== */
    const sgv = st => eppV ? pp(st.pips) : sg(st.net);
    const selGroups = epGroup(sels, rowIds).map(o => ({ ...o, c: cols.find(c => c.key === o.key) })).filter(o => o.c);
    const nSel = sels.filter(x => cols.some(c => c.key === x.key)).length;
    const hintEl = nSel
        ? h('button', { type: 'button', className: 'rv-chip', onClick: () => setSels([]), 'aria-label': 'Tutup semua rincian kode' }, h('i', { style: { background: '#22b573' } }), `${nSel} kotak dipilih \u00B7 rincian di Keterangan kode`, h('em', null, '\u2193'))
        : h('p', { className: 'rv-hint' }, 'Ketuk kotak di tabel untuk melihat rincian kode');
    const pcOf = (n, of) => of ? Math.round(n / of * 100) : 0;
    const countEm = (n, of) => h('em', null, n, of ? h('small', null, ` \u00B7 ${pcOf(n, of)}%`) : null);
    const codeRow = (e, n, of) => h('div', { key: e.code, className: 'rv-lg' },
        h('i', { style: { background: e.col } }),
        h('div', null, h('b', null, e.code), h('small', null, e.sub), h('span', { className: 'bar' }, h('u', { style: { width: pcOf(n, of) + '%', background: e.col } }))),
        countEm(n, of));
    const noRow = (key, n, of, note) => h('div', { key, className: 'rv-lg rv-dim' }, h('i', { style: { background: EP_COL.none } }), h('div', null, h('b', null, 'Belum ada kode'), h('small', null, note)), countEm(n, of));
    /* pasangan kode entry / kode close, satu baris per kombinasi yang ada isinya */
    const pairRows = (id, cr, of) => {
        const m = new Map();
        cr.filter(r => rowOf(r) === id).forEach(r => { const k = (r.en || '') + '|' + (r.rvs || []).join(','); m.set(k, (m.get(k) || 0) + 1); });
        const out = []; let none = 0;
        [...m.entries()].sort((x, y) => y[1] - x[1]).forEach(([k, n]) => {
            const [en, rvj] = k.split('|'), rvs = rvj ? rvj.split(',') : []; if (!en && !rvs.length) { none = n; return; }
            const e = window.ENC.get(en), cs = rvs.map(c => window.RVC && window.RVC.get(c)).filter(Boolean);
            out.push(h('div', { key: id + k, className: 'rv-lg' },
                h('i', { style: { background: rowCol(id) } }),
                h('div', null, h('b', null, (en || '\u2014') + ' / ' + (rvs.length ? rvs.join(' + ') : '\u2014')),
                    h('small', { className: 'k' }, h('em', null, 'Entry'), h('span', null, e ? e.sub : 'belum ada kode')),
                    h('small', { className: 'k' }, h('em', null, 'Close'), h('span', null, cs.length ? cs.map(c => c.name).join(' + ') : 'belum ada kode')),
                    h('span', { className: 'bar' }, h('u', { style: { width: pcOf(n, of) + '%', background: rowCol(id) } }))),
                countEm(n, of)));
        });
        return { rows: out, none };
    };
    const legendSel = () => selGroups.map(o => {
        const c = o.c, ci = cols.indexOf(c), cr = data.filter(r => epKeyOf(dim, r) === c.key && o.ids.includes(rowOf(r)));
        const n0 = cr.length, title = `${c.label} \u00B7 ${o.ids.map(rowName).join(' - ')}`;
        let body, none = 0;
        if (pos) { const parts = o.ids.map(id => pairRows(id, cr, n0)); body = parts.map(x => x.rows); none = parts.reduce((a, x) => a + x.none, 0); }
        else { body = o.ids.map(id => window.ENC.ofZone(id).map(e => ({ e, n: cr.filter(r => r.z === id && r.en === e.code).length })).filter(x => x.n > 0).map(x => codeRow(x.e, x.n, n0))); none = cr.filter(r => !r.en).length; }
        return h('div', { key: o.key },
            epHead(h, o.ids.map(rowCol), title, `${n0} dari ${tots[ci].n} posisi`),
            body, none > 0 && noRow('none', none, n0, pos ? 'eksekusi lama, belum ada kode entry dan close' : 'eksekusi lama, hanya tercatat zonanya'));
    });
    const timeTab = !data.length
        ? h('p', { className: 'pe-empty' }, 'Belum ada eksekusi yang punya zona entry. Pilih zona di Tambah eksekusi, atau lewat Edit untuk eksekusi lama.')
        : h(React.Fragment, null,
            h('div', { className: 'ep-sl' }, pos ? `Hasil × ${dimLow} (posisi · persen · ${eppV ? 'pips' : 'P&L'})` : `Zona × ${dimLow} (posisi · rasio target · ${eppV ? 'pips' : 'P&L'})`),
            matrix, sbar,
            h('div', { className: 'ep-legend' }, h('span', null, h('i', { style: { background: 'rgba(34,181,115,.55)' } }), 'Surplus'), h('span', null, h('i', { style: { background: 'rgba(239,107,123,.55)' } }), 'Defisit'), h('span', null, 'Makin pekat = makin besar')),
            h('div', { className: 'ep-sl', style: { marginTop: 16 } }, pos ? `Perbandingan target & batas risiko per ${dimLow}` : `Cara yang paling sering dipakai per ${dimLow}`),
            hintEl,
            mix,
            h('div', { className: 'ep-legend' }, stackIds.map(id => h('span', { key: id }, h('i', { style: { background: rowCol(id) } }), rowName(id)))),
            nSel > 0 && h('div', { className: 'ep-sl rv-legt', ref: legRef, style: { marginTop: 22 } }, 'Keterangan kode'),
            nSel > 0 && legendSel(),
            !pos && nSel > 0 && h('div', { className: 'ep-legend' }, h('span', null, 'H1 Jam 1 (alarm utama)'), h('span', null, 'H2 +1 Jam (opsi)')),
            h('p', { className: 'pe-note' }, pos
                ? 'Setiap posisi closed masuk satu hasil: Target (untung), Batas Risiko (rugi) atau Impas (hasil tepat 0). Hasil dihitung dari P&L bersih, sudah dikurangi fee dan swap. Persen dihitung dari semua posisi pada kolom itu.'
                : 'Setiap posisi closed punya satu zona dan satu kode entry (H1 atau H2). Persen dihitung dari semua posisi pada kolom itu.'));

    /* ======= tab Ringkasan ======= */
    const zs = EP_ZIDS.map(id => ({ id, st: epStat(byZone(id)) }));
    const rows = [...zs, { id: 'none', st: epStat(byZone('none')) }];
    const used = zs.filter(z => z.st.n > 0);
    const top = used.filter(z => z.st.net > 0).sort((a, b) => b.st.net - a.st.net)[0];
    const bad = used.filter(z => z.st.net < 0).sort((a, b) => a.st.net - b.st.net);
    const topP = used.filter(z => z.st.pips > 0).sort((a, b) => b.st.pips - a.st.pips)[0];
    const share = top && total.net > 0 ? Math.round(top.st.net / total.net * 100) : null;
    const badTxt = z => h(React.Fragment, { key: z.id }, h('b', null, zInfo(z.id).name), ' ', h('b', { className: 'neg' }, sg(z.st.net)), z.id === 'jenuh' || z.id === 'balik' ? ` (${z.st.n} entry di zona dilarang)` : '');
    const insights = h('div', { className: 'ep-ins' },
        top && h('div', { className: 'ep-in p' }, h('i'), h('div', null, 'Sumber Surplus: ', h('b', null, zInfo(top.id).name), ' ', h('b', { className: 'pos' }, sg(top.st.net)), share != null && share <= 100 ? ` · ${share}% dari total P&L` : '')),
        bad.length > 0 && h('div', { className: 'ep-in n' }, h('i'), h('div', null, 'Beban Utama: ', bad.slice(0, 2).map((z, i) => h(React.Fragment, { key: z.id }, i ? ' dan ' : '', badTxt(z))))),
        topP && h('div', { className: 'ep-in i' }, h('i'), h('div', null, 'Pips terbanyak: ', h('b', null, zInfo(topP.id).name), ' ', h('b', { className: 'pos' }, pp(topP.st.pips)), ` · total semua ${pp(total.pips)}`)));
    const maxContrib = Math.max(1, ...rows.map(r => Math.abs(isP ? r.st.pips : r.st.net)));
    const contrib = h('div', { className: 'ep-dv' }, rows.map(r => {
        const mv = isP ? r.st.pips : r.st.net, w = Math.abs(mv) / maxContrib * 48, pos = mv >= 0;
        return h('div', { key: r.id, className: 'ep-dr' + (r.id === 'none' ? ' mu' : '') },
            h('span', { className: 'nm' }, r.id === 'none' ? 'Tanpa zona' : EP_SHORT[r.id]),
            h('div', { className: 'trk' },
                r.st.n > 0 && h('i', { className: 'bar', style: { width: w + '%', [pos ? 'left' : 'right']: '50%', background: r.id === 'none' ? EP_COL.none : (pos ? '#22b573' : '#ef6b7b') } })),
            h('span', { className: 'val ' + tn(mv) }, r.st.n ? (isP ? pp(mv) : sg(mv)) : '–'));
    }));
    const maxN = Math.max(1, ...rows.map(r => r.st.n));
    const pfTxt = s => s.pf == null ? '–' : s.pf === Infinity ? '∞' : s.pf.toFixed(2);
    const sesRows = id => SESSIONS.map(s => s.name).map(n => ({ n, st: epStat(byZone(id).filter(r => r.ses === n)) })).filter(x => x.st.n > 0);
    const detail = (id, s) => h('div', { className: 'ep-det' },
        h('div', { className: 'ep-g' },
            h('div', null, h('span', null, 'Target / Batas Risiko / Impas'), h('b', null, `${s.w} / ${s.l} / ${s.be}`)),
            h('div', null, h('span', null, 'Rasio Target (rentang 95%)'), h('b', null, `${Math.round(s.wr)}%`, h('em', null, ` ${Math.round(s.lo)}–${Math.round(s.hi)}%`))),
            h('div', null, h('span', null, 'Surplus factor'), h('b', null, pfTxt(s))),
            h('div', null, h('span', null, 'Ekspektasi / eksekusi'), h('b', { className: tn(s.exp) }, sg(s.exp))),
            h('div', null, h('span', null, 'Rata-rata target'), h('b', { className: 'pos' }, s.w ? sg(s.avgW) : '–')),
            h('div', null, h('span', null, 'Rata-rata batas risiko'), h('b', { className: 'neg' }, s.l ? sg(s.avgL) : '–')),
            h('div', null, h('span', null, 'Total pips'), h('b', { className: tn(s.pips) }, pp(s.pips))),
            h('div', null, h('span', null, 'Pips rata-rata / eksekusi'), h('b', { className: tn(s.avgP) }, pp(s.avgP))),
            h('div', null, h('span', null, 'Pips rata-rata target'), h('b', { className: 'pos' }, s.w ? pp(s.avgWP) : '–')),
            h('div', null, h('span', null, 'Pips rata-rata batas risiko'), h('b', { className: 'neg' }, s.l ? pp(s.avgLP) : '–'))),
        id !== 'none' && h('div', { className: 'ep-smp' }, h('div', { className: 'lb' }, h('span', null, `Sampel menuju ${EP_SAMPLE_SOP} posisi (SOP)`), h('b', null, `${s.n}/${EP_SAMPLE_SOP}`)), h('div', { className: 'pb' }, h('i', { style: { width: Math.min(100, s.n / EP_SAMPLE_SOP * 100) + '%' } }))),
        sesRows(id).length > 0 && h('div', { className: 'ep-ses' }, h('div', { className: 'ep-sl' }, 'Per sesi'),
            sesRows(id).map(x => h('div', { key: x.n, className: 'r' }, h('b', null, x.n), h('span', null, `${x.st.n} posisi · ${Math.round(x.st.wr)}% Rasio Target`), h('em', { className: tn(x.st.net) }, sg(x.st.net))))));
    const zoneCards = rows.map(r => {
        const s = r.st, info = r.id === 'none' ? null : zInfo(r.id), open = openZ === r.id, name = r.id === 'none' ? 'Belum ada zona' : info.name;
        const dead = !s.n;
        return h('div', { key: r.id, className: 'ep-zi' + (open ? ' open' : '') + (r.id === 'none' ? ' mu' : '') },
            h('div', { className: 'ep-zh', role: 'button', tabIndex: dead ? -1 : 0, 'aria-expanded': open, onClick: () => !dead && setOpenZ(open ? null : r.id), onKeyDown: e => { if (!dead && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); setOpenZ(open ? null : r.id); } } },
                h('i', { className: 'dt', style: { background: EP_COL[r.id] } }), h('strong', null, name),
                h('span', { className: 'chip c-' + (r.id === 'none' ? 'z' : info.tone) }, r.id === 'none' ? 'data lama' : info.range),
                h('b', { className: 'pl ' + tn(s.net) }, dead ? '–' : sg(s.net)),
                !dead && h('span', { className: 'chev' + (open ? ' up' : '') }, h(Icon, { name: 'ChevronDown', size: 16 }))),
            h('div', { className: 'ep-meta' },
                h('span', null, h('b', null, s.n), ' posisi'),
                s.n > 0 && s.n < EP_SAMPLE_MIN && h('span', { className: 'ep-tag' }, 'Sampel kecil'),
                !dead && h('span', null, h('b', null, `${Math.round(s.wr)}%`), ' Rasio Target'),
                !dead && h('span', null, 'PF ', h('b', null, pfTxt(s))),
                !dead && h('span', null, h('b', { className: tn(s.exp) }, sg(s.exp)), '/eksekusi'),
                !dead && h('span', null, h('b', { className: tn(s.pips) }, pp(s.pips)))),
            h('div', { className: 'ep-nb' }, h('i', { style: { width: (s.n / maxN * 100) + '%', background: EP_COL[r.id] } })),
            open && !dead && detail(r.id, s));
    });
    const sumTab = h(React.Fragment, null,
        insights,
        h('div', { className: 'ep-sh' }, h('div', { className: 'ep-sl' }, 'Kontribusi per cara entry'), mtog), contrib,
        h('div', { className: 'ep-sl', style: { marginTop: 4 } }, 'Detail per zona · ketuk untuk membuka'),
        h('div', { className: 'ep-zl' }, zoneCards),
        h('p', { className: 'pe-note' }, 'Rasio Target = posisi surplus ÷ semua posisi closed (sama dengan kartu Performa per bulan). PF = total surplus ÷ total risiko. Ekspektasi = rata-rata P&L per eksekusi. Rentang 95% memakai interval Wilson: makin sedikit sampel, makin lebar rentangnya, jadi rasio target di bawah 30 posisi belum bisa dijadikan patokan. Posisi open tidak dihitung.'));

    /* ======= tab Ringkasan (mode per posisi) ======= */
    const wins = recs.filter(r => r.pnl > 0), losses = recs.filter(r => r.pnl < 0), bes = recs.filter(r => r.pnl === 0);
    const ST = epStat(recs), ratio = ST.avgL < 0 ? ST.avgW / -ST.avgL : 0;
    const zoneCount = rs => EP_ZIDS.map(id => ({ id, n: rs.filter(r => r.z === id).length })).filter(x => x.n).sort((a, b) => b.n - a.n);
    const topZone = rs => { const z = zoneCount(rs)[0]; return z ? h(React.Fragment, null, h('b', null, zInfo(z.id).name), ` (${z.n} dari ${rs.length} ${rs === wins ? 'target' : 'batas risiko'})`) : null; };
    const pIns = h('div', { className: 'ep-ins' },
        ST.w > 0 && ST.l > 0 && h('div', { className: 'ep-in ' + (ratio >= 1 ? 'p' : 'n') }, h('i'), h('div', null, 'Rata-rata target ', h('b', null, sg(ST.avgW)), ' vs rata-rata batas risiko ', h('b', null, sg(ST.avgL)), ' · rasio ', h('b', null, `${ratio.toFixed(2)} : 1`))),
        topZone(wins) && h('div', { className: 'ep-in p' }, h('i'), h('div', null, 'Target terbanyak datang dari ', topZone(wins))),
        topZone(losses) && h('div', { className: 'ep-in n' }, h('i'), h('div', null, 'Batas Risiko terbanyak datang dari ', topZone(losses))),
        recs.length > 0 && h('div', { className: 'ep-in i' }, h('i'), h('div', null, 'Rata-rata target ', h('b', { className: 'pos' }, pp(ST.avgWP)), ' vs batas risiko ', h('b', { className: 'neg' }, pp(ST.avgLP)), ` · total ${pp(ST.pips)}`)));
    const pMax = Math.max(1, isP ? Math.abs(ST.pips) : 0, isP ? Math.abs(wins.reduce((a, r) => a + r.pips, 0)) : ST.gp, isP ? Math.abs(losses.reduce((a, r) => a + r.pips, 0)) : ST.gl);
    const pBar = (nm, val, color, mu) => {
        const w = Math.abs(val) / pMax * 48, ps = val >= 0;
        return h('div', { className: 'ep-dr' + (mu ? ' mu' : '') },
            h('span', { className: 'nm' }, nm),
            h('div', { className: 'trk' },
                val !== 0 && h('i', { className: 'bar', style: { width: w + '%', [ps ? 'left' : 'right']: '50%', background: color } })),
            h('span', { className: 'val ' + tn(val) }, isP ? pp(val) : sg(val)));
    };
    const sumP = rs => rs.reduce((a, r) => a + r.pips, 0);
    const pContrib = h('div', { className: 'ep-dv' }, pBar('Surplus', isP ? sumP(wins) : ST.gp, '#22b573'), pBar('Defisit', isP ? sumP(losses) : -ST.gl, '#ef6b7b'), pBar('Bersih', isP ? ST.pips : ST.net, '#6b7280', true));
    const dayTop = rs => { const c = {}; rs.forEach(r => { c[EP_DAYS[r.di]] = (c[EP_DAYS[r.di]] || 0) + 1; }); const e = Object.entries(c).sort((a, b) => b[1] - a[1])[0]; return e ? e[0] : '–'; };
    const pDetail = (k, rs, s) => {
        const win = k === 'win', zc = zoneCount(rs), nz = rs.filter(r => !r.z).length;
        const big = win ? Math.max(...rs.map(r => r.pnl)) : Math.min(...rs.map(r => r.pnl));
        const cl = win ? 'pos' : 'neg';
        return h('div', { className: 'ep-det' },
            h('div', { className: 'ep-g' },
                h('div', null, h('span', null, 'Jumlah posisi'), h('b', null, rs.length)),
                h('div', null, h('span', null, 'Porsi dari semua'), h('b', null, `${Math.round(rs.length / total.n * 100)}%`)),
                h('div', null, h('span', null, win ? 'Surplus' : 'Defisit'), h('b', { className: cl }, sg(s.net))),
                h('div', null, h('span', null, 'Rata-rata'), h('b', { className: cl }, sg(win ? s.avgW : s.avgL))),
                h('div', null, h('span', null, win ? 'Target terbesar' : 'Batas Risiko terbesar'), h('b', { className: cl }, sg(big))),
                h('div', null, h('span', null, 'Hari tersering'), h('b', null, dayTop(rs))),
                h('div', null, h('span', null, win ? 'Total pips target' : 'Total pips batas risiko'), h('b', { className: cl }, pp(s.pips))),
                h('div', null, h('span', null, 'Pips rata-rata'), h('b', { className: cl }, pp(s.avgP)))),
            (zc.length > 0 || nz > 0) && h('div', { className: 'ep-ses' }, h('div', { className: 'ep-sl' }, 'Berasal dari zona'),
                zc.map(x => h('div', { key: x.id, className: 'r' }, h('b', null, EP_SHORT[x.id]), h('span', null, `${x.n} posisi · ${Math.round(x.n / rs.length * 100)}%`), h('em', { style: { color: EP_COL[x.id] } }, '●'))),
                nz > 0 && h('div', { className: 'r' }, h('b', null, 'Belum ada zona'), h('span', null, `${nz} posisi · ${Math.round(nz / rs.length * 100)}%`), h('em', { style: { color: EP_COL.none } }, '●'))),
            h('div', { className: 'ep-ses' }, h('div', { className: 'ep-sl' }, 'Per sesi'),
                SESSIONS.map(x => x.name).map(n => ({ n, c: rs.filter(r => r.ses === n).length })).filter(x => x.c > 0)
                    .map(x => h('div', { key: x.n, className: 'r' }, h('b', null, x.n), h('span', null, `${x.c} posisi · ${Math.round(x.c / rs.length * 100)}%`), h('em')))));
    };
    const maxPN = Math.max(1, wins.length, losses.length, bes.length);
    const pCard = (k, rs) => {
        const s = epStat(rs), win = k === 'win', be = k === 'be', open = openZ === k, empty = !rs.length;
        const clk = !be && !empty;
        const big = empty || be ? 0 : (win ? Math.max(...rs.map(r => r.pnl)) : Math.min(...rs.map(r => r.pnl)));
        const col = EP_OUT_COL[k];
        return h('div', { key: k, className: 'ep-zi' + (be ? ' mu' : '') },
            h('div', { className: 'ep-zh', role: clk ? 'button' : undefined, tabIndex: clk ? 0 : -1, 'aria-expanded': clk ? open : undefined, onClick: () => clk && setOpenZ(open ? null : k), onKeyDown: e => { if (clk && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); setOpenZ(open ? null : k); } } },
                h('i', { className: 'dt', style: { background: col } }), h('strong', null, EP_OUT_NAME[k]),
                h('span', { className: 'chip c-' + (win ? 'g' : be ? 'z' : 'r') }, `${Math.round(rs.length / total.n * 100)}% dari semua`),
                h('b', { className: 'pl ' + (be ? 'zero' : tn(s.net)) }, empty ? '–' : sg(s.net)),
                clk && h('span', { className: 'chev' + (open ? ' up' : '') }, h(Icon, { name: 'ChevronDown', size: 16 }))),
            h('div', { className: 'ep-meta' },
                h('span', null, h('b', null, rs.length), ' posisi'),
                be ? (!empty && h('span', null, 'hasil tepat 0, tidak surplus dan tidak defisit')) : !empty && h(React.Fragment, null,
                    h('span', null, 'rata-rata ', h('b', { className: tn(s.net) }, sg(win ? s.avgW : s.avgL))),
                    h('span', null, 'terbesar ', h('b', { className: tn(s.net) }, sg(big))),
                    h('span', null, h('b', { className: tn(s.pips) }, pp(s.pips))))),
            h('div', { className: 'ep-nb' }, h('i', { style: { width: (rs.length / maxPN * 100) + '%', background: col } })),
            open && clk && pDetail(k, rs, s));
    };
    const pSumTab = h(React.Fragment, null,
        pIns,
        h('div', { className: 'ep-sh' }, h('div', { className: 'ep-sl' }, 'Surplus vs total risiko'), mtog), pContrib,
        h('div', { className: 'ep-sl', style: { marginTop: 4 } }, 'Detail · ketuk Target atau Batas Risiko untuk membuka'),
        h('div', { className: 'ep-zl' }, pCard('win', wins), pCard('loss', losses), pCard('be', bes)),
        h('p', { className: 'pe-note' }, 'Impas = posisi dengan hasil tepat 0. Persen dihitung dari semua posisi closed. Posisi open tidak dihitung.'));

    /* ======= tab bar: tab pertama = pilihan waktu (menu turun langsung di bawahnya) ======= */
    const onTime = () => { if (tab !== 'time') { setTab('time'); setMenu(false); } else setMenu(m => !m); };
    const colCount = d => epCols(d, pos ? recs : zoned).length;
    const views = onRange ? ['Sesi', 'Hari', 'Minggu', 'Bulan', 'Tahun', 'Ringkasan', 'Custom date range'] : ['Sesi', 'Hari', 'Minggu', 'Bulan', 'Tahun', 'Ringkasan'];
    const curView = tab === 'sum' ? 'Ringkasan' : dim;
    const pickView = v => { if (v === 'Custom date range') { setMenu(false); if (onRange) onRange(); return; } if (v === 'Ringkasan') setTab('sum'); else { setDim(v); setTab('time'); } setMenu(false); };
    const tabs = h('div', { className: 'ep-tabs ep-sel', ref: menuRef },
        h('div', { className: 'ep-sl2' }, h('b', null, 'Lihat per'), h('small', null, 'Atur pengelompokan')),
        h('button', { type: 'button', className: 'sel', 'aria-haspopup': 'listbox', 'aria-expanded': menu, onClick: () => setMenu(m => !m) }, h('span', null, curView), h(Icon, { name: 'ChevronDown', size: 16, className: menu ? 'up' : '' })),
        menu && h('div', { className: 'ep-dd', role: 'listbox' }, views.map(v => h(React.Fragment, { key: v },
            (v === 'Ringkasan' || v === 'Custom date range') && h('i', { className: 'sep' }),
            v === 'Custom date range'
                ? h('button', { type: 'button', role: 'option', 'aria-selected': !!rangeOn, className: 'o cr' + (rangeOn ? ' act' : ''), onClick: () => pickView(v) }, h(Icon, { name: 'CalendarRange', size: 16 }), 'Custom date range', rangeOn ? h('small', null, rangeLbl) : null)
                : h('button', { type: 'button', role: 'option', 'aria-selected': v === curView, className: 'o' + (v === curView ? ' on' : ''), onClick: () => pickView(v) }, v,
                    v === 'Ringkasan' ? h('small', null, 'Kontribusi · pips') : (v !== 'Sesi' ? h('small', null, colCount(v) + ' kolom') : null))))));

    return h('div', { className: (flat ? 'pg' : 'pe-card') + ' ep' },
        hubHead({ sub: `${pos ? 'Hasil posisi' : 'Zona entry'} · ${total.n} eksekusi · ${rangeLbl}` }),
        tabs,
        tab === 'time' ? timeTab : (pos ? pSumTab : sumTab),
        !pos && noZone > 0 && h('p', { className: 'pe-note' }, `${noZone} posisi lama tanpa zona ${tab === 'time' ? 'tidak masuk matriks, tapi tetap dihitung di total P&L.' : 'dihitung di baris "Belum ada zona". Zonanya bisa diisi lewat Edit eksekusi.'}`));
}


/* ===== Kartu gabungan (v5.12.0): judul = pilihan mode (menu turun) ===== */
const HUB_OPT = [
    ['posisi', 'Performa Posisi', 'Menurut hasil: Target, Batas Risiko, Impas', 'Trophy'],
    ['entri', 'Performa Entri', 'Menurut zona & kode entry', 'Target', 'Menurut hasil & waktu'],
    ['close', 'Performa Close', 'Kode TP, SL & pelanggaran SOP', 'ClipboardCheck'],
    ['bulan', 'Performa Bulanan', 'Bulan, minggu, hari, sesi', 'CalendarDays'],
    ['mg', 'Return', 'Return, surplus & target per bulan', 'TrendingUp'],
    ['all', 'Performa Keseluruhan', 'Grafik P&L, Growth, Balance', 'ChartUp', 'Ringkasan akun'],
    ['adv', 'Advanced Statistics', 'Efisiensi, pips, drawdown', 'BarChart3'],
    ['pair', 'Performa Pair', 'P&L & porsi eksekusi tiap pair', 'Coins'],
    ['kal', 'Kalender', 'P&L harian tiap tanggal', 'Calendar']
];
function PerfHubHead({ mode, onMode, sub, lockBtn, onBack, opts, title }) {
    const h = React.createElement;
    const [open, setOpen] = useState(false);
    useBackLayer(open, () => setOpen(false));
    useEffect(() => {
        if (!open) return;
        const esc = e => { if (e.key === 'Escape') setOpen(false); };
        document.addEventListener('keydown', esc);
        const ov = document.body.style.overflow; document.body.style.overflow = 'hidden';
        return () => { document.removeEventListener('keydown', esc); document.body.style.overflow = ov; };
    }, [open]);
    const OPTS = opts || HUB_OPT;
    const cur = OPTS.find(o => o[0] === mode) || (opts ? opts[0] : HUB_OPT[4]);
    const pick = o => { setOpen(false); if (o[0] !== mode) onMode(o[0]); };
    const ctl = lockBtn ? ({ bulan: ['Kunci data', 'Gabungkan semua periode'], mg: ['Tahun', 'Pilih tahun ringkasan'] }[mode] || ['', '']) : null;
    return h(React.Fragment, null, h('div', { className: 'hub-hd' },
        h('div', { className: 'hub-row' },
            onBack && h('button', { type: 'button', className: 'icon-btn hub-back', 'aria-label': 'Kembali ke Performance', onClick: onBack }, h(Icon, { name: 'ChevronLeft', size: 18 })),
            h('button', { type: 'button', className: 'hub-ttl', 'aria-haspopup': 'dialog', 'aria-expanded': open, onClick: () => setOpen(true) },
                h('h3', null, title || cur[1]), h(Icon, { name: 'ChevronDown', size: 18 })),
            null),
        sub ? h('p', { className: 'hub-sub' }, sub) : null),
        ctl && h('div', { className: 'hub-ctl' }, h('div', { className: 'ep-sl2' }, h('b', null, ctl[0]), h('small', null, ctl[1])), lockBtn),
        open && ReactDOM.createPortal(h('div', { className: 'hub-bd', onClick: e => { if (e.target === e.currentTarget) setOpen(false); } },
            h('div', { className: 'hub-sheet', role: 'dialog', 'aria-label': 'Pilih tampilan performa' },
                h('div', { className: 'hub-st' }, h('span', null, 'Pilih tampilan'),
                    h('button', { type: 'button', className: 'hub-x', 'aria-label': 'Tutup', onClick: () => setOpen(false) }, h(Icon, { name: 'X', size: 20 }))),
                h('div', { className: 'hub-list', role: 'listbox' }, OPTS.map(o => h(React.Fragment, { key: o[0] }, o[4] ? h('div', { className: 'hub-gl' }, o[4]) : null, h('button', { type: 'button', role: 'option', 'aria-selected': o[0] === mode, className: 'o' + (o[0] === mode ? ' on' : ''), onClick: () => pick(o) },
                    h('i', { className: 'ic' }, h(Icon, { name: o[3], size: 18 })),
                    h('span', { className: 't' }, h('b', null, o[1]), h('small', null, o[2])),
                    (o[0] === 'entri' || o[0] === 'posisi' || o[0] === 'close' || o[0] === 'bulan' || o[0] === 'mg') ? h(EppSwitch, { mode: o[0] }) : o[0] === mode ? h('svg', { className: 'ck', width: 18, height: 18, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: 2.4, strokeLinecap: 'round', strokeLinejoin: 'round', 'aria-hidden': true }, h('path', { d: 'M5 13l4 4L19 7' })) : null)))))), document.body));
}
