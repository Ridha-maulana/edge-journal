/* Tampilan kalender bersama (v5.17.46): angka hasil bulan besar di atas, kalender berbentuk kartu (warna = hasil hari itu), ringkasan Target / Batas Risiko / Impas di bawahnya tulisan biasa.
   Dipakai halaman Kalender dari header dan Statistik > Kalender. Ketuk tanggal yang punya posisi membuka jurnal hari itu. */
"use strict";
/* v5.18.5: popup tanggal tanpa posisi. Lembar geser yang sama dengan popup pertanyaan / menu Tools. */
function CalDayInfo({ iso, onClose }) {
    const h = React.createElement, A = window.ANA, LB = window.LIBUR;
    const d = new Date(iso + 'T12:00:00'), wd = d.getDay(), weekend = wd === 0 || wd === 6;
    const td = dateOnly(isoNow()), future = iso > td, info = LB.day(iso);
    const title = d.toLocaleDateString('id-ID', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
    const closed = weekend || !!info;
    /* hari pertama setelahnya yang bukan akhir pekan atau libur */
    const reopen = (() => { if (!closed) return ''; const x = new Date(d); for (let i = 0; i < 9; i++) { x.setDate(x.getDate() + 1); const k = x.getFullYear() + '-' + String(x.getMonth() + 1).padStart(2, '0') + '-' + String(x.getDate()).padStart(2, '0'); if (x.getDay() !== 0 && x.getDay() !== 6 && !LB.day(k)) return x.toLocaleDateString('id-ID', { weekday: 'long', day: 'numeric', month: 'long' }); } return ''; })();
    const sub = info ? 'Libur pasar dunia' : weekend ? 'Akhir pekan' : 'Tidak ada posisi';
    const banner = (tone, ic, t, s) => h('div', { className: 'di-bn ' + tone }, h('i', { 'aria-hidden': 'true' }, h(Icon, { name: ic, size: 20 })), h('div', null, h('b', null, t), h('p', null, s)));
    const top = info ? banner('y', 'Globe', info[0], info[1] + ' Alarm sesi diam' + (future || iso === td ? ' di hari ini.' : '.'))
        : weekend ? banner('b', 'Globe', wd === 6 ? 'Sabtu, pasar tutup' : 'Minggu, pasar tutup', 'Forex dan emas tidak diperdagangkan di akhir pekan.')
            : banner('', 'AlertCircle', future ? 'Belum terjadi' : iso === td ? 'Belum ada posisi hari ini' : 'Hari bursa, tanpa posisi', 'Pasar buka seperti biasa. Catatan analisa hari ini ada di bawah.');
    const DEC = { yes: 'Kamu pilih Ya, ambil', up: 'Menunggu upload screenshot MT5', no: 'Kamu pilih Tidak', del: 'Analisa dihapus', run: 'Posisi sebelumnya masih running, analisa dilewati', '': 'Tidak ada posisi ditambah' };
    const item = x => {
        if (x.r === 'run' && x.ok == null) return h('div', { className: 'di-an', key: x.h }, h('div', { className: 'di-ah' }, h('b', null, 'Analisa ' + x.h), h('span', null, 'Dilewati')), h('p', null, DEC.run + '.'));
        const zn = x.z && A.ZN[x.z] ? A.ZN[x.z][0] + ' ' + A.ZN[x.z][1] : '';
        const st = x.ok ? ['g', 'Boleh entry'] : x.side ? ['r', 'Sideways'] : x.forb ? ['r', 'Area terlarang'] : ['r', 'Belum memenuhi aturan'];
        const t = x.t ? new Date(x.t) : null, why = (x.no || []).map(id => ({ id, n: A.butirName(id) }));
        return h('div', { className: 'di-an', key: x.h },
            h('div', { className: 'di-ah' }, h('b', null, 'Analisa ' + x.h + (t ? ' \u00B7 ' + String(t.getHours()).padStart(2, '0') + ':' + String(t.getMinutes()).padStart(2, '0') : '')), h('span', { className: st[0] }, st[1])),
            zn ? h('p', null, 'Area ' + zn + (x.code ? ' \u00B7 ' + x.code : '')) : null,
            why.length ? h('ul', null, why.map(w => h('li', { key: w.id }, h('i', null, w.id), w.n))) : null,
            h('p', { className: 'di-dc' }, DEC[x.r || ''] || DEC['']));
    };
    const rows = A.dayLog(iso);
    const sesRow = s => {
        const nw = new Date(), soon = iso === td && !s.items.length && s.time > String(nw.getHours()).padStart(2, '0') + ':' + String(nw.getMinutes()).padStart(2, '0');
        const tag = closed ? ['y', 'Libur'] : s.items.length ? ['', s.items.length + ' analisa'] : ['', future ? 'Buka' : soon ? 'Belum mulai' : 'Tanpa analisa'];
        return h('div', { className: 'di-ses', key: s.id },
            h('div', { className: 'di-sh' }, h('div', null, h('b', null, s.name), h('small', null, 'Alarm ' + s.time)), h('span', { className: tag[0] }, tag[1])),
            s.items.map(item),
            !s.items.length && !closed && !future && !soon ? h('p', { className: 'di-ex' }, 'Belum ada catatan analisa di sesi ini.') : null);
    };
    const hasLog = rows.some(s => s.items.length);
    const body = h('div', { className: 'di-in' },
        top,
        reopen ? h('div', { className: 'di-re' }, h('span', null, 'Pasar buka lagi'), h('b', null, reopen)) : null,
        closed && !hasLog ? null : h(React.Fragment, null,
            h('h5', null, future ? 'Sesi trading Anda' : 'Kenapa tidak ada posisi'),
            rows.length ? rows.map(sesRow) : h('p', { className: 'di-ex' }, 'Akun ini tidak memakai analisa di sesi mana pun.')));
    return h(PickSheet, { title, sub, onClose, body, bar: [h('button', { type: 'button', key: 'ok', className: 'cd-save', onClick: onClose }, 'Tutup')] });
}
function CalView({ y, m, trades, account, onMonth, onSelectDate }) {
    const h = React.createElement;
    const [pick, setPick] = useState(null);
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
    /* persen bulan ini: hitungan baku aplikasi (berantai per posisi terhadap equity saat dibuka), sama dengan "Monthly (bulan ini)" di Statistik */
    const gain = account ? pctChain(account, trades.filter(t => String(dateOnly(t.date) || '').startsWith(mk))) : null;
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
        /* v5.18.5: kuning = libur pasar dunia, biru = Sabtu dan Minggu. Ada posisi = buka jurnal, tidak ada = popup info */
        const wd = new Date(y, m, d).getDay(), we = wd === 0 || wd === 6, lv = window.LIBUR && !we && window.LIBUR.day(iso) ? 'all' : '';
        const open = !!v || iso <= today || we || !!lv;
        const hint = lv ? ', libur pasar dunia' : we ? ', akhir pekan' : '';
        cells.push(h('button', { key: iso, type: 'button', className: 'cv-c ' + cls + (iso === today ? ' today' : '') + (v ? ' has' : '') + (lv ? ' lb-' + lv : '') + (we ? ' we' : '') + (open ? ' tap' : ''), disabled: !open, 'aria-label': `${d} ${monthName}` + hint + (v ? `, ${v.n} posisi, ${sg(v.pnl)}. Buka jurnal hari ini` : open ? '. Lihat info hari ini' : ''), onClick: () => v ? onSelectDate && onSelectDate(iso) : setPick(iso) },
            h('span', { className: 'cv-d' }, d),
            v ? h('b', { className: 'cv-p' }, pn(v.pnl)) : null,
            v ? h('small', { className: 'cv-n' }, v.n + ' posisi') : lv ? h('small', { className: 'cv-n cv-lbt' }, 'Libur') : null,
            lv && v ? h('i', { className: 'cv-hd', 'aria-hidden': 'true' }) : null));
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
            tot && gain !== null ? h('div', { className: 'cv-pct ' + (net > 0 ? 'positive' : net < 0 ? 'negative' : ''), 'aria-label': 'Persen bulan ini ' + fmtPctS(gain) }, fmtPctS(gain)) : null,
            h('div', { className: 'cv-sub' }, tot ? `${tot} posisi selesai \u00B7 ${rows.filter(r => r[2]).length} jenis hasil` : 'Belum ada posisi selesai di bulan ini'),
            tot ? h('div', { className: 'cv-bar', role: 'img', 'aria-label': `Target ${w}, Batas Risiko ${l}, Impas ${be}` }, rows.map(([k, , n]) => n ? h('i', { key: k, className: 'cv-' + k, style: { flexGrow: n } }) : null)) : null),
        h('div', { className: 'pe-card cv-card' },
            h('div', { className: 'cv-ch' }, h('b', null, 'Kalender aktivitas'), h('span', null, 'Hijau untung \u00B7 merah rugi')),
            h('div', { className: 'cv-week' }, ['Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab', 'Min'].map(x => h('span', { key: x }, x))),
            h('div', { className: 'cv-grid' }, cells)),
        h('div', { className: 'cv-hl' }, h('span', null, h('i', { className: 'all' }), 'Libur pasar dunia, alarm diam'), h('span', null, h('i', { className: 'wkd' }), 'Sabtu dan Minggu, pasar tutup'), h('span', null, h('i', { className: 'nop' }), 'Tidak ada posisi')),
        h('ul', { className: 'cv-lg' }, rows.map(([k, nm, n, p]) => h('li', { key: k },
            h('i', { className: 'cv-dot cv-' + k }),
            h('span', { className: 'cv-pc' }, tot ? Math.round(n / tot * 100) + '%' : '0%'),
            h('span', { className: 'cv-nm' }, nm, h('small', null, n + ' posisi')),
            h('em', { className: k === 'w' && n ? 'positive' : k === 'l' && n ? 'negative' : '' }, n ? sg(p) : '\u2013')))),
        h('p', { className: 'cv-note' }, 'Ketuk tanggal: ada posisi membuka jurnal, tanpa posisi menampilkan info hari itu.'),
        pick && h(CalDayInfo, { iso: pick, onClose: () => setPick(null) }));
}
