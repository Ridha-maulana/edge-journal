/* Isi halaman utama untuk 6 template (persis gambar rujukan). Data berasal dari halaman Performance (objek d). Gaya: css/21-home-templates.css */
"use strict";
const tpE = React.createElement;
const tpC = v => v > 0.005 ? 'pos' : v < -0.005 ? 'neg' : '';
const tpS = v => v > 0.005 ? '+' : v < -0.005 ? '-' : '';
/* v5.17.51: angka sumbu/label grafik singkat (rb, jt, M) mulai 100 ribu; di bawah itu tetap penuh */
const tpAx = (v, d) => { const a = Math.abs(v), s = v < 0 ? '-' : '+'; if (a < 1e5) return s + a.toFixed(d == null ? (v % 1 ? 1 : 0) : d); const u = a >= 1e9 ? ['M', 1e9] : a >= 1e6 ? ['jt', 1e6] : ['rb', 1e3], x = a / u[1]; return s + (x >= 100 ? x.toFixed(1) : x.toFixed(2)).replace('.', ',') + u[0]; };
const tpM = (v, cur) => tpS(v) + moneyS(Math.abs(v), cur);
const tpM2 = (v, cur) => tpS(v) + moneyS(Math.abs(v), cur || 'USD', true);
const tpDay = iso => new Date(iso).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });
const tpDayY = iso => new Date(iso).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });
const tpDayS = iso => new Date(iso).toLocaleDateString('en-GB', { day: '2-digit', month: 'short' });
Object.assign(ICONS, {
    T8ShieldOk: [["path", { d: "M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z" }], ["path", { d: "m9 12 2 2 4-4" }]],
    T8ShieldAl: [["path", { d: "M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z" }], ["path", { d: "M12 8v4" }], ["path", { d: "M12 16h.01" }]],
    T8ClipX: [["rect", { x: 8, y: 2, width: 8, height: 4, rx: 1 }], ["path", { d: "M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2" }], ["path", { d: "m15 11-6 6" }], ["path", { d: "m9 11 6 6" }]]
});
const tpIc = (n, s, w) => tpE(Icon, { name: n, size: s || 18, strokeWidth: w || 2 });
/* skala tick bulat */
function tpNice(lo, hi, n) { if (!(hi > lo)) { hi = lo + 1; } const raw = (hi - lo) / n, p = Math.pow(10, Math.floor(Math.log10(raw))), f = raw / p, st = (f <= 1 ? 1 : f <= 2 ? 2 : f <= 5 ? 5 : 10) * p; const a = Math.floor(lo / st) * st, b = Math.ceil(hi / st) * st, t = []; for (let v = a; v <= b + st / 2; v += st)
    t.push(v); return { lo: a, hi: b, ticks: t }; }
/* enam metrik standar */
function tpMetrics(d) { const c = d.cur; return [
    ['Rasio Target', d.winRate + '%', d.nTrades ? (d.winRate >= 50 ? 'pos' : 'neg') : ''],
    ['Surplus Factor', d.pf === Infinity ? '∞' : d.pf.toFixed(2), d.nTrades ? (d.pf >= 1 ? 'pos' : 'neg') : ''],
    ['Total Eksekusi', String(d.nTrades), ''],
    ['Avg. R:R', d.avgRR ? d.avgRR.toFixed(1) : '—', ''],
    ['Perolehan Pips', tpS(d.pips).replace('-', '') + d.pips.toFixed(1), tpC(d.pips)],
    ['Best Day', d.bestDay > 0 ? '+' + moneyS(d.bestDay, c) : '—', d.bestDay > 0 ? 'pos' : '']
]; }
function tpActions(d, subs, ics) { ics = ics || ['Share2', 'BarChart3', 'Activity']; return tpE("div", { className: "tp-acts" },
    tpE("button", { type: "button", className: "tp-act a-share", onClick: d.onShare, "aria-label": "Bagikan ke story" }, tpIc(ics[0], 22), tpE("span", null, tpE("b", null, "Share"), subs && tpE("small", null, subs[0]))),
    tpE("button", { type: "button", className: "tp-act a-stats", onClick: d.onStats, "aria-label": "Advanced Statistics" }, tpIc('BarChart3', 22), tpE("span", null, tpE("b", null, "Stats"), subs && tpE("small", null, subs[1]))),
    tpE("button", { type: "button", className: "tp-act a-dna", onClick: d.onDna }, tpIc(ics[2], 22), tpE("span", null, tpE("b", null, "DNA"), subs && tpE("small", null, subs[2])))); }
/* teks tebal-padat dengan lebar pasti (tidak bergantung pada font yang termuat) */
function tpFit(text, fs, em, cls) { const w = Math.round(String(text).length * em * fs); return tpE("svg", { className: 'tp-fit ' + (cls || ''), viewBox: `0 0 ${w} ${Math.round(fs * 1.02)}`, role: "img", "aria-label": String(text), style: { aspectRatio: `${w}/${Math.round(fs * 1.02)}` } }, tpE("text", { x: 0, y: Math.round(fs * .86), fontSize: fs, textLength: w, lengthAdjust: "spacingAndGlyphs", fill: "currentColor", fontWeight: 900 }, text)); }
function tpGo(t) { window.dispatchEvent(new CustomEvent('ej-goto', { detail: t })); }
/* kontrol grafik kandel bersama (T3, T4, T6) */
/* Pas satu layar: tinggi grafik menyesuaikan sisa tinggi layar HP (di antara bagian atas halaman dan menu bawah), tanpa celah kosong dan tanpa scroll bila muat.
   root = elemen .tp, box = pembungkus grafik. Hasil: {root, box, m:{h,w}} (m = ukuran piksel grafik). */
/* v5.17.58: jarak header ke isi sama di semua halaman utama (acuan halaman Disiplin). mode 'text' = baris teks pertama, 'box' = tepi kartu pertama */
const TP_GAP = { text: 10, box: 8 };
function tpFirstText(root) {
    const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT); let n;
    while ((n = w.nextNode())) {
        if (!n.nodeValue.trim()) continue; const p = n.parentElement;
        if (!p || p.closest('svg,.hero-chart,.t2-blob')) continue;
        const cs = getComputedStyle(p); if (cs.display === 'none' || cs.visibility === 'hidden') continue;
        const r = document.createRange(); r.selectNodeContents(n); const b = r.getBoundingClientRect(); if (b.height) return b;
    }
    return null;
}
function tpTopGap(el, mode, adj) {
    if (!el) return; el.style.marginTop = '0px';
    let bb = 0; document.querySelectorAll('header button').forEach(b => { const r = b.getBoundingClientRect(); if (r.height && r.bottom < 220) bb = Math.max(bb, r.bottom); });
    if (!bb) return;
    let t = null; if (mode === 'box') { for (const k of el.children) { const r = k.getBoundingClientRect(); if (r.height > 20 && getComputedStyle(k).position !== 'absolute') { t = r; break; } } } else t = tpFirstText(el); if (!t) return;
    el.style.marginTop = Math.round(bb + TP_GAP[mode === 'box' ? 'box' : 'text'] + (adj || 0) - t.top) + 'px';
}
/* v5.17.67: saat Tambah posisi / halaman dalam terbuka, menu bawah disembunyikan (display none, tingginya terbaca 0). Ukuran halaman utama tidak boleh dihitung ulang di saat itu, kalau tidak isi jadi terlalu tinggi dan menutup menu bawah setelah kembali. */
const tpHidden = () => document.body.classList.contains('add-open') || document.body.classList.contains('sub-open');
const tpNavBot = nav => { const h = nav ? nav.offsetHeight : 0; if (h) return h; const v = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--nav-h')); return v > 0 ? v : 68; };
const tpWatch = q => { try { const mo = new MutationObserver(q); mo.observe(document.body, { attributes: true, attributeFilter: ['class'] }); return mo; } catch (e) { return null; } };
function useTplFit(minH, maxH, mode, adj) {
    const root = useRef(null), box = useRef(null), fitFn = useRef(null), [m, setM] = useState({ h: 0, w: 0 });
    React.useLayoutEffect(() => { tpTopGap(root.current, mode, adj); });
    React.useLayoutEffect(() => {
        let raf = 0, dead = false;
        const fit = () => {
            raf = 0; const el = root.current, bx = box.current; if (dead || !el || !bx || tpHidden()) return;
            const w = bx.clientWidth; if (!w) return;
            const nav = document.querySelector('.bottom-nav'), bot = tpNavBot(nav);
            document.body.style.setProperty('--tp-bot', bot + 'px');
            const top = el.getBoundingClientRect().top + window.scrollY, avail = window.innerHeight - top - bot;
            bx.style.height = minH + 'px';
            const h = Math.round(Math.max(minH, Math.min(maxH, minH + avail - el.offsetHeight)));
            bx.style.height = h + 'px';
            setM(p => p.h === h && p.w === w ? p : { h, w });
        };
        const q = () => { if (!raf) raf = requestAnimationFrame(fit); };
        fitFn.current = fit; fit();
        window.addEventListener('resize', q); window.addEventListener('orientationchange', q);
        const ro = window.ResizeObserver ? new ResizeObserver(q) : null; if (ro && root.current) ro.observe(root.current);
        const t1 = setTimeout(q, 350), t2 = setTimeout(q, 1200), mo = tpWatch(q);
        if (document.fonts && document.fonts.ready) document.fonts.ready.then(q);
        return () => { dead = true; if (raf) cancelAnimationFrame(raf); clearTimeout(t1); clearTimeout(t2); window.removeEventListener('resize', q); window.removeEventListener('orientationchange', q); if (ro) ro.disconnect(); if (mo) mo.disconnect(); };
    }, []);
    return { root, box, m, refit: () => { if (fitFn.current) fitFn.current(); } };
}
/* T1: halaman memenuhi satu layar HP. Tinggi minimum akar = sisa layar di atas menu bawah; kartu grafik menyerap sisa lewat CSS flex (tanpa celah di atas menu). */
function useT1Fit() {
    const root = useRef(null), box = useRef(null), fitFn = useRef(null), [m, setM] = useState({ h: 0, w: 0 });
    React.useLayoutEffect(() => { tpTopGap(root.current, 'box'); });
    React.useLayoutEffect(() => {
        let raf = 0, dead = false;
        const fit = () => {
            raf = 0; const el = root.current, bx = box.current; if (dead || !el || !bx || tpHidden()) return;
            const nav = document.querySelector('.bottom-nav'), nr = nav ? nav.getBoundingClientRect() : null;
            const bot = (nr && nr.height ? Math.max(nav.offsetHeight, window.innerHeight - nr.top) : 68);
            document.body.style.setProperty('--tp-bot', bot + 'px');
            const top = el.getBoundingClientRect().top + window.scrollY, avail = Math.max(0, Math.floor(window.innerHeight - top - bot) - 1);
            const mh = avail + 'px'; if (el.style.minHeight !== mh) el.style.minHeight = mh;
            /* urutan pilihan: utamakan jarak persis gambar rujukan (dk 1); bila tidak muat, kurangi dulu jumlah baris Recent Trades (7 -> 4) dan Daily P&L (5 -> 3), baru padatkan jarak */
            const PLAN = [[7, 5, 1], [7, 4, 1], [6, 4, 1], [6, 3, 1], [5, 3, 1], [4, 3, 1], [4, 3, .95], [4, 3, .9], [4, 3, .85], [4, 3, .8], [4, 3, .75], [4, 3, .7], [4, 3, .65], [4, 3, .6], [4, 3, .55], [4, 3, .5]];
            const trs = el.querySelectorAll('.t1-trr'), drs = el.querySelectorAll('.t1-dr');
            const setPlan = i => { const [n, m, k] = PLAN[i]; trs.forEach((r, j) => { r.style.display = j < n ? '' : 'none'; }); drs.forEach((r, j) => { r.style.display = j < m ? '' : 'none'; }); el.style.setProperty('--dk', k); el.dataset.tight = k < .9 ? '1' : '0'; el.style.setProperty('--dk2', (1 - (1 - k) * .45).toFixed(3)); };
            let di = 0; setPlan(0); while (di < PLAN.length - 1 && el.getBoundingClientRect().height > avail + .05) { di++; setPlan(di); }
            const w = bx.clientWidth, h = bx.clientHeight; if (!w || !h) return;
            setM(p => p.h === h && p.w === w ? p : { h, w });
        };
        const q = () => { if (!raf) raf = requestAnimationFrame(fit); };
        fitFn.current = fit; fit();
        window.addEventListener('resize', q); window.addEventListener('orientationchange', q);
        const ro = window.ResizeObserver ? new ResizeObserver(q) : null; if (ro) { if (root.current) ro.observe(root.current); if (box.current) ro.observe(box.current); }
        const t1 = setTimeout(q, 350), t2 = setTimeout(q, 1200), mo = tpWatch(q);
        if (document.fonts && document.fonts.ready) document.fonts.ready.then(q);
        return () => { dead = true; if (raf) cancelAnimationFrame(raf); clearTimeout(t1); clearTimeout(t2); window.removeEventListener('resize', q); window.removeEventListener('orientationchange', q); if (ro) ro.disconnect(); if (mo) mo.disconnect(); };
    }, []);
    return { root, box, m, refit: () => { if (fitFn.current) fitFn.current(); } };
}
function useTplChart(kindDef) { const [tf, setTf] = useState(() => candleSavedGet('ej3-chart-tf', 'SES')), [kind, setKind] = useState(() => candleSavedGet('ej3-chart-kind', kindDef || 'candle')); return { tf, kind, setTf: v => { setTf(v); candleSavedSet('ej3-chart-tf', v); }, setKind: v => { setKind(v); candleSavedSet('ej3-chart-kind', v); } }; }
function TplChips({ ctl, order }) { const list = (order || ['H1', 'SES', 'D1', 'W1', 'M1', 'Y1']).map(k => CANDLE_TFS.find(x => x[0] === k)); return tpE("div", { className: "tp-tf", role: "group", "aria-label": "Skala grafik" }, list.map(([k, l]) => tpE("button", { key: k, type: "button", className: ctl.tf === k ? 'on' : '', onClick: () => ctl.setTf(k) }, l))); }
function tplCandle(d, ctl, fit, sm, roX) { return tpE(HeroChart, { trades: d.cs, startBal: d.capBal || d.startBal, onOpen: d.onOpen, hh: fit.m.w ? Math.max(sm ? 150 : 200, Math.round(500 * fit.m.h / fit.m.w)) : 360, ro: roX || (sm ? 1.1 : 1.3), fs: sm ? 1.5 : 1.45, floor: 5, ext: ctl, hideTools: true, persist: true }); }
function TplKind({ ctl }) { const line = ctl.kind !== 'candle'; return tpE("button", { type: "button", className: "tp-kind" + (line ? ' is-line' : ''), role: "switch", "aria-checked": line, "aria-label": line ? "Beralih ke grafik kandel" : "Beralih ke grafik garis", onClick: () => ctl.setKind(line ? 'candle' : 'line') },
    tpE("span", { className: "k-thumb" }),
    tpE("svg", { className: "k-c", viewBox: "0 0 24 24", width: "18", height: "18", "aria-hidden": "true" }, tpE("path", { d: "M7 3v3M7 18v3", stroke: EJC("#ff6b81"), strokeWidth: "2", strokeLinecap: "round" }), tpE("rect", { x: 4.5, y: 6, width: 5, height: 12, rx: 1.2, fill: EJC("#ff6b81") }), tpE("path", { d: "M17 2v3M17 17v4", stroke: EJC("#34d399"), strokeWidth: "2", strokeLinecap: "round" }), tpE("rect", { x: 14.5, y: 5, width: 5, height: 12, rx: 1.2, fill: EJC("#34d399") })),
    tpE("svg", { className: "k-l", viewBox: "0 0 24 24", width: "18", height: "18", "aria-hidden": "true" }, tpE("path", { d: "M3 16c2-4 3-5 5-3s3 3 5-1 3-6 5-3 2 3 3 2", fill: "none", stroke: "currentColor", strokeWidth: "2.2", strokeLinecap: "round", strokeLinejoin: "round" }))); }
/* v5.17.56: baris waktu + tombol kandel/garis seperti halaman Disiplin (dipakai Kaca lembut) */
function tpTools(ctl) { const line = ctl.kind !== 'candle'; const T = (typeof T8_TFS !== 'undefined') ? T8_TFS : []; return tpE("div", { className: "chart-tools t8-tools" },
                tpE("div", { className: "ct-tf", role: "group", "aria-label": "Skala grafik" }, T.map(([k, l]) => tpE("button", { key: k, type: "button", className: ctl.tf === k ? 'ct-chip on' : 'ct-chip', onClick: () => ctl.setTf(k) }, l))),
                tpE("button", { type: "button", className: `ct-pill ${line ? 'is-line' : 'is-candle'}`, role: "switch", "aria-checked": line, "aria-label": line ? "Beralih ke grafik kandel" : "Beralih ke grafik garis", onClick: () => ctl.setKind(line ? 'candle' : 'line') },
                    tpE("span", { className: "ct-thumb" }),
                    tpE("svg", { className: "ct-ic ic-candle", viewBox: "0 0 24 24", width: "20", height: "20", "aria-hidden": "true" }, tpE("path", { d: "M7 3v3M7 18v3", stroke: EJC("#ff6b81"), strokeWidth: "2", strokeLinecap: "round" }), tpE("rect", { x: 4.5, y: 6, width: 5, height: 12, rx: 1.2, fill: EJC("#ff6b81") }), tpE("path", { d: "M17 2v3M17 17v4", stroke: EJC("#34d399"), strokeWidth: "2", strokeLinecap: "round" }), tpE("rect", { x: 14.5, y: 5, width: 5, height: 12, rx: 1.2, fill: EJC("#34d399") })),
                    tpE("svg", { className: "ct-ic ic-line", viewBox: "0 0 24 24", width: "20", height: "20", "aria-hidden": "true" }, tpE("path", { d: "M3 16c2-4 3-5 5-3s3 3 5-1 3-6 5-3 2 3 3 2", fill: "none", stroke: "currentColor", strokeWidth: "2.2", strokeLinecap: "round", strokeLinejoin: "round" })))); }
/* ===== T1: dasbor biru ===== */
function T1Equity({ pts, cur, fit }) {
    const W = 620, H = fit && fit.w ? Math.max(150, Math.round(W * fit.h / fit.w)) : 372, L = 100, R = 14, T = 30, B = 40;
    if (!pts.length) return tpE("svg", { viewBox: `0 0 ${W} ${H}`, className: "t1-eq" }, tpE("text", { x: W / 2, y: H / 2, textAnchor: "middle", fontSize: "20", fill: "currentColor", opacity: ".6" }, "Belum ada eksekusi pada periode ini"));
    const t0 = pts[0].t, t1 = pts[pts.length - 1].t, span = Math.max(t1 - t0, 36e5);
    const lo0 = Math.min(...pts.map(p => p.eq)), hi0 = Math.max(...pts.map(p => p.eq));
    const nz = tpNice(lo0 - (hi0 - lo0) * .15 - 1, hi0 + (hi0 - lo0) * .15 + 1, 4);
    const x = t => L + (t - t0) / span * (W - L - R - 6), y = v => T + (nz.hi - v) / (nz.hi - nz.lo) * (H - T - B);
    let dl = `M${x(pts[0].t)},${y(pts[0].eq)}`;
    for (let i = 1; i < pts.length; i++) dl += ` H${x(pts[i].t)} V${y(pts[i].eq)}`;
    const last = pts[pts.length - 1], area = `${dl} V${H - B} H${x(pts[0].t)} Z`;
    const xt = [0, .5, 1].map(f => new Date(t0 + span * f)), bx = Math.min(x(last.t), W - 66);
    return tpE("svg", { viewBox: `0 0 ${W} ${H}`, className: "t1-eq", role: "img", "aria-label": "Kurva ekuitas" },
        tpE("defs", null, tpE("linearGradient", { id: "t1g", x1: "0", x2: "0", y1: "0", y2: "1" }, tpE("stop", { offset: "0", stopColor: "var(--green)", stopOpacity: ".34" }), tpE("stop", { offset: "1", stopColor: "var(--green)", stopOpacity: ".04" }))),
        nz.ticks.map((v, i) => tpE("g", { key: i }, tpE("line", { x1: L, x2: W - R, y1: y(v), y2: y(v), className: "g-l" }), tpE("text", { x: L - 14, y: y(v) + 6, textAnchor: "end", className: "g-t" }, moneyS(v, cur)))),
        xt.map((d, i) => tpE("line", { key: 'v' + i, x1: x(t0 + span * [0, .5, 1][i]), x2: x(t0 + span * [0, .5, 1][i]), y1: T, y2: H - B, className: "g-l" })),
        tpE("path", { d: area, fill: "url(#t1g)" }),
        tpE("path", { d: dl, fill: "none", stroke: "var(--green)", strokeWidth: "4", strokeLinejoin: "round" }),
        tpE("line", { x1: x(last.t), x2: x(last.t), y1: y(last.eq), y2: H - B, className: "g-d" }),
        pts.map((p, i) => tpE("circle", { key: 'c' + i, cx: x(p.t), cy: y(p.eq), r: i === pts.length - 1 ? 9 : 7.5, fill: "var(--green)", stroke: i === pts.length - 1 ? "var(--ej-sf)" : "none", strokeWidth: "2.5" })),
        tpE("g", { transform: `translate(${bx - 58},${y(last.eq) - 56})` }, tpE("rect", { width: 124, height: 40, rx: 9, fill: "var(--green)" }), tpE("text", { x: 62, y: 28, textAnchor: "middle", className: "g-b" }, moneyS(last.eq, cur))),
        tpE("line", { x1: L, x2: W - R, y1: H - B, y2: H - B, className: "g-a" }),
        xt.map((dd, i) => tpE("text", { key: 'x' + i, x: [L + 22, (L + W - R) / 2 + 12, W - R - 30][i], y: H - 10, textAnchor: "middle", className: "g-t" }, dd.toLocaleDateString('en-GB', { day: '2-digit', month: 'short' }))));
}
function HomeT1({ d }) {
    const [rg, setRg] = useState('ALL'), fit = useT1Fit(), ctl = useTplChart('line'), isC = ctl.kind === 'candle';
    const c = d.cur;
    const pts = useMemo(() => {
        const hrs = { H: 1, D: 24, W: 168, M: 720 }[rg], all = d.cs.map(t => ({ t: +new Date(t.date), pnl: Number(t.pnl) || 0 })).filter(p => isFinite(p.t));
        if (!all.length) return [];
        const lastT = Math.max(...all.map(p => p.t)), cut = hrs ? lastT - hrs * 36e5 : -Infinity;
        let eq = d.startBal; const before = all.filter(p => p.t < cut), inn = all.filter(p => p.t >= cut);
        before.forEach(p => { eq += p.pnl; });
        const first = inn.length ? inn[0].t : lastT, spanAll = Math.max(lastT - first, 864e5), out = [{ t: first - spanAll * .14, eq }];
        inn.forEach(p => { eq += p.pnl; out.push({ t: p.t, eq }); });
        return out;
    }, [d.cs, d.startBal, rg]);
    const spark = d.cv, sn = spark.length, slo = Math.min(...spark), shi = Math.max(...spark), ssp = (shi - slo) || 1;
    const sp = spark.map((v, i) => [sn === 1 ? 0 : i / (sn - 1) * 340, 8 + (shi - v) / ssp * 120]);
    const sl = sp.map(p => p.join(',')).join(' ');
    const wins = d.wins, losses = d.losses, be = d.nTrades - wins - losses, tot = d.nTrades || 1;
    const R = 64, C = 2 * Math.PI * R, seg = (n, off) => ({ strokeDasharray: `${n / tot * C} ${C}`, strokeDashoffset: -off / tot * C });
    const sym = d.bySymbol.slice().sort((a, b) => b.count - a.count).slice(0, 3);
    const recent = d.cs.slice().sort((a, b) => new Date(b.date) - new Date(a.date)).slice(0, 7);
    const days = Object.entries(d.dayMap).sort((a, b) => b[0].localeCompare(a[0])).slice(0, 5), dmax = Math.max(1, ...days.map(x => Math.abs(x[1])));
    const kpi4 = [['Database', 'Starting Balance', moneyS(d.startBal, c), ''], ['Wallet', 'Current Balance', moneyS(d.aNow, c), tpC(d.total)], ['BarsFill', 'Growth', tpS(d.aGrowth) + Math.abs(d.aGrowth).toFixed(2) + '%', tpC(d.growthPct)], ['Calendar', 'Active Days', String(d.activeDays), '']];
    const k6 = tpMetrics(d), ik = ['Trophy', 'LineChart', 'FileText', 'Scale', 'Target', 'Star'], nm = ['Rasio Target', 'Surplus Factor', 'Total Eksekusi', 'Avg. R:R', 'Total Pips', 'Best Day'];
    React.useLayoutEffect(() => { fit.refit(); }); /* v5.17.53: ukuran grafik dihitung ulang setelah tata letak final */
    return tpE("div", { className: "tp tp1", ref: fit.root },
        tpE("section", { className: "tp-card t1-hero" },
            tpE("div", { className: "t1-hl" }, tpE("span", { className: "t1-cap" }, "TOTAL P&L"), tpE("div", { className: "t1-big " + tpC(d.total) }, tpS(d.aTotal), moneyS(Math.abs(d.aTotal), c)), tpE("span", { className: "t1-tr " + tpC(d.total) }, tpIc(d.total >= 0 ? 'ArrowUpRight' : 'ArrowDownRight', 20, 2.2), tpE("b", null, d.trendTxt), " in selected period")),
            tpE("svg", { className: "t1-spark", viewBox: "0 0 340 140", preserveAspectRatio: "none", "aria-hidden": "true" }, tpE("defs", null, tpE("linearGradient", { id: "t1s", x1: "0", x2: "0", y1: "0", y2: "1" }, tpE("stop", { offset: "0", stopColor: "var(--ej-pr)", stopOpacity: ".3" }), tpE("stop", { offset: "1", stopColor: "var(--ej-pr)", stopOpacity: "0" }))), sn > 1 && tpE("polygon", { points: `0,140 ${sl} 340,140`, fill: "url(#t1s)" }), sn > 1 && tpE("polyline", { points: sl, fill: "none", stroke: "var(--ej-pr)", strokeWidth: "2.6", strokeLinejoin: "round", vectorEffect: "non-scaling-stroke" })),
            tpE("div", { className: "t1-acc" }, tpE("span", null, "ACTIVE ACCOUNT"), tpE("strong", null, d.acc.name), tpE("button", { type: "button", className: "t1-wal", onClick: d.onWallet, "aria-label": "Deposit dan Withdraw" }, tpIc('Wallet', 22)))),
        tpE("div", { className: "t1-k4" }, kpi4.map(([ic, l, v, t]) => tpE("div", { key: l, className: "tp-card t1-k" }, tpE("span", { className: "t1-ki", style: { '--ico': ICON_COLORS[ic] } }, tpIc(ic, 26)), tpE("div", null, tpE("small", null, l), tpE("b", { className: t }, v))))),
        tpE("div", { className: "t1-k6" }, k6.map((m, i) => tpE("div", { key: i, className: "tp-card t1-k" }, tpE("span", { className: "t1-ki", style: { '--ico': ICON_COLORS[ik[i]] } }, tpIc(ik[i], 26)), tpE("small", null, nm[i]), tpE("b", { className: m[2] }, m[1] === '∞' ? tpIc('Infinity', 26, 2.6) : m[1])))),
        tpE("div", { className: "t1-mid" },
            tpE("section", { className: "tp-card t1-eqc" },
                tpE("div", { className: "t1-eh" }, tpE("span", { className: "t1-ti" }, tpIc('BarsFill', 22), "EQUITY CURVE"), isC ? tpE("div", { className: "t1-rg", role: "group", "aria-label": "Skala grafik" }, ['H1', 'SES', 'D1', 'W1', 'M1'].map(k => CANDLE_TFS.find(x => x[0] === k)).map(([k, l]) => tpE("button", { key: k, type: "button", className: ctl.tf === k ? 'on' : '', onClick: () => ctl.setTf(k) }, l))) : tpE("div", { className: "t1-rg", role: "group", "aria-label": "Rentang kurva" }, [['H', '1H'], ['D', '1D'], ['W', '1W'], ['M', '1M'], ['ALL', 'ALL']].map(([k, l]) => tpE("button", { key: k, type: "button", className: rg === k ? 'on' : '', onClick: () => setRg(k) }, l)))),
                tpE("div", { className: "t1-fb", ref: fit.box }, isC ? tplCandle(d, ctl, fit, true) : tpE(T1Equity, { pts: pts, cur: c, fit: fit.m })),
                tpE("div", { className: "t1-kf" }, tpE(TplKind, { ctl }))),
            tpE("div", { className: "t1-side" },
                tpE("section", { className: "tp-card t1-pb" }, tpE("span", { className: "t1-ti" }, tpIc('Activity', 20), "P&L BREAKDOWN"),
                    tpE("div", { className: "t1-pbb" },
                        tpE("div", { className: "t1-donut" }, tpE("svg", { viewBox: "0 0 160 160", "aria-hidden": "true" }, tpE("g", { transform: "rotate(-90 80 80)", fill: "none", strokeWidth: "32" }, tpE("circle", { cx: 80, cy: 80, r: R, className: "dn-bg" }), wins > 0 && tpE("circle", { cx: 80, cy: 80, r: R, className: "dn-w", style: seg(wins, 0) }), losses > 0 && tpE("circle", { cx: 80, cy: 80, r: R, className: "dn-l", style: seg(losses, wins) }), be > 0 && tpE("circle", { cx: 80, cy: 80, r: R, className: "dn-b", style: seg(be, wins + losses) }))), tpE("div", { className: "t1-dc" }, tpE("b", null, d.nTrades), tpE("small", null, "EKSEKUSI"))),
                        tpE("ul", { className: "t1-lg" }, [['dn-w', 'Target', wins], ['dn-l', 'Batas Risiko', losses], ['dn-b', 'Impas', be]].map(([k, l, n]) => tpE("li", { key: l }, tpE("i", { className: k }), tpE("span", null, l, tpE("b", null, n + ' (' + Math.round(n / tot * (d.nTrades ? 100 : 0)) + '%)'))))))),
                tpE("section", { className: "tp-card t1-in" }, tpE("span", { className: "t1-ti" }, tpIc('BarsFill', 20), "INSTRUMENTS"), sym.length ? sym.map(s => tpE("div", { key: s.symbol, className: "t1-ir" }, tpE("b", null, s.symbol), tpE("em", null, s.count), tpE("div", { className: "t1-bar" }, tpE("i", { style: { width: Math.max(6, s.count / tot * 100) + '%' } })), tpE("span", null, Math.round(s.count / tot * 100) + '%'))) : tpE("small", { className: "t1-none" }, "Belum ada data")))),
        tpE("section", { className: "tp-card t1-rt" },
            tpE("div", { className: "t1-eh" }, tpE("span", { className: "t1-ti" }, tpIc('FileText', 22), "RECENT EKSEKUSI"), tpE("button", { type: "button", className: "t1-va", onClick: () => tpGo('journal') }, "View All", tpIc('ChevronRight', 16, 2.4))),
            tpE("div", { className: "t1-tb", role: "table" },
                tpE("div", { className: "t1-tr0", role: "row" }, ['DATE', 'PAIR', 'TYPE', 'LOTS', 'ENTRY', 'EXIT', 'PIPS', 'P&L'].map(x => tpE("span", { key: x }, x))),
                recent.map(t => { const pp = pipsOf(t), pl = Number(t.pnl) || 0; return tpE("div", { key: t.id, className: "t1-trr", role: "row" }, tpE("span", null, tpDayY(t.date)), tpE("span", null, t.symbol), tpE("span", null, tpE("i", { className: t.side === 'Long' ? 'buy' : 'sell' }, t.side === 'Long' ? 'BUY' : 'SELL')), tpE("span", null, Number(t.lots).toFixed(2)), tpE("span", null, Number(t.entry).toFixed(2)), tpE("span", null, Number(t.exit).toFixed(2)), tpE("span", { className: tpC(pp) }, tpS(pp) + Math.abs(pp).toFixed(2)), tpE("span", { className: tpC(pl) }, tpM2(pl, c))); }),
                !recent.length && tpE("div", { className: "t1-none" }, "Belum ada eksekusi pada periode ini"))),
        tpE("div", { className: "t1-two" },
            tpE("section", { className: "tp-card t1-dp" }, tpE("span", { className: "t1-ti" }, tpIc('BarsFill', 22), "DAILY P&L"), days.map(([k, v]) => tpE("div", { key: k, className: "t1-dr" }, tpE("span", null, tpDayY(k)), tpE("b", { className: tpC(v) }, tpM2(v, c)), tpE("div", { className: "t1-bar" }, tpE("i", { className: v < 0 ? 'neg' : '', style: { width: Math.max(4, Math.abs(v) / dmax * 100) + '%' } })))), !days.length && tpE("small", { className: "t1-none" }, "Belum ada data")),
            tpE("section", { className: "tp-card t1-rk" }, tpE("span", { className: "t1-ti" }, tpIc('Shield', 22), "RISK METRICS"),
                tpE("div", { className: "t1-rkg" }, [['Max Drawdown', d.ddTxt, /^[-−]/.test(d.ddTxt) ? 'neg' : ''], ['Expectancy (R)', d.expR == null ? '—' : tpS(d.expR) + Math.abs(d.expR).toFixed(2), d.expR == null ? '' : tpC(d.expR)], ['Sharpe Ratio', d.sharpe == null ? '-' : d.sharpe.toFixed(2), ''], ['Avg. Eksekusi (Pips)', d.nTrades ? tpS(d.pips / d.nTrades) + Math.abs(d.pips / d.nTrades).toFixed(1) : '—', d.nTrades ? tpC(d.pips) : '']].map(([l, v, t]) => tpE("div", { key: l }, tpE("small", null, l), tpE("b", { className: t }, v)))))),
        tpE("div", { className: "tp-card t1-ac" }, tpActions(d)));
}
/* ===== T2: organik hijau ===== */
function T2Area({ pts, fit }) {
    const W = 640, H = fit && fit.w ? Math.max(150, Math.round(W * fit.h / fit.w)) : 300, L = 70, R = 14, T = 36, B = 36;
    if (!pts.length) return tpE("svg", { viewBox: `0 0 ${W} ${H}`, className: "t2-ch" }, tpE("text", { x: W / 2, y: H / 2, textAnchor: "middle", className: "g-t" }, "Belum ada eksekusi pada periode ini"));
    const vals = pts.map(p => p.v), lo0 = Math.min(0, ...vals), hi0 = Math.max(0, ...vals), nz = tpNice(lo0, hi0 + (hi0 - lo0) * .1, 4);
    const n = pts.length, x = i => L + (n > 1 ? i / (n - 1) : 1) * (W - L - R - 8), y = v => T + (nz.hi - v) / (nz.hi - nz.lo) * (H - T - B);
    const P = pts.map((p, i) => [x(i), y(p.v)]), ln = smoothPath(P), last = P[P.length - 1], first = P[0];
    const area = `${ln} L${last[0]},${y(Math.max(nz.lo, 0))} L${first[0]},${y(Math.max(nz.lo, 0))} Z`;
    const lastV = pts[n - 1].v;
    // label sumbu X: maksimal 5, jarak sama rata (kurang dari itu bila teks tidak muat); titik awal (tanpa label) dilewati
    const lp = []; pts.forEach((p, k) => { if (p.lb) lp.push(k); });
    const mw = lp.reduce((m, k) => Math.max(m, pts[k].lb.length), 0) * 12.6 + 16, hw = mw / 2 - 6, x0 = L + hw, x1 = W - R - 8 - hw;
    const nl = Math.max(1, Math.min(5, lp.length, Math.floor((x1 - x0) / mw) + 1));
    const xl = [], seen = {};
    if (lp.length <= nl) lp.forEach(k => { xl.push({ i: k, a: "middle", x: Math.min(Math.max(x(k), x0), x1) }); });
    else for (let m = 0; m < nl; m++) {
        const tx = nl > 1 ? x0 + m * (x1 - x0) / (nl - 1) : x1; let b = lp[0]; lp.forEach(k => { if (Math.abs(x(k) - tx) < Math.abs(x(b) - tx)) b = k; });
        if (!seen[b]) { seen[b] = 1; xl.push({ i: b, a: "middle", x: tx }); }
    }
    return tpE("svg", { viewBox: `0 0 ${W} ${H}`, className: "t2-ch", role: "img", "aria-label": "Grafik total P&L" },
        tpE("defs", null, tpE("linearGradient", { id: "t2g", x1: "0", x2: "0", y1: "0", y2: "1" }, tpE("stop", { offset: "0", stopColor: "var(--ej-pr)", stopOpacity: ".32" }), tpE("stop", { offset: "1", stopColor: "var(--ej-pr)", stopOpacity: ".02" }))),
        nz.ticks.map((v, i) => tpE("g", { key: i }, tpE("line", { x1: L, x2: W - R, y1: y(v), y2: y(v), className: v === 0 ? "g-a" : "g-l" }), tpE("text", { x: L - 12, y: y(v) + 6, textAnchor: "end", className: "g-t" }, tpAx(v)))),
        tpE("path", { d: area, fill: "url(#t2g)" }),
        tpE("path", { d: ln, fill: "none", stroke: "var(--ej-pr)", strokeWidth: "3.6", strokeLinecap: "round" }),
        tpE("circle", { cx: last[0], cy: last[1], r: 7, fill: "var(--ej-pr)", stroke: "var(--ej-sf)", strokeWidth: "2.5" }),
        tpE("g", { transform: `translate(${Math.min(last[0] - 56, W - 118)},${last[1] - 54})` }, tpE("rect", { width: 112, height: 38, rx: 11, fill: "var(--ej-pr)" }), tpE("text", { x: 56, y: 27, textAnchor: "middle", className: "g-b2", style: { fill: 'var(--onacc)' } }, tpAx(lastV, 2))),
        xl.map(o => tpE("text", { key: 'x' + o.i, x: o.x, y: H - 8, textAnchor: o.a, className: "g-t" }, pts[o.i].lb)));
}
function HomeT2({ d }) {
    const ctl = useTplChart('line'), c = d.cur, fit = useTplFit(120, 460, 'box');
    const pts = useMemo(() => {
        const cd = buildCandles(d.cs, ctl.tf);
        if (!cd.length) return [];
        return [{ v: 0, lb: '' }].concat(cd.map(x => ({ v: x.c, lb: x.short })));
    }, [d.cs, ctl.tf]);
    const k = [['Saldo Awal', moneyS(d.startBal, c), '', 'Coins', 'k1'], ['Saldo Sekarang', moneyS(d.aNow, c), tpC(d.total), 'BarsThin', 'k2'], ['Pertumbuhan', tpS(d.aGrowth) + Math.abs(d.aGrowth).toFixed(2) + '%', tpC(d.growthPct), 'TrendingUp', 'k3'], ['Hari Aktif', String(d.activeDays), '', 'Calendar', 'k4']];
    const st = [['Rasio Target', d.winRate + '%', 'Trophy'], ['Surplus Factor', d.pf === Infinity ? '∞' : d.pf.toFixed(2), 'LineChart'], ['Total Eksekusi', String(d.nTrades), 'BarsFill'], ['Rata-rata R:R', d.avgRR ? d.avgRR.toFixed(1) : '—', 'TrendingUp'], ['Perolehan Pips', tpS(d.pips).replace('-', '') + d.pips.toFixed(1), 'Target'], ['Hari Terbaik', d.bestDay > 0 ? '+' + moneyS(d.bestDay, c) : '—', 'Star']];
    const good = d.total >= 0;
    React.useLayoutEffect(() => { fit.refit(); }); /* v5.17.53: ukuran grafik dihitung ulang setelah tata letak final */
    return tpE("div", { className: "tp tp2", ref: fit.root },
        tpE("i", { className: "t2-blob b1", "aria-hidden": "true" }), tpE("i", { className: "t2-blob b2", "aria-hidden": "true" }),
        tpE("section", { className: "tp-card t2-main" },
            tpE("div", { className: "t2-mh" }, tpE("button", { type: "button", className: "t2-ttl", onClick: d.onStats }, "Total P&L", tpIc('ChevronRight', 18, 2.4)), tpE("button", { type: "button", className: "t2-accb", onClick: d.onAccount }, tpE("span", null, tpIc('Wallet', 14), d.acc.name), tpIc('ChevronDown', 14, 2.4))),
            tpE("div", { className: "t2-big " + tpC(d.total) }, tpS(d.aTotal), moneyS(Math.abs(d.aTotal), c)),
            tpE("span", { className: "t2-tr " + tpC(d.total) }, tpIc(good ? 'TrendingUp' : 'TrendingDown', 16, 2.4), tpE("b", null, d.trendTxt), " dalam periode ini"),
            tpE("div", { className: "t2-q" }, "Proses kecil setiap hari,", tpE("br"), "hasil besar nanti."),
            tpE("div", { className: "t2-fb", ref: fit.box }, ctl.kind === 'candle' ? tplCandle(d, ctl, fit, false, .92) : tpE(T2Area, { pts: pts, fit: fit.m })),
            tpE("div", { className: "t2-rw" }, tpE("div", { className: "t2-rg", role: "group", "aria-label": "Skala grafik" }, CANDLE_TFS.map(([key, l]) => tpE("button", { key: key, type: "button", className: ctl.tf === key ? 'on' : '', onClick: () => ctl.setTf(key) }, l))), tpE(TplKind, { ctl }))),
        tpE("div", { className: "t2-k4" }, k.map(([l, v, t, ic, cl]) => tpE("div", { key: l, className: "tp-card t2-k" }, tpE("span", { className: "t2-ki " + cl }, tpIc(ic, 20)), tpE("small", null, l), tpE("b", { className: t }, v)))),
        tpE("div", { className: "t2-two" },
            tpE("section", { className: "tp-card t2-in" }, tpE("div", { className: "t2-ih" }, tpE("span", { className: "t2-ti" }, tpE("i", { className: "t2-ii" }, tpIc('BarsFill', 14, 2.2)), "Insight Minggu Ini"), tpE("span", { className: "t2-bd " + (good ? '' : 'warn') }, tpIc(good ? 'Star' : 'Info', 14, 2.2), good ? "Performa Solid" : "Perlu Evaluasi")),
                tpE("p", null, d.nTrades ? tpE(React.Fragment, null, "Kamu ", good ? "naik" : "turun", " ", tpE("b", { className: good ? "pos" : "neg" }, d.trendTxt), " dengan ", d.nTrades, " eksekusi. ", good ? "Pertahankan manajemen risiko yang konsisten!" : "Evaluasi lagi rencana dan risikonya.") : "Belum ada eksekusi. Catat eksekusi pertamamu untuk melihat insight.")),
            tpE("section", { className: "tp-card t2-nt" }, tpE("i", { className: "t2-ii n", style: { '--ico': ICON_COLORS.Leaf } }, tpIc('Leaf', 14, 2.2)), tpE("b", { className: "t2-nti" }, "Catatan Jurnal"), tpE("p", null, "Apa yang kamu pelajari hari ini?"), tpE("button", { type: "button", className: "t2-nb", onClick: () => tpGo('journal') }, tpE("span", null, tpIc('Pencil', 14, 2.2), "Tulis Catatan"), tpIc('ChevronRight', 14, 2.4)))),
        tpE("section", { className: "tp-card t2-st" }, tpE("div", { className: "t2-sh" }, tpE("span", { className: "t2-ti" }, "Statistik Trading"), tpE("button", { type: "button", className: "t2-va", onClick: d.onStats }, "Lihat Semua", tpIc('ChevronRight', 14, 2.4))),
            tpE("div", { className: "t2-sg" }, st.map(([l, v, ic], i) => tpE("div", { key: l }, tpE("span", { className: "t2-si" }, tpIc(ic, 16)), tpE("small", { title: l }, tpE("span", { className: "lf" }, ['Rasio Target', 'Surplus Factor', 'Eksekusi', 'Avg R:R', 'Pips', 'Hari Terbaik'][i]), tpE("span", { className: "ls" }, ['Rasio Target', 'PF', 'Eksekusi', 'R:R', 'Pips', 'Terbaik'][i])), tpE("b", { className: i < 2 ? (i === 0 ? (d.winRate >= 50 ? 'pos' : 'neg') : (d.pf >= 1 ? 'pos' : 'neg')) : (i === 4 ? tpC(d.pips) : i === 5 ? (d.bestDay > 0 ? 'pos' : '') : '') }, v)))),
            tpActions(d)));
}
/* ===== bagian bersama T5/T6 ===== */
function tpFacts(d, sel, setSel) { const f = d.heroFx || {}; return tpE("div", { className: "tp-fx", role: "group", "aria-label": "Rentang data" }, [['tahun', f.years], ['bulan', f.months], ['minggu', f.weeks], ['hari', f.days], ['sesi', f.sessions]].map(([k, v]) => tpE("button", { key: k, type: "button", className: sel === k ? 'on' : '', onClick: () => setSel(k) }, tpE("b", null, v == null ? 0 : v), " ", k))); }
function tpBest(d) { return tpE("div", { className: "tp-bd" }, tpE("span", null, tpE("i", { className: "dt-g" }), "Bulan terbaik: ", tpE("b", null, d.bestTxt)), tpE("span", null, tpE("i", { className: "dt-r" }), "Drawdown terdalam: ", tpE("b", null, d.ddTxt))); }
/* ===== T5: hijau bersih ===== */
function T5Bars({ vals, si, onPick, fit }) {
    const W = 1000, H = fit && fit.w ? Math.max(260, Math.round(W * fit.h / fit.w)) : 430, T = 78, B = 64, AX = 150, PW = W - AX - 6;
    const n = vals.length;
    if (!n) return tpE("svg", { viewBox: `0 0 ${W} ${H}`, className: "t5-ch" }, tpE("text", { x: W / 2, y: H / 2, textAnchor: "middle", className: "g-t" }, "Belum ada eksekusi pada periode ini"));
    const lo0 = Math.min(0, ...vals.map(v => v.v)), hi0 = Math.max(0, ...vals.map(v => v.v)), pad = (hi0 - lo0) * .06 || 1, lo = lo0 < 0 ? lo0 - pad : 0, hi = hi0 + pad;
    const y = v => T + (hi - v) / (hi - lo) * (H - T - B), slot = PW / n, bw = Math.min(slot * .72, 120);
    const ticks = [0, 1, 2, 3].map(i => hi - (hi - lo) * i / 3);
    const bx = si * slot + slot / 2, dv = vals[si].v - vals[si].o;
    const ix = [0, Math.round((n - 1) / 2), n - 1].filter((v, i, a) => a.indexOf(v) === i);
    const cand = ix.map(k => { const w = vals[k].lb.length * 19 + 20, a = k === n - 1 && n > 1 ? "end" : k === 0 ? "start" : "middle", cx = Math.min(Math.max(k * slot + slot / 2, 0), PW + 4); return { k, a, x: cx, l: a === "end" ? cx - w : a === "start" ? cx : cx - w / 2, r: a === "end" ? cx : a === "start" ? cx + w : cx + w / 2 }; });
    const xl = []; [cand[cand.length - 1]].concat(cand.slice(0, -1)).forEach(o => { if (o && !xl.some(q => o.l < q.r && o.r > q.l)) xl.push(o); });
    return tpE("svg", { viewBox: `0 0 ${W} ${H}`, className: "t5-ch", role: "img", "aria-label": "Grafik batang P&L kumulatif" },
        tpE("defs", null, tpE("linearGradient", { id: "t5g", x1: "0", x2: "0", y1: "0", y2: "1" }, tpE("stop", { offset: "0", stopColor: "var(--ej-pr)" }), tpE("stop", { offset: "1", stopColor: "var(--ej-pr)", stopOpacity: ".04" }))),
        ticks.map((v, i) => tpE("g", { key: i }, tpE("line", { x1: 0, x2: PW, y1: y(v), y2: y(v), className: "g-l" }), tpE("text", { x: W - 4, y: y(v) + 11, textAnchor: "end", className: "g-t" }, candleNum(v)))),
        vals.map((p, i) => { const y0 = y(Math.max(lo, 0)), y1 = y(p.v), top = Math.min(y0, y1), h = Math.max(4, Math.abs(y0 - y1)); return tpE("g", { key: i, onClick: () => onPick && onPick(i), style: { cursor: 'pointer' } }, tpE("rect", { x: i * slot, y: 0, width: slot, height: H - B + 20, fill: "transparent" }), tpE("rect", { x: i * slot + (slot - bw) / 2, y: top, width: bw, height: h, rx: 8, fill: "url(#t5g)", opacity: i === si ? 1 : .6 })); }),
        tpE("circle", { cx: bx, cy: y(vals[si].v) - 2, r: 9, fill: "var(--ej-sf)", stroke: "var(--ej-pr)", strokeWidth: "5", pointerEvents: "none" }),
        tpE("g", { pointerEvents: "none", transform: `translate(${Math.min(Math.max(bx - 88, 0), PW - 178)},${Math.max(4, y(vals[si].v) - 82)})` }, tpE("rect", { width: 176, height: 62, rx: 16, fill: "var(--ej-pr)" }), tpE("text", { x: 88, y: 43, textAnchor: "middle", className: "g-b2", style: { fill: "var(--onacc)" } }, tpS(dv) + Math.abs(dv).toFixed(2))),
        xl.map(o => tpE("text", { key: 'x' + o.k, x: o.x, y: H - 14, textAnchor: o.a, className: "g-t" }, vals[o.k].lb)));
}
function HomeT5({ d }) {
    const fit = useTplFit(150, 480, 'box'), ctl = useTplChart('line'), c = d.cur, [pick, setPick] = useState(null);
    useEffect(() => { setPick(null); }, [ctl.tf]);
    const stR = useRef(null);
    React.useLayoutEffect(() => {
        const el = stR.current; if (!el) return;
        const bad = () => [...el.children].some(c => [...c.children].some(x => { const g = document.createRange(); g.selectNodeContents(x); return g.getBoundingClientRect().width > x.clientWidth - 2; }));
        const run = () => { el.classList.remove('noic', 'tight'); if (bad()) { el.classList.add('noic'); if (bad()) el.classList.add('tight'); } };
        run();
        const ro = window.ResizeObserver ? new ResizeObserver(run) : null; if (ro) ro.observe(el);
        if (document.fonts && document.fonts.ready) document.fonts.ready.then(run);
        const t = setTimeout(run, 600);
        return () => { if (ro) ro.disconnect(); clearTimeout(t); };
    }, [ctl.kind, d.aNow, d.activeDays, d.startBal]);
    const vis = useMemo(() => buildCandles(d.cs, ctl.tf).slice(-14), [d.cs, ctl.tf]);
    const vals = useMemo(() => vis.map(x => ({ v: x.c, o: x.o, lb: x.short })), [vis]);
    const si = vis.length ? (pick != null && pick < vis.length ? pick : vis.length - 1) : 0, act = vis[si] || null;
    const rows = [['Saldo awal', moneyS(d.startBal, c), ''], ['Sekarang', moneyS(d.aNow, c), tpC(d.total)], ['Pertumbuhan', tpS(d.aGrowth) + Math.abs(d.aGrowth).toFixed(2) + '%', tpC(d.growthPct)], ['Hari aktif', String(d.activeDays), '']];
    const k6 = tpMetrics(d), ic = ['Trophy', 'Infinity', 'BarsFill', 'TrendingUp', 'Target', 'Calendar'];
    const dv = act ? act.c - act.o : 0, dp = act ? act.pc - act.po : 0, dpc = act ? (act.pp !== undefined ? act.pp : d.capBal ? dv / d.capBal * 100 : 0) : 0;
    React.useLayoutEffect(() => { fit.refit(); }); /* v5.17.53: ukuran grafik dihitung ulang setelah tata letak final */
    return tpE("div", { className: "tp tp5", ref: fit.root },
        tpE("section", { className: "tp-card t5-hero" },
            tpE("div", { className: "t5-top" }, tpE("div", { className: "t5-pl" }, tpE("span", { className: "t5-cap" }, "TOTAL P&L"), tpE("div", { className: "t5-bl" }, tpE("div", { className: "t5-big " + tpC(d.total) }, tpS(d.aTotal), moneyS(Math.abs(d.aTotal), c)), tpE("span", { className: "t5-tr " + tpC(d.total) }, tpIc(d.total >= 0 ? 'TrendingUp' : 'TrendingDown', 14, 2.4), d.trendTxt))),
                tpE("div", { className: "t5-ac" }, tpE("span", { className: "t5-ai" }, tpIc('Wallet', 22)), tpE("div", null, tpE("small", null, "Akun aktif"), tpE("strong", null, d.acc.name)))),
            tpE("div", { className: "t5-fb", ref: fit.box }, ctl.kind === 'candle' ? tplCandle(d, ctl, fit, false, .92) : tpE(T5Bars, { vals: vals, si: si, onPick: setPick, fit: fit.m })),
            tpE("div", { className: "t5-rw" }, tpE("div", { className: "tp-fx", role: "group", "aria-label": "Skala grafik" }, CANDLE_TFS.map(([k, l]) => tpE("button", { key: k, type: "button", className: ctl.tf === k ? 'on' : '', onClick: () => ctl.setTf(k) }, l))), tpE(TplKind, { ctl })),
            tpE("div", { className: "t5-st", ref: stR }, rows.map(([l, v, t], i) => tpE("div", { key: l }, tpE("small", { style: { '--n': Math.max(...rows.map(r => String(r[0]).length)) } }, tpIc(['Coins', 'BarsFill', 'TrendingUp', 'Calendar'][i], 14, 2), l), tpE("b", { className: t, style: { '--n': Math.max(...rows.map(r => String(r[1]).length)) } }, v))))),
        act && ctl.kind !== 'candle' && tpE("section", { className: "tp-card t5-act" }, tpE("div", { className: "t5-ah" }, tpE("b", null, act.label.replace(' · ', ' • ')), tpE("span", null, act.n, " eksekusi")),
            tpE("div", { className: "t5-av " + tpC(dv) }, tpE("b", null, tpS(dv) + Math.abs(dv).toFixed(2)), tpE("span", null, tpS(dpc) + Math.abs(dpc).toFixed(2) + '%')),
            tpE("div", { className: "t5-oh" }, tpE("b", { className: tpC(dp) }, tpS(dp) + Math.abs(dp).toFixed(1) + ' pips'), tpE("i", null, "|"), [['O', act.o], ['H', act.h], ['L', act.l], ['C', act.c]].map(([k, v]) => tpE("span", { key: k }, k, " ", tpE("b", { className: tpC(v) }, tpS(v) + Math.abs(v).toFixed(v >= 100 ? 0 : 2))))),
            tpE("button", { type: "button", className: "t5-dt", onClick: () => d.onOpen && d.onOpen(act, ctl.tf) }, "Lihat detail", tpIc('ChevronRight', 15, 2.4))),
        tpE("section", { className: "tp-card t5-m" }, tpE("div", { className: "t5-mg" }, k6.map((m, i) => tpE("div", { key: m[0] }, tpE("span", { className: "t5-mi" }, tpIc(ic[i], 18)), tpE("div", { className: "t5-mt" }, tpE("small", { style: { '--n': String(m[0]).length } }, m[0]), tpE("b", { className: m[2], style: { '--n': String(m[1]).length } }, m[1]))))), tpActions(d)));
}
/* ===== T6: kaca lembut ===== */
function HomeT6({ d }) {
    const fit = useTplFit(170, 480), ctl = useTplChart('candle'), c = d.cur;
    const rows = [['Saldo awal', moneyS(d.startBal, c), ''], ['Sekarang', moneyS(d.aNow, c), tpC(d.total)], ['Pertumbuhan', tpS(d.aGrowth) + Math.abs(d.aGrowth).toFixed(2) + '%', tpC(d.growthPct)], ['Hari aktif', String(d.activeDays), '']];
    const m = tpMetrics(d), t6ic = ['Trophy', 'LineChart', 'FileText', 'Scale', 'Target', 'Star'];
    React.useLayoutEffect(() => { fit.refit(); }); /* v5.17.53: ukuran grafik dihitung ulang setelah tata letak final */
    return tpE("div", { className: "tp tp6", ref: fit.root },
        tpE("i", { className: "t6-blob b1", "aria-hidden": "true" }), tpE("i", { className: "t6-blob b2", "aria-hidden": "true" }), tpE("i", { className: "t6-blob b3", "aria-hidden": "true" }),
        tpE("section", { className: "tp-card t6-top" },
            tpE("div", { className: "t6-pl" }, tpE("div", { className: "t6-l" }, tpE("span", { className: "t6-cap" }, "TOTAL P&L"), tpE("div", { className: "t6-big " + tpC(d.total) }, tpS(d.aTotal), moneyS(Math.abs(d.aTotal), c)), tpE("span", { className: "t6-tr " + tpC(d.total) }, tpIc(d.total >= 0 ? 'TrendingUp' : 'TrendingDown', 14, 2.4), d.trendTxt + " in selected period")), tpE("div", { className: "t6-r" }, tpE("span", { className: "t6-cap" }, "ACTIVE ACCOUNT"), tpE("strong", null, d.acc.name), tpE("button", { type: "button", onClick: d.onWallet, "aria-label": "Deposit dan Withdraw" }, tpIc('Wallet', 18)))),
            tpE("div", { className: "t6-st" }, rows.map(([l, v, t]) => tpE("div", { key: l }, tpE("small", null, l), tpE("b", { className: t }, v))))),
        tpE("section", { className: "tp-card t6-ch" }, tpE("button", { type: "button", className: "t6-more", onClick: d.onStats, "aria-label": "Statistik lanjutan" }, tpIc('MoreHorizontal', 20)), tpE("div", { className: "t6-fb", ref: fit.box }, tpE(HeroChart, { trades: d.cs, startBal: d.capBal || d.startBal, onOpen: d.onOpen, hh: fit.m.w ? Math.max(200, Math.round(500 * fit.m.h / fit.m.w)) : 360, ro: 1.05, fs: 1.45, floor: 5, ext: ctl, hideTools: true, persist: true, slim: true, sym: curSym(c) })), tpTools(ctl)),
        tpE("div", { className: "tp-card t6-m" }, m.map(([l, v, t], i) => tpE("div", { key: l }, tpE("span", { className: "t6-mi", style: { '--ico': ICON_COLORS[t6ic[i]] } }, tpIc(t6ic[i], 17)), tpE("small", null, l), tpE("b", { className: t }, v)))),
        tpActions(d));
}
function HomeT7({ d }) {
    const fit = useTplFit(170, 480), ctl = useTplChart('candle'), c = d.cur;
    const m = tpMetrics(d), wins = d.wins, losses = d.losses, be = Math.max(0, d.nTrades - wins - losses), tot = d.nTrades || 1;
    React.useLayoutEffect(() => { fit.refit(); }); /* v5.17.53: ukuran grafik dihitung ulang setelah tata letak final */
    return tpE("div", { className: "tp tp6 tp7", ref: fit.root },
        tpE("i", { className: "t6-blob b1", "aria-hidden": "true" }), tpE("i", { className: "t6-blob b2", "aria-hidden": "true" }), tpE("i", { className: "t6-blob b3", "aria-hidden": "true" }),
        tpE("section", { className: "tp-card t7-top" },
            tpE("div", { className: "t5-top" }, tpE("div", { className: "t5-pl" }, tpE("span", { className: "t5-cap" }, "TOTAL P&L"), tpE("div", { className: "t5-bl" }, tpE("div", { className: "t5-big " + tpC(d.total) }, tpS(d.aTotal), moneyS(Math.abs(d.aTotal), c)), tpE("span", { className: "t5-tr " + tpC(d.total) }, tpIc(d.total >= 0 ? 'TrendingUp' : 'TrendingDown', 14, 2.4), d.trendTxt))),
                tpE("div", { className: "t5-ac" }, tpE("button", { type: "button", className: "t5-ai", onClick: d.onWallet, "aria-label": "Deposit dan Withdraw" }, tpIc('Wallet', 22)), tpE("div", null, tpE("small", null, "Akun aktif"), tpE("strong", null, d.acc.name)))),
            tpE("div", { className: "t7-st" }, [['Saldo', moneyS(d.aNow, c)], ['Awal', moneyS(d.startBal, c)], ['Hari aktif', String(d.activeDays)]].map(([l, v]) => tpE("div", { key: l }, tpE("small", null, l), tpE("b", null, v))))),
        tpE("section", { className: "tp-card t6-ch t7-ch" }, tpE("div", { className: "t6-fb", ref: fit.box }, tpE(HeroChart, { trades: d.cs, startBal: d.capBal || d.startBal, onOpen: d.onOpen, hh: fit.m.w ? Math.max(200, Math.round(500 * fit.m.h / fit.m.w)) : 360, ro: 1.05, fs: 1.45, floor: 5, ext: ctl, hideTools: true, persist: true, slim: true, sym: curSym(c) })), tpTools(ctl)),
        tpE("div", { className: "tp-card t6-m3" }, [[3, 'Scale'], [4, 'Target'], [5, 'Star']].map(([k, n]) => tpE("div", { key: m[k][0] }, tpE("small", null, tpE("span", { className: "t7-mi", style: { color: ICON_COLORS[n] } }, tpIc(n, 17)), k === 4 ? 'Pips' : m[k][0]), tpE("b", { className: m[k][2] }, m[k][1])))),
        tpE("div", { className: "t6-m2" },
            tpE("section", { className: "tp-card t7-bd" },
                tpE("span", { className: "t7-ti" }, tpIc('Activity', 14), "P&L BREAKDOWN", tpE("em", { className: "t7-bn" }, d.nTrades + " eksekusi")),
                tpE("div", { className: "t7-wr", role: "img", "aria-label": "Rasio Target " + d.winRate + " persen. Target " + wins + ", Batas Risiko " + losses + ", Impas " + be }, tpE("b", null, d.winRate + "%"), tpE("span", null, "rasio target")),
                tpE("div", { className: "t7-sb", "aria-hidden": "true" }, d.nTrades ? [['dn-w', wins], ['dn-l', losses], ['dn-b', be]].filter(x => x[1] > 0).map(x => tpE("i", { key: x[0], className: x[0], style: { flex: x[1] } })) : tpE("i", { className: "dn-e", style: { flex: 1 } })),
                tpE("ul", { className: "t7-lg" }, [['dn-w', 'Target', wins], ['dn-l', 'Batas Risiko', losses], ['dn-b', 'Impas', be]].map(([k, l, n]) => tpE("li", { key: l }, tpE("i", { className: k }), l, " ", tpE("b", null, n))))),
            tpE("div", { className: "t6-m2r" }, [[1, 'LineChart'], [2, 'FileText']].map(([k, n]) => tpE("div", { key: m[k][0], className: "tp-card" }, tpE("span", { className: "t6-mi", style: { '--ico': ICON_COLORS[n] } }, tpIc(n, 17)), tpE("small", null, m[k][0]), tpE("b", { className: m[k][2] }, m[k][1]))))),
        tpActions(d));
}
/* ===== T8: disiplin (v5.17.16). Satu layar: P&L + grafik, kartu Disiplin SOP (ringkasan Rapor DNA), Statistik, sesi berikutnya ===== */
const T8_TFS = [['H1', '1H'], ['SES', '1S'], ['D1', '1D'], ['W1', '1W'], ['M1', '1M'], ['Y1', '1Y']];
function t8Next(now) {
    const w = now + 7 * 36e5, m = Math.floor(((w % 864e5) + 864e5) % 864e5 / 6e4), day0 = w - (((w % 864e5) + 864e5) % 864e5);
    let best = null;
    SES_FIX.forEach(([name, st]) => { let at = day0 + st * 6e4; if (at <= w) at += 864e5; if (!best || at < best.at) best = { name, st, at }; });
    const mins = Math.max(0, Math.round((best.at - w) / 6e4)), h = Math.floor(mins / 60), mm = mins % 60;
    return { name: best.name, time: String(Math.floor(best.st / 60)).padStart(2, '0') + ':' + String(best.st % 60).padStart(2, '0'), left: (h ? h + ' j ' : '') + mm + ' m lagi' };
}
/* v5.17.48: bar info Disiplin. Kiri = sesi pasar bergulir (buka / mau tutup / mau buka). Kanan = teks berjalan: alarm berikutnya, hasil analisa, peringatan Riven. */
function T8Live({ trades, al, onOpen }) {
    const [now, setNow] = useState(Date.now()), [ix, setIx] = useState(0), [pv, setPv] = useState(-1), mq = useRef(null), tk = useRef(null);
    useEffect(() => { const i = setInterval(() => setNow(Date.now()), 10000); return () => clearInterval(i); }, []);
    const L = window.MKT ? MKT.all(now) : [];
    const op = L.filter(x => x.st.open).sort((a, b) => a.st.left - b.st.left).slice(0, 3);
    const nx = L.filter(x => !x.st.open).sort((a, b) => a.st.left - b.st.left);
    const rows = [];
    op.forEach(x => rows.push({ k: x.st.left <= 30 * 60000 ? 'cl' : 'op', n: x.s.n, tag: x.st.left <= 30 * 60000 ? 'Mau tutup' : 'Buka', sub: 'Tutup ' + MKT.dur(x.st.left) + ' lagi' }));
    nx.filter((x, i) => i === 0 || x.st.left <= 3 * 36e5).slice(0, 2).forEach(x => rows.push({ k: x.st.left <= 60 * 60000 ? 'sn' : 'cd', n: x.s.n, tag: x.st.left <= 60 * 60000 ? 'Mau buka' : 'Belum buka', sub: 'Buka ' + MKT.dur(x.st.left) + ' lagi' }));
    if (!op.length) rows.unshift({ k: 'cd', n: 'Pasar tutup', tag: '', sub: nx[0] ? 'Buka ' + MKT.dur(nx[0].st.left) + ' lagi' : '' });
    /* v5.18.5: libur pasar dunia disebut duluan, walau sebagian bursa negara tetap buka */
    const wib = new Date(now + 7 * 3600000), lh = window.LIBUR && wib.getUTCHours() >= 5 ? window.LIBUR.day(wib.toISOString().slice(0, 10)) : null;
    if (lh) rows.unshift({ k: 'cd', n: 'Libur ' + lh[0], tag: '', sub: lh[1] });
    const nr = rows.length;
    useEffect(() => { if (nr < 2) return; const m = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches; const i = setInterval(() => setIx(v => { setPv(v); return (v + 1) % nr; }), m ? 6000 : 3200); return () => clearInterval(i); }, [nr]);
    useEffect(() => { if (pv < 0) return; const t = setTimeout(() => setPv(-1), 700); return () => clearTimeout(t); }, [pv, ix]);
    const ci = ix % Math.max(nr, 1), cur = rows[ci], pr = pv >= 0 && pv !== ci && rows[pv] ? rows[pv] : null;
    /* teks berjalan */
    /* v5.17.53: tiap jenis info punya karakter sendiri: alarm = biru + jam, analisa = papan catatan, Riven = perisai; warna ikut keadaan (aman hijau, bahaya merah, menunggu kuning, kosong abu-abu) */
    const items = [];
    if (al && al.next) items.push({ t: 'b', i: 'AlAlarm', l: 'Alarm berikutnya', x: al.next.label + ' ' + al.next.at + ' · ' + al.next.dur + ' lagi' });
    else items.push({ t: 'n', i: 'AlAlarm', l: 'Alarm', x: 'tidak ada yang aktif' });
    try {
        const a = window.ANA && ANA.info ? ANA.info() : null, ZN = ANA.ZN || {};
        if (a) {
            const ago = a.c && a.c.t ? ' · ' + Math.max(0, Math.round((now - a.c.t) / 60000)) + ' menit lalu' : '';
            if (a.k === 'ok') items.push({ t: 'g', i: 'ClipboardCheck', l: 'Analisa', x: 'boleh entry ' + (a.c.code || '') + (ZN[a.c.zone] ? ' · ' + ZN[a.c.zone][0] : '') + ago });
            else if (a.k === 'bad') items.push({ t: 'r', i: 'T8ClipX', l: 'Analisa', x: (a.c.side ? 'sideways, tidak ada entry' : a.c.forb ? 'area ' + (ZN[a.c.zone] ? ZN[a.c.zone][0] : '') + ' terlarang, jangan entry' : 'tidak sesuai aturan, jangan entry') + ago });
            else if (a.k === 'pd') items.push({ t: 'y', i: 'ClipboardCheck', l: 'Analisa', x: (a.c.code || '') + ' menunggu upload posisi' });
            else items.push({ t: 'n', i: 'ClipboardCheck', l: 'Analisa', x: 'belum ada untuk jadwal ini' });
        }
    } catch (e) { }
    try {
        const rv = trades && trades.length && window.DNA ? DNA.rivenAt(DNA.sortedAll(trades), now) : null, hm = v => String(v || '').slice(11, 16);
        if (!rv) items.push({ t: 'g', i: 'T8ShieldOk', l: 'Riven', x: 'aman, tidak ada peringatan' });
        else if (rv.k === 'dobel') items.push({ t: 'r', i: 'T8ShieldAl', l: 'Riven', x: 'posisi ' + (rv.a.symbol || '') + ' sejak ' + hm(rv.a.date) + ' belum tertutup. Tutup dulu sebelum entry lagi' });
        else if (rv.k === 'jam') items.push({ t: 'r', i: 'T8ShieldAl', l: 'Riven 1 jam', x: 'posisi ' + (rv.a.symbol || '') + ' ditutup rugi ' + rv.gap + ' menit lalu. Entry di luar jam jadwal dihitung pelanggaran' });
        else items.push({ t: 'r', i: 'T8ShieldAl', l: 'Riven sesi ' + rv.ses, x: 'posisi ' + (rv.a.symbol || '') + ' ditutup rugi pukul ' + hm(rv.a.closeDate) + '. Entry di luar jam jadwal dihitung pelanggaran' });
    } catch (e) { }
    const sig = items.map(x => x.l + x.x).join('|');
    /* v5.17.53: tulisan kecil di bawah nama sesi selalu satu baris; font tetap 10px, mengecil hanya bila tidak muat (8px minimal) sampai muat selebar nama sesi */
    const subSig = (cur ? cur.sub : '') + '|' + ci;
    React.useLayoutEffect(() => {
        const el = mq.current && mq.current.parentNode && mq.current.parentNode.querySelector('.t8-ro.in .t8-r2'); if (!el) return;
        const box = el.parentNode.clientWidth; let fs = 10; el.style.fontSize = fs + 'px';
        while (el.scrollWidth > box && fs > 8) { fs -= .25; el.style.fontSize = fs + 'px'; }
    }, [subSig]);
    React.useLayoutEffect(() => {
        const tr = tk.current, a = tr && tr.firstChild; if (!a) return;
        const w = a.offsetWidth, box = mq.current ? mq.current.offsetWidth : 0, dur = Math.max(14, w / 45);
        tr.style.setProperty('--mq-w', w + 'px'); if (!tr.style.getPropertyValue('--mq-d') || Math.abs(parseFloat(tr.style.getPropertyValue('--mq-d')) - dur) / dur > .12) tr.style.setProperty('--mq-d', dur.toFixed(1) + 's');
        tr.setAttribute('data-run', w > box ? '1' : '0');
    }, [sig]);
    const grp = k => tpE("span", { className: "t8-mg", key: k, "aria-hidden": k ? "true" : undefined }, items.map((x, i) => tpE("span", { className: "t8-mi " + x.t, key: i }, tpE("span", { className: "t8-ic" }, tpIc(x.i, 18, 2.2)), tpE("b", null, x.l), tpE("span", { className: "t8-tx" }, x.x))));
    return tpE("div", { className: "t8-lv" },
        tpE("button", { type: "button", className: "t8-sr", "aria-label": "Buka Jam pasar", onClick: onOpen },
            tpE("div", { className: "t8-sz", "aria-hidden": "true" }, rows.map((r, i) => tpE("div", { key: i }, tpE("div", { className: "t8-r1" }, tpE("i"), tpE("b", null, r.n)), tpE("div", { className: "t8-r2" }, r.sub)))),
            pr ? tpE("div", { className: "t8-ro out " + pr.k, key: 'o' + pv + '-' + ci }, tpE("div", { className: "t8-r1 " + pr.k }, tpE("i"), tpE("b", null, pr.n)), tpE("div", { className: "t8-r2" }, pr.sub)) : null,
            cur ? tpE("div", { className: "t8-ro in " + cur.k, key: 'i' + ci }, tpE("div", { className: "t8-r1 " + cur.k }, tpE("i"), tpE("b", null, cur.n)), tpE("div", { className: "t8-r2" }, cur.sub)) : null),
        tpE("div", { className: "t8-mq", ref: mq }, tpE("div", { className: "t8-tk", ref: tk }, grp(''), grp('b'))));
}
function HomeT8({ d }) {
    /* v5.17.53: jarak atas dihitung SEBELUM ukuran grafik, supaya grafik tidak berubah tinggi sesaat setelah halaman dibuka */
    const topRef = useRef(null);
    const fit = useTplFit(100, 420, 'text', -17), ctl = useTplChart('candle'), c = d.cur;
    const [now, setNow] = useState(Date.now()), [lv, setLv] = useState(0);
    useEffect(() => { const i = setInterval(() => setNow(Date.now()), 30000); return () => clearInterval(i); }, []);
    /* layar pendek: grafik minimal 160 px. Bila tidak muat, kurangi bagian yang paling tidak penting: jejak jadi 2 baris, statistik jadi 1 baris, baris kebocoran */
    useEffect(() => { const f = () => setLv(0); window.addEventListener('resize', f); window.addEventListener('orientationchange', f); return () => { window.removeEventListener('resize', f); window.removeEventListener('orientationchange', f); }; }, []);
    React.useLayoutEffect(() => {
        const el = fit.root.current, bx = fit.box.current; if (!el || !bx || tpHidden()) return;
        const nav = document.querySelector('.bottom-nav'), bot = tpNavBot(nav);
        const top = el.getBoundingClientRect().top + window.scrollY, avail = window.innerHeight - top - bot;
        if (el.offsetHeight - bx.offsetHeight + 160 > avail && lv < 3) setLv(lv + 1);
    }, [lv, fit.m.w, fit.m.h, d.cs]);
    /* kalimat kebocoran: satu baris direntang rata kiri-kanan, dua baris atau lebih baris terakhir tetap rata kiri */
    React.useLayoutEffect(() => {
        const el = fit.root.current && fit.root.current.querySelector('.t8-fd p'); if (!el) return;
        /* v5.17.49: kalimat kebocoran selalu satu baris; font menyesuaikan panjang teks supaya penuh selebar baris (10px sampai 17px), sisa celah dirata kiri-kanan */
        const tw = () => { el.style.setProperty('text-align', 'left', 'important'); el.style.setProperty('text-align-last', 'left', 'important'); const r = document.createRange(); r.selectNodeContents(el); const w = r.getBoundingClientRect().width; el.style.removeProperty('text-align'); el.style.removeProperty('text-align-last'); return w; };
        let fs = 14; el.style.fontSize = fs + 'px'; /* v5.17.53: ukuran tetap 14px, hanya mengecil bila tidak muat satu baris */
        for (let k = 0; k < 3 && tw() > el.clientWidth; k++) { fs = Math.max(10.5, fs * el.clientWidth / tw()); el.style.fontSize = fs.toFixed(2) + 'px'; }
        while (tw() > el.clientWidth && fs > 10.5) { fs -= .1; el.style.fontSize = fs.toFixed(2) + 'px'; }
    });
    /* v5.17.53: hitung ulang ukuran grafik setelah semua penyesuaian tata letak, sebelum layar digambar (tidak ada lonjakan tinggi) */
    React.useLayoutEffect(() => { fit.refit(); });
    const al = window.useAlarmSummary ? window.useAlarmSummary() : null;
    const R = useMemo(() => d.cs.length ? DNA.calc(d.cs) : null, [d.cs]);
    const O = useMemo(() => R ? DNA.operator(R) : null, [R]);
    const m = tpMetrics(d), ord = [0, 1, 3, 2, 4, 5], line = ctl.kind !== 'candle';
    const COLS = 23, dots = O ? O.dots.slice(-COLS) : [], pad = dots.length ? COLS - dots.length : 0;
    const enough = O && O.N >= 10, top = O && O.types && O.types[0];
    const find = !O ? 'Belum ada posisi tertutup untuk dinilai.' : !enough ? `Data belum lengkap. Butuh ${10 - O.N} posisi lagi untuk peringkat.` : top ? null : 'Tidak ada pelanggaran. Pertahankan.';
    const cap2 = !O ? '' : !enough ? 'Peringkat muncul di 10 posisi' : O.nextRank ? `Ke ${O.nextRank.name}: ${O.needNext} posisi bersih lagi` : 'Peringkat tertinggi';
    return tpE("div", { className: "tp tp8" + (lv >= 1 ? " t8-s" : ""), ref: fit.root },
        tpE("section", { className: "t8-top", ref: topRef },
            tpE("div", { className: "t8-bg" }, tpE("div", { className: "t8-big " + tpC(d.total) }, tpS(d.total), moneyS(Math.abs(d.total), c)), tpE("button", { type: "button", className: "t8-sh", onClick: d.onShare, "aria-label": "Bagikan ke story" }, tpIc('Share2', 17))),
            tpE("div", { className: "t8-sub" }, tpE("b", { className: tpC(d.growthPct) }, tpIc(d.growthPct >= 0 ? 'TrendingUp' : 'TrendingDown', 14, 2.4), tpS(d.growthPct) + Math.abs(d.growthPct).toFixed(2) + '%'), tpE("span", null, "Saldo " + moneyS(d.acc.balance + d.total, c)), tpE("span", null, "Awal " + moneyS(d.startBal, c)), tpE("span", null, d.activeDays + " hari aktif")),
            tpE("div", { className: "t8-fb", ref: fit.box }, tpE(HeroChart, { trades: d.cs, startBal: d.capBal || d.startBal, onOpen: d.onOpen, hh: fit.m.w ? Math.max(150, Math.round(500 * fit.m.h / fit.m.w)) : 300, ro: 1.05, fs: 1.45, floor: 5, ext: ctl, hideTools: true, persist: true, slim: true, sym: curSym(c) })),
            tpE("div", { className: "chart-tools t8-tools" },
                tpE("div", { className: "ct-tf", role: "group", "aria-label": "Skala grafik" }, T8_TFS.map(([k, l]) => tpE("button", { key: k, type: "button", className: ctl.tf === k ? 'ct-chip on' : 'ct-chip', onClick: () => ctl.setTf(k) }, l))),
                tpE("button", { type: "button", className: `ct-pill ${line ? 'is-line' : 'is-candle'}`, role: "switch", "aria-checked": line, "aria-label": line ? "Beralih ke grafik kandel" : "Beralih ke grafik garis", onClick: () => ctl.setKind(line ? 'candle' : 'line') },
                    tpE("span", { className: "ct-thumb" }),
                    tpE("svg", { className: "ct-ic ic-candle", viewBox: "0 0 24 24", width: "20", height: "20", "aria-hidden": "true" }, tpE("path", { d: "M7 3v3M7 18v3", stroke: EJC("#ff6b81"), strokeWidth: "2", strokeLinecap: "round" }), tpE("rect", { x: 4.5, y: 6, width: 5, height: 12, rx: 1.2, fill: EJC("#ff6b81") }), tpE("path", { d: "M17 2v3M17 17v4", stroke: EJC("#34d399"), strokeWidth: "2", strokeLinecap: "round" }), tpE("rect", { x: 14.5, y: 5, width: 5, height: 12, rx: 1.2, fill: EJC("#34d399") })),
                    tpE("svg", { className: "ct-ic ic-line", viewBox: "0 0 24 24", width: "20", height: "20", "aria-hidden": "true" }, tpE("path", { d: "M3 16c2-4 3-5 5-3s3 3 5-1 3-6 5-3 2 3 3 2", fill: "none", stroke: "currentColor", strokeWidth: "2.2", strokeLinecap: "round", strokeLinejoin: "round" }))))),
        tpE("section", { className: "tp-card t8-dc" },
            tpE("button", { type: "button", className: "t8-ch", onClick: d.onDna }, tpE("b", null, "Disiplin SOP"), tpE("span", null, "Rapor DNA", tpIc('ChevronRight', 15, 2.4))),
            R ? tpE(React.Fragment, null,
                tpE("div", { className: "t8-dr" }, tpE("div", null, tpE("div", { className: "t8-pc" }, O.pc.toFixed(1), tpE("small", null, '%')), tpE("div", { className: "t8-pk" }, `posisi bersih, ${O.cleanN} dari ${O.N}`)),
                    tpE("div", { className: "t8-rk" }, enough && O.rank ? tpE("span", { className: "t8-chip", style: { '--rc': O.rank.col } }, tpE("i", null), O.rank.name) : null, tpE("span", { className: "t8-gr" }, `Grade ${R.grade} · ${Math.round(R.overall)}`))),
                tpE("div", { className: "t8-tr", role: "img", "aria-label": `Jejak ${dots.length} posisi terakhir` }, dots.map((x, i) => tpE("i", { key: i, className: (x.v ? 'r' : 'g') + (x.a ? ' d' : '') + (i === dots.length - 1 ? ' now' : '') })), Array.from({ length: pad }, (_, i) => tpE("i", { key: 'e' + i, className: 'e' }))),
                tpE("div", { className: "t8-tc" }, tpE("span", null, `${O.streakC} bersih berturut-turut`), tpE("span", null, cap2)),
                lv >= 3 ? null : tpE("div", { className: 't8-fd ' + (!enough ? 'mu' : top ? 'bad' : 'ok') }, tpIc(!enough || top ? 'Info' : 'TrendingUp', 16, 2), find ? tpE("p", null, find) : tpE("p", null, "Kebocoran terbesar: ", tpE("b", null, top.name), `, ${top.n} dari ${O.N} posisi.`))) : tpE("p", { className: "t8-em" }, find)),
        tpE("section", { className: "t8-st" },
            tpE("button", { type: "button", className: "t8-ch", onClick: d.onStats }, tpE("b", null, "Statistik"), tpE("span", null, "Lihat semua", tpIc('ChevronRight', 15, 2.4))),
            tpE("div", { className: "t8-g" }, ord.slice(0, lv >= 2 ? 3 : 6).map(i => tpE("div", { key: m[i][0] }, tpE("small", null, m[i][0]), tpE("b", { className: m[i][2] }, m[i][1])))),
            tpE(T8Live, { trades: d.acc && d.acc.trades, al, onOpen: d.onMkt })));
}
function HomeTemplate({ n, d }) { useEffect(() => { tplFontLoad(n); }, [n]); const L = [null, HomeT1, HomeT2, null, null, HomeT5, HomeT6, HomeT7, HomeT8]; return L[n] ? React.createElement(L[n], { d }) : null; }
