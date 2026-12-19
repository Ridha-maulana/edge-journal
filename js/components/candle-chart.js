/* Grafik Performance: ganti Kandel / Garis (gaya TradingView) + skala H1 / Sesi / D1 */
"use strict";

/* Membentuk kandel ekuitas (P&L kumulatif) dari trade yang sudah urut waktu.
   H1   = satu kandel per jam masuk (trade tunggal = body penuh)
   Minggu = gabungan 5 kandel D1 (Senin-Jumat); Bulan = gabungan kandel minggu dalam satu bulan; Tahun (1Y) = gabungan kandel bulan dalam satu tahun.
   Sesi = gabungan kandel H1 dalam satu sesi (Asia, London, New York; jam asli kota, otomatis ikut musim)
   D1   = gabungan kandel sesi dalam satu hari trading (mulai 07:00 WIB)
   Penggabungan standar OHLC: open = awal, close = akhir, high/low = ekstrem seluruh langkah. */
const CANDLE_TFS = [['H1', '1H'], ['SES', '1S'], ['D1', '1D'], ['W1', '1W'], ['M1', '1M'], ['Y1', '1Y']];
const CANDLE_BULAN = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];
const CANDLE_SESI = ['Asia', 'London', 'New York'];
function candleDayLabel(day) { return `${day.slice(8, 10)} ${CANDLE_BULAN[Number(day.slice(5, 7)) - 1]}`; }
function buildCandles(trades, tf) {
    const out = [];
    let eq = 0, cur = null;
    let pq = 0; // pips kumulatif (paralel dengan P&L)
    trades.forEach(t => {
        const d = new Date(t.date);
        if (isNaN(d))
            return;
        const w = wib(d);
        const tday = wib(new Date(d.getTime() - 7 * 3600 * 1000)).day;
        const si = ({ Asia: 0, Sepi: 0, London: 1, 'New York': 2 })[sesOf(d.getTime())];
        const hh = String(w.hour).padStart(2, '0');
        let k, label, short;
        if (tf === 'H1') {
            k = `${w.day} ${hh}`;
            label = `${candleDayLabel(w.day)} ${hh}:00`;
            short = `${w.day.slice(8, 10)}/${w.day.slice(5, 7)} ${hh}`;
        }
        else if (tf === 'SES') {
            k = `${tday}|${si}`;
            label = `${candleDayLabel(tday)} · ${CANDLE_SESI[si]}`;
            short = `${tday.slice(8, 10)}/${tday.slice(5, 7)} ${['AS', 'LDN', 'NY'][si]}`;
        }
        else if (tf === 'W1') {
            const md = new Date(Date.UTC(Number(tday.slice(0, 4)), Number(tday.slice(5, 7)) - 1, Number(tday.slice(8, 10))));
            md.setUTCDate(md.getUTCDate() - ((md.getUTCDay() + 6) % 7));
            const fr = new Date(md.getTime() + 4 * 86400000);
            const iso = x => x.toISOString().slice(0, 10);
            k = iso(md);
            label = `Minggu ${candleDayLabel(iso(md))} \u2013 ${candleDayLabel(iso(fr))}`;
            short = candleDayLabel(iso(md));
        }
        else if (tf === 'M1') {
            k = w.day.slice(0, 7); /* bulan & tahun mengikuti tanggal kalender (sama dengan Advanced Statistics), bukan hari trading */
            label = `${CANDLE_BULAN[Number(w.day.slice(5, 7)) - 1]} ${w.day.slice(0, 4)}`;
            short = CANDLE_BULAN[Number(w.day.slice(5, 7)) - 1];
        }
        else if (tf === 'Y1') {
            k = w.day.slice(0, 4);
            label = `Tahun ${w.day.slice(0, 4)}`;
            short = w.day.slice(0, 4);
        }
        else {
            k = tday;
            label = candleDayLabel(tday);
            short = candleDayLabel(tday);
        }
        const before = eq, after = eq + (Number(t.pnl) || 0);
        const pb = pq, pa = pq + (typeof pipsOf === 'function' ? pipsOf(t) : 0);
        eq = after; pq = pa;
        if (cur && cur.k === k) {
            cur.c = after;
            cur.h = Math.max(cur.h, before, after);
            cur.l = Math.min(cur.l, before, after);
            cur.n++;
            cur.pc = pa;
            if (t.pct !== undefined) cur.pp = chainAdd(cur.pp || 0, t.pct);
            cur.ids.push(t.id);
        }
        else {
            cur = { k, label, short, o: before, c: after, h: Math.max(before, after), l: Math.min(before, after), n: 1, po: pb, pc: pa, pp: t.pct, ids: [t.id] };
            out.push(cur);
        }
    });
    return out;
}
function candleNum(v) {
    const a = Math.abs(v);
    /* v5.17.51: satuan Indonesia seragam dengan kartu: rb (ribu), jt (juta), M (miliar) */
    let s = a >= 1e9 ? (a / 1e9).toFixed(2) + 'M' : a >= 1e7 ? (a / 1e6).toFixed(1) + 'jt' : a >= 1e6 ? (a / 1e6).toFixed(2) + 'jt' : a >= 10000 ? (a / 1000).toFixed(1) + 'rb' : a >= 1000 ? (a / 1000).toFixed(2) + 'rb' : a >= 100 ? a.toFixed(0) : a.toFixed(2);
    s = s.replace('.', ',');
    return (v < 0 ? '-' : v > 0 ? '+' : '') + s;
}
const CANDLE_DEF = 120, CANDLE_MIN = 5, CANDLE_FLOOR = 8;
// tampilan awal: sebanyak kandel yang ada (maks 120); kurang dari 8 tetap selebar 8 slot, mulai dari kiri
function candleDef(n, fl) { return Math.max(fl || CANDLE_FLOOR, Math.min(CANDLE_DEF, n)); }
function CandleChart({ candles, tf, mode, resetKey, startBal, onOpen, hh, fixed, onSelect, upCol, ro, fs, floor, adapt, slim, sym }) {
    const UP = upCol || EJC("#34d399");
    const isL = mode === 'line'; // mode garis: tampilan, skala, dan informasi sama dengan kandel
    const svgRef = useRef(null);
    /* ukuran grafik mengikuti kotaknya: lebar layar besar tidak lagi membesarkan huruf tanpa batas, tinggi dibatasi tinggi layar */
    const [box, setBox] = useState(null);
    useEffect(() => {
        if (!adapt) return;
        const el = svgRef.current && svgRef.current.parentElement; if (!el) return;
        const calc = () => { if ((window.innerWidth || 0) <= 760) { setBox(null); return; } const cw = el.clientWidth; if (!cw) return; const z = parseFloat(getComputedStyle(document.body).zoom) || 1, ih = (window.innerHeight || 800) / z;
            const k = cw <= 500 ? cw / 500 : Math.min(1.3, 1 + (cw - 500) * 0.0006), hpx = Math.min(cw * 0.856, Math.max(200, ih * 0.58));
            const nb = { W: Math.round(cw / k), H: Math.round(hpx / k) }; setBox(o => o && o.W === nb.W && o.H === nb.H ? o : nb); };
        calc(); const ro2 = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(calc) : null; if (ro2) ro2.observe(el); window.addEventListener('resize', calc);
        return () => { if (ro2) ro2.disconnect(); window.removeEventListener('resize', calc); };
    }, [adapt]);
    const RO = ro || 1, FS = fs || 1, W = box ? box.W : 500, H = box ? box.H : (hh || 428), T = slim ? Math.round(34 * RO) : Math.round(68 * RO), B = Math.round(26 * (1 + (FS - 1) * .7)), L = 6, AX = Math.round(46 * (1 + (FS - 1) * .75));
    const plotW = W - L - AX;
    const n = candles.length;
    const def = fixed ? Math.max(floor || CANDLE_FLOOR, Math.min(500, n)) : candleDef(n, floor); // fixed: semua kandel periode tampil, tanpa zoom/geser
    const [count, setCount] = useState(def); // jumlah kandel yang tampak (zoom jari)
    const maxCount = Math.max(CANDLE_DEF, Math.min(500, n * 2));
    const def0 = Math.min(0, n - def); // jika kandel < 8: kandel pertama tetap di kiri
    const cnt = Math.max(CANDLE_MIN, Math.min(maxCount, count));
    const SW = plotW / cnt;
    const offMax = c => Math.max(0, n - 3); // boleh digeser sampai tinggal 3 kandel di sisi kanan
    const offMin = c => Math.min(-Math.max(3, c - 3), n - c); // dan ke ruang kosong di kanan (bebas seperti MT5)
    const clampOff = (v, c) => Math.max(offMin(c), Math.min(offMax(c), v));
    const [off, setOff] = useState(def0); // jumlah kandel digeser dari ujung kanan (terbaru)
    const [vy, setVy] = useState(0); // geser vertikal (satuan viewBox)
    const [vs, setVs] = useState(1); // skala vertikal (cubit dua jari vertikal)
    const [sel, setSel] = useState(null);
    const drag = useRef(null);
    const ptrs = useRef(new Map());
    const pinch = useRef(null);
    const lastTap = useRef({ t: 0, i: -1 });
    /* svgRef dipindah ke atas */
    const [fresh, setFresh] = useState(() => !window.__ejBoot); /* v5.13.1: saat buka pertama (di balik splash) grafik langsung utuh */ // animasi tumbuh hanya saat jenis/skala berganti
    // ganti skala / data / tekan ulang tombol skala: kembali ke tampilan awal (120 kandel, terbaru di kanan)
    useEffect(() => { setOff(def0); setVy(0); setVs(1); setSel(null); setCount(def); if (window.__ejBoot) { setFresh(false); return; } setFresh(true); const tm = setTimeout(() => setFresh(false), 900); return () => clearTimeout(tm); }, [tf, n, resetKey]);
    // dua jari = zoom: cegah halaman ikut bergulir / ter-zoom browser
    useEffect(() => {
        const el = svgRef.current;
        if (!el)
            return;
        const stop = e => { if (e.touches && e.touches.length >= 2 && e.cancelable)
            e.preventDefault(); };
        el.addEventListener('touchstart', stop, { passive: false });
        el.addEventListener('touchmove', stop, { passive: false });
        return () => { el.removeEventListener('touchstart', stop); el.removeEventListener('touchmove', stop); };
    }, [n]);
    const o = clampOff(off, cnt);
    const shown = candles.slice(Math.max(0, Math.floor(n - o - cnt) - 1), Math.max(0, Math.min(n, Math.ceil(n - o) + 1)));
    let lo = Infinity, hi = -Infinity;
    shown.forEach(c => { lo = Math.min(lo, isL ? c.c : c.l); hi = Math.max(hi, isL ? c.c : c.h); });
    if (!isFinite(lo)) { lo = 0; hi = 1; }
    if (hi - lo < 1e-6) { hi += 1; lo -= 1; }
    const pad = (hi - lo) * .08;
    lo -= pad; hi += pad;
    { // skala vertikal (di sekitar tengah) lalu geser vertikal bebas
        const mid = (lo + hi) / 2, half = (hi - lo) / 2 / vs, d = vy * (hi - lo) / vs / (H - T - B);
        lo = mid - half + d; hi = mid + half + d;
    }
    const y = v => T + (hi - v) / (hi - lo) * (H - T - B);
    // posisi x: kandel terbaru di kanan, bergeser halus saat digeser
    const x = i => L + plotW - SW / 2 - ((n - 1 - i) - o) * SW;
    const ix = sel != null && sel >= 0 && sel < n ? sel : Math.min(n - 1, Math.max(0, n - 1 - Math.floor(o)));
    const act = candles[ix];
    const pair = () => { const p = [...ptrs.current.values()]; return { dx: Math.abs(p[0].x - p[1].x), dy: Math.abs(p[0].y - p[1].y) }; };
    const down = e => {
        if (fixed) { const r0 = e.currentTarget.getBoundingClientRect(); drag.current = { x: e.clientX, y: e.clientY, off: 0, vy: 0, moved: false, w: r0.width }; return; }
        ptrs.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
        try {
            e.currentTarget.setPointerCapture(e.pointerId);
        }
        catch (_) { }
        const r = e.currentTarget.getBoundingClientRect();
        if (ptrs.current.size === 2) {
            const p = [...ptrs.current.values()];
            const px = ((p[0].x + p[1].x) / 2 - r.left) / r.width * W;
            // kandel (indeks pecahan) tepat di antara dua jari — dijaga tetap di bawah jari saat zoom
            const idx = (n - 1) - o - (L + plotW - SW / 2 - px) / SW;
            const q = pair();
            pinch.current = { dx0: q.dx, dy0: q.dy, c0: cnt, v0: vs, px, idx, w: r.width };
            drag.current = null;
            return;
        }
        if (ptrs.current.size === 1)
            drag.current = { x: e.clientX, y: e.clientY, off: o, vy: vy, moved: false, w: r.width };
    };
    const move = e => {
        if (fixed) { const d0 = drag.current; if (d0 && (Math.abs(e.clientX - d0.x) > 4 || Math.abs(e.clientY - d0.y) > 4)) d0.moved = true; return; }
        if (ptrs.current.has(e.pointerId))
            ptrs.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
        const pz = pinch.current;
        if (pz && ptrs.current.size >= 2) {
            const q = pair();
            let nc = pz.c0;
            if (pz.dx0 >= 30)
                nc = Math.max(CANDLE_MIN, Math.min(maxCount, pz.c0 * pz.dx0 / Math.max(8, q.dx)));
            if (pz.dy0 >= 40)
                setVs(Math.max(.25, Math.min(6, pz.v0 * Math.max(8, q.dy) / pz.dy0)));
            const sw2 = plotW / nc;
            // titik di antara dua jari tidak bergerak (bebas, bukan terkunci ke kandel terbaru)
            const no = (n - 1) - pz.idx - (L + plotW - sw2 / 2 - pz.px) / sw2;
            setCount(nc);
            setOff(clampOff(no, nc));
            return;
        }
        const d = drag.current;
        if (!d)
            return;
        const dx = e.clientX - d.x, dy = e.clientY - d.y;
        if (Math.abs(dx) > 4 || Math.abs(dy) > 4)
            d.moved = true;
        if (d.moved) {
            setOff(clampOff(d.off + dx / d.w * W / SW, cnt));
            setVy(Math.max(-H * .9, Math.min(H * .9, d.vy + dy / d.w * W)));
        }
    };
    const up = e => {
        ptrs.current.delete(e.pointerId);
        if (pinch.current) {
            if (ptrs.current.size < 2)
                pinch.current = null;
            drag.current = null; // sisa satu jari tidak dihitung sebagai ketukan / geser
            return;
        }
        const d = drag.current;
        drag.current = null;
        if (d && !d.moved) {
            const r = e.currentTarget.getBoundingClientRect();
            const px = (e.clientX - r.left) / r.width * W;
            let best = -1, bd = 1e9;
            shown.forEach(c => { const i = candles.indexOf(c); const dd = Math.abs(x(i) - px); if (dd < bd) {
                bd = dd;
                best = i;
            } });
            if (best >= 0 && bd < Math.max(SW, 9)) {
                setSel(best);
                if (onSelect && candles[best]) onSelect(candles[best], tf);
                // ketuk dua kali pada kandel yang sama: buka My Journal berisi posisi dalam kandel itu
                const now = Date.now(), lt = lastTap.current;
                if (lt.i === best && now - lt.t < 380 && onOpen && candles[best] && candles[best].ids) {
                    lastTap.current = { t: 0, i: -1 };
                    onOpen(candles[best], tf);
                }
                else
                    lastTap.current = { t: now, i: best };
            }
        }
    };
    const cancel = e => { ptrs.current.delete(e.pointerId); if (ptrs.current.size < 2)
        pinch.current = null; drag.current = null; };
    if (!n)
        return React.createElement("svg", { viewBox: `0 0 ${W} ${H}`, ref: svgRef, style: box ? { aspectRatio: `${W}/${H}` } : hh ? { aspectRatio: `500/${hh}` } : undefined, className: "combo-chart candle-chart" },
            React.createElement("text", { x: W / 2, y: H / 2, textAnchor: "middle", fontSize: "12", fill: EJC("#7d8bab") }, "Belum ada eksekusi pada periode ini"));
    const grid = [0, 1, 2, 3].map(i => lo + (hi - lo) * (i + .5) / 4);
    // label sumbu X: maksimal 5, jarak antar label sama rata (kandel sedikit: tiap kandel berlabel di bawahnya)
    const xl = (() => {
        const vis = []; shown.forEach(c => { const i = candles.indexOf(c), xi = x(i); if (xi > L + 2 && xi < W - AX - 2) vis.push({ c, xi }); });
        const hw = vis.reduce((m, v) => Math.max(m, String(v.c.short).length), 0) * 3.1 * FS;
        if (vis.length <= 5) return vis.map(v => ({ c: v.c, tx: Math.max(L + hw, Math.min(W - AX - hw, v.xi)) }));
        const out = [], used = {};
        for (let k = 0; k < 5; k++) {
            const tx = L + hw + k * (plotW - 2 * hw) / 4;
            let b = vis[0]; vis.forEach(v => { if (Math.abs(v.xi - tx) < Math.abs(b.xi - tx)) b = v; });
            if (!used[b.c.k]) { used[b.c.k] = 1; out.push({ c: b.c, tx }); }
        }
        return out;
    })();
    const col = c => c.c > c.o ? UP : c.c < c.o ? EJC("#ff6b81") : EJC("#9aa7c5");
    const bw = Math.max(1.4, SW * .62), wk = Math.max(.9, Math.min(1.6, bw * .55));
    return React.createElement("svg", { viewBox: `0 0 ${W} ${H}`, ref: svgRef, style: box ? { aspectRatio: `${W}/${H}` } : hh ? { aspectRatio: `500/${hh}` } : undefined, className: "combo-chart candle-chart" + (fixed ? " cc-fixed" : ""), onPointerDown: down, onPointerMove: move, onPointerUp: up, onPointerCancel: cancel },
        React.createElement("defs", null,
            React.createElement("clipPath", { id: "cdclip" },
                React.createElement("rect", { x: L, y: T - 4, width: plotW, height: H - T - B + 8 }))),
        grid.map((g, i) => React.createElement("g", { key: i },
            React.createElement("line", { x1: L, x2: W - AX, y1: y(g), y2: y(g), stroke: EJC("#2a3a60"), strokeWidth: "1", strokeDasharray: "3 6" }),
            React.createElement("text", { x: W - 2, y: y(g) + 3.5, textAnchor: "end", fontSize: String(10 * FS), fill: EJC("#7d8bab") }, candleNum(g)))),
        React.createElement("line", { x1: L, x2: W - AX, y1: H - B, y2: H - B, stroke: EJC("#33466f"), strokeWidth: "1" }),
        lo < 0 && hi > 0 && React.createElement("line", { x1: L, x2: W - AX, y1: y(0), y2: y(0), stroke: EJC("#4a5f91"), strokeWidth: "1", strokeDasharray: "2 3" }),
        isL && React.createElement("g", { clipPath: "url(#cdclip)" }, (() => {
            const P = shown.map(c => [x(candles.indexOf(c)), y(c.c)]);
            const lc = candles[n - 1].c >= 0 ? UP : EJC("#ff6b81");
            const base = H - B, cls = fresh ? "cd-in" : "";
            const d = P.length > 1 ? smoothPath(P) : `M${L},${P[0][1]} L${W - AX},${P[0][1]}`;
            return React.createElement(React.Fragment, null,
                React.createElement("defs", null,
                    React.createElement("linearGradient", { id: "cdg", x1: "0", x2: "0", y1: "0", y2: "1" },
                        React.createElement("stop", { offset: "0", stopColor: lc, stopOpacity: ".38" }),
                        React.createElement("stop", { offset: "1", stopColor: lc, stopOpacity: "0" }))),
                P.length > 1 && React.createElement("path", { d: `${d} L${P[P.length - 1][0]},${base} L${P[0][0]},${base} Z`, fill: "url(#cdg)", className: `cl-area ${cls}` }),
                React.createElement("path", { d: d, pathLength: "1", className: `cl-line ${cls}`, fill: "none", stroke: lc, strokeWidth: "2.8", strokeLinecap: "round", strokeLinejoin: "round" }),
                React.createElement("line", { x1: x(ix), x2: x(ix), y1: T - 4, y2: base, stroke: EJC("#ffffff"), strokeOpacity: ".28", strokeDasharray: "3 3" }),
                React.createElement("circle", { cx: x(ix), cy: y(act.c), r: "4.6", fill: lc, stroke: EJC("#0f172a"), strokeWidth: "2.2" }));
        })()),
        !isL && React.createElement("g", { clipPath: "url(#cdclip)" }, shown.map(c => {
            const i = candles.indexOf(c);
            const cx = x(i);
            const top = y(Math.max(c.o, c.c)), bot = y(Math.min(c.o, c.c));
            const k = col(c);
            return React.createElement("g", { key: c.k, className: fresh ? "cd cd-in" : "cd", style: { "--i": Math.max(0, shown.indexOf(c)) }, opacity: i === ix ? 1 : .92 },
                i === ix && React.createElement("rect", { x: cx - SW / 2, y: T - 4, width: SW, height: H - T - B + 8, fill: EJC("#ffffff"), opacity: ".06" }),
                React.createElement("line", { x1: cx, x2: cx, y1: y(c.h), y2: y(c.l), stroke: k, strokeWidth: wk, strokeLinecap: "round" }),
                React.createElement("rect", { x: cx - bw / 2, y: top, width: bw, height: Math.max(1.8, bot - top), rx: bw > 4 ? "1.2" : "0", fill: k }));
        })),
        xl.map(l => React.createElement("text", { key: l.c.k, x: l.tx, y: H - 8 * FS, textAnchor: "middle", fontSize: String(9.5 * FS), fill: EJC("#7d8bab") }, l.c.short)),
        React.createElement("g", { transform: RO !== 1 ? `scale(${RO})` : undefined },
        React.createElement("text", { x: L, y: 13, fontSize: slim ? "13" : "11.5", fontWeight: "700", fill: EJC("#eef2ff") },
            act.label,
            React.createElement("tspan", { fill: EJC("#7d8bab"), fontWeight: "500", dx: "6" },
                act.n,
                " eksekusi")),
        slim ? (() => { // v5.17.17: satu baris (tanggal + jumlah eksekusi di kiri, perubahan + persen di kanan)
            const dv = act.c - act.o, base = startBal || 1, pp = act.pp !== undefined ? act.pp : dv / base * 100, cc = dv > 0 ? UP : dv < 0 ? EJC("#ff6b81") : EJC("#9aa7c5");
            return React.createElement("text", { x: (W - 4) / RO, y: 13, textAnchor: "end", fontSize: "13", fontWeight: "700", fill: cc }, (dv < 0 ? '-' : dv > 0 ? '+' : '') + (sym || '') + candleNum(dv).replace(/^[+-]/, ''), " \u00b7 ", fmtPctS(pp));
        })() : (() => { // bentuk E: angka perubahan besar + % di sampingnya, lalu pips | O H L C
            const dv = act.c - act.o, dpips = (act.pc || 0) - (act.po || 0), base = startBal || 1;
            const cc = dv > 0 ? UP : dv < 0 ? EJC("#ff6b81") : EJC("#9aa7c5");
            const y0 = 27, hh = 11; // segitiga naik / turun (ikon)
            const tri = dv > 0 ? `M${L},${y0 + hh} L${L + 12},${y0 + hh} L${L + 6},${y0} Z` : dv < 0 ? `M${L},${y0} L${L + 12},${y0} L${L + 6},${y0 + hh} Z` : `M${L},${y0 + 6} L${L + 12},${y0 + 6}`;
            const vc = isL ? (act.c >= 0 ? UP : EJC("#ff6b81")) : col(act);
            return React.createElement("g", null,
                dv === 0 ? React.createElement("path", { d: tri, stroke: cc, strokeWidth: "2.4", strokeLinecap: "round" }) : React.createElement("path", { d: tri, fill: cc }),
                React.createElement("text", { x: L + 19, y: 39, fontSize: "21", fontWeight: "800", fill: cc },
                    candleNum(dv),
                    React.createElement("tspan", { fontSize: "13.5", fontWeight: "700", dx: "9" }, fmtPctS(act.pp !== undefined ? act.pp : dv / base * 100))),
                React.createElement("text", { x: L, y: 58, fontSize: "10.5", fontWeight: "700", fill: cc },
                    fmtPipsS(dpips),
                    React.createElement("tspan", { fill: EJC("#2b3a60"), fontWeight: "400", dx: "8" }, "|"),
                    isL ? [React.createElement("tspan", { key: "pl", fill: EJC("#7d8bab"), fontWeight: "500", dx: "8" }, "P&L "), React.createElement("tspan", { key: "pv", fill: vc, fontWeight: "600" }, candleNum(act.c))]
                        : [['O', act.o], ['H', act.h], ['L', act.l], ['C', act.c]].map(([l, v], j) => React.createElement("tspan", { key: l, fill: vc, fontWeight: "600", dx: j ? "9" : "8" },
                            React.createElement("tspan", { fill: EJC("#7d8bab"), fontWeight: "500" }, l + " "),
                            candleNum(v)))));
        })()),
        (Math.abs(o - def0) > 0.5 || Math.abs(vy) > 2 || Math.abs(vs - 1) > .02 || Math.abs(cnt - def) > 1) && React.createElement("text", { x: W - AX - 2, y: 13, textAnchor: "end", fontSize: "10", fill: EJC("#5f6f94") }, "tekan skala = reset"),
        Math.abs(cnt - def) > 1 && React.createElement("text", { x: W - AX - 2, y: 29, textAnchor: "end", fontSize: "10", fill: EJC("#5f6f94") }, Math.round(cnt) + " kandel"));
}

function candleSavedGet(k, d) { try {
    return localStorage.getItem(k) || d;
}
catch (_) {
    return d;
} }
function candleSavedSet(k, v) { try {
    localStorage.setItem(k, v);
}
catch (_) { } }
function HeroChart({ trades, line, startBal, onOpen, tfs, defTf, persist, hh, fixed, onSelect, ext, hideTools, upCol, ro, fs, floor, adapt, slim, sym }) {
    const [kind0, setKind0] = useState(() => candleSavedGet('ej3-chart-kind', 'line'));
    const keep = persist !== false;
    const tfList = tfs ? CANDLE_TFS.filter(([k]) => tfs.includes(k)) : CANDLE_TFS;
    const [tf0, setTf0] = useState(() => keep ? candleSavedGet('ej3-chart-tf', 'SES') : (defTf || tfList[0][0]));
    const kind = ext ? ext.kind : kind0, tf = ext ? ext.tf : tf0;
    const pick = (k) => { if (ext) ext.setKind(k); else setKind0(k); candleSavedSet('ej3-chart-kind', k); if (onSelect) onSelect(null, tf); };
    const [rk, setRk] = useState(0);
    const pickTf = (v) => { if (onSelect) onSelect(null, v); if (ext) ext.setTf(v); else setTf0(v); if (keep) candleSavedSet('ej3-chart-tf', v); setRk(r => r + 1); };
    const candles = useMemo(() => buildCandles(trades, tf), [trades, tf]);
    const isLine = kind !== 'candle';
    return React.createElement("div", { className: "hero-chart" },
        React.createElement("div", { className: "hc-body", key: kind + tf }, React.createElement(CandleChart, { upCol: upCol, ro: ro, fs: fs, floor: floor, slim: slim, sym: sym, candles: candles, tf: tf, mode: isLine ? 'line' : 'candle', resetKey: rk, startBal: startBal, onOpen: onOpen, hh: hh, fixed: fixed, adapt: adapt, onSelect: onSelect })),
        !hideTools && React.createElement("div", { className: "chart-tools" },
            React.createElement("div", { className: "ct-tf", role: "group", "aria-label": "Skala grafik" }, tfList.map(([k, l]) => React.createElement("button", { key: k, type: "button", className: tf === k ? 'ct-chip on' : 'ct-chip', onClick: () => pickTf(k) }, l))),
            React.createElement("button", { type: "button", className: `ct-pill ${isLine ? 'is-line' : 'is-candle'}`, role: "switch", "aria-checked": isLine, "aria-label": isLine ? "Beralih ke grafik kandel" : "Beralih ke grafik garis", onClick: () => pick(isLine ? 'candle' : 'line') },
                React.createElement("span", { className: "ct-thumb" }),
                React.createElement("svg", { className: "ct-ic ic-candle", viewBox: "0 0 24 24", width: "20", height: "20", "aria-hidden": "true" },
                    React.createElement("path", { d: "M7 3v3M7 18v3", stroke: EJC("#ff6b81"), strokeWidth: "2", strokeLinecap: "round" }),
                    React.createElement("rect", { x: 4.5, y: 6, width: 5, height: 12, rx: 1.2, fill: EJC("#ff6b81") }),
                    React.createElement("path", { d: "M17 2v3M17 17v4", stroke: EJC("#34d399"), strokeWidth: "2", strokeLinecap: "round" }),
                    React.createElement("rect", { x: 14.5, y: 5, width: 5, height: 12, rx: 1.2, fill: EJC("#34d399") })),
                React.createElement("svg", { className: "ct-ic ic-line", viewBox: "0 0 24 24", width: "20", height: "20", "aria-hidden": "true" },
                    React.createElement("path", { d: "M3 16c2-4 3-5 5-3s3 3 5-1 3-6 5-3 2 3 3 2", fill: "none", stroke: "currentColor", strokeWidth: "2.2", strokeLinecap: "round", strokeLinejoin: "round" })))));
}
