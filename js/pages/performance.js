/* Halaman Performance */
"use strict";
/* format tanggal pendek (id-ID) memakai satu formatter yang dipakai ulang */
const PERF_DM_FMT = new Intl.DateTimeFormat('id-ID', { day: '2-digit', month: 'short' });
function perfDM(v) { const d = new Date(v); return isNaN(d) ? 'Invalid Date' : PERF_DM_FMT.format(d); }
function Performance({ homeT, onOpenCandle, onSelectDate, onWallet, account, trades, period, setPeriod, customStart, customEnd, setCustomStart, setCustomEnd }) {
    const [rangeOpen, setRangeOpen] = useState(false);
    /* v5.18.6: pulang dari My Journal ke Statistik > Kalender (window.__perfCal = 'YYYY-MM') */
    const [calRet, setCalRet] = useState(() => { const v = window.__perfCal || null; window.__perfCal = null; return v; });
    const [performanceView, setPerformanceView] = useState(calRet ? 'advanced' : 'overview');
    const [shareOpen, setShareOpen] = useState(false);
    const [shareHide, setShareHide] = useState(false);
    const [shareUrl, setShareUrl] = useState('');
    const shareBlob = useRef(null);
    /* tinggi grafik menyesuaikan layar: kartu utama + tombol Share/Stats/DNA muat penuh di atas menu bawah (jarak 8px).
       Nilai sudah benar sejak tampilan pertama (tanpa animasi menyesuaikan): diingat per ukuran layar, dan dihitung sebelum layar digambar. */
    const heroKey = () => 'ej3-hh:' + window.innerWidth + 'x' + window.innerHeight + ':' + (document.body.getAttribute('data-nv') || '0');
    /* tinggi yang dipakai menu bawah dari tepi layar (menu mengambang punya jarak dari tepi) */
    const navSpace = nv => nv ? nv.offsetHeight + (parseFloat(getComputedStyle(nv).bottom) || 0) : 74;
    const [heroHH, setHeroHH] = useState(() => {
        try {
            const c = Number(localStorage.getItem(heroKey()));
            if (c >= 320 && c <= 560) return c;
        } catch (_) { }
        const hd = document.querySelector('header.topbar'), nv = document.querySelector('.bottom-nav');
        const top = (hd ? hd.getBoundingClientRect().bottom : 72) + 8, navH = navSpace(nv);
        const w = Math.min(window.innerWidth, 620) - 50;
        return Math.max(320, Math.min(560, Math.round((window.innerHeight - navH - top - 395) * 500 / w)));
    });
    /* v5.17.58: jarak header ke isi sama seperti halaman Disiplin; dihitung sebelum ukuran grafik */
    React.useLayoutEffect(() => { if (performanceView === 'overview' && !homeT) tpTopGap(document.querySelector('.perf-screen'), 'text'); });
    React.useLayoutEffect(() => {
        if (performanceView !== 'overview') return;
        const fit = () => {
            const card = document.querySelector('.perf-screen .hero-card'), svg = card && card.querySelector('.hero-chart svg'), nav = document.querySelector('.bottom-nav');
            if (!card || !svg || !nav) return;
            const w = svg.getBoundingClientRect().width;
            if (!w) return;
            let cardTop = 0;
            for (let e = card; e; e = e.offsetParent) cardTop += e.offsetTop;  /* tidak terpengaruh animasi masuk */
            const base = card.offsetHeight - svg.getBoundingClientRect().height;
            const target = window.innerHeight - navSpace(nav) - cardTop - base;
            const hh = Math.max(320, Math.min(560, Math.round(target * 500 / w)));
            if (!isFinite(hh)) return;
            try { localStorage.setItem(heroKey(), String(hh)); } catch (_) { }
            setHeroHH(prev => Math.abs(prev - hh) < 3 ? prev : hh);
        };
        fit();
        window.addEventListener('resize', fit);
        let off = false;
        if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => { if (!off) fit(); });
        return () => { off = true; window.removeEventListener('resize', fit); };
    }, [performanceView, period, trades.length]);
    const [draft, setDraft] = useState({ s: '', e: '' });
    const [view, setView] = useState(() => { const n = calRet ? new Date(Number(calRet.slice(0, 4)), Number(calRet.slice(5, 7)) - 1, 1) : new Date(); return { y: n.getFullYear(), m: n.getMonth() }; });
    useEffect(() => { document.body.classList.toggle('perf-adv', performanceView === 'advanced' || performanceView === 'dna'); return () => document.body.classList.remove('perf-adv'); }, [performanceView]);
    useEffect(() => { if (performanceView !== 'overview')
        window.scrollTo({ top: 0, behavior: 'auto' }); else window.dispatchEvent(new Event('ej-nav-show')); }, [performanceView]);
    useEffect(() => { const h = () => { setPerformanceView('overview'); window.scrollTo({ top: 0, behavior: 'auto' }); }; window.addEventListener('perf-home', h); return () => window.removeEventListener('perf-home', h); }, []);
    useEffect(() => { if (performanceView === 'overview' && rangeOpen) { setRangeOpen(false); if (!customStart && !customEnd)
        setPeriod('All time'); } }, [performanceView]);
    /* gestur kembali: halaman Statistik/DNA, popup tanggal dan popup bagikan adalah lapisan sendiri */
    useBackLayer(performanceView !== 'overview', () => setPerformanceView('overview'));
    useEffect(() => { if (performanceView === 'overview' && calRet) setCalRet(null); }, [performanceView]);
    useBackLayer(rangeOpen && performanceView !== 'overview', () => { setRangeOpen(false); if (!customStart && !customEnd) setPeriod('All time'); });
    useBackLayer(shareOpen, () => { setShareOpen(false); setShareUrl(''); });
    const pickMonth = (y, m) => { setView({ y, m }); };   /* v5.13.0: pilih bulan di Kalender / Monthly gain hanya menggeser tampilan, tidak lagi memfilter halaman lain (rentang tanggal lewat Custom date range) */
    const openRange = () => { setDraft({ s: period === 'Custom date range' ? customStart || '' : '', e: period === 'Custom date range' ? customEnd || '' : '' }); setRangeOpen(true); };
    const customOn = period === 'Custom date range' && !!customStart && !!customEnd;
    const filtered = trades.filter(t => t.status === 'closed' && withinPeriod(t.date, period, customStart, customEnd));
    const total = filtered.reduce((a, t) => a + (Number(t.pnl) || 0), 0);
    const wins = filtered.filter(t => t.pnl > 0);
    const losses = filtered.filter(t => t.pnl < 0);
    const winRate = filtered.length ? Math.round(wins.length / filtered.length * 100) : 0;
    const avgWin = wins.length ? wins.reduce((a, t) => a + t.pnl, 0) / wins.length : 0;
    const avgLoss = losses.length ? losses.reduce((a, t) => a + t.pnl, 0) / losses.length : 0;
    const pct = (value, base) => base ? `${value >= 0 ? '+' : ''}${(value / base * 100).toFixed(2)}%` : '0.00%';
    let equity = account.balance, high = equity, maxDd = 0;
    const curve = [];
    filtered.slice().sort(byDateAsc).forEach(t => { equity += Number(t.pnl) || 0; high = Math.max(high, equity); maxDd = Math.max(maxDd, high - equity); curve.push({ date: t.date, equity }); });
    let run = 0, peak = 0;
    filtered.slice().sort(byDateAsc).forEach(t => { run += Number(t.pnl) || 0; peak = Math.max(peak, run); });
    const hwm = peak;
    const bySymbol = SYMBOLS.concat(Array.from(new Set(filtered.map(t => t.symbol))).filter(s => !SYMBOLS.includes(s))).map(symbol => { const xs = filtered.filter(t => t.symbol === symbol); return { symbol, count: xs.length, pnl: xs.reduce((a, t) => a + t.pnl, 0) }; }).filter(x => x.count);
    const dowBuckets = [[], [], [], [], [], [], []]; filtered.forEach(t => { const w = new Date(t.date).getDay(); if (w >= 0) dowBuckets[w].push(t); });   /* kelompokkan hari sekali jalan (toLocaleDateString per posisi sangat lambat) */
    const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((day, di) => { const xs = dowBuckets[di]; return { day, count: xs.length, wins: xs.filter(t => t.pnl > 0).length, losses: xs.filter(t => t.pnl < 0).length, pnl: xs.reduce((a, t) => a + (Number(t.pnl) || 0), 0) }; }).filter(x => x.count).sort((a, b) => b.pnl - a.pnl);
    const cdH = account.capitalHistory || [];
    const depS = cdH.filter(h => h.type !== 'withdraw').reduce((a, h) => a + (Number(h.amount) || 0), 0), wdS = cdH.filter(h => h.type === 'withdraw').reduce((a, h) => a + (Number(h.amount) || 0), 0);
    const startBal = Math.max((account.balance || 0) - depS + wdS, 1), capBal = Math.max(account.balance || 0, 1); /* startBal = tampilan Saldo Awal; capBal = dasar semua % (modal sekarang) */
    const activeDays = new Set(filtered.map(t => dateOnly(t.date))).size;
    const growthPct = pctChain(account, filtered); /* % berantai tiap posisi terhadap equity saat dibuka */
    const cs = withPct(account, filtered).sort(byDateAsc);
    let cr = 0;
    const cv = [0, ...cs.map(t => (cr += Number(t.pnl) || 0))];
    const clo = Math.min(...cv), chi = Math.max(...cv), csp = (chi - clo) || 1;
    const cn = cv.length;
    const cpts = cv.map((v, i) => `${cn === 1 ? 0 : i / (cn - 1) * 500},${12 + (chi - v) / csp * 100}`);
    const cy0 = 12 + (chi - 0) / csp * 100;
    const ccol = cr >= 0 ? EJC("#34d399") : EJC("#ff6b81");
    const mm = {}, mmP = {};
    cs.forEach(t => { const k = dateOnly(t.date).slice(0, 7); mm[k] = (mm[k] || 0) + (Number(t.pnl) || 0); mmP[k] = chainAdd(mmP[k] || 0, t.pct || 0); });
    const mKs = Object.keys(mm);
    const bestMk = mKs.length ? mKs.reduce((a, b) => mm[b] > mm[a] ? b : a) : null;
    const MS = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];
    const aTotal = useCountUp(total, 900, account.id), aNow = useCountUp(account.balance + total, 900, account.id), aGrowth = useCountUp(growthPct, 900, account.id);
    const gW0 = sumOf(wins, t => t.pnl), gL0 = Math.abs(sumOf(losses, t => t.pnl));
    const pf0 = gL0 ? gW0 / gL0 : (gW0 ? Infinity : 0);
    const rr0 = cs.map(t => { const r = riskFor(t.entry, t.sl, t.lots, t.symbol), w = rewardFor(t.entry, t.tp, t.lots, t.symbol); return r && w ? w / r : null; }).filter(Boolean);
    const avgRR0 = rr0.length ? rr0.reduce((a, b) => a + b, 0) / rr0.length : null;
    const pips0 = cs.reduce((a, t) => a + pipsOf(t), 0);
    const dm0 = {}, dmP = {};
    cs.forEach(t => { const k = dateOnly(t.date); dm0[k] = (dm0[k] || 0) + (Number(t.pnl) || 0); dmP[k] = chainAdd(dmP[k] || 0, t.pct || 0); });
    const dvals0 = Object.values(dm0);
    const bd0 = dvals0.length ? Math.max(...dvals0) : 0;
    const cLabels = ['Awal', ...cs.map(t => perfDM(t.date))];
    const sgn = v => v > 0.005 ? '+' : '';
    const heroRecs = ddBuild(filtered), heroFx = Object.assign(ddStat(heroRecs), { years: new Set(heroRecs.map(r => r.iso.slice(0, 4))).size, months: new Set(heroRecs.map(r => r.mk)).size });   // sama dengan kartu Performa per bulan: tahun, bulan, minggu, hari, sesi, posisi
    const bestTxt = bestMk ? `${MS[Number(bestMk.slice(5, 7)) - 1]} ${mm[bestMk] >= 0 ? '+' : ''}${(mmP[bestMk]).toFixed(1)}%` : '—';
    const ddTxt = maxDd ? `-${ddChain(account, filtered).toFixed(1)}%` : '0%';
    const periodTxt = period === 'Custom date range' && customStart && customEnd ? `${fmtLong(customStart)} – ${fmtLong(customEnd)}` : period;
    const periodBlock = React.createElement(React.Fragment, null,
        React.createElement("div", { className: "section-row detail-period-row" },
            React.createElement("div", null,
                React.createElement("h2", null, "Periode"),
                React.createElement("small", null, "Atur rentang analisis")),
            React.createElement("div", { className: "period-controls" },
                React.createElement(TSelect, { title: "Periode", value: period, options: ['All time', 'Year-to-date', 'Weekly', 'Monthly', 'Custom date range'], onChange: v => { setPeriod(v); if (v === 'Custom date range') {
                            setDraft({ s: customStart || '', e: customEnd || '' });
                            setRangeOpen(true);
                        }
                        else if (v === 'Monthly') {
                            const n = new Date();
                            setView({ y: n.getFullYear(), m: n.getMonth() });
                        } } }))));
    useEffect(() => { if (!shareOpen)
        return; let dead = false, url = null; Promise.race([document.fonts && document.fonts.ready ? document.fonts.ready : Promise.resolve(), new Promise(r => setTimeout(r, 800))]).then(() => { if (dead)
        return; const cvn = drawShareImage({ account: account.name, total, growthPct, start: startBal, now: account.balance + total, days: activeDays, vals: cv, labels: cLabels, best: bestTxt, dd: ddTxt, periodText: periodTxt, hide: shareHide, fmt: v => money(v, account.currency) }); cvn.toBlob(b => { if (dead || !b)
        return; shareBlob.current = b; url = URL.createObjectURL(b); setShareUrl(url); }, 'image/png'); }); return () => { dead = true; if (url)
        URL.revokeObjectURL(url); }; }, [shareOpen, shareHide, total, growthPct, period, customStart, customEnd, account.name, cn, cr]);
    const saveShare = () => { if (!shareUrl)
        return; if (capNative() && shareBlob.current) { const fn = `edge-journal-${dateOnly(isoNow())}-${Date.now().toString(36).slice(-4)}.png`; saveToDevice(shareBlob.current, fn, 'image/png', 'image').then(ok => { if (ok) { window.dispatchEvent(new CustomEvent('ej-saved', { detail: { kind: 'image', name: fn, share: doShare } })); return; } return nativeShareBlob(shareBlob.current, fn, 'Simpan atau bagikan gambar'); }).catch(e => { if (!/cancel/i.test(String((e && e.message) || e))) notify('Gagal membuka menu bagikan: ' + ((e && e.message) || e)); }); return; } const a = document.createElement('a'); a.href = shareUrl; a.download = `edge-journal-${dateOnly(isoNow())}.png`; document.body.appendChild(a); a.click(); a.remove(); notify('Gambar disimpan. Buka WhatsApp atau Instagram lalu pilih dari galeri.'); };
    const doShare = async () => { const b = shareBlob.current; if (!b)
        return; const f = new File([b], 'edge-journal.png', { type: 'image/png' }); if (capNative()) { try { await nativeShareBlob(b, 'edge-journal.png', 'Bagikan ke story'); } catch (e) { if (!/cancel/i.test(String((e && e.message) || e))) notify('Gagal membuka menu bagikan: ' + ((e && e.message) || e)); } return; } try {
        if (navigator.canShare && navigator.canShare({ files: [f] })) {
            await navigator.share({ files: [f], title: 'Edge Journal', text: 'Hasil trading saya' });
            return;
        }
    }
    catch (e) {
        if (e && e.name === 'AbortError')
            return;
    } saveShare(); };
    const tplWr = filtered.length ? wins.length / filtered.length : 0;
    const dayRet = Object.values(dmP).map(v => v / 100), dayMean = dayRet.length ? dayRet.reduce((a, b) => a + b, 0) / dayRet.length : 0, dayStd = dayRet.length > 1 ? Math.sqrt(dayRet.reduce((a, b) => a + (b - dayMean) ** 2, 0) / (dayRet.length - 1)) : 0;
    const tplD = homeT ? { acc: account, cur: account.currency, cs, cv, startBal, capBal, total, aTotal, aNow, aGrowth, growthPct, activeDays, winRate, pf: pf0, nTrades: filtered.length, avgRR: avgRR0, pips: pips0, bestDay: bd0, bestTxt, bestMonthVal: bestMk ? mm[bestMk] : 0, ddTxt, ddVal: maxDd, heroFx, wins: wins.length, losses: losses.length, bySymbol, dayMap: dm0,
        trendTxt: `${growthPct >= 0 ? '+' : ''}${growthPct.toFixed(2)}%`,
        expR: filtered.length && avgRR0 != null ? tplWr * avgRR0 - (1 - tplWr) : null, sharpe: dayStd > 0 && dayRet.length >= 5 ? dayMean / dayStd * Math.sqrt(252) : null,
        onWallet, onOpen: onOpenCandle, onShare: () => setShareOpen(true), onStats: () => setPerformanceView('advanced'), onDna: () => setPerformanceView('dna'), onMkt: () => { window.__mktHome = true; window.dispatchEvent(new CustomEvent('ej-goto-tool', { detail: 'mkt' })); }, onAccount: () => window.dispatchEvent(new CustomEvent('ej-account')) } : null;
    return React.createElement("section", { className: `performance-page ${performanceView === 'overview' ? 'performance-overview-page' : 'performance-detail-wrap'}` },
        performanceView === 'overview' && homeT > 0 && React.createElement(HomeTemplate, { n: homeT, d: tplD }),
        performanceView === 'overview' && !homeT && React.createElement("div", { className: "perf-screen" },
            React.createElement("div", { className: "hero-card combo hv-d" },
                React.createElement("div", { className: "combo-top" },
                    React.createElement("div", null,
                        React.createElement("span", { className: "label" }, "TOTAL P&L"),
                        React.createElement("div", { className: total >= 0 ? 'hero-number positive' : 'hero-number negative' },
                            sgn(aTotal),
                            moneyS(aTotal, account.currency)),
                        React.createElement("span", { className: `trend ${total >= 0 ? 'positive' : 'negative'}` },
                            total >= 0 ? React.createElement(ArrowUpRight, { size: 15 }) : React.createElement(ArrowDownRight, { size: 15 }),
                            " ",
                            `${growthPct >= 0 ? '+' : ''}${growthPct.toFixed(2)}%`,
                            " in selected period")),
                    React.createElement("div", { className: "hero-account" },
                        React.createElement("span", null, "ACTIVE ACCOUNT"),
                        React.createElement("strong", null, account.name),
                        React.createElement("button", { className: "header-icon wallet-inline", onClick: onWallet, "aria-label": "Deposit dan Withdraw" },
                            React.createElement(Wallet, { size: 17 })))),
                React.createElement("div", { className: "hero-facts", "aria-label": "Rincian periode" }, [[heroFx.years, 'tahun'], [heroFx.months, 'bulan'], [heroFx.weeks, 'minggu'], [heroFx.days, 'hari'], [heroFx.sessions, 'sesi']].map(([v, l]) => React.createElement("span", { key: l },
                    React.createElement("b", null, v),
                    " " + l))),
                React.createElement("div", { className: "combo-stats" },
                    React.createElement("div", null,
                        React.createElement("span", null, "Saldo awal"),
                        React.createElement("b", null, moneyS(startBal, account.currency))),
                    React.createElement("div", null,
                        React.createElement("span", null, "Sekarang"),
                        React.createElement("b", { className: total >= 0 ? 'positive' : 'negative' }, moneyS(aNow, account.currency))),
                    React.createElement("div", null,
                        React.createElement("span", null, "Pertumbuhan"),
                        React.createElement("b", { className: growthPct >= 0 ? 'positive' : 'negative' },
                            sgn(aGrowth),
                            aGrowth.toFixed(2),
                            "%")),
                    React.createElement("div", null,
                        React.createElement("span", null, "Hari aktif"),
                        React.createElement("b", null, activeDays))),
                React.createElement(HeroChart, { startBal: capBal, onOpen: onOpenCandle, trades: cs, hh: heroHH, adapt: true, line: React.createElement(ComboChart, { key: `${cn}:${cr}`, vals: cv, labels: cLabels, col: ccol, fmt: v => `${v > 0 ? '+' : ''}${money(v, account.currency)}` }) }),
                React.createElement("div", { className: "combo-legend" },
                    React.createElement("span", null,
                        React.createElement("i", { style: { background: EJC("#34d399") } }),
                        "Bulan terbaik: ",
                        React.createElement("b", null, bestMk ? `${MS[Number(bestMk.slice(5, 7)) - 1]} ${mm[bestMk] >= 0 ? '+' : ''}${(mmP[bestMk]).toFixed(1)}%` : '—')),
                    React.createElement("span", null,
                        React.createElement("i", { style: { background: EJC("#ff6b81") } }),
                        "Drawdown terdalam: ",
                        React.createElement("b", null, maxDd ? `-${ddChain(account, filtered).toFixed(1)}%` : '0%'))),
                React.createElement("div", { className: "combo-mini" }, [['Rasio Target', `${winRate}%`, filtered.length ? (winRate >= 50 ? 'positive' : 'negative') : ''], ['Surplus Factor', pf0 === Infinity ? '∞' : pf0.toFixed(2), filtered.length ? (pf0 >= 1 ? 'positive' : 'negative') : ''], ['Total Eksekusi', String(filtered.length), ''], ['Avg. R:R', avgRR0 ? avgRR0.toFixed(1) : '—', ''], ['Perolehan Pips', `${pips0 > 0 ? '+' : ''}${pips0.toFixed(1)}`, pips0 > 0 ? 'positive' : pips0 < 0 ? 'negative' : ''], ['Best Day', bd0 > 0 ? `+${moneyS(bd0, account.currency)}` : '—', bd0 > 0 ? 'positive' : '']].map(([l, v, t]) => React.createElement("div", { key: l },
                    React.createElement("span", null, l),
                    React.createElement("b", { className: t }, v)))),
                React.createElement("div", { className: "performance-actions" },
                    React.createElement("button", { type: "button", className: "performance-action share-btn", "aria-label": "Bagikan ke story", onClick: () => setShareOpen(true) },
                    React.createElement(Share2, { size: 15 }),
                    "Share"),
                    React.createElement("button", { type: "button", className: "performance-action detail-action-btn", "aria-label": "Advanced Statistics", onClick: () => setPerformanceView('advanced') },
                        React.createElement(BarChart3, { size: 16 }),
                        "Stats"),
                    React.createElement("button", { type: "button", className: "performance-action detail-action-btn dna-action-btn", onClick: () => setPerformanceView('dna') },
                        React.createElement(Activity, { size: 16 }),
                        "DNA")))),
        performanceView !== 'overview' && React.createElement("div", { className: "performance-detail-page" },
            React.createElement("div", { className: "performance-detail-inner" },
                performanceView === 'advanced' || performanceView === 'dna' ? null : React.createElement(React.Fragment, null,
                React.createElement("div", { className: "cal-top performance-detail-top" },
                    React.createElement("button", { className: "icon-btn", onClick: () => setPerformanceView('overview'), "aria-label": "Kembali ke Performance" },
                        React.createElement(ChevronLeft, { size: 18 })),
                    React.createElement("div", { className: "performance-detail-heading" },
                        React.createElement("strong", null, 'Operator DNA'),
                        React.createElement("span", null, `Analisis ${customOn ? periodTxt : period.toLowerCase()} · ${account.name}`)),
                    React.createElement("span", { className: "performance-detail-badge" }, 'DNA')),
                periodBlock),
                performanceView === 'advanced' && React.createElement(PerfExtra, { startHub: calRet ? 'kal' : null, onBack: () => setPerformanceView('overview'), account: account, trades: trades, filtered: filtered, total: total, maxDd: maxDd, onSelectDate: onSelectDate, view: view, onPickMonth: pickMonth, onResetAll: () => { setPeriod('All time'); setCustomStart(''); setCustomEnd(''); }, onCustomRange: openRange, customOn: customOn, rangeText: periodTxt, mode: 'advanced', advancedStats: React.createElement(AdvancedStats, { account: account, filtered: filtered, total: total, maxDd: maxDd, hwm: hwm, view: view, part: 'card' }) }),
                performanceView === 'dna' && React.createElement(PerfExtra, { onBack: () => setPerformanceView('overview'), account: account, trades: trades, filtered: filtered, total: total, maxDd: maxDd, onSelectDate: onSelectDate, view: view, onPickMonth: pickMonth, onResetAll: () => { setPeriod('All time'); setCustomStart(''); setCustomEnd(''); }, onCustomRange: openRange, customOn: customOn, rangeText: periodTxt, mode: 'dna' }))),
        shareOpen && React.createElement(PickSheet, { title: "Bagikan ke Story", sub: periodTxt + " \u00B7 " + account.name, onClose: () => { setShareOpen(false); setShareUrl(''); },
            body: React.createElement("div", { className: "sh-in" },
                shareUrl ? React.createElement("img", { src: shareUrl, className: "sh-img", alt: "Pratinjau gambar" }) : React.createElement("div", { className: "pe-empty" }, "Menyiapkan gambar\u2026"),
                React.createElement("button", { type: "button", className: "pk-r pk-tool sh-opt" + (shareHide ? " on" : ""), onClick: () => { setShareUrl(''); setShareHide(!shareHide); } },
                    React.createElement("i", { className: "ic" }, React.createElement(Icon, { name: "LockKeyhole", size: 18 })),
                    React.createElement("span", { className: "t" }, React.createElement("b", null, "Sembunyikan nominal uang"), React.createElement("small", null, "Tampilkan persen saja")),
                    React.createElement("span", { className: "rdo" }))),
            bar: [React.createElement("button", { type: "button", key: "go", className: "cd-save", onClick: doShare }, "Bagikan"),
                React.createElement("button", { type: "button", key: "sv", className: "cd-hide", onClick: saveShare }, "Simpan ke galeri")] }),
        rangeOpen && performanceView !== 'overview' && React.createElement(PickSheet, { title: "Custom Date Range", sub: "Pilih tanggal mulai dan akhir", onClose: () => { setRangeOpen(false); if (!customStart && !customEnd)
                setPeriod('All time'); },
            bar: [React.createElement("button", { type: "button", key: "ok", className: "cd-save", onClick: () => { if (!draft.s || !draft.e) {
                            notify('Isi tanggal mulai dan akhir.');
                            return;
                        } if (draft.e < draft.s) {
                            notify('Tanggal akhir harus setelah tanggal mulai.');
                            return;
                        } setCustomStart(draft.s); setCustomEnd(draft.e); setPeriod('Custom date range'); setView({ y: Number(draft.s.slice(0, 4)), m: Number(draft.s.slice(5, 7)) - 1 }); setRangeOpen(false); } }, "Confirm"),
                (customOn || period === 'Custom date range') && React.createElement("button", { type: "button", key: "all", className: "cd-hide", onClick: () => { setRangeOpen(false); setPeriod('All time'); setCustomStart(''); setCustomEnd(''); } }, "Semua waktu")],
            body: React.createElement("div", { className: "rg-in" },
                React.createElement("label", null,
                    "Start Date",
                    React.createElement(DateField, { value: draft.s, onChange: v => setDraft({ ...draft, s: v }) })),
                React.createElement("label", null,
                    "End Date",
                    React.createElement(DateField, { value: draft.e, min: draft.s || undefined, onChange: v => setDraft({ ...draft, e: v }) }))) }));
}
