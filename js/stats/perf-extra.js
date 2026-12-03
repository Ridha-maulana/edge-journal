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
        { k: 'risiko', name: 'Manajemen Risiko', w: '30%', score: R.dim.risiko.score, meta: `${R.dim.risiko.viol} dari ${R.N} posisi melanggar`, desc: 'Lot 0.01, maksimal 1 posisi per sesi dan 3 per hari, satu posisi saja (tanpa Riven), SL dan TP selalu terpasang, jarak target tidak mepet.', src: 'Lot, jumlah posisi per sesi dan per hari, Riven (dari waktu buka dan waktu close posisi), serta SL/TP dibaca otomatis. ERR-MEPET dan ERR-OVERTRADE dari kode review.', tip: 'Jaga batas risiko baku. Setelah rugi, tunggu dan jangan entry lagi dalam 1 jam atau di sesi yang sama. Tutup posisi dulu sebelum analisa lagi. Hindari entry saat jarak target mepet (< 150 pips).' },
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
        React.createElement("div", { className: "dna-title" },
            React.createElement("small", { className: "pe-sub2" }, "Rapor kepatuhan SOP Metode Satu Warna H1")),
        R && !dnaOK && React.createElement("div", { className: "pe-card dna" },
            React.createElement("div", { className: "pe-head" }, React.createElement("h3", { className: "dna-sh" }, React.createElement(Activity, { size: 18 }), " Skor Keseluruhan")),
            React.createElement("p", { className: "pe-empty" }, "Belum ada posisi closed pada periode ini. Skor muncul begitu ada satu posisi yang sudah ditutup.")),
        dnaOK && React.createElement(React.Fragment, null,
            React.createElement("div", { className: "pe-card dna" },
                React.createElement("div", { className: "pe-head" },
                    React.createElement("h3", { className: "dna-sh" }, React.createElement(Activity, { size: 18 }), " Skor Keseluruhan"),
                    React.createElement("span", { className: `dna-grade g${R.grade}` }, "Grade ", R.grade, " · ", Math.round(R.overall))),
                React.createElement("div", { className: "dna-pred" }, React.createElement("b", null, DNA.GRADE[R.grade][0]), React.createElement("span", null, DNA.GRADE[R.grade][1])),
                React.createElement("div", { className: "dna-top" },
                    React.createElement("svg", { viewBox: "-40 0 340 260", className: "dna-radar", role: "img", "aria-label": `Radar DNA, skor ${Math.round(R.overall)}` },
                        [25, 50, 75, 100].map(l => React.createElement("polygon", { key: l, points: dnaDims.map((_, i) => rp(i, l).join(',')).join(' '), fill: "none", stroke: EJC("#233252"), strokeWidth: "1" })),
                        dnaDims.map((_, i) => { const q = rp(i, 100); return React.createElement("line", { key: i, x1: "130", y1: "130", x2: q[0], y2: q[1], stroke: EJC("#233252"), strokeWidth: "1" }); }),
                        React.createElement("polygon", { points: dnaDims.map((d, i) => rp(i, d.score).join(',')).join(' '), fill: EJC("#7c5cff"), fillOpacity: ".28", stroke: EJC("#9b82ff"), strokeWidth: "2.5" }),
                        dnaDims.map((d, i) => { const q = rp(i, 122); return React.createElement("text", { key: d.k, x: q[0], y: q[1] + 4, textAnchor: "middle", fontSize: "11", fill: EJC("#9aa7c5") }, d.k === 'risiko' ? 'Risiko' : d.k === 'ketahanan' ? 'Ketahanan' : d.name); })),
                    React.createElement("div", { className: "dna-bars" }, dnaDims.map(d => React.createElement("div", { key: d.k },
                        React.createElement("div", { className: "dna-barhead" },
                            React.createElement("span", null, d.name, React.createElement("em", { className: "dw" }, d.w)),
                            React.createElement("b", null, Math.round(d.score))),
                        React.createElement("div", { className: "pe-bar" },
                            React.createElement("i", { style: { width: `${Math.max(2, d.score)}%`, background: EJC("#7c5cff") } })))))),
                React.createElement("div", { className: "dna-chips" },
                    [['Patuh beruntun', `${R.streak} posisi`], ['Posisi bersih', `${R.clean}/${R.N}`], ['Total pelanggaran', R.bad.length], ['Posisi dinilai', `${R.N} posisi`]].map(c => React.createElement("div", { key: c[0] }, React.createElement("small", null, c[0]), React.createElement("b", null, c[1])))),
                R.lucky && React.createElement("div", { className: "dna-lucky" },
                    React.createElement("b", null, "Peringatan Lucky Gambling Profit"),
                    React.createElement("p", null, `Total surplus positif, tetapi Grade ${R.grade}. ${R.luckyN ? `${R.luckyN} posisi surplus berasal dari entry di zona terlarang.` : 'Hasil bagus belum tentu karena mengikuti SOP.'}`)),
                React.createElement("p", { className: "dna-quick" },
                    React.createElement("b", null, "Baca cepat:"),
                    " Terkuat di ", React.createElement("b", null, strong.name), ", paling lemah di ", React.createElement("b", null, weak.name),
                    ". Semua posisi yang sudah ada dihitung, tidak perlu menunggu jumlah tertentu.")),
            React.createElement("div", { className: "pe-card dna dna-sop" },
                React.createElement("div", { className: "pe-head" },
                    React.createElement("h3", { className: "dna-sh" }, "Status Di-SOP-kan"),
                    React.createElement("span", { className: `dna-grade ${R.sop ? 'st-ok' : 'st-no'}` }, R.sop ? 'Di-SOP-kan' : 'Belum')),
                React.createElement("p", { className: "pe-note dna-sop-note" }, "Trader dinyatakan Di-SOP-kan bila ketiga syarat terpenuhi. Semua posisi yang sudah tercatat dihitung."),
                [['Skor keseluruhan ≥ 85', `${Math.round(R.overall)} / 85`, R.crit[0]], ['Pelanggaran zona terlarang = 0', `${R.Vz} posisi`, R.crit[1]], ['Pelanggaran overtrade / lot / riven = 0', `${R.Vl} posisi`, R.crit[2]]].map(c => React.createElement("div", { className: "crit", key: c[0] },
                    React.createElement("svg", { className: `ck ${c[2] ? 'ok' : 'no'}`, viewBox: "0 0 20 20", "aria-hidden": "true" }, React.createElement("circle", { cx: 10, cy: 10, r: 9 }), React.createElement("path", { d: c[2] ? "M6 10.5l2.7 2.7L14 7.6" : "M7 7l6 6M13 7l-6 6" })),
                    React.createElement("span", null, c[0]),
                    React.createElement("b", { className: c[2] ? 'ok' : 'no' }, c[1])))),
            React.createElement("div", { className: "pe-card dna" },
                React.createElement("div", { className: "pe-head" },
                    React.createElement("h3", { className: "dna-sh" }, "Rincian 4 dimensi"),
                    React.createElement("button", { className: "pe-link dna-fold", onClick: () => setDnaOpen(!dnaOpen), "aria-expanded": dnaOpen }, dnaOpen ? 'Tutup' : 'Buka')),
                dnaOpen && dnaDims.map(d => { const b = DNA_BAND(d.score); return React.createElement("div", { key: d.k, className: `dna-item ${b[1]}` },
                    React.createElement("div", { className: "dna-ihead" },
                        React.createElement("strong", null, d.name, React.createElement("em", { className: "dw" }, d.w)),
                        React.createElement("span", { className: `dna-badge ${b[1]}` }, Math.round(d.score), "/100 · ", b[0])),
                    React.createElement("small", { className: "dna-meta2" }, d.meta),
                    React.createElement("p", null, d.desc),
                    React.createElement("p", { className: "dna-src" }, d.src),
                    React.createElement("p", null, React.createElement("b", { className: `dna-tip ${b[1]}` }, "Cara tingkatkan:"), " ", d.tip)); })),
            React.createElement("div", { className: "pe-card dna" },
                React.createElement("div", { className: "pe-head" }, React.createElement("h3", { className: "dna-sh" }, `Rincian pelanggaran (${R.bad.length})`)),
                !R.bad.length ? React.createElement("p", { className: "pe-note" }, "Tidak ada pelanggaran SOP pada periode ini.") : React.createElement(React.Fragment, null,
                    React.createElement("p", { className: "pe-note dna-sop-note" }, "Setiap baris adalah posisi yang ikut menurunkan skor, supaya angkanya bisa dicek."),
                    R.bad.slice().reverse().map(r => { const w = wib(r.t.date), pnl = Number(r.t.pnl) || 0; return React.createElement("div", { className: "vrow", key: r.t.id || r.i },
                        React.createElement("div", { className: "vtop" },
                            React.createElement("b", null, `${w.day.slice(8, 10)}/${w.day.slice(5, 7)}${String(r.t.date).length > 10 ? ' ' + String(r.t.date).slice(11, 16) : ''}`),
                            React.createElement("span", null, `${r.t.symbol || ''} ${r.ses || 'Luar jadwal'}`.trim()),
                            React.createElement("em", { className: pnl >= 0 ? 'up' : 'dn' }, sg(pnl))),
                        React.createElement("div", { className: "vchips" }, Object.keys(r.F).reduce((a, k) => a.concat(k === 'R' ? [[k, DNA.RIV[r.rv] || DNA.NAME.R]] : k === 'V' && r.vn.length ? r.vn.map((n, q) => [k + q, n, k]) : [[k, DNA.NAME[k]]]), []).map(c => React.createElement("i", { key: c[0], className: `vc v${c[2] || c[0]}` }, c[1])))); }))),
            React.createElement("div", { className: "pe-card dna" },
                React.createElement("div", { className: "pe-head" }, React.createElement("h3", { className: "dna-sh" }, "Cara Riven dihitung")),
                React.createElement("p", { className: "pe-note dna-sop-note" }, "Satu aturan: satu posisi dulu sampai tertutup, baru boleh analisa lagi. Riven dicatat pada posisi yang masuk terlalu cepat, bukan pada posisi sebelumnya."),
                [['R1', 'Riven · 1 jam', 'Posisi baru dibuka dalam 60 menit setelah posisi sebelumnya ditutup rugi.'], ['R2', 'Riven · sesi', 'Setelah rugi, posisi baru di sesi yang sama dihitung Riven walau sudah lewat satu jam.'], ['R3', 'Riven · posisi dobel', 'Posisi baru dibuka saat posisi sebelumnya masih terbuka, rugi atau untung.']].map(c => React.createElement("div", { className: "rv-s", key: c[0] },
                    React.createElement("h4", null, React.createElement("i", null, c[0]), c[1]), rvTimeline(c[0]), React.createElement("p", null, c[2]))),
                React.createElement("div", { className: "rv-sev" }, ["Bobot 1.0", "Dimensi Risiko", "Sama berat dengan Overtrade", "Di-SOP-kan: Riven = 0"].map(x => React.createElement("span", { key: x }, x))),
                React.createElement("p", { className: "pe-note dna-sop-note" }, "Posisi tanpa jam entry atau tanpa waktu close dilewati. Posisi yang masih terbuka lebih dari 24 jam dianggap data lama.")),
            React.createElement("div", { className: "pe-card dna" },
                React.createElement("div", { className: "pe-head" }, React.createElement("h3", { className: "dna-sh" }, "Cara menghitung")),
                React.createElement("p", { className: "dna-how" }, "Setiap pelanggaran punya bobot: zona terlarang, overtrade, riven, lot = 1.0; warna bodi, target mepet, SL/TP tidak terpasang, exit manual = 0.6. Skor Disiplin, Risiko, dan Ketahanan = persentase kepatuhan berbobot dari ", React.createElement("b", null, "semua posisi yang ada"), ". Konsistensi = 40% sesi bersih + 30% hari bersih + 30% tren terbaru. Skor keseluruhan = 0.30 Disiplin + 0.30 Risiko + 0.25 Ketahanan + 0.15 Konsistensi. Grade: S ≥ 95, A ≥ 85, B ≥ 75, C ≥ 60, D di bawah 60. Jam entry tidak dinilai, karena sebagian posisi memakai pending order."))));
}
