/* Tampilan kalender bersama (v5.17.46): angka hasil bulan besar di atas, kalender berbentuk kartu (warna = hasil hari itu), ringkasan Target / Batas Risiko / Impas di bawahnya tulisan biasa.
   Dipakai halaman Kalender dari header dan Statistik > Kalender. Ketuk tanggal yang punya posisi membuka jurnal hari itu. */
"use strict";
function CalView({ y, m, trades, onMonth, onSelectDate }) {
    const h = React.createElement;
    const pad = n => String(n).padStart(2, '0');
    const mk = `${y}-${pad(m + 1)}`;
    const days = new Date(y, m + 1, 0).getDate();
    const off = (new Date(y, m, 1).getDay() + 6) % 7;
    const info = {};
    let w = 0, l = 0, be = 0, pw = 0, pl = 0;
    trades.forEach(t => {
        const k = dateOnly(t.date); if (!k || !k.startsWith(mk)) return;
        const x = info[k] || (info[k] = { pnl: 0, n: 0 });
        x.n += 1;
        if (t.status === 'closed') {
            const p = Number(t.pnl) || 0; x.pnl += p;
            if (p > 0) { w++; pw += p; } else if (p < 0) { l++; pl += p; } else be++;
        }
    });
    const tot = w + l + be, net = pw + pl, td = new Date(), today = `${td.getFullYear()}-${pad(td.getMonth() + 1)}-${pad(td.getDate())}`;
    /* angka di tanggal diringkas supaya muat: 556rb, 1,1jt, 2,3M (miliar) */
    const pn = v => {
        const a = Math.abs(v), sg0 = v < 0 ? '-' : '+', f = (x, u) => sg0 + (x >= 100 ? String(Math.round(x)) : String(Math.round(x * 10) / 10).replace('.', ',')) + u;
        if (a >= 1e9) return f(a / 1e9, 'M');
        if (a >= 1e6) return f(a / 1e6, 'jt');
        if (a >= 1e3) return f(a / 1e3, 'rb');
        return sg0 + Math.round(a * 100) / 100;
    };
    const sgn = v => v > 0 ? '+' : v < 0 ? '\u2212' : '';
    const sg = v => sgn(v) + money(Math.abs(v));
    const monthName = new Date(y, m, 1).toLocaleDateString('id-ID', { month: 'long', year: 'numeric' });
    const monthShort = new Date(y, m, 1).toLocaleDateString('id-ID', { month: 'short', year: 'numeric' }).replace('.', '');
    const mm = /^(\D*)(.*)$/.exec(money(Math.abs(net))) || ['', '', money(Math.abs(net))];
    const cells = [];
    for (let i = 0; i < off; i++) cells.push(h('div', { className: 'cv-c empty', key: 'e' + i, 'aria-hidden': 'true' }));
    for (let d = 1; d <= days; d++) {
        const iso = `${mk}-${pad(d)}`, v = info[iso];
        const cls = v ? (v.pnl > 0 ? 'win' : v.pnl < 0 ? 'loss' : 'flat') : '';
        cells.push(h('button', { key: iso, type: 'button', className: 'cv-c ' + cls + (iso === today ? ' today' : '') + (v ? ' has' : ''), disabled: !v, 'aria-label': `${d} ${monthName}` + (v ? `, ${v.n} posisi, ${sg(v.pnl)}. Buka jurnal hari ini` : ''), onClick: () => v && onSelectDate && onSelectDate(iso) },
            h('span', { className: 'cv-d' }, d),
            v ? h('b', { className: 'cv-p' }, pn(v.pnl)) : null,
            v ? h('small', { className: 'cv-n' }, v.n + ' posisi') : null));
    }
    const rows = [['w', 'Target', w, pw], ['l', 'Batas Risiko', l, pl], ['b', 'Impas', be, 0]];
    return h('div', { className: 'cv' },
        h('div', { className: 'cv-top' },
            h('div', { className: 'cv-mn' },
                h('button', { type: 'button', 'aria-label': 'Bulan sebelumnya', onClick: () => { const d = new Date(y, m - 1, 1); onMonth(d.getFullYear(), d.getMonth()); } }, h(ChevronLeft, { size: 18 })),
                h('strong', null, monthShort),
                h('button', { type: 'button', 'aria-label': 'Bulan berikutnya', onClick: () => { const d = new Date(y, m + 1, 1); onMonth(d.getFullYear(), d.getMonth()); } }, h(ChevronRight, { size: 18 }))),
            h('div', { className: 'cv-big ' + (net > 0 ? 'positive' : net < 0 ? 'negative' : ''), 'aria-label': 'Hasil bulan ini ' + sg(net) },
                net ? h('b', null, sgn(net)) : null, mm[1] ? h('small', null, mm[1]) : null, h('b', null, mm[2])),
            h('div', { className: 'cv-sub' }, tot ? `${tot} posisi selesai \u00B7 ${rows.filter(r => r[2]).length} jenis hasil` : 'Belum ada posisi selesai di bulan ini'),
            tot ? h('div', { className: 'cv-bar', role: 'img', 'aria-label': `Target ${w}, Batas Risiko ${l}, Impas ${be}` }, rows.map(([k, , n]) => n ? h('i', { key: k, className: 'cv-' + k, style: { flexGrow: n } }) : null)) : null),
        h('div', { className: 'pe-card cv-card' },
            h('div', { className: 'cv-ch' }, h('b', null, 'Kalender aktivitas'), h('span', null, 'Hijau untung \u00B7 merah rugi')),
            h('div', { className: 'cv-week' }, ['Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab', 'Min'].map(x => h('span', { key: x }, x))),
            h('div', { className: 'cv-grid' }, cells)),
        h('ul', { className: 'cv-lg' }, rows.map(([k, nm, n, p]) => h('li', { key: k },
            h('i', { className: 'cv-dot cv-' + k }),
            h('span', { className: 'cv-pc' }, tot ? Math.round(n / tot * 100) + '%' : '0%'),
            h('span', { className: 'cv-nm' }, nm, h('small', null, n + ' posisi')),
            h('em', { className: k === 'w' && n ? 'positive' : k === 'l' && n ? 'negative' : '' }, n ? sg(p) : '\u2013')))),
        h('p', { className: 'cv-note' }, 'Ketuk tanggal yang punya posisi untuk membuka jurnal hari itu.'));
}
