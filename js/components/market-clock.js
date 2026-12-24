/* Jam pasar (v5.17.46): sesi pasar dunia, jam buka dan tutup dalam WIB, hitung mundur langsung. Jam buka mengikuti jam kerja bursa lokal, musim panas/dingin otomatis.
   v5.18.5: "Sesi trading Anda" mengikuti libur pasar dunia; garis waktu dan "Pasar dunia" mengikuti libur bursa tiap negara. */
"use strict";
Object.assign(ICONS, { Globe: [["circle", { cx: 12, cy: 12, r: 10 }], ["path", { d: "M12 2a14.5 14.5 0 0 0 0 20 14.5 14.5 0 0 0 0-20" }], ["path", { d: "M2 12h20" }]] });
const DAYMS = 86400000;
const MKT = (() => {
    const WIB = 7 * 3600000, DAY = 86400000;
    const SES = [
        { id: 'wlg', n: 'Wellington', r: 'Selandia Baru', tz: 'Pacific/Auckland', o: 8, c: 17, sh: 'WLG' },
        { id: 'syd', n: 'Sydney', r: 'Australia', tz: 'Australia/Sydney', o: 7, c: 16, sh: 'SYD', big: 1 },
        { id: 'tok', n: 'Tokyo', r: 'Asia', tz: 'Asia/Tokyo', o: 9, c: 18, sh: 'TYO', big: 1 },
        { id: 'hkg', n: 'Hong Kong', r: 'Hong Kong', tz: 'Asia/Hong_Kong', o: 9, c: 18, sh: 'HKG' },
        { id: 'sha', n: 'Shanghai', r: 'China', tz: 'Asia/Shanghai', o: 9, c: 18, sh: 'SHA' },
        { id: 'sgp', n: 'Singapura', r: 'Asia', tz: 'Asia/Singapore', o: 9, c: 18, sh: 'SIN' },
        /* v5.18.5: Bursa Efek Indonesia, dua sesi dengan istirahat siang (Jumat istirahat lebih panjang) */
        { id: 'jkt', n: 'Jakarta', r: 'Indonesia', tz: 'Asia/Jakarta', sh: 'JKT', p: [[9, 0, 12, 0], [13, 30, 15, 50]], pf: [[9, 0, 11, 30], [14, 0, 15, 50]] },
        { id: 'fra', n: 'Frankfurt', r: 'Jerman', tz: 'Europe/Berlin', o: 8, c: 17, sh: 'FRA' },
        { id: 'lon', n: 'London', r: 'Inggris', tz: 'Europe/London', o: 8, c: 17, sh: 'LON', big: 1 },
        { id: 'ny', n: 'New York', r: 'Amerika Serikat', tz: 'America/New_York', o: 8, c: 17, sh: 'NYC', big: 1 }
    ];
    const fmts = {};
    const parts = (tz, ms) => {
        const f = fmts[tz] || (fmts[tz] = new Intl.DateTimeFormat('en-US', { timeZone: tz, hourCycle: 'h23', year: 'numeric', month: 'numeric', day: 'numeric', hour: 'numeric', minute: 'numeric', second: 'numeric', weekday: 'short' }));
        const o = {}; f.formatToParts(new Date(ms)).forEach(p => { o[p.type] = p.value; });
        return { y: +o.year, m: +o.month, d: +o.day, h: +o.hour, mi: +o.minute, s: +o.second, wd: o.weekday };
    };
    const offset = (tz, ms) => { const p = parts(tz, ms); return Date.UTC(p.y, p.m - 1, p.d, p.h, p.mi, p.s) - Math.floor(ms / 1000) * 1000; };
    const toUTC = (tz, y, m, d, hh) => { let g = Date.UTC(y, m - 1, d, hh); for (let i = 0; i < 3; i++) g = Date.UTC(y, m - 1, d, hh) - offset(tz, g); return g; };
    const isoOf = (y, m, d) => y + '-' + String(m).padStart(2, '0') + '-' + String(d).padStart(2, '0');
    /* libur bursa negara itu pada tanggal setempat hari ini (js/lib/holidays.js) */
    const hol = (s, now) => { const p = parts(s.tz, now), iso = isoOf(p.y, p.m, p.d), L = window.LIBUR; return { name: L ? L.bursa(s.id, iso) : '', half: L ? L.half(s.id, iso) : null }; };
    /* jendela buka (senin-jumat, di luar libur bursa) sekitar sekarang, urut waktu; tutup lebih awal memotong jam tutup */
    const windows = (s, now) => {
        const out = [], base = parts(s.tz, now);
        for (let k = -2; k <= 16; k++) {
            const dt = new Date(Date.UTC(base.y, base.m - 1, base.d + k)), y = dt.getUTCFullYear(), m = dt.getUTCMonth() + 1, d = dt.getUTCDate(), wd = dt.getUTCDay();
            if (wd === 0 || wd === 6) continue;
            const iso = isoOf(y, m, d), L = window.LIBUR, hf = L && L.half(s.id, iso);
            if (L && L.bursa(s.id, iso)) continue;
            const seg = (wd === 5 && s.pf) || s.p || [[s.o, 0, hf ? hf[0] : s.c, hf ? hf[1] : 0]];
            const at = (hh, mm) => toUTC(s.tz, y, m, d, hh) + mm * 60000, da = at(seg[0][0], seg[0][1]), last = seg[seg.length - 1], db = at(last[2], last[3]);
            seg.forEach(g => out.push({ a: at(g[0], g[1]), b: at(g[2], g[3]), da, db }));
        }
        return out;
    };
    /* da/db = jam buka dan tutup sehari penuh (untuk ditulis), pause = sedang istirahat siang */
    const status = (s, now) => {
        const W = windows(s, now), cur = W.find(w => now >= w.a && now < w.b), nxt = W.find(w => w.a > now);
        return cur ? { open: true, a: cur.a, b: cur.b, da: cur.da, db: cur.db, left: cur.b - now } : { open: false, a: nxt.a, b: nxt.b, da: nxt.da, db: nxt.db, left: nxt.a - now, pause: now > nxt.da && now < nxt.db };
    };
    const hm = ms => { const d = new Date(ms + WIB); return String(d.getUTCHours()).padStart(2, '0') + ':' + String(d.getUTCMinutes()).padStart(2, '0'); };
    const dur = ms => { const t = Math.max(0, Math.floor(ms / 60000)), d = Math.floor(t / 1440), hh = Math.floor(t % 1440 / 60), mm = t % 60; return d ? `${d} hari ${hh}j` : hh ? `${hh}j ${mm}m` : `${mm}m`; };
    const clock = now => { const d = new Date(now + WIB), p = n => String(n).padStart(2, '0'); return { hms: `${p(d.getUTCHours())}:${p(d.getUTCMinutes())}:${p(d.getUTCSeconds())}`, date: d.toLocaleDateString('id-ID', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' }), frac: (d.getUTCHours() * 3600 + d.getUTCMinutes() * 60 + d.getUTCSeconds()) / 86400, start: now - ((d.getUTCHours() * 3600 + d.getUTCMinutes() * 60 + d.getUTCSeconds()) * 1000 + d.getUTCMilliseconds()) }; };
    /* potongan bar untuk garis waktu 24 jam WIB hari ini */
    const bars = (s, now, start) => windows(s, now).map(w => ({ a: Math.max(w.a, start), b: Math.min(w.b, start + DAY) })).filter(w => w.b > w.a).map(w => ({ x: (w.a - start) / DAY, w: (w.b - w.a) / DAY }));
    const all = now => SES.map(s => ({ s, st: status(s, now), hl: hol(s, now) }));
    const summary = now => { const L = all(now); const op = L.filter(x => x.st.open); return { n: op.length, names: op.map(x => x.s.n) }; };
    return { SES, status, hol, hm, dur, clock, bars, all, summary };
})();
window.MKT = MKT;
function MarketPage({ onBack }) {
    const h = React.createElement;
    const [now, setNow] = useState(Date.now());
    useEffect(() => { const t = setInterval(() => setNow(Date.now()), 1000); const v = () => setNow(Date.now()); document.addEventListener('visibilitychange', v); return () => { clearInterval(t); document.removeEventListener('visibilitychange', v); }; }, []);
    const ck = MKT.clock(now), L = MKT.all(now), op = L.filter(x => x.st.open);
    const majors = op.filter(x => x.s.big).map(x => x.s.n);
    const isWeekend = op.length === 0;
    const nextOpen = L.filter(x => !x.st.open).sort((p, q) => p.st.left - q.st.left)[0];
    const nextClose = op.slice().sort((p, q) => p.st.left - q.st.left)[0];
    /* v5.17.66: tiga sesi yang dipakai (Asia, London, New York) dibaca dari alarm; pasar dunia lain hanya informasi */
    const mySes = (() => {
        try {
            const L = window.EJAlarm && window.EJAlarm.sched ? window.EJAlarm.sched() : null; if (!L || !L.length) return null;
            const f = v => String(Math.floor(v / 60)).padStart(2, '0') + ':' + String(v % 60).padStart(2, '0'), nm = Math.floor((((now + 7 * 3600000) % DAYMS) + DAYMS) % DAYMS / 60000), cs = window.sesOf ? window.sesOf(now) : '';
            /* v5.18.5: sesi berjalan dinilai dari tanggal mulainya (sama dengan alarm; New York yang lewat tengah malam milik hari sebelumnya); yang belum berjalan dari hari ini, atau besok bila jadwalnya besok */
            return L.map((x, i) => { const nx = L[(i + 1) % L.length], on = cs === x.name, tl = ((on ? nx.start : x.start) - nm + 1440) % 1440, at = k => window.LIBUR ? window.LIBUR.day(new Date(now + 7 * 3600000 + k * DAYMS).toISOString().slice(0, 10)) : null, own = on ? at(nm < x.start ? -1 : 0) : at(0), soon = !on && !own && nm >= x.start ? at(1) : null, lb = own || soon; return { id: x.id, name: x.name, n: x.slots.length, on, lb: lb ? lb[0] : '', when: soon ? 'besok' : 'hari ini', hr: f(x.start) + '\u2013' + f(nx.start), left: (tl || 1440) * 60000 }; });
        } catch (e) { return null; }
    })();
    const today = window.LIBUR ? window.LIBUR.day(new Date(now + 7 * 3600000).toISOString().slice(0, 10)) : null;
    /* sebelum 05.00 WIB masih ekor sesi New York malam sebelumnya */
    const gl = today && new Date(now + 7 * 3600000).getUTCHours() >= 5 ? today : null;
    const head = gl ? 'Libur pasar dunia' : isWeekend ? 'Pasar sedang tutup' : majors.length >= 2 ? 'Overlap ' + majors.join(' + ') : 'Pasar sedang buka';
    const sub = gl ? gl[0] + '. ' + gl[1] + (op.length ? ' Bursa yang tetap buka ada di bawah.' : '') : isWeekend ? (nextOpen ? nextOpen.s.n + ' buka ' + new Date(nextOpen.st.a + 7 * 3600000).toLocaleDateString('id-ID', { weekday: 'long', timeZone: 'UTC' }) + ' ' + MKT.hm(nextOpen.st.a) + ' WIB' : '') : op.length + ' dari ' + L.length + ' sesi buka' + (majors.length >= 2 ? ' \u00B7 biasanya paling ramai' : '');
    return h('section', { className: 'mk' },
        h(SubHead, { title: 'Jam pasar', sub: 'Sesi pasar dunia \u00B7 waktu WIB', tool: true, onBack }),
        h('div', { className: 'mk-clock' },
            h('div', { className: 'mk-t', 'aria-label': 'Jam sekarang ' + ck.hms + ' WIB' }, h('b', null, ck.hms), h('span', null, 'WIB')),
            h('div', { className: 'mk-dt' }, h('i', { className: 'mk-live' }), ck.date)),
        h('div', { className: 'mk-st' + (gl ? ' lb' : isWeekend ? ' off' : '') }, h('b', null, head), h('span', null, sub)),
        h('div', { className: 'mk-nx' },
            h('div', null, h('small', null, 'Buka berikutnya'), nextOpen ? h('b', null, nextOpen.s.n, h('em', null, MKT.dur(nextOpen.st.left))) : h('b', null, '\u2013')),
            h('div', null, h('small', null, 'Tutup berikutnya'), nextClose ? h('b', null, nextClose.s.n, h('em', null, MKT.dur(nextClose.st.left))) : h('b', null, '\u2013'))),
        mySes && h('div', { className: 'mk-sec' }, h('b', null, 'Sesi trading Anda'), h('span', null, 'jam mulai dari halaman Alarm')),
        mySes && h('ul', { className: 'mk-ls mk-my' }, mySes.map(x => h('li', { key: x.id, className: x.lb ? 'lb' : x.on ? 'on' : '' },
            h('i', { className: 'mk-dot' }),
            h('span', { className: 'mk-nm' }, x.name, x.lb ? h('small', { className: 'mk-lb' }, x.lb + ' \u00B7 alarm diam') : h('small', null, x.n + ' analisa')),
            h('span', { className: 'mk-hr' }, x.hr),
            h('span', { className: 'mk-pl' }, h('b', null, x.lb ? 'Libur' : x.on ? 'Berjalan' : 'Menunggu'), h('small', null, x.lb ? x.when : x.on ? 'selesai ' + MKT.dur(x.left) : 'mulai ' + MKT.dur(x.left)))))),
        h('div', { className: 'mk-sec' }, h('b', null, 'Garis waktu hari ini'), h('span', null, '00.00 \u2013 24.00 WIB')),
        h('div', { className: 'mk-tl', role: 'img', 'aria-label': 'Garis waktu 24 jam sesi pasar dunia' },
            h('div', { className: 'mk-ax' }, [0, 6, 12, 18, 24].map(v => h('span', { key: v, style: { left: v / 24 * 100 + '%' } }, String(v).padStart(2, '0')))),
            L.map(({ s, st, hl }) => h('div', { className: 'mk-tr' + (st.open ? ' on' : '') + (hl.name ? ' lb' : ''), key: s.id },
                h('em', null, s.sh),
                h('div', { className: 'mk-lane' }, hl.name ? h('span', { className: 'mk-off' }, 'Libur \u00B7 ' + hl.name) : null, MKT.bars(s.tz ? s : s, now, ck.start).map((b, i) => h('i', { key: i, style: { left: b.x * 100 + '%', width: b.w * 100 + '%' } })))),
            ),
            h('div', { className: 'mk-now', style: { left: 'calc(38px + (100% - 38px) * ' + ck.frac + ')' } }, h('span', null, ck.hms.slice(0, 5)))),
        h('div', { className: 'mk-sec' }, h('b', null, mySes ? 'Pasar dunia' : 'Semua sesi'), h('span', null, mySes ? 'hanya informasi \u00B7 buka \u2013 tutup WIB' : 'jam buka \u2013 tutup WIB')),
        h('ul', { className: 'mk-ls' }, L.map(({ s, st, hl }) => h('li', { key: s.id, className: (st.open ? 'on' : '') + (hl.name && !st.open ? ' lb' : '') },
            h('i', { className: 'mk-dot' }),
            h('span', { className: 'mk-nm' }, s.n, hl.name && !st.open ? h('small', { className: 'mk-lb' }, hl.name) : h('small', null, s.r + (st.pause ? ' \u00B7 istirahat siang' : hl.half ? ' \u00B7 tutup lebih awal' : ''))),
            h('span', { className: 'mk-hr' }, MKT.hm(st.da) + '\u2013' + MKT.hm(st.db)),
            h('span', { className: 'mk-pl' }, h('b', null, st.open ? 'Buka' : hl.name ? 'Libur' : 'Tutup'), h('small', null, (st.open ? 'tutup ' : 'buka ') + MKT.dur(st.left)))))),
        h('p', { className: 'mk-note' }, 'Sesi trading (Asia, London, New York) mengikuti jam alarm di halaman Alarm dan libur pasar dunia (Natal, Tahun Baru, Jumat Agung); di hari itu alarm sesi diam. Garis waktu dan Pasar dunia hanya informasi dan mengikuti libur bursa tiap negara (data sampai Desember 2027). Jakarta memakai jam Bursa Efek Indonesia, yang lain memakai jam sesi forex. Sabtu dan Minggu semua tutup.'));
}
window.MarketPage = MarketPage;
