/* Performa per bulan, Trader DNA, grafik tambahan */
"use strict";
/* Garis/area dan batang kecil untuk halaman Performa Keseluruhan (v5.12.9) */
function TlLine({ vals, h, col, zero, fill }) {
    const v = vals.length > 1 ? vals : [vals[0] || 0, vals[0] || 0], W = 300, H = h;
    let mn = Math.min(...v), mx = Math.max(...v);
    if (zero) { mn = Math.min(mn, 0); mx = Math.max(mx, 0); }
    if (mn === mx) { mn -= 1; mx += 1; }
    const r = mx - mn; mn -= r * .12; mx += r * .12;
    const y = a => H - (a - mn) / (mx - mn) * H, pts = v.map((a, i) => [i / (v.length - 1) * W, y(a)]);
    const d = pts.map((q, i) => (i ? 'L' : 'M') + q[0].toFixed(1) + ' ' + q[1].toFixed(1)).join('');
    const base = zero ? y(0) : H, last = pts[pts.length - 1], gid = 'tl' + Math.round(h) + (col || '').replace(/\W/g, '') + v.length;
    return React.createElement("div", { className: "tl-ln", style: { height: h } },
        React.createElement("svg", { viewBox: `0 0 ${W} ${H}`, preserveAspectRatio: "none", "aria-hidden": "true" },
            React.createElement("defs", null, React.createElement("linearGradient", { id: gid, x1: 0, x2: 0, y1: 0, y2: 1 }, React.createElement("stop", { offset: 0, stopColor: col, stopOpacity: .3 }), React.createElement("stop", { offset: 1, stopColor: col, stopOpacity: 0 }))),
            zero && React.createElement("line", { x1: 0, x2: W, y1: base, y2: base, stroke: "currentColor", strokeOpacity: .15, vectorEffect: "non-scaling-stroke" }),
            fill !== false && React.createElement("path", { d: d + `L${last[0]} ${base}L0 ${base}Z`, fill: `url(#${gid})` }),
            React.createElement("path", { d, fill: "none", stroke: col, strokeWidth: 2.4, strokeLinejoin: "round", strokeLinecap: "round", vectorEffect: "non-scaling-stroke" })),
        fill !== false && React.createElement("i", { className: "tl-dt", style: { top: (last[1] / H * 100) + '%', background: col } }));
}
function TlBars({ vals, h }) {
    const n = vals.length || 1, mx = Math.max(1, ...vals.map(Math.abs)), mid = h / 2;
    return React.createElement("svg", { className: "tl-bs", viewBox: `0 0 ${n * 10} ${h}`, preserveAspectRatio: "none", style: { height: h }, "aria-hidden": "true" },
        vals.map((a, i) => { const bh = Math.max(2, Math.abs(a) / mx * (mid - 2)); return React.createElement("rect", { key: i, x: i * 10 + 1.5, width: 7, y: a >= 0 ? mid - bh : mid, height: bh, rx: 1.5, fill: EJC(a >= 0 ? "#34d399" : "#ff6b81") }); }));
}
/* gambar garis waktu kecil untuk penjelasan Riven (R1 1 jam, R2 sesi, R3 posisi dobel) */
function rvTimeline(kind) {
    const e = React.createElement, bar = (cls, l, w, txt, st) => e("div", { className: "rv-pos " + cls, style: Object.assign({ left: l, width: w }, st || {}) }, txt), lb = (txt, st) => e("span", { className: "rv-lb", style: st }, txt);
    if (kind === 'R1') return e("div", { className: "rv-tl" }, e("div", { className: "rv-ax" }), bar('l', '0', '44%', 'Posisi 1 · loss'), e("div", { className: "rv-gap", style: { left: '44%', width: '20%' } }, e("b", null, '32 mnt')), bar('r', '64%', '34%', 'Posisi 2 masuk'), lb('20:00', { left: 0 }), lb('close 20:18', { left: '44%' }), lb('20:50', { right: 0 }));
    if (kind === 'R2') return e("div", { className: "rv-tl" }, e("div", { className: "rv-ax" }), bar('l', '0', '30%', 'Posisi 1 · loss'), bar('r', '62%', '36%', 'Posisi 2 masuk'), lb('Sesi yang sama', { left: 0 }), lb('lewat 1 jam pun dihitung', { right: 0 }));
    return e("div", { className: "rv-tl" }, e("div", { className: "rv-ax" }), bar('n', '0', '70%', 'Posisi 1 · belum close'), bar('r', '38%', '40%', 'Posisi 2', { top: 48, height: 22 }), lb('10:00', { left: 0, top: 2 }), lb('10:40 masuk lagi', { left: '38%', top: 2 }));
}
/* Rapor DNA (v5.15.3): satu kartu, judul = menu turun seperti halaman Statistik */
Object.assign(ICONS, { OpCheck: [["path", { d: "M20 6 9 17l-5-5" }]], OpFlag: [["path", { d: "M4 15s1-1 4-1 5 2 8 2 4-1 4-1V3s-1 1-4 1-5-2-8-2-4 1-4 1z" }], ["path", { d: "M4 22v-7" }]], UserCheck: [["circle", { cx: 9, cy: 7, r: 4 }], ["path", { d: "M2 21v-2a4 4 0 0 1 4-4h6a4 4 0 0 1 4 4v2" }], ["path", { d: "m16 11 2 2 4-4" }]] });
try { if (typeof ICON_COLORS === 'object' && !ICON_COLORS.UserCheck) ICON_COLORS.UserCheck = '#f472b6'; } catch (er) { }
const OP_VD = { data: ['Data belum cukup', '#9aa3b2'], emosi: ['Terpicu emosi', '#ff6b81'], kebiasaan: ['Belum jadi kebiasaan', '#f5b84b'], analisa: ['Masalah analisa atau SOP', '#60a5fa'], hampir: ['Hampir operator', '#34d399'], operator: ['Operator sejati', '#34d399'] };
const DNA_OPT = [['op', 'Operator', 'Emosi atau SOP: sebab pelanggaranmu', 'UserCheck'], ['ring', 'Ringkasan', 'Skor, grade, status Di-SOP-kan', 'Trophy'], ['dim', 'Dimensi', 'Disiplin, Risiko, Ketahanan, Konsistensi', 'Target'], ['vio', 'Pelanggaran', 'Daftar posisi yang menurunkan skor', 'ClipboardCheck'], ['how', 'Cara hitung', 'Bobot, rumus, aturan Riven', 'BarChart3']];
const DIM_SHORT = { disiplin: 'Disiplin', risiko: 'Risiko', ketahanan: 'Ketahanan', konsistensi: 'Konsistensi' };
const FLAG_DIM = { Z: 'Ketahanan', O: 'Risiko', R: 'Risiko', L: 'Risiko', M: 'Risiko', P: 'Risiko', C: 'Disiplin', X: 'Disiplin', V: 'Disiplin', A: 'Disiplin', S: 'Disiplin' };
/* v5.17.8: penjelasan arti status Operator (urutan sama dengan DNA.operator di js/lib/dna.js) + status dan angka pengguna sekarang */
const OP_RULES = [['data', 'Kurang dari 10 posisi tertutup. Belum ada vonis.'],
    ['emosi', 'Pelanggaran setelah loss 20 poin atau lebih di atas pelanggaran biasa. Dihitung bila ada minimal 5 posisi setelah loss dan 5 posisi biasa.'],
    ['kebiasaan', 'Skor perilaku di bawah 75: kamu melanggar di lebih dari 1 dari 4 posisi, di semua kondisi, bukan hanya setelah loss.'],
    ['analisa', 'Perilaku sudah bersih (75 ke atas), tetapi zona, warna bodi, atau target salah di 25% posisi atau lebih, atau posisi yang sesuai SOP menang kurang dari 45%.'],
    ['hampir', 'Skor perilaku 75 sampai 84. Tinggal sedikit kebocoran.'],
    ['operator', 'Skor perilaku 85 ke atas dan tidak ada masalah di atas.']];
function opStatusHow(e, O) {
    if (!O) return null;
    const f0 = x => Math.round(x), up = t => Math.max(1, Math.ceil(t - O.beh));
    const mine = { data: `Baru ${O.N} posisi, butuh ${Math.max(1, 10 - O.N)} lagi.`,
        emosi: `Setelah loss kamu melanggar ${f0(O.rA)}%, kondisi biasa ${f0(O.rN)}%. Selisih ${f0(O.gap)} poin, batas 20.`,
        kebiasaan: `Skor perilakumu ${f0(O.beh)}, batas 75. Perlu naik ${up(75)} poin.`,
        analisa: `Salah analisa di ${f0(O.anaRate)}% posisi (batas 25%). Posisi sesuai SOP menang ${f0(O.clean.win)}% (batas 45%).`,
        hampir: `Skor perilakumu ${f0(O.beh)}. Perlu 85 untuk Operator sejati, naik ${up(85)} poin.`,
        operator: `Skor perilakumu ${f0(O.beh)}. Pertahankan.` }[O.v];
    const me = OP_VD[O.v];
    return e(React.Fragment, null,
        e("div", { className: "dh-sec" }, "Arti status Operator"),
        e("p", { className: "dh-f" }, "Status dicek berurutan dari atas. Yang pertama cocok jadi statusmu. Di bawah 100 posisi, status baru berupa indikasi."),
        e("div", { className: "dh-nowbox", style: { '--sc': me[1] } }, e("div", null, e("small", null, "Statusmu sekarang"), e("b", null, me[0]))),
        OP_RULES.map((r, i) => { const now = r[0] === O.v, v = OP_VD[r[0]];
            return e("div", { key: r[0], className: "dh-st" + (now ? ' now' : ''), style: { '--sc': v[1] } }, e("i", { style: { background: v[1] } }),
                e("div", null, e("b", null, `${i + 1}. ${v[0]}`, now ? e("span", { className: "you" }, "KAMU DI SINI") : null), e("span", null, r[1]), now ? e("span", { className: "gp" }, mine) : null)); }));
}
function PerfExtra({ account, trades, filtered, total, maxDd, onSelectDate, view, onPickMonth, onResetAll, onCustomRange, customOn, rangeText, mode = 'all', advancedStats, onBack }) {
    const cur = account.currency;
    const fm = n => money(n, cur);
    const sg = n => `${n > 0 ? '+' : ''}${fm(n)}`;
    const [ct, setCt] = useState('daily'), kctl = useTplChart('line');
    const [hub, setHub] = useState('posisi');
    const flat = mode === 'advanced';
    const [showDet, setShowDet] = useState(false);
    const nowW = wib(new Date());
    const year = view.y, mSel = view.m;
    const hist = account.capitalHistory || [];
    const dep = hist.filter(h => h.type !== 'withdraw'), wdr = hist.filter(h => h.type === 'withdraw');
    const depSum = sumOf(dep, h => h.amount), wdSum = sumOf(wdr, h => h.amount);
    const start = Math.max((account.balance || 0) - depSum + wdSum, 1), capBal = Math.max(account.balance || 0, 1);
    const sorted = filtered.slice().sort(byDateAsc);
    const wins = sorted.filter(t => t.pnl > 0), losses = sorted.filter(t => t.pnl < 0);
    const gW = sumOf(wins, t => t.pnl), gL = Math.abs(sumOf(losses, t => t.pnl));
    const pf = gL ? gW / gL : (gW ? Infinity : 0);
    const dayMap = {};
    sorted.forEach(t => { const k = wib(t.date).day; dayMap[k] = (dayMap[k] || 0) + (Number(t.pnl) || 0); });
    const dayKeys = Object.keys(dayMap).sort();
    const monthProfit = sumOf(sorted.filter(t => wib(t.date).month === nowW.month), t => t.pnl);
    const rrs = filtered.map(t => { const r = riskFor(t.entry, t.sl, t.lots, t.symbol), w = rewardFor(t.entry, t.tp, t.lots, t.symbol); return r && w ? w / r : null; }).filter(Boolean);
    const avgRR = rrs.length ? rrs.reduce((a, b) => a + b, 0) / rrs.length : null;
    const fp = v => `${v > 0 ? '+' : ''}${v.toFixed(2)}%`;
    const pcs = (v, b) => `${v > 0 ? '+' : ''}${(v / (b || 1) * 100).toFixed(2)}%`;
    const tiles = [['Return', fp(pctChain(account, filtered)), tone(total)], ['Abs. return', pcs(total, start + depSum), tone(total)], ['Daily (rata-rata)', fp(dayKeys.length ? pctChain(account, sorted) / dayKeys.length : 0), tone(total)], ['Monthly (bulan ini)', fp(pctChain(account, sorted.filter(t => wib(t.date).month === nowW.month))), tone(monthProfit)], ['Drawdown', `${maxDd ? '-' : ''}${ddChain(account, filtered).toFixed(2)}%`, maxDd ? 'neg' : ''], ['Rasio Target', `${sorted.length ? (wins.length / sorted.length * 100).toFixed(0) : 0}%`, sorted.length ? (wins.length / sorted.length >= .5 ? 'pos' : 'neg') : ''], ['Surplus factor', pf === Infinity ? '∞' : pf.toFixed(2), pf >= 1 ? 'pos' : pf > 0 ? 'neg' : ''], ['Avg R:R', avgRR ? avgRR.toFixed(1) : '—', ''], ['Eksekusi', String(sorted.length), ''], ['Surplus', sg(total), tone(total)], ['Balance', fm(account.balance), ''], ['Equity', fm(account.balance + total), tone(total)], ['Deposits', fm(depSum), 'pos'], ['Withdrawals', fm(wdSum), wdSum ? 'neg' : '']];
    let cum = 0, peak = 0;
    const cumS = [], ddS = [];
    dayKeys.forEach(k => { cum += dayMap[k]; peak = Math.max(peak, cum); cumS.push(cum); ddS.push(cum - peak); });
    const dayPct = {}; sorted.forEach(t => { const k = wib(t.date).day; dayPct[k] = chainAdd(dayPct[k] || 0, tradePct(account, t)); });
    let cumP = 0; const cumPS = dayKeys.map(k => (cumP = chainAdd(cumP, dayPct[k])));
    const lab = dayKeys.map(k => `${k.slice(8)}/${k.slice(5, 7)}`);
    const CT = { growth: { v: cumPS, k: 'line', f: v => `${v > 0 ? '+' : ''}${v.toFixed(1)}%`, t: 'Growth (% dari modal sekarang)' }, balance: { v: cumS.map(c => account.balance + c), k: 'line', f: v => `$${Math.round(v)}`, t: 'Balance / equity' }, profit: { v: cumS, k: 'line', f: v => `$${Math.round(v)}`, t: 'Surplus kumulatif' }, daily: { v: dayKeys.map(k => dayMap[k]), k: 'bar', f: v => `$${Math.round(v)}`, t: 'P&L harian (WIB)' }, dd: { v: ddS, k: 'line', f: v => `$${Math.round(v)}`, t: 'Drawdown dari puncak' } }[ct];
    const allClosed = trades.filter(t => t.status === 'closed');
    const mon = Array.from({ length: 12 }, (_, i) => { const xs = allClosed.filter(t => { const w = wib(t.date); return Number(w.year) === year && w.mi === i; }); return { i, n: xs.length, pnl: sumOf(xs, t => t.pnl), pips: xs.reduce((a, t) => a + (pipsOf(t) || 0), 0), pc: xs.reduce((a, t) => chainAdd(a, tradePct(account, t)), 0), wins: xs.filter(t => t.pnl > 0).length }; });
    const MN = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];
    const ms = mon[mSel];
    const eppM = useEpp('mg');   // saklar P&L / Pips dari menu Pilih tampilan
    const pgx = v => `${v > 0 ? '+' : v < 0 ? '−' : ''}${Math.abs(v).toFixed(Math.abs(v) >= 100 ? 0 : 1)}`;
    const mpct = p => { const a = Math.abs(p); return (p > 0.004 ? '+' : p < -0.004 ? '-' : '') + (a >= 10 ? a.toFixed(1) : a.toFixed(2)) + '%'; };
    const syms = [...new Set(sorted.map(t => t.symbol))].map(s => { const xs = sorted.filter(t => t.symbol === s); return { s, n: xs.length, pnl: sumOf(xs, t => t.pnl) }; }).sort((a, b) => b.n - a.n);
    const maxSym = Math.max(1, ...syms.map(x => Math.abs(x.pnl)));
    /* Sorotan akun (garis waktu): balance, hari terbaik, drawdown terdalam, hari terburuk, titik mulai */
    const tlSummary = () => {
        const nD = dayKeys.length, gcol = EJC("#34d399"), rcol = EJC("#ff6b81");
        if (!nD) return React.createElement("p", { className: "pe-empty" }, "Belum ada data.");
        const eq = cumS.map(c => (account.balance || 0) + c), cur = eq[nD - 1], dv = dayKeys.map(k => dayMap[k]);
        let pkI = 0; eq.forEach((v, i) => { if (v >= eq[pkI]) pkI = i; });
        let gs = 0; for (let i = nD - 1; i >= 0 && dv[i] > 0; i--) gs++;
        let bi = 0; dv.forEach((v, i) => { if (v > dv[bi]) bi = i; });
        let wi = 0; dv.forEach((v, i) => { if (v < dv[wi]) wi = i; });
        let di = 0; ddS.forEach((v, i) => { if (v < ddS[di]) di = i; });
        const nT = k => sorted.filter(t => wib(t.date).day === k).length;
        let rec = -1; if (ddS[di] < 0) { const pk = cumS[di] - ddS[di]; for (let j = di + 1; j < nD; j++) if (cumS[j] >= pk) { rec = j - di; break; } }
        const It = (d, col, title, desc, chart, last) => React.createElement("div", { className: "tl-it", key: title },
            React.createElement("span", { className: "tl-d" }, d),
            React.createElement("div", { className: "tl-r" }, React.createElement("i", { style: { background: col } }), !last && React.createElement("b", null)),
            React.createElement("div", { className: "tl-b" }, React.createElement("strong", null, title), React.createElement("p", null, desc), chart));
        const items = [];
        items.push(It(lab[pkI === nD - 1 ? nD - 1 : pkI], gcol, pkI === nD - 1 && nD > 1 ? 'Balance tertinggi baru' : `Balance tertinggi ${fm(eq[pkI])}`, pkI === nD - 1 ? (gs >= 2 ? `${gs} hari hijau berturut-turut, balance di ${fm(cur)}` : `Balance sekarang ${fm(cur)}`) : `Sekarang ${fm(cur)}, ${fm(cur - eq[pkI])} dari puncak`));
        if (dv[bi] > 0) items.push(It(lab[bi], gcol, `Hari terbaik: ${sg(dv[bi])}`, `${nT(dayKeys[bi])} eksekusi pada hari itu`, nD > 2 ? React.createElement(TlBars, { vals: dv.slice(Math.max(0, bi - 4), bi + 5), h: 56 }) : null));
        if (ddS[di] < 0) items.push(It(lab[di], rcol, `Drawdown terdalam ${fm(ddS[di])}`, rec >= 0 ? `Pulih penuh dalam ${rec} hari trading` : 'Belum pulih penuh dari puncak', nD > 2 ? React.createElement(TlLine, { vals: ddS, h: 56, col: rcol, zero: true }) : null));
        if (dv[wi] < 0) items.push(It(lab[wi], rcol, `Hari terburuk ${fm(dv[wi])}`, `${nT(dayKeys[wi])} eksekusi, defisit harian terbesar`));
        items.push(It(lab[0], 'currentColor', `Mulai dengan modal ${fm(account.balance || 0)}`, `Hari pertama ${sg(dv[0])}`, null, true));
        return React.createElement(React.Fragment, null,
            React.createElement("div", { className: "tl-top" },
                React.createElement("div", null, React.createElement("small", null, "BALANCE"), React.createElement("b", null, fm(cur))),
                React.createElement("div", { className: "tl-gn" }, React.createElement("b", { className: tone(total) }, sg(total)), React.createElement("small", null, `${fp(pctChain(account, filtered))} · ${nD} hari`))),
            React.createElement(TlLine, { vals: eq, h: 96, col: eq[nD - 1] >= eq[0] ? gcol : rcol }),
            React.createElement("div", { className: "tl-list" }, items));
    };
    const [dnaOpen, setDnaOpen] = useState(true);
    const [o2w, setO2w] = useState(0), [dnaSec, setDnaSec] = useState('op'), [dimSel, setDimSel] = useState(''), [vioSel, setVioSel] = useState('all');
    /* v5.15.4: satu kontrol di Rapor DNA (menu turun seperti "Lihat per" di Performa Posisi): pilihan bagian + Custom date range */
    const [ddOpen, setDdOpen] = useState(false), ddRef = useRef(null);
    useBackLayer(ddOpen, () => setDdOpen(false));
    useEffect(() => {
        if (!ddOpen) return;
        const off = e => { if (ddRef.current && !ddRef.current.contains(e.target)) setDdOpen(false); };
        const esc = e => { if (e.key === 'Escape') setDdOpen(false); };
        document.addEventListener('pointerdown', off); document.addEventListener('keydown', esc);
        return () => { document.removeEventListener('pointerdown', off); document.removeEventListener('keydown', esc); };
    }, [ddOpen]);
    const cy = view.y, cm = view.m;
    const cdays = new Date(cy, cm + 1, 0).getDate();
    const coff = (new Date(cy, cm, 1).getDay() + 6) % 7;
    const cinfo = trades.reduce((a, t) => { const k = dateOnly(t.date); const x = (a[k] || (a[k] = { pnl: 0, n: 0 })); x.pnl += t.status === 'closed' ? (Number(t.pnl) || 0) : 0; x.n += 1; return a; }, {});
    const cmPnl = Object.keys(cinfo).filter(k => k.startsWith(`${cy}-${String(cm + 1).padStart(2, '0')}`)).reduce((a, k) => a + cinfo[k].pnl, 0);
    /* Trader DNA v5.14.5: murni kepatuhan SOP, semua posisi closed dihitung (lib/dna.js) */
    const R = mode === 'dna' ? DNA.calc(filtered) : null;
    const DNA_BAND = v => v >= 85 ? ['Kuat', 'pos'] : v >= 75 ? ['Cukup', 'mid'] : ['Perlu perbaikan', 'neg'];
    const dnaDims = !R ? [] : [
        { k: 'disiplin', name: 'Disiplin', w: '30%', score: R.dim.disiplin.score, meta: `${R.dim.disiplin.viol} dari ${R.N} posisi melanggar`, desc: 'Bodi H1 satu warna (atau memakai Opsi +1 Jam) dan posisi ditutup oleh SL / TP, bukan exit manual.', src: 'Warna dari kode ERR-NOCOLOR. Exit dibaca otomatis dari cara exit: kena TP atau SL = patuh, BE atau Manual = exit manual.', tip: 'Biarkan posisi berjalan sampai TP atau SL. Saat candle jam 1 beda warna, pakai Opsi +1 Jam, jangan paksa entry.' },
        { k: 'risiko', name: 'Manajemen Risiko', w: '30%', score: R.dim.risiko.score, meta: `${R.dim.risiko.viol} dari ${R.N} posisi melanggar`, desc: 'Lot 0.01, maksimal 1 posisi per sesi dan 3 per hari, satu posisi saja (tanpa Riven), SL dan TP selalu terpasang, jarak target tidak mepet.', src: 'Lot, jumlah posisi per sesi dan per hari, Riven (dari waktu buka dan waktu close posisi), serta SL/TP dibaca otomatis. ERR-MEPET dan ERR-OVERTRADE dari kode review.', tip: 'Jaga batas risiko baku. Setelah rugi, masuk lagi hanya di jam jadwal berikutnya, jangan di luar jam alarm. Tutup posisi dulu sebelum analisa lagi. Hindari entry saat jarak target mepet (< 150 pips).' },
        { k: 'ketahanan', name: 'Ketahanan Zona', w: '25%', score: R.dim.ketahanan.score, meta: `${R.count.Z || 0} entry di zona terlarang dari ${R.N} posisi`, desc: 'Menahan diri dari Zona Pembalikan (< 0.0%) dan Zona Jenuh (> 161.8%).', src: 'Dari kode entry (EXT0 / TER), zona posisi, dan kode review ERR-EXT0, ERR-FORBIDDEN, TP/SL-EXT0, TP/SL-TER.', tip: 'Bekukan analisa di zona terlarang sampai S&R baru terbentuk utuh atau reset candle ekstrem terpenuhi.' },
        { k: 'konsistensi', name: 'Konsistensi', w: '15%', score: R.dim.konsistensi.score, meta: `${R.dim.konsistensi.sesOK}/${R.dim.konsistensi.sesN} sesi bersih \u00B7 ${R.dim.konsistensi.dayOK}/${R.dim.konsistensi.dayN} hari bersih \u00B7 tren ${Math.round(R.dim.konsistensi.ewma)}%`, desc: 'Keteraturan patuh SOP di setiap sesi dan hari, dengan bobot lebih besar pada posisi terbaru.', src: 'Satu pelanggaran membuat sesi dan harinya tidak bersih. Tren terkini memakai EWMA.', tip: 'Evaluasi sesi yang paling sering memicu deviasi dan jaga agar tidak ada pelanggaran yang lolos.' }
    ];
    const dnaOK = !!R && R.N > 0;
    const strong = dnaDims.reduce((a, b) => b.score > a.score ? b : a, dnaDims[0] || {}), weak = dnaDims.reduce((a, b) => b.score < a.score ? b : a, dnaDims[0] || {});
    const RC = 95, rp = (i, v) => { const a = -Math.PI / 2 + i * 2 * Math.PI / 4; return [130 + Math.cos(a) * RC * v / 100, 130 + Math.sin(a) * RC * v / 100]; };
    const bar = (w, pos) => React.createElement("div", { className: "pe-bar" },
        React.createElement("i", { style: { width: `${Math.max(2, w)}%`, background: pos ? EJC("#34d399") : EJC("#ff6b81") } }));
    const calInner = () => React.createElement(React.Fragment, null,
            React.createElement("div", { className: "cal-nav" },
                React.createElement("button", { className: "icon-btn", onClick: () => { const d = new Date(cy, cm - 1, 1); onPickMonth(d.getFullYear(), d.getMonth()); } },
                    React.createElement(ChevronLeft, { size: 16 })),
                React.createElement("strong", null, new Date(cy, cm, 1).toLocaleDateString('id-ID', { month: 'long', year: 'numeric' })),
                React.createElement("button", { className: "icon-btn", onClick: () => { const d = new Date(cy, cm + 1, 1); onPickMonth(d.getFullYear(), d.getMonth()); } },
                    React.createElement(ChevronRight, { size: 16 }))),
            React.createElement("div", { className: "cal-week" }, ['Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab', 'Min'].map(x => React.createElement("span", { key: x }, x))),
            React.createElement("div", { className: "cal-grid" },
                Array.from({ length: coff }, (_, i) => React.createElement("div", { className: "cal-cell empty", key: 'e' + i })),
                Array.from({ length: cdays }, (_, i) => { const d = i + 1; const iso = `${cy}-${String(cm + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`; const v = cinfo[iso]; return React.createElement("button", { key: iso, className: `cal-cell ${v ? (v.pnl > 0 ? 'win' : v.pnl < 0 ? 'loss' : 'flat') : ''}`, onClick: () => v && onSelectDate && onSelectDate(iso) },
                    React.createElement("span", { className: "cal-day" }, d),
                    v && React.createElement(React.Fragment, null,
                        React.createElement("b", null,
                            v.pnl > 0 ? '+' : '',
                            Math.round(v.pnl * 100) / 100),
                        React.createElement("small", null,
                            v.n,
                            " posisi"))); })),
            React.createElement("p", { className: "pe-note" }, "Ketuk tanggal yang punya posisi untuk membuka jurnal hari itu."));
    return React.createElement("div", { className: `pe ${mode === 'dna' ? 'only-dna' : mode === 'advanced' ? 'only-advanced' : ''}` },
        !flat && React.createElement("div", { className: "pe-card" },
            React.createElement("div", { className: "pe-head" },
                React.createElement("h3", null, "Kalender"),
                React.createElement("b", { className: tone(cmPnl) }, sg(cmPnl))),
            calInner()),
        (() => {
            const hh = p => React.createElement(PerfHubHead, { ...p, mode: hub, onMode: setHub, onBack });
            if (hub === 'close') return React.createElement(ClosePerf, { flat, key: account.id + '-cp', account: account, trades: filtered, rangeText: rangeText, hubHead: hh, onRange: onCustomRange, rangeOn: customOn, onAll: onResetAll });
            if (hub === 'posisi' || hub === 'entri' || hub === 'bulan') {
                if (hub === 'bulan') return React.createElement(DrillDown, { flat, key: account.id + '-dd', account: account, trades: filtered, rangeText: rangeText, hubHead: hh });
                return React.createElement(EntryPerf, { flat, key: account.id + '-ep-' + hub, account: account, trades: filtered, rangeText: rangeText, mode: hub, hubHead: hh, onRange: onCustomRange, rangeOn: customOn, onAll: onResetAll });
            
            }
            if (hub === 'kal') return React.createElement("div", { className: "pg pg-cal" },
                hh({ sub: `Total P&L bulan ini \u00B7 ${sg(cmPnl)}` }),
                calInner());
            if (hub === 'mg') return React.createElement(React.Fragment, null,
            React.createElement("div", { className: (flat ? "pg" : "pe-card") + " mg" },
            React.createElement(PerfHubHead, { mode: 'mg', onMode: setHub, onBack, sub: `Ringkasan performa bulanan · ${MN[mSel]} ${year}`, lockBtn: React.createElement("div", { className: "mg-years" },
                React.createElement("button", { type: "button", "aria-label": "Tahun sebelumnya", onClick: () => onPickMonth(year - 1, mSel) }, React.createElement(ChevronLeft, { size: 16 })),
                React.createElement("span", null, year),
                React.createElement("button", { type: "button", "aria-label": "Tahun berikutnya", onClick: () => onPickMonth(year + 1, mSel) }, React.createElement(ChevronRight, { size: 16 }))) }),
            React.createElement("div", { className: "mg-body" },
                React.createElement("div", { className: "mg-stats" }, [
                    ['Return ' + MN[ms.i], fp(ms.pc), tone(ms.pnl), 'ChartUp'],
                    eppM ? ['Pips', pgx(ms.pips), tone(ms.pips), 'Coins'] : ['Surplus', sg(ms.pnl), tone(ms.pnl), 'Coins'],
                    ['Eksekusi', ms.n, '', 'BarChart3'],
                    ['Rasio Target', (ms.n ? Math.round(ms.wins / ms.n * 100) : 0) + '%', '', 'Shield']
                ].map(([l, v, tn, ic]) => React.createElement("div", { className: "mg-stat", key: l },
                    React.createElement("i", { className: "mg-ic" }, React.createElement(Icon, { name: ic, size: 18 })),
                    React.createElement("div", null, React.createElement("span", null, l), React.createElement("b", { className: tn }, v))))),
                (() => {
                    const gp = ms.pc, mxA = Math.max(1, ...mon.map(z => Math.abs(z.pc)), Math.abs(gp));
                    const top = mxA < 10 ? Math.ceil(mxA / 2) * 2 : Math.ceil(mxA / 5) * 5;
                    const R = 78, CX = 110, CY = 100, A0 = Math.PI, frac = Math.min(1, Math.abs(gp) / top);
                    const pt = a => [CX + R * Math.cos(a), CY - R * Math.sin(a)];
                    const arc = f => { const [x0, y0] = pt(A0), [x1, y1] = pt(A0 - Math.PI * f); return `M${x0.toFixed(1)} ${y0.toFixed(1)} A${R} ${R} 0 0 1 ${x1.toFixed(1)} ${y1.toFixed(1)}`; };
                    const col = gp >= 0 ? EJC("#34d399") : EJC("#ff6b81");
                    return React.createElement("div", { className: "mg-gauge" },
                        React.createElement("svg", { viewBox: "0 0 220 124", role: "img", "aria-label": `Return ${MN[ms.i]} ${fp(ms.pc)}` },
                            React.createElement("path", { d: arc(1), className: "mg-track" }),
                            frac > 0 && React.createElement("path", { d: arc(frac), className: "mg-val", style: { stroke: col } }),
                            React.createElement("text", { x: 30, y: 118, className: "mg-tick", textAnchor: "middle" }, "0%"),
                            React.createElement("text", { x: 190, y: 118, className: "mg-tick", textAnchor: "middle" }, `${gp < 0 ? '-' : '+'}${top}%`)),
                        React.createElement("div", { className: "mg-gv" },
                            React.createElement("small", null, "Return"),
                            React.createElement("b", { className: tone(ms.pnl) }, fp(ms.pc)),
                            React.createElement("small", null, "Return di " + MN[ms.i] + " " + year)));
                })()),
            React.createElement("div", { className: "mg-lbl" }, "Bulan"),
            React.createElement("div", { className: "mg-row" }, mon.map(m => React.createElement("button", { key: m.i, type: "button", className: mSel === m.i ? 'sel' : '', onClick: () => onPickMonth(year, m.i), ref: mSel === m.i ? (el => { if (el && el.parentNode && el.parentNode.scrollWidth > el.parentNode.clientWidth) el.parentNode.scrollLeft = el.offsetLeft - (el.parentNode.clientWidth - el.offsetWidth) / 2; }) : undefined },
                React.createElement("span", null, MN[m.i]),
                React.createElement("em", { className: m.n ? (eppM ? (m.pips > 0 ? 'pos' : m.pips < 0 ? 'neg' : '') : (m.pnl > 0 ? 'pos' : m.pnl < 0 ? 'neg' : '')) : 'nil' }, m.n ? (eppM ? pgx(m.pips) : sg(m.pnl)) : '–')))),
            React.createElement("div", { className: `mg-note ${ms.n ? (ms.pnl > 0 ? 'pos' : ms.pnl < 0 ? 'neg' : '') : ''}` },
                React.createElement("b", null, !ms.n ? `Belum ada eksekusi di ${MN[ms.i]}` : ms.pnl > 0 ? `Progres bagus di ${MN[ms.i]}` : ms.pnl < 0 ? `${MN[ms.i]} perlu evaluasi` : `${MN[ms.i]} impas`),
                React.createElement("span", null, `Eksekusi ${ms.n}  |  Rasio Target ${ms.n ? Math.round(ms.wins / ms.n * 100) : 0}%  |  ${eppM ? 'Pips ' + pgx(ms.pips) : 'Surplus ' + sg(ms.pnl)}`))));
            if (hub === 'adv') return React.createElement("div", { className: (flat ? "pg" : "pe-card") + " hub-adv" }, hh({ sub: `Statistik lengkap akun \u00B7 ${sorted.length} eksekusi` }), advancedStats);
            if (hub === 'pair') {
                const N = sorted.length, byP = syms.slice().sort((x, y) => y.pnl - x.pnl);
                const best = byP[0], pop = syms[0];
                const COL = ['#6b8dff', '#34d399', '#f5b942', '#ff6b81', '#a78bfa', '#22d3ee', '#fb923c', '#94a3b8'];
                const R = 44, C = 2 * Math.PI * R; let off = 0;
                return React.createElement("div", { className: (flat ? "pg" : "pe-card") + " pm" },
                    hh({ sub: `${syms.length} pair \u00B7 ${N} eksekusi \u00B7 ${!rangeText || rangeText === 'All time' ? 'Semua periode' : rangeText}` }),
                    !syms.length ? React.createElement("p", { className: "pe-empty" }, "Belum ada data.") : React.createElement(React.Fragment, null,
                        React.createElement("div", { className: "pm-dn" },
                            React.createElement("svg", { viewBox: "0 0 120 120", width: 124, height: 124, role: "img", "aria-label": `Porsi eksekusi per pair, ${N} eksekusi` },
                                React.createElement("circle", { cx: 60, cy: 60, r: R, fill: "none", stroke: "currentColor", strokeOpacity: .12, strokeWidth: 16 }),
                                syms.map((x, i) => { const len = x.n / N * C; const el = React.createElement("circle", { key: x.s, cx: 60, cy: 60, r: R, fill: "none", stroke: COL[i % COL.length], strokeWidth: 16, strokeDasharray: `${Math.max(0, len - (syms.length > 1 ? 1.5 : 0))} ${C}`, strokeDashoffset: -off, transform: "rotate(-90 60 60)" }); off += len; return el; }),
                                React.createElement("text", { x: 60, y: 57, textAnchor: "middle", className: "pm-dt1" }, N),
                                React.createElement("text", { x: 60, y: 74, textAnchor: "middle", className: "pm-dt2" }, "trade")),
                            React.createElement("div", { className: "pm-dl" },
                                React.createElement("span", null, "Terbaik", React.createElement("b", { className: tone(best.pnl) }, `${best.s} ${sg(best.pnl)}`)),
                                React.createElement("span", null, "Terpopuler", React.createElement("b", null, `${pop.s} \u00B7 ${pop.n} eksekusi`)))),
                        syms.map((x, i) => React.createElement("div", { className: "pm-lr", key: x.s },
                            React.createElement("i", { style: { background: COL[i % COL.length] } }),
                            React.createElement("b", null, x.s),
                            React.createElement("span", null, `${x.n} \u00B7 ${(x.n / N * 100).toFixed(1)}%`),
                            React.createElement("b", { className: tone(x.pnl) }, sg(x.pnl))))));
            }
            return React.createElement("div", { className: flat ? "pg" : "pe-card" },
            React.createElement(PerfHubHead, { mode: 'all', onMode: setHub, onBack, sub: `Sorotan akun · ${!rangeText || rangeText === 'All time' ? 'Semua periode' : rangeText}` }),
            tlSummary(),
            React.createElement("div", { className: "pe-cap" },
                React.createElement("span", null,
                    React.createElement("i", { className: "dot g" }),
                    "Setoran ",
                    dep.length,
                    "\u00D7 ",
                    React.createElement("b", { className: "pos" }, fm(depSum))),
                React.createElement("span", null,
                    React.createElement("i", { className: "dot r" }),
                    "Penarikan ",
                    wdr.length,
                    "\u00D7 ",
                    React.createElement("b", { className: "neg" }, fm(wdSum)))),
            hist.length > 0 && React.createElement("button", { className: "pe-link", onClick: () => setShowDet(!showDet) },
                "Rincian ",
                showDet ? '▴' : '▾'),
            showDet && React.createElement("div", { className: "pe-chips" }, hist.slice().sort((a, b) => String(a.date).localeCompare(String(b.date))).map((h, i) => { const w = h.type === 'withdraw'; return React.createElement("div", { key: i, className: w ? 'neg' : 'pos' },
                React.createElement("span", null, fmtLong(String(h.date).slice(0, 10)) + (String(h.date).length > 10 ? ' ' + String(h.date).slice(11, 19) : '')),
                React.createElement("b", null,
                    w ? '-' : '+',
                    fm(h.amount))); })));
        })(),
        R && React.createElement("div", { className: "pg ep dna-hub" },
            React.createElement(PerfHubHead, { mode: dnaSec, onMode: m => { setDnaSec(m); }, onBack, opts: DNA_OPT, title: 'Rapor DNA', sub: `${(DNA_OPT.find(o => o[0] === dnaSec) || DNA_OPT[0])[1]} · Metode Satu Warna H1 · ${!rangeText || rangeText === 'All time' ? 'all time' : rangeText}` }),
            (() => {
                const e = React.createElement, isAll = !rangeText || rangeText === 'All time', perTxt = isAll ? 'Semua waktu' : rangeText;
                let lbl = 'Periode', items = [], cur = perTxt;
                if (dnaOK && dnaSec === 'dim') {
                    const d = dnaDims.find(x => x.k === dimSel); lbl = 'Dimensi';
                    items = [{ v: 'all', l: 'Semua', r: String(Math.round(R.overall)), on: !d, pick: () => setDimSel('all') }].concat(dnaDims.map(x => ({ v: x.k, l: DIM_SHORT[x.k], r: String(Math.round(x.score)), on: !!d && x.k === d.k, pick: () => setDimSel(x.k) })));
                    cur = d ? `${DIM_SHORT[d.k]} · ${Math.round(d.score)}` : `Semua · ${Math.round(R.overall)}`;
                } else if (dnaOK && dnaSec === 'vio') {
                    const cnt = {}; R.bad.forEach(r => Object.keys(r.F).forEach(k => { cnt[k] = (cnt[k] || 0) + 1; }));
                    const fk = Object.keys(cnt).sort((a, b) => (DNA.SEV[b] - DNA.SEV[a]) || (cnt[b] - cnt[a]));
                    const fsel = fk.includes(vioSel) ? vioSel : 'all'; lbl = 'Jenis';
                    items = [{ v: 'all', l: 'Semua', r: String(R.bad.length), on: fsel === 'all', pick: () => setVioSel('all') }].concat(fk.map(k => ({ v: k, l: k === 'V' ? 'Aturan lain' : DNA.NAME[k], r: String(cnt[k]), on: fsel === k, pick: () => setVioSel(k) })));
                    const ci = items.find(x => x.on); cur = `${ci.l} · ${ci.r}`;
                }
                const showAll = !(dnaOK && (dnaSec === 'dim' || dnaSec === 'vio')) || !isAll;
                if (showAll) items.push({ v: '__all', l: 'Semua waktu', r: '', on: isAll && !(dnaOK && (dnaSec === 'dim' || dnaSec === 'vio')), pick: () => { if (!isAll && onResetAll) onResetAll(); } });
                return e("div", { className: "ep-tabs ep-sel dna-sel", ref: ddRef },
                    e("div", { className: "ep-sl2" }, e("b", null, lbl), e("small", null, perTxt)),
                    e("button", { type: "button", className: "sel", "aria-haspopup": "listbox", "aria-expanded": ddOpen, onClick: () => setDdOpen(o => !o) }, e("span", null, cur), e(Icon, { name: "ChevronDown", size: 16, className: ddOpen ? 'up' : '' })),
                    ddOpen && e("div", { className: "ep-dd", role: "listbox" },
                        items.map(it => e("button", { key: it.v, type: "button", role: "option", "aria-selected": it.on, className: 'o' + (it.on ? ' on' : ''), onClick: () => { it.pick(); setDdOpen(false); } }, it.l, it.r ? e("small", null, it.r) : null)),
                        items.length ? e("i", { className: "sep" }) : null,
                        e("button", { type: "button", role: "option", "aria-selected": !!customOn, className: 'o cr' + (customOn ? ' act' : ''), onClick: () => { setDdOpen(false); if (onCustomRange) onCustomRange(); } }, e(Icon, { name: "CalendarRange", size: 16 }), "Custom date range", customOn ? e("small", null, rangeText) : null)));
            })(),
            !dnaOK ? React.createElement("p", { className: "pe-empty" }, "Belum ada posisi closed pada periode ini. Skor muncul begitu ada satu posisi yang sudah ditutup.") : (() => {
                const e = React.createElement;
                const critRows = [['Skor keseluruhan ≥ 85', `${Math.round(R.overall)} / 85`, R.crit[0]], ['Pelanggaran zona terlarang = 0', `${R.Vz} posisi`, R.crit[1]], ['Pelanggaran overtrade / lot / riven = 0', `${R.Vl} posisi`, R.crit[2]]];
                if (dnaSec === 'dim') {
                    const one = dnaDims.find(x => x.k === dimSel), list = one ? [one] : dnaDims;
                    return e(React.Fragment, null, list.map(d => { const b = DNA_BAND(d.score); return e("div", { key: d.k, className: `dna-blk ${b[1]}` },
                        e("div", { className: "dna-ihead" },
                            e("strong", null, d.name, e("em", { className: "dw" }, d.w)),
                            e("span", { className: `dna-badge ${b[1]}` }, Math.round(d.score), "/100 · ", b[0])),
                        e("small", { className: "dna-meta2" }, d.meta),
                        e("p", null, d.desc),
                        one ? e("p", { className: "dna-src" }, d.src) : null,
                        e("p", null, e("b", { className: `dna-tip ${b[1]}` }, "Cara tingkatkan:"), " ", d.tip)); }));
                }
                if (dnaSec === 'vio') {
                    const cnt = {}; R.bad.forEach(r => Object.keys(r.F).forEach(k => { cnt[k] = (cnt[k] || 0) + 1; }));
                    const fk = Object.keys(cnt).sort((a, b) => (DNA.SEV[b] - DNA.SEV[a]) || (cnt[b] - cnt[a]));
                    const opts = [{ v: 'all', l: `Semua · ${R.bad.length}` }].concat(fk.map(k => ({ v: k, l: `${k === 'V' ? 'Aturan lain' : DNA.NAME[k]} · ${cnt[k]}` })));
                    const fsel = opts.some(o => o.v === vioSel) ? vioSel : 'all';
                    const rows = R.bad.filter(r => fsel === 'all' || r.F[fsel]).slice().reverse();
                    return e(React.Fragment, null,
                        !R.bad.length ? e("p", { className: "pe-note" }, "Tidak ada pelanggaran SOP pada periode ini.") : e(React.Fragment, null,
                            e("p", { className: "pe-note dna-sop-note" }, "Setiap baris adalah posisi yang ikut menurunkan skor, supaya angkanya bisa dicek."),
                            rows.map(r => { const w = wib(r.t.date), pnl = Number(r.t.pnl) || 0; return e("div", { className: "vrow", key: r.t.id || r.i },
                                e("div", { className: "vtop" },
                                    e("b", null, `${w.day.slice(8, 10)}/${w.day.slice(5, 7)}${String(r.t.date).length > 10 ? ' ' + String(r.t.date).slice(11, 16) : ''}`),
                                    e("span", null, `${r.t.symbol || ''} ${r.ses || 'Luar jadwal'}`.trim()),
                                    e("em", { className: pnl >= 0 ? 'up' : 'dn' }, sg(pnl))),
                                e("div", { className: "vchips" }, Object.keys(r.F).reduce((a, k) => a.concat(k === 'R' ? ((r.rvs && r.rvs.length) ? r.rvs : [r.rv]).map(x => ['R' + x, DNA.RIV[x] || DNA.NAME.R, 'R']) : k === 'V' && r.vn.length ? r.vn.map((n, q) => [k + q, n, k]) : [[k, DNA.NAME[k]]]), []).map(c => e("i", { key: c[0], className: `vc v${c[2] || c[0]}` }, c[1])))); })));
                }
                if (dnaSec === 'op') {
                    const O = DNA.operator(R, sg), vd = OP_VD[O.v], col = vd[1], f0 = x => Math.round(x), RD = '#ff6b81', AM = '#f5b84b', GN = '#34d399', BL = '#60a5fa', TONE = { emosi: RD, kebiasaan: AM, sop: BL };
                    const B = t => String(t).split('**').map((q, i) => i % 2 ? e("b", { key: i }, q) : q);
                    const sec = (h, sub, kids) => e("div", { className: "o2-sec" }, e("h4", null, h), sub ? e("div", { className: "o2-sub" }, sub) : null, kids);
                    const nv = O.nBeh, ratioTx = O.ratio > 0 ? (O.ratio >= 10 ? '10 kali lebih' : O.ratio.toFixed(1).replace(/\.0$/, '') + ' kali lebih') : 'jauh lebih';
                    const say = { data: `Baru ${O.N} posisi tertutup. Vonis muncul setelah minimal 10 posisi, makin banyak makin akurat.`,
                        emosi: `Setelah posisi rugi, kamu melanggar **${ratioTx} sering** daripada biasanya. Masalahnya ada di reaksi setelah loss.`,
                        kebiasaan: `Kamu melanggar aturan di **${nv} dari ${O.N} posisi**. Pelanggaran muncul di semua kondisi, bukan hanya setelah loss.`,
                        analisa: `Perilakumu cukup bersih, tetapi hasilnya masih bermasalah: zona, warna bodi, atau target sering salah (${f0(O.anaRate)}%) atau posisi bersih belum menang.`,
                        hampir: `Perilaku sudah cukup bersih (${f0(O.beh)} / 100), tinggal sedikit kebocoran: ${nv} dari ${O.N} posisi melanggar.`,
                        operator: nv ? `Hampir semua posisi mengikuti SOP (${nv} pelanggaran dari ${O.N} posisi). Kamu bekerja sebagai operator sistem.` : 'Semua posisi mengikuti SOP. Tidak ada pelanggaran, termasuk setelah loss. Kamu bekerja sebagai operator sistem.' }[O.v];
                    const read = O.nA < 5 ? 'Posisi setelah loss belum cukup banyak untuk dibandingkan.'
                        : O.v === 'emosi' ? 'Kotak bertanda titik putih banyak yang merah. Setiap kali kamu membuka posisi setelah loss, kamu cenderung melanggar.'
                        : !nv ? 'Semua kotak hijau, termasuk yang bertanda titik putih. Setelah loss pun kamu tetap menjalankan SOP.'
                        : O.gap < 20 ? 'Kotak merah tersebar, tidak menggerombol di kotak bertanda titik putih. Artinya loss bukan pemicunya.' : 'Kotak merah lebih banyak di kotak bertanda titik putih.';
                    const begCol = O.beh >= 85 ? GN : O.beh >= 60 ? AM : RD, emo = O.v === 'emosi';
                    const tri = [['Skor perilaku', f0(O.beh), 'dari 100', begCol], ['Setelah loss', O.nA ? f0(O.rA) + '%' : '—', O.nA < 5 ? 'data kurang' : 'melanggar', emo ? RD : O.v === 'operator' ? GN : null], ['Kondisi biasa', O.nN ? f0(O.rN) + '%' : '—', 'melanggar', emo || O.v === 'operator' ? GN : null]];
                    const dateTx = d => { const w = wib(d); return `${w.day.slice(8, 10)}/${w.day.slice(5, 7)}${String(d).length > 10 ? ' ' + String(d).slice(11, 16) : ''}`; };
                    const kids = [e("div", { key: 'st', className: "o2-stat" },
                        e("div", { className: "o2-hd" }, e("span", { className: "o2-lbl" }, "Status kamu"), e("span", { className: "o2-pill" }, O.hint ? `Indikasi · ${O.N} posisi` : `${O.N} posisi · hasil sahih`)),
                        e("div", { className: "o2-big", style: { color: col } }, vd[0]),
                        e("p", { className: "o2-say" }, B(say)),
                        O.v === 'data' ? null : e("div", { className: "o2-tri" }, tri.map(t => e("div", { key: t[0] }, e("small", null, t[0]), e("b", { style: t[3] ? { color: t[3] } : null }, t[1]), e("span", null, t[2])))))];
                    const O2G = 4, O2M = 16, cols0 = o2w ? Math.max(1, Math.floor((o2w + O2G) / (O2M + O2G))) : 16, o2s = o2w ? (o2w - (cols0 - 1) * O2G) / cols0 : O2M, need = Math.ceil(O.dots.length / 5), cap = Math.max(cols0, need) * 5, scrolls = need > cols0, hasA = O.cnt.Z || O.cnt.C || O.cnt.M;
                    kids.push(sec(`Jejak ${O.from ? O.dots.length + ' posisi terakhir' : O.N + ' posisimu'}`, 'Satu kotak = satu posisi, dari yang terlama sampai terbaru.', e(React.Fragment, null,
                        e("div", { className: "o2g" },
                            e("div", { className: "o2gs" + (scrolls ? ' m' : ''), ref: el => { if (!el) return; const w = el.clientWidth - 12; if (w > 0 && el._o2w !== w) { el._o2w = w; setO2w(w); } else if (!el._o2) { el._o2 = 1; el.scrollLeft = el.scrollWidth; } } },
                                e("div", { className: "o2gc", style: { '--o2s': o2s + 'px' }, role: "img", "aria-label": `Jejak ${O.dots.length} posisi: ${O.dots.filter(d => d.v === 0).length} sesuai SOP, ${O.dots.filter(d => d.v === 2).length} melanggar` },
                                    O.dots.map((d, i) => e("i", { key: i, className: d.a ? 'a' : '', style: { background: d.v === 2 ? RD : d.v === 1 ? BL : GN } })),
                                    Array.from({ length: cap - O.dots.length }, (_, i) => e("i", { key: 'e' + i, className: 'e' })))),
                            e("div", { className: "o2gn" }, e("span", null, scrolls ? '← Geser untuk posisi lebih lama' : `Posisi ${O.from + 1}`), e("span", null, `Posisi ${O.N} (terbaru)`)),
                            e("div", { className: "o2gl" }, e("span", null, e("i", { style: { background: GN } }), "Sesuai SOP"), e("span", null, e("i", { style: { background: RD } }), "Melanggar"), hasA ? e("span", null, e("i", { style: { background: BL } }), "Salah analisa") : null, e("span", null, e("i", { className: "w" }), "Dibuka setelah loss"))),
                        O.v === 'data' ? null : e("div", { className: "o2-read" }, e("b", null, "Cara baca: "), read))));
                    if (O.v !== 'data') {
                        if (O.v === 'operator' || O.v === 'hampir') {
                            const ck = [['Pelanggaran perilaku', 'Riven, Overtrade, Exit manual, lot tak baku, tanpa analisa, aturan lain', nv, O.N], ['Tetap patuh setelah loss', `${O.nA} posisi dibuka setelah loss`, O.vA, O.nA], ['Satu posisi, sesuai jadwal', 'Riven dan Overtrade', (O.cnt.R || 0) + (O.cnt.O || 0), O.N], ['Keluar oleh TP atau SL', 'Exit manual atau BE', O.cnt.X || 0, O.N], ['Lot baku 0.01', 'Lot tak baku', O.cnt.L || 0, O.N]];
                            kids.push(sec('Bukti kamu operator', 'Setiap baris dihitung dari datamu.', ck.map(c => e("div", { key: c[0], className: "o2-ck" }, e("span", { className: "o2-ok", style: { background: (c[2] ? AM : GN) + '22' } }, c[2] ? e("b", { style: { color: AM } }, "!") : e(Icon, { name: 'OpCheck', size: 14, strokeWidth: 3, style: { color: GN } })), e("div", null, e("b", null, c[0]), e("span", null, c[1])), e("em", { style: { color: c[2] ? AM : GN } }, `${c[2]} / ${c[3]}`)))));
                        } else kids.push(sec('Apa yang kamu langgar', null, e("div", { className: "o2-ty" }, O.types.map(t => e("div", { key: t.k }, e("div", { className: "o2-t" }, e("b", null, t.name), e("em", null, `${t.n} dari ${O.N} posisi`)), e("div", { className: "o2-bar" }, e("i", { style: { width: Math.min(100, t.n / O.N * 100) + '%', background: t.beh ? RD : BL } })))))));
                        if (O.pats.length) kids.push(sec('Kenapa perilaku ini terbentuk', 'Pemicu dibaca dari datamu, bukan tebakan.', O.pats.map(q => e("div", { key: q.k, className: "o2-pat" }, e("b", null, `${q.t} · ${q.n} kali`), e("div", { className: "o2-ev" }, B(q.ev)), e("span", { className: "o2-why", style: { background: TONE[q.tone] + '22', color: TONE[q.tone] } }, "Pemicu: ", q.why)))));
                        if (O.evid.length) kids.push(sec('Bukti per posisi', 'Pelanggaran terbaru dan keadaan saat itu.', e(React.Fragment, null,
                            O.evid.map((x, i) => e("div", { key: i, className: "o2-pr" }, e("div", { className: "o2-tl" }, e("span", null, dateTx(x.date)), e("span", null, `Posisi #${x.id}`)), e("div", { className: "o2-cc" }, x.chips.map((c, j) => e("span", { key: j, style: { background: (c[1] ? RD : BL) + '22', color: c[1] ? RD : BL } }, c[0]))), x.text ? e("div", { className: "o2-cx" }, x.text) : null)),
                            O.nViol > O.evid.length ? e("button", { type: "button", className: "o2-more", onClick: () => setDnaSec('vio') }, `Lihat semua ${O.nViol} pelanggaran`) : null)));
                        if (O.clean.n) kids.push(sec(O.viol.n ? 'Uji SOP' : 'Hasil SOP', O.viol.n ? 'Apakah SOP-nya yang bermasalah?' : 'Karena perilakumu bersih, hasil ini murni dari SOP.', e(React.Fragment, null,
                            O.viol.n ? e("div", { className: "o2-two" }, e("div", null, e("small", null, "Posisi sesuai SOP"), e("b", { style: { color: GN } }, f0(O.clean.win) + '%'), e("span", null, `menang · ${O.clean.n} posisi · rata-rata ${sg(O.clean.avg)}`)), e("div", null, e("small", null, "Posisi melanggar"), e("b", { style: { color: RD } }, f0(O.viol.win) + '%'), e("span", null, `menang · ${O.viol.n} posisi · rata-rata ${sg(O.viol.avg)}`)))
                                : e("div", { className: "o2-two" }, e("div", null, e("small", null, "Menang"), e("b", null, f0(O.clean.win) + '%'), e("span", null, `${Math.round(O.clean.win * O.clean.n / 100)} dari ${O.clean.n} posisi`)), e("div", null, e("small", null, "Rata-rata per posisi"), e("b", { style: { color: O.clean.avg >= 0 ? GN : RD } }, sg(O.clean.avg)), e("span", null, `total ${sg(O.clean.sum)}`))),
                            O.viol.n ? e("div", { className: "o2-read" }, e("b", null, "Kesimpulan: "), O.sop) : null)));
                        kids.push(sec(O.fixes.length ? 'Cara memperbaiki' : 'Yang perlu dilakukan', null, e(React.Fragment, null,
                            O.fixes.map((f, i) => e("div", { key: i, className: "o2-fx" }, e("span", { className: "o2-n" }, i + 1), e("div", null, e("b", null, f[0]), e("span", null, f[1])))),
                            O.goal ? e("div", { className: "o2-goal" }, e(Icon, { name: 'OpFlag', size: 18, style: { color: col } }), e("div", null, e("b", null, O.goal.t), e("span", null, O.goal.d))) : null)));
                    }
                    kids.push(e("div", { key: 'ft', className: "o2-sec" }, e("div", { className: "o2-fn" }, "Skor perilaku = persen posisi tanpa Riven, Overtrade, Exit manual, lot tak baku, tanpa analisa, dan aturan lain. Setelah loss = posisi dibuka dalam 24 jam setelah posisi sebelumnya ditutup rugi. Selisih 20 poin ke atas dianggap pengaruh emosi (perlu minimal 5 posisi di tiap sisi). ", O.hint ? "Di bawah 100 posisi, hasil ini baru indikasi." : "Hasil dihitung dari semua posisi pada periode ini.")));
                    return e("div", { className: "o2" }, kids);
                }
                if (dnaSec === 'how') return e(React.Fragment, null,
                    e("p", { className: "dh-f" }, "Skor tiap dimensi = persentase kepatuhan berbobot dari ", e("b", null, "semua posisi yang ada"), ". Satu posisi dihitung dari pelanggaran terberatnya saja."),
                    e("div", { className: "dh-w" }, e("div", { className: "h" }, "Pelanggaran"), e("div", { className: "h", style: { textAlign: 'right' } }, "Bobot"), e("div", { className: "h" }, "Dimensi"),
                        Object.keys(DNA.SEV).sort((a, b) => DNA.SEV[b] - DNA.SEV[a]).map(k => e(React.Fragment, { key: k }, e("div", null, DNA.NAME[k]), e("b", null, DNA.SEV[k].toFixed(1)), e("span", null, FLAG_DIM[k])))),
                    e("div", { className: "dh-sec" }, "Skor akhir dan grade"),
                    e("p", { className: "dh-f" }, "Keseluruhan = 0.30 Disiplin + 0.30 Risiko + 0.25 Ketahanan + 0.15 Konsistensi.", e("br"), "Konsistensi = 40% sesi bersih + 30% hari bersih + 30% tren terbaru.", e("br"), "Grade: S ≥ 95 · A ≥ 85 · B ≥ 75 · C ≥ 60 · D di bawah 60."),
                    e("div", { className: "dh-sec" }, "Cara Operator dihitung"),
                    e("p", { className: "dh-f" }, "Pelanggaran dibagi dua: perilaku (Riven, Overtrade, Exit manual, Lot tak baku, Tanpa analisa, Tidak sesuai analisa, Aturan lain) dan analisa (Zona terlarang, Warna bodi, Target mepet). Posisi yang dibuka dalam 24 jam setelah posisi sebelumnya ditutup rugi disebut setelah loss. Selisih tingkat pelanggaran perilaku setelah loss dan normal 20 poin ke atas berarti terpicu emosi. Halaman Operator juga menampilkan jejak tiap posisi (kotak yang bisa digeser), pemicu tiap jenis pelanggaran (dibaca dari pola datamu: setelah loss, saat rugi, saat untung, posisi ke berapa hari itu), bukti per posisi, dan sasaran perbaikan."),
                    opStatusHow(e, DNA.operator(R, sg)),
                    e("div", { className: "dh-sec" }, "Cara Riven dihitung"),
                    e("p", { className: "dh-f" }, "Satu posisi dulu sampai tertutup, baru boleh analisa lagi. Riven dicatat pada posisi yang masuk terlalu cepat, bukan pada posisi sebelumnya."),
                    e("p", { className: "dh-f" }, e("b", null, "Jam jadwal"), " = menit 14 sampai 22 pada jam 08 dan 09 (Asia), 16 dan 17 (London), 20 dan 21 (New York) WIB, sesuai alarm Metode. Masuk di jam jadwal tidak dihitung Riven 1 jam atau Sesi, walau posisi rugi baru ditutup. Batas satu posisi per sesi dijaga Overtrade."),
                    [['R1', '1 jam', 'Dibuka di luar jam jadwal, dalam 60 menit setelah posisi rugi ditutup.'], ['R2', 'Sesi', 'Dibuka di luar jam jadwal, di sesi yang sama setelah posisi rugi ditutup.'], ['R3', 'Posisi dobel', 'Dibuka saat posisi lain masih terbuka, juga di jam jadwal. Bila di luar jam jadwal, diberi keterangan tambahan.']].map(c => e("div", { className: "dh-rv", key: c[0] }, e("i", null, c[0]), e("div", null, e("b", null, c[1]), e("span", null, c[2])))),
                    e("p", { className: "dh-f dh-mut" }, "Posisi pending order yang terisi di luar jam jadwal dianggap di luar jadwal. Posisi tanpa waktu close dilewati. Posisi yang masih terbuka lebih dari 24 jam dianggap data lama."));
                return e(React.Fragment, null,
                    e("div", { className: "dh-top" },
                        e("div", { className: "dna-pred" }, e("b", null, DNA.GRADE[R.grade][0]), e("span", null, DNA.GRADE[R.grade][1])),
                        e("span", { className: `dna-grade g${R.grade}` }, "Grade ", R.grade, " · ", Math.round(R.overall))),
                    e("div", { className: "dna-top" },
                        e("svg", { viewBox: "-40 0 340 260", className: "dna-radar", role: "img", "aria-label": `Radar DNA, skor ${Math.round(R.overall)}` },
                            [25, 50, 75, 100].map(l => e("polygon", { key: l, points: dnaDims.map((_, i) => rp(i, l).join(',')).join(' '), fill: "none", stroke: EJC("#233252"), strokeWidth: "1" })),
                            dnaDims.map((_, i) => { const q = rp(i, 100); return e("line", { key: i, x1: "130", y1: "130", x2: q[0], y2: q[1], stroke: EJC("#233252"), strokeWidth: "1" }); }),
                            e("polygon", { points: dnaDims.map((d, i) => rp(i, d.score).join(',')).join(' '), fill: EJC("#7c5cff"), fillOpacity: ".28", stroke: EJC("#9b82ff"), strokeWidth: "2.5" })),
                        e("div", { className: "dna-bars" }, dnaDims.map(d => e("div", { key: d.k },
                            e("div", { className: "dna-barhead" }, e("span", null, d.name), e("b", null, Math.round(d.score))),
                            e("div", { className: "pe-bar" }, e("i", { style: { width: `${Math.max(2, d.score)}%`, background: EJC("#7c5cff") } })))))),
                    e("div", { className: "dna-chips" },
                        [['Patuh beruntun', `${R.streak} posisi`], ['Posisi bersih', `${R.clean}/${R.N}`], ['Total pelanggaran', R.bad.length], ['Posisi dinilai', `${R.N} posisi`]].map(c => e("div", { key: c[0] }, e("small", null, c[0]), e("b", null, c[1])))),
                    R.lucky && e("div", { className: "dna-lucky" },
                        e("b", null, "Peringatan Lucky Gambling Profit"),
                        e("p", null, `Total surplus positif, tetapi Grade ${R.grade}. ${R.luckyN ? `${R.luckyN} posisi surplus berasal dari entry di zona terlarang.` : 'Hasil bagus belum tentu karena mengikuti SOP.'}`)),
                    e("div", { className: "dh-hr" }),
                    e("div", { className: "pe-head" }, e("h3", { className: "dna-sh" }, "Status Di-SOP-kan"), e("span", { className: `dna-grade ${R.sop ? 'st-ok' : 'st-no'}` }, R.sop ? 'Di-SOP-kan' : 'Belum')),
                    critRows.map(c => e("div", { className: "crit", key: c[0] },
                        e("svg", { className: `ck ${c[2] ? 'ok' : 'no'}`, viewBox: "0 0 20 20", "aria-hidden": "true" }, e("circle", { cx: 10, cy: 10, r: 9 }), e("path", { d: c[2] ? "M6 10.5l2.7 2.7L14 7.6" : "M7 7l6 6M13 7l-6 6" })),
                        e("span", null, c[0]),
                        e("b", { className: c[2] ? 'ok' : 'no' }, c[1]))),
                    e("p", { className: "dna-quick" }, e("b", null, "Baca cepat:"), " Terkuat di ", e("b", null, strong.name), ", paling lemah di ", e("b", null, weak.name), ". Semua posisi yang sudah ada dihitung."));
            })()));
}
