/* Tampilan Analisa sebelum entry (v5.16.9, tanya-jawab v5.16.10, popup tetap v5.16.11): sheet analisa / hasil / tanya upload / sesi diambil / posisi masih running, dan halaman pengaturan di Tools. Banner dihapus (v5.16.11): pemicunya tombol Mulai analisa di layar alarm. Logika ada di js/lib/analisa.js */
"use strict";
Object.assign(ICONS, { Check: [["path", { d: "M20 6 9 17l-5-5" }]], AlertCircle: [["circle", { cx: 12, cy: 12, r: 10 }], ["path", { d: "M12 8v4" }], ["path", { d: "M12 16h.01" }]] });
(function () {
    const h = React.createElement, A = window.ANA, Ic = (n, s, st) => h(Icon, { name: n, size: s || 18, style: st });
    const pad = n => String(n).padStart(2, '0');
    const hhmm = t => { const d = new Date(t); return pad(d.getHours()) + ':' + pad(d.getMinutes()); };
    const openAdd = () => { A.setUi(null); try { window.dispatchEvent(new Event('ej-open-add')); } catch (e) { } };
    const Tick = () => h(Icon, { name: 'Check', size: 16, strokeWidth: 3 });

    function Frame({ title, sub, onClose, lock, fx = true, foot, rk, children }) {
        useBackLayer(true, lock ? () => { } : onClose);
        const sc = React.useRef(null);
        /* v5.17.13: tiap pertanyaan baru selalu dibuka dari paling atas */
        React.useLayoutEffect(() => { if (sc.current) sc.current.scrollTop = 0; }, [rk]);
        /* v5.17.37: semua popup analisa satu tinggi. Tombol aksi di akhir isi (an-cta) pindah ke bawah, tetap di dasar popup */
        if (!foot) { const ks = React.Children.toArray(children), ct = []; while (ks.length) { const k = ks[ks.length - 1]; if (k && k.props && /\ban-cta\b/.test(k.props.className || '')) ct.unshift(ks.pop()); else break; } if (ct.length) { foot = h('div', { className: 'an-fc' }, ct); children = ks; } }
        /* v5.17.44: tinggi sama dengan menu Tool (76dvh) dan bisa ditarik ke atas lewat garis atas atau judul, sama seperti PickSheet. Saat dikunci (lock) tarik ke bawah hanya mengecilkan, tidak menutup. */
        const shRef = React.useRef(null), dr = React.useRef(null), mode = React.useRef('mid'), suppress = React.useRef(0);
        const MID = '76dvh', FULL = 'calc(100dvh - var(--sat, env(safe-area-inset-top, 0px)) - 8px)';
        const hpx = (el, css) => { const o = el.style.height, tr = el.style.transition; el.style.transition = 'none'; el.style.height = css; const v = el.getBoundingClientRect().height; el.style.height = o; el.getBoundingClientRect(); el.style.transition = tr; return v; };
        const goMode = m => { const el = shRef.current; if (!el) return; mode.current = m; el.classList.remove('drag'); el.style.height = m === 'full' ? FULL : MID; };
        const dStart = e => {
            if (!fx) return; if (e.pointerType === 'mouse' && e.button > 0) return;
            const t = e.target; if (!t.closest || !t.closest('.an-gr,.an-hd') || t.closest('.an-x')) return;
            const el = shRef.current; if (!el || dr.current) return;
            const d = dr.current = { id: e.pointerId, y: e.clientY, h0: el.getBoundingClientRect().height, mid: hpx(el, MID), full: hpx(el, FULL), moved: false, v: 0, ly: e.clientY, lt: performance.now(), grab: !!t.closest('.an-gr') };
            const mv = ev => {
                if (ev.pointerId !== d.id) return; const dy = ev.clientY - d.y;
                if (!d.moved) { if (Math.abs(dy) < 8) return; d.moved = true; el.classList.add('drag'); }
                const now = performance.now(); if (now > d.lt) { d.v = (ev.clientY - d.ly) / (now - d.lt) * .5 + d.v * .5; d.ly = ev.clientY; d.lt = now; }
                el.style.height = Math.max(d.mid * .35, Math.min(d.full, d.h0 - dy)) + 'px'; if (ev.cancelable) ev.preventDefault();
            };
            const up = ev => {
                if (ev.pointerId !== d.id) return;
                document.removeEventListener('pointermove', mv); document.removeEventListener('pointerup', up); document.removeEventListener('pointercancel', up); dr.current = null;
                if (!d.moved) { if (d.grab && ev.type === 'pointerup') goMode(mode.current === 'full' ? 'mid' : 'full'); return; }
                suppress.current = performance.now(); const hh = el.getBoundingClientRect().height;
                if (ev.type === 'pointercancel') return goMode(mode.current);
                if (d.v < -.45) return goMode('full');
                if (d.v > .45) { if (!lock && (mode.current === 'mid' || hh < d.mid * .8)) return onClose(); return goMode('mid'); }
                if (hh > (d.mid + d.full) / 2) goMode('full'); else if (hh > d.mid * .72) goMode('mid'); else if (!lock) onClose(); else goMode('mid');
            };
            document.addEventListener('pointermove', mv, { passive: false }); document.addEventListener('pointerup', up); document.addEventListener('pointercancel', up);
        };
        return h('div', { className: 'an-bd', onClick: e => { if (!lock && e.target === e.currentTarget) onClose(); } },
            h('div', { ref: shRef, className: 'an-sh' + (fx ? ' fx' : ''), role: 'dialog', 'aria-label': title, onPointerDown: dStart, onClickCapture: e => { if (performance.now() - suppress.current < 350) { e.stopPropagation(); e.preventDefault(); } } },
                h('div', { className: 'an-gr', role: 'button', tabIndex: 0, 'aria-label': 'Tarik untuk memperbesar atau memperkecil', onKeyDown: e => { if (e.key === 'Enter') goMode(mode.current === 'full' ? 'mid' : 'full'); } }),
                h('div', { className: 'an-hd' }, h('div', null, h('h3', null, title), sub ? h('small', null, sub) : null),
                    lock ? null : h('button', { type: 'button', className: 'an-x', 'aria-label': 'Tutup', onClick: onClose }, Ic('X', 20))),
                h('div', { className: 'an-sc', ref: sc }, children),
                foot ? h('div', { className: 'an-ft' }, foot) : null));
    }
    const ORD = ['', 'pertama', 'kedua', 'ketiga', 'keempat', 'kelima', 'keenam', 'ketujuh'], ordOf = n => ORD[n] || 'ke-' + n;
    const slotChip = sl => h('span', { className: 'an-slot' }, Ic('AlAlarm', 14), h('span', null, 'Alarm ', h('b', null, sl.time), ' · Sesi ', sl.name, ' · ', h('b', null, 'Analisa ' + sl.h), sl.test ? h('em', { className: 'an-tst' }, 'MODE UJI') : null));
    const sm = rows => h('div', { className: 'an-sm' }, rows.map((r, i) => h('div', { key: i }, h('span', null, r[0]), h('b', null, r[1]))));
    const op = (on, am, t, d, fn) => h('button', { type: 'button', className: 'an-op' + (on ? ' on' : '') + (am ? ' am' : ''), onClick: fn, 'aria-pressed': on }, h('span', { className: 'an-r' }, on ? h(Icon, { name: 'Check', size: 12, strokeWidth: 3 }) : null), h('span', null, h('b', null, t), h('small', null, d)));

    /* v5.17.4: ringkasan jawaban per pertanyaan berbutir */
    const cnt = (k, ck) => A.CK[k].filter(x => ck && ck[x[0]]).length;
    const ansVal = (x, d, zt) => {
        if (x === 'zone') return zt;
        const ck = d.ck || {};
        if (x === 'tr') { const v = A.trendOf(ck).v; return v === 'trend' ? 'Tren' + (d.dir === 'up' ? ' naik' : d.dir === 'down' ? ' turun' : '') : v === 'side' ? 'Sideways' : 'Belum dipilih'; }
        return cnt(x, ck) + ' dari ' + A.CK[x].length;
    };
    const ckRow = (it, on, fn) => h('button', { type: 'button', key: it[0], className: 'an-it' + (on ? ' on' : ''), role: 'checkbox', 'aria-checked': !!on, onClick: fn },
        h('span', { className: 'an-bx' }, on ? h(Icon, { name: 'Check', size: 14, strokeWidth: 3 }) : null),
        h('span', { className: 'an-tx' }, h('b', null, h('i', null, it[0]), it[1]), h('small', null, it[2]), exImg(it[0].toLowerCase(), 'Contoh ' + it[0] + ': ' + it[1], 'an-im')));
    const stLine = (k, d) => {
        const ck = d.ck || {};
        if (k === 'tr') { const tv = A.trendOf(ck); return h('div', { className: 'an-st ' + (tv.v === 'side' ? 'r' : tv.v === 'trend' && d.dir ? 'g' : '') }, h('i', null), h('b', null, tv.v === 'side' ? 'Market sedang sideways' : tv.v === 'trend' ? (d.dir ? 'Market sedang tren ' + (d.dir === 'up' ? 'naik' : 'turun') : 'Pilih arah tren dulu') : 'Pilih poin 1 atau poin 2'), tv.v === 'side' ? h('small', null, 'pertanyaan 3 dan 4 dilewati') : null); }
        const n = cnt(k, ck), all = A.CK[k].length;
        return h('div', { className: 'an-st ' + (n === all ? 'g' : '') }, h('i', null), h('b', null, n + ' dari ' + all + ' butir'), h('small', null, n === all ? 'semua terpenuhi' : 'terpenuhi'));
    };
    /* v5.17.5: gambar contoh candlestick untuk tiap butir ceklis, dan peta area Fibo di atas pertanyaan 3 */
    const EXM = { 'cnd-01': ['Buy, belum lewat setengah SL', 'Sell, belum lewat setengah SL', 'Jangan: sudah lewat setengah SL'], 'cnd-02': ['Buy: bodi naik', 'Sell: bodi turun', 'Jangan: berlawanan arah'], 'cnd-03': ['Benar: Buy', 'Benar: Sell', 'Jangan: ekor panjang'] };
    /* v5.17.44: gambar contoh pertanyaan 1 dan 2 dari dokumen "4 Pertanyaan Lengkap & Contoh Gambar" (pdf-*.jpg). Poin sideways menggabungkan semua contoh sideways dalam satu baris geser. */
    const EXF = {
        'sr-01': [['pdf-1a.jpg', 'Resistance M30, tren naik'], ['pdf-1c.jpg', 'Resistance M30, tren turun']],
        'sr-02': [['pdf-1b.jpg', 'Support M30, tren turun'], ['pdf-1d.jpg', 'Support M30, tren naik']],
        'trn-01': [['pdf-1a.jpg', 'Resistance M30, tren naik'], ['pdf-1c.jpg', 'Resistance M30, tren turun'], ['pdf-1b.jpg', 'Support M30, tren turun'], ['pdf-1d.jpg', 'Support M30, tren naik']],
        'sdw-01': [['pdf-3.jpg', 'Sideways dan overlap'], ['sdw-01a.svg', 'Dua garis sejajar'], ['sdw-01b.svg', 'Dalam kotak'], ['sdw-01c.svg', 'Rapat setelah naik'], ['sdw-02a.svg', 'Tembus tipis atas'], ['sdw-02b.svg', 'Tembus tipis bawah'], ['sdw-02c.svg', 'Tutup di luar, langsung balik'], ['sdw-03a.svg', 'Menyilang level tengah'], ['sdw-03b.svg', 'Bolak-balik dalam kotak'], ['sdw-03c.svg', 'Goyang setelah turun']]
    };
    const exImg = (name, alt, cls) => EXF[name]
        ? h('div', { className: 'an-ss', role: 'group', 'aria-label': alt + ', ' + EXF[name].length + ' contoh' }, EXF[name].map((f, k) => h('figure', { key: k, className: 'an-sf' + (f[0].slice(-4) === '.jpg' ? ' pj' : '') }, h('img', { className: 'an-sm', src: 'assets/ana/' + f[0], alt: alt + ', contoh ' + (k + 1) + ': ' + f[1], width: 340, height: f[0].slice(-4) === '.jpg' ? 191 : 230, loading: 'lazy' }), h('figcaption', null, (k + 1) + '/' + EXF[name].length + ' · ' + f[1]))))
        : EXM[name]
        ? h('div', { className: 'an-ss', role: 'group', 'aria-label': alt + ', ' + EXM[name].length + ' contoh dari MT5' }, EXM[name].map((cp, k) => h('figure', { key: k, className: 'an-sf' }, h('img', { className: 'an-sm', src: 'assets/ana/' + name + 'abc'.charAt(k) + '.svg', alt: alt + ', contoh ' + (k + 1) + ': ' + cp, width: 340, height: 230, loading: 'lazy' }), h('figcaption', null, (k + 1) + '/' + EXM[name].length + ' · ' + cp))))
        : h('img', { className: cls, src: 'assets/ana/' + name + '.svg', alt, width: 340, height: 200, loading: 'lazy' });
    const dirTxt = d => (d && d.dir && !A.isForb(d.zone)) ? ' · Tren ' + (d.dir === 'up' ? 'naik' : 'turun') : '';
    const candle = col => h('svg', { className: 'an-cn ' + col, viewBox: '0 0 24 44', width: 24, height: 44, 'aria-hidden': true }, h('line', { x1: 12, y1: 2, x2: 12, y2: 42, strokeWidth: 2 }), h('rect', { x: 4, y: 9, width: 16, height: 26, rx: 2 }));
    const dirBtn = (d, v, label, icon, fn) => h('button', { type: 'button', className: 'an-dr ' + v + (d.dir === v ? ' on' : ''), role: 'checkbox', 'aria-checked': d.dir === v, onClick: fn },
        h('span', { className: 'an-bx' }, d.dir === v ? h(Icon, { name: 'Check', size: 14, strokeWidth: 3 }) : null), h('b', null, label), Ic(icon, 20));
    const REAS = { follow: 'ikut arah tren', lanjut: 'ikut arah tren', retest: 'sedang koreksi, jadi warnanya kebalikan tren' };
    const cdColorRow = (d) => {
        const col = A.needColor(d.zone, d.dir), on = (d.ck || {})['CND-02'];
        const tr = d.dir === 'up' ? 'naik' : 'turun', up = col.toUpperCase();
        return h('button', { type: 'button', key: 'CND-02', className: 'an-it an-co ' + col + (on ? ' on' : ''), role: 'checkbox', 'aria-checked': !!on, onClick: () => A.tick('CND-02') },
            h('span', { className: 'an-bx' }, on ? h(Icon, { name: 'Check', size: 14, strokeWidth: 3 }) : null),
            h('span', { className: 'an-tx' }, h('b', null, h('i', null, 'CND-02'), 'Apakah candle H1 sekarang ' + up + ', bodi penuh?'),
                h('small', null, 'Tren ' + tr + ', area ' + A.ZN[d.zone][0] + ': ' + REAS[d.zone] + ', butuh candle ' + col + '. Centang bila YA, kosongkan bila TIDAK.'),
                h('span', { className: 'an-cr' }, candle(col), h('span', null, h('b', null, 'Candle ' + col), h('small', null, 'bodi satu warna, tanpa ekor panjang')))));
    };
    const exZone = () => h('figure', { className: 'an-ex' }, exImg('zona', 'Peta area Fibonacci: Zona Jenuh dan Pembalikan terlarang, Lanjutan, Retest dan Follow Trend valid'), h('figcaption', null, h('b', null, 'Peta area Fibo'), 'Contoh Sell, GOLD H1: 0.0 di High, 100.0 di Low. Untuk Buy dibalik'));
    /* v5.17.44: poin 3 pertanyaan 2 (arah tren, muncul bila poin 1 dicentang) dan kartu info Fibonacci di pertanyaan 3 */
    const arahBlock = d => h('div', { className: 'an-dq' }, h('p', { className: 'an-gt' }, 'Poin 3 · Arah tren'), h('h4', { className: 'an-q2' }, 'Apakah tren naik atau turun?'),
        h('p', { className: 'an-hn' }, 'Tren naik: resistance selalu ditembus dan harga lanjut naik. Tren turun: support selalu ditembus dan harga lanjut turun.'),
        h('div', { className: 'an-drs' }, dirBtn(d, 'up', 'Tren naik', 'TrendingUp', () => A.pickDir('up')), dirBtn(d, 'down', 'Tren turun', 'TrendingDown', () => A.pickDir('down'))),
        h('figure', { className: 'an-ex' }, h('img', { src: 'assets/ana/pdf-2.jpg', alt: 'Tren naik: tembus resistance. Tren turun: tembus support.', width: 720, height: 405, loading: 'lazy' }), h('figcaption', null, 'Tren naik ditandai penembusan resistance beruntun (HH/HL). Tren turun ditandai penembusan support beruntun.')));
    const kartuFibo = d => !d.dir ? null : h('div', { className: 'an-fk ' + d.dir }, h('p', { className: 'an-gt' }, 'Kartu info · Tren ' + (d.dir === 'up' ? 'naik' : 'turun')),
        h('p', { className: 'an-hn' }, d.dir === 'up' ? 'Tarik garis Fibonacci dari angka 0% di Support menuju arah atas (Resistance).' : 'Tarik garis Fibonacci dari angka 0% di Resistance menuju arah bawah (Support).'),
        h('figure', { className: 'an-ex' }, h('img', { src: 'assets/ana/' + (d.dir === 'up' ? 'fibo-naik' : 'fibo-turun') + '.svg', alt: d.dir === 'up' ? 'Contoh tren naik: Fibonacci 0% di Support ke 100% di Resistance' : 'Contoh tren turun: Fibonacci 0% di Resistance ke 100% di Support', width: 640, height: 360, loading: 'lazy' })));
    function Sheet({ ui }) {
        const close = () => A.close();
        const v = ui.v, sl = ui.sl;
        if (v === 'ana') {
            const d = A.draft() || {}, st = A.step(), k = A.QK[Math.min(st, A.QK.length - 1)], q = A.qs(k), lock = !A.cfg().test;
            const bk = st > 0 && h('button', { type: 'button', className: 'an-bk', onClick: A.back }, 'Ubah jawaban sebelumnya');
            return h(Frame, { title: 'Analisa sebelum entry', sub: 'Jawab satu per satu. Jujur pada chart.', onClose: close, lock, fx: true, rk: st,
                foot: k === 'zone' ? h(React.Fragment, null, A.zoneReady() ? null : h('div', { className: 'an-st' }, h('i', null), h('b', null, 'Pilih area dulu')), h('button', { type: 'button', className: 'an-cta an-lj ' + (A.zoneReady() ? 'on' : 'off'), disabled: !A.zoneReady(), onClick: A.submitZone }, A.isForb(d.zs) ? 'Lihat kode' : 'Lanjut'), bk)
                    : k === 'tr' ? h(React.Fragment, null, stLine('tr', d), h('button', { type: 'button', className: 'an-cta an-lj ' + (A.trReady() ? 'on' : 'off'), disabled: !A.trReady(), onClick: () => A.submitCk('tr') }, A.trendOf(d.ck).v === 'side' ? 'Lihat hasil' : 'Lanjut'), bk)
                    : A.CK[k] ? h(React.Fragment, null, stLine(k, d), h('button', { type: 'button', className: 'an-cta on an-lj', onClick: () => A.submitCk(k) }, 'Lanjut'), bk) : h(React.Fragment, null, h('div', { className: 'an-yn' }, h('button', { type: 'button', onClick: () => A.answer(k, false) }, 'Tidak'), h('button', { type: 'button', className: 'y', onClick: () => A.answer(k, true) }, 'Ya')), bk) },
                slotChip(sl),
                h('div', { className: 'an-seg' }, A.QK.map((x, i) => h('i', { key: x, className: i < st ? 'd' : i === st ? 'n' : '' }))),
                k === 'zone' ? exZone() : null,
                st > 0 && h('div', { className: 'an-dn' }, A.QK.slice(0, st).map(x => { const bad = x === 'zone' ? A.isForb(d.zone) : d[x] === false; return h('div', { key: x, className: bad ? 'x' : '' }, h('span', { className: 'an-c2' }, bad ? Ic('X', 13, { strokeWidth: 3 }) : h(Icon, { name: 'Check', size: 13, strokeWidth: 3 })), h('span', null, A.QL[x]), h('b', null, ansVal(x, d, x === 'zone' ? A.ZN[d.zone][0] + dirTxt(d) : ''))); })),
                h('p', { className: 'an-cap' }, 'Pertanyaan ' + (st + 1) + ' dari ' + A.QK.length),
                h('h4', { className: 'an-q2' }, q.t), q.s ? h('p', { className: 'an-hn' }, q.s) : null,
                k === 'zone' ? null : (k === 'tr'
                    ? h(React.Fragment, null,
                        h('div', { className: 'an-cl' }, A.CK.trn.concat(A.CK.sdw).map(it => ckRow(it, (d.ck || {})[it[0]], () => A.tick(it[0])))),
                        (d.ck || {})['TRN-01'] ? arahBlock(d) : null)
                    : h(React.Fragment, null, h('div', { className: 'an-cl' }, A.CK[k].map(it => (k === 'cd' && it[0] === 'CND-02' && d.dir && !A.isForb(d.zone)) ? cdColorRow(d) : ckRow(it, (d.ck || {})[it[0]], () => A.tick(it[0])))))),
                k === 'zone' ? h(React.Fragment, null, kartuFibo(d),
                    h('p', { className: 'an-hn an-zn' }, 'Jawab satu per satu. Centang pertanyaan yang jawabannya ya, area yang cocok menyala di bawah.'),
                    h('div', { className: 'an-cl' }, A.ZALL.map(z => h('button', { type: 'button', key: z, className: 'an-it' + (d.zs === z ? ' on' : ''), role: 'checkbox', 'aria-checked': d.zs === z, onClick: () => A.pickZone(z) },
                        h('span', { className: 'an-bx' }, d.zs === z ? h(Icon, { name: 'Check', size: 14, strokeWidth: 3 }) : null),
                        h('span', { className: 'an-tx' }, h('b', null, h('i', null, A.ZQ[z][0]), A.ZQ[z][1]), h('small', null, A.ZQ[z][2]))))),
                    h('p', { className: 'an-gt an-zh' }, 'Hasil area'),
                    h('div', { className: 'an-zl ro', 'aria-hidden': 'true' }, A.ZALL.map(z => h('button', { type: 'button', key: z, tabIndex: -1, className: (A.isForb(z) ? 'r' : '') + (d.zs === z ? ' on' : '') }, h('span', null, h('b', null, A.ZN[z][0]), h('small', null, A.ZSUB[z])), h('em', null, A.ZN[z][1])))))
                    : null,
                k === 'zone' ? (!d.zs ? null : A.isForb(d.zs) ? h('p', { className: 'an-hn an-nd' }, 'Area terlarang, jangan entry. Pertanyaan 4 dilewati.') : d.zs === 'retest' ? h('div', { className: 'an-dq' },
                    h('p', { className: 'an-gt an-jh' }, 'Jarak entri ke TP'), h('h4', { className: 'an-q2' }, 'Apakah jarak posisi entri mencukupi untuk take profit (TP), dan tidak mendekati angka Fibonacci 38% atau 0%?'), h('p', { className: 'an-hn' }, 'Centang bila ya. Jangan centang bila tidak.'),
                    h('div', { className: 'an-cl' }, h('button', { type: 'button', className: 'an-it' + ((d.ck || {})[A.JK[0]] ? ' on' : ''), role: 'checkbox', 'aria-checked': !!(d.ck || {})[A.JK[0]], onClick: () => A.tick(A.JK[0]) }, h('span', { className: 'an-bx' }, (d.ck || {})[A.JK[0]] ? h(Icon, { name: 'Check', size: 14, strokeWidth: 3 }) : null), h('span', { className: 'an-tx' }, h('b', null, h('i', null, A.JK[0]), A.JK[1]), h('small', null, A.JK[2])))),
                    h('figure', { className: 'an-ex' }, h('img', { src: 'assets/ana/pdf-4.jpg', alt: 'Panduan zona Fibonacci tren naik: 0% di Support, pantulan 38,2% sampai 50%, target 100%, zona jenuh di atas 161,8%', width: 720, height: 405, loading: 'lazy' }), h('figcaption', null, 'Contoh: 0% di Support, area pantulan 38,2%–50%, target 100%, zona jenuh di atas 161,8% terlarang.'))) : null) : null);
        }
        if (v === 'result') {
            const c = ui.c, zn = c.zone ? A.ZN[c.zone][0] : '', rg = c.zone ? A.ZN[c.zone][1] : '', nTdk = (c.no || []).length;
            const rows = h('div', { className: 'an-dn' }, A.QK.map(x => { if ((c.side && (x === 'zone' || x === 'cd')) || (c.forb && x === 'cd' && c.a.cd == null)) return h('div', { key: x, className: 'sk' }, h('span', { className: 'an-c2' }, '\u2013'), h('span', null, A.QL[x]), h('b', null, 'Dilewati')); const bad = x === 'zone' ? c.forb : c.a[x] === false; return h('div', { key: x, className: bad ? 'x' : '' }, h('span', { className: 'an-c2' }, bad ? Ic('X', 13, { strokeWidth: 3 }) : h(Icon, { name: 'Check', size: 13, strokeWidth: 3 })), h('span', null, A.QL[x]), h('b', null, ansVal(x, c.a, zn + ' ' + rg + dirTxt(c.a)))); }));
            const sub = 'Selesai ' + hhmm(c.t) + ' WIB' + (c.test ? ' · MODE UJI' : '');
            const tools = ui.conf ? h('div', { className: 'an-cf' }, h('p', null, 'Hapus analisa ini? Kode dan status analisa hilang.'), h('div', null, h('button', { type: 'button', onClick: () => A.setUi(Object.assign({}, ui, { conf: false })) }, 'Batal'), h('button', { type: 'button', className: 'p', onClick: A.del }, 'Hapus')))
                : (c.ok && !c.forb) ? h('div', { className: 'an-tk' }, h('div', { className: 'q' }, 'Ambil posisi di sesi ' + ((ui.sl && ui.sl.name) || '') + ' ini?'),
                    h('div', { className: 'an-3' },
                        h('button', { type: 'button', className: 'm', onClick: A.takeYes }, Ic('Check', 20, { strokeWidth: 3 }), 'Ya, ambil'),
                        h('button', { type: 'button', className: 'n', onClick: A.takeNo }, 'Tidak'),
                        h('button', { type: 'button', className: 'i d', 'aria-label': 'Hapus analisa', onClick: () => A.setUi(Object.assign({}, ui, { conf: true })) }, Ic('Trash2', 26))))
                : h('div', { className: 'an-3' },
                    h('button', { type: 'button', className: 'm', onClick: openAdd }, Ic('Plus', 22), 'Tambah posisi'),
                    h('button', { type: 'button', className: 'i', 'aria-label': 'Upload file', onClick: A.askUpload }, Ic('Upload', 26)),
                    h('button', { type: 'button', className: 'i d', 'aria-label': 'Hapus analisa', onClick: () => A.setUi(Object.assign({}, ui, { conf: true })) }, Ic('Trash2', 26)));
            return h(Frame, { title: 'Analisa sebelum entry', sub, onClose: close, fx: true, foot: tools },
                h('div', { className: 'an-seg' }, A.QK.map(x => h('i', { key: x, className: 'd' }))),
                c.ok ? h('div', { className: 'an-ok' }, h('div', { className: 'an-h' }, h(Icon, { name: 'Check', size: 22, strokeWidth: 3 }), 'Boleh ambil posisi ' + zn),
                    h('span', { className: 'an-cd' }, c.code || 'Kode belum ada'),
                    h('p', null, 'Semua jawaban sesuai aturan. Kode ini otomatis terisi di form posisi (manual maupun upload MT5) dan tersimpan sampai posisi ditambah atau ada analisa baru.'))
                    : h('div', { className: 'an-rd' }, h('div', { className: 'an-h' }, Ic('AlertCircle', 22), c.side ? 'Market sedang sideways' : c.forb ? 'Sekarang di area terlarang' : 'Analisa belum memenuhi aturan'),
                        c.forb ? h(React.Fragment, null, h('span', { className: 'an-cd' }, c.code || '-'),
                            h('p', null, 'Harga di ' + zn + ' (' + rg + '). Menurut SOP jangan entry. Kalau tetap menambah posisi, kode ' + (c.code || 'zona terlarang') + ' terisi otomatis dan tercatat pelanggaran Zona terlarang.' + (nTdk > 1 ? ' Ada juga jawaban Tidak lain.' : '') + (c.a.cd == null ? ' Pertanyaan 4 dilewati.' : '')))
                            : c.side ? h('p', null, 'Ciri pola sideways dipilih di pertanyaan 2, jadi pertanyaan 3 dan 4 dilewati. Tidak ada kode entry. Kamu tetap bisa menambah posisi, tapi akan ada peringatan dan posisi tercatat sebagai Tidak sesuai analisa di Disiplin.')
                            : h('p', null, 'Ada ' + nTdk + ' jawaban Tidak. Tidak ada kode entry. Kamu tetap bisa menambah posisi, tapi akan ada peringatan dan posisi tercatat sebagai Tidak sesuai analisa di Disiplin.')),
                rows);
        }
        if (v === 'up') {
            const c = ui.c;
            return h(Frame, { title: 'Analisa sebelum entry', sub: 'Selesai ' + hhmm(c.t) + ' WIB' + (c.test ? ' \u00b7 MODE UJI' : ''), onClose: A.backResult, fx: true,
                foot: h('div', { className: 'an-2b' }, h('button', { type: 'button', className: 'p', onClick: () => A.toUpload(true) }, Ic('Upload', 22), 'Upload sekarang'), h('button', { type: 'button', onClick: () => A.toUpload(false) }, Ic('Clock', 18), 'Nanti saja')) },
                h('div', { className: 'an-seg' }, A.QK.map(x => h('i', { key: x, className: 'd' }))),
                h('div', { className: 'an-q3' }, h('div', { className: 'ic' }, Ic('Upload', 30)), h('h4', null, 'Upload screenshot MT5 sekarang?'),
                    h('p', null, 'Pilih sekarang untuk langsung memilih file. Pilih nanti, hasil analisa tetap tersimpan dan bisa di-upload dari My Journal.'),
                    c.code ? h('span', { className: 'cd' }, c.code) : null));
        }
        if (v === 'how') {
            const c = ui.c;
            return h(Frame, { title: 'Analisa sebelum entry', sub: 'Selesai ' + hhmm(c.t) + ' WIB' + (c.test ? ' \u00b7 MODE UJI' : ''), onClose: A.backResult, fx: true,
                foot: h('div', { className: 'an-2b' }, h('button', { type: 'button', className: 'p', onClick: () => A.takeGo('manual') }, Ic('Plus', 22), 'Tambah posisi manual'), h('button', { type: 'button', onClick: () => A.takeGo('upload') }, Ic('Upload', 20), 'Upload file MT5')) },
                h('div', { className: 'an-seg' }, A.QK.map(x => h('i', { key: x, className: 'd' }))),
                h('div', { className: 'an-q3' }, h('div', { className: 'ic' }, Ic('Check', 30, { strokeWidth: 3 })), h('h4', null, 'Masukkan posisinya lewat mana?'),
                    h('p', null, 'Manual: isi form tambah posisi, kode analisa terisi otomatis. Upload file: pilih screenshot atau file MT5 di My Journal. Bisa juga nanti lewat Tambah screenshot.'),
                    c.code ? h('span', { className: 'cd' }, c.code) : null,
                    h('p', { className: 'an-lk' }, 'Sesi ini dianggap diambil. Sisa alarm susulan mati, tidak ada analisa ulang.')));
        }
        if (v === 'prev') {
            const pos = ui.open || [], p0 = pos[0], sm0 = ui.same, on = ui.run == null ? (sm0 ? true : pos.length > 0) : ui.run;
            if (sm0) {
                const t1 = A.slotTime(sl.id, sl.h - 1), pu = sm0.pu;
                return h(Frame, { title: 'Opsi ' + ordOf(sl.h) + ' ' + sl.name, sub: 'Alarm ' + sl.time + ' · sebelum analisa', onClose: close, lock: !A.cfg().test },
                    pu ? h('div', { className: 'an-pos' }, h('span', { className: 'an-d' }), h('div', null, h('b', null, pu.code || 'Analisa ' + t1), h('small', null, 'Analisa ' + hhmm(pu.t) + ' · menunggu upload screenshot MT5')))
                        : p0 ? h('div', { className: 'an-pos' }, h('span', { className: 'an-d' }), h('div', null, h('b', null, [p0.symbol, p0.side, p0.lots].filter(Boolean).join(' ')), h('small', null, 'Dibuka ' + String(p0.date).slice(11, 16) + ' · masih terbuka')))
                            : h('div', { className: 'an-pos none' }, h('div', null, h('b', null, 'Posisi dari analisa ' + t1 + ' sudah dipakai'), h('small', null, 'Kalau di MT5 masih berjalan, pilih "Masih running".'))),
                    h('div', { className: 'an-q' }, 'Posisi dari analisa ' + t1 + ' masih running?'),
                    op(on, true, 'Masih running', 'Analisa opsi ' + ordOf(sl.h) + ' dibatalkan dan hasil analisa ' + t1 + ' tetap aman. Tidak dihitung pelanggaran.', () => setPickRun(ui, true)),
                    op(!on, false, 'Sudah selesai', (pu ? 'Lanjut analisa baru. Hasil ' + hhmm(pu.t) + ' yang belum di-upload akan diganti. ' : 'Lanjut ke analisa. ') + 'Posisi kedua di sesi yang sama dihitung Overtrade.', () => setPickRun(ui, false)),
                    pu && !on ? h('button', { type: 'button', className: 'an-cta', onClick: A.uploadFirst }, 'Upload screenshot dulu') : null,
                    h('button', { type: 'button', className: 'an-cta on', onClick: () => A.answerPrev(on) }, 'Lanjut'));
            }
            return h(Frame, { title: sl.h > 1 ? 'Opsi ' + ordOf(sl.h) + ' ' + sl.name : 'Sesi ' + sl.name + ' dimulai', sub: 'Alarm ' + sl.time + ' · sebelum analisa', onClose: close, lock: !A.cfg().test },
                p0 ? h('div', { className: 'an-pos' }, h('span', { className: 'an-d' }), h('div', null, h('b', null, [p0.symbol, p0.side, p0.lots].filter(Boolean).join(' ')), h('small', null, 'Dibuka ' + String(p0.date).slice(11, 16) + ' · masih terbuka' + (pos.length > 1 ? ' · +' + (pos.length - 1) + ' lagi' : ''))))
                    : h('div', { className: 'an-pos none' }, h('div', null, h('b', null, 'Tidak ada posisi terbuka di aplikasi'), h('small', null, 'Kalau di MT5 masih ada yang berjalan, pilih "Masih running".'))),
                h('div', { className: 'an-q' }, sl.h > 1 ? 'Posisi sebelumnya masih running?' : 'Posisi sesi ' + (A.PREV[sl.id]) + ' masih running?'),
                op(on, true, 'Masih running', 'Analisa baru dibatalkan. Tidak dihitung pelanggaran.', () => setPickRun(ui, true)),
                op(!on, false, 'Sudah selesai', 'Lanjut ke analisa sebelum entry.', () => setPickRun(ui, false)),
                h('button', { type: 'button', className: 'an-cta on', onClick: () => A.answerPrev(on) }, 'Lanjut'));
        }
        if (v === 'run') {
            const nxt = A.slotTime(sl.id, sl.h + 1);
            return h(Frame, { title: 'Analisa ' + (ui.same ? 'opsi ' + ordOf(sl.h) + ' ' : 'sesi ') + sl.name + ' dibatalkan', sub: ui.same ? 'Posisi dari analisa ' + A.slotTime(sl.id, sl.h - 1) + ' masih berjalan' : 'Posisi sesi sebelumnya masih berjalan', onClose: close },
                h('div', { className: 'an-inf' }, h('div', { className: 'an-h' }, Ic('AlertCircle', 22), 'Satu posisi dulu sampai tertutup'),
                    h('p', null, 'Kamu memakai sistem satu posisi. Selama posisi sebelumnya belum tertutup, analisa baru tidak diminta dan tidak dicatat pelanggaran. Kalau tetap membuka posisi baru, dicatat Riven posisi dobel dan tanpa analisa.')),
                sm([['Ditanya lagi', nxt ? 'Alarm ' + nxt : 'Sesi berikutnya'], ['Analisa sesi ini', 'Dilewati']]),
                h('button', { type: 'button', className: 'an-cta on', onClick: close }, 'Mengerti'));
        }
        if (v === 'upok2') {
            return h(Frame, { title: 'File sudah di-upload', sub: 'Posisi tersimpan di My Journal', onClose: A.upOk2 },
                h('div', { className: 'an-pos' }, h('span', { className: 'an-d' }), h('div', null, h('b', null, 'Posisi tercatat'), h('small', null, [ui.code, ui.desc].filter(Boolean).join(' · ') || 'Screenshot MT5 sudah di-upload'))),
                h('div', { className: 'an-inf' }, h('div', { className: 'an-h' }, Ic('Check', 22, { strokeWidth: 3 }), 'Upload berhasil'),
                    h('p', null, 'Screenshot MT5 sudah dibaca dan posisinya tersimpan. Cek hasilnya di My Journal.')),
                h('button', { type: 'button', className: 'an-cta on', onClick: A.upOk2 }, ui.next ? 'Lanjut' : 'Mengerti'));
        }
        if (v === 'upfirst') {
            const pu = ui.pu || {};
            return h(Frame, { title: 'Upload posisi sebelumnya dulu', sub: 'Alarm ' + sl.time + ' · sebelum analisa', onClose: close, lock: true },
                h('div', { className: 'an-pos' }, h('span', { className: 'an-d' }), h('div', null, h('b', null, pu.code || 'Analisa ' + hhmm(pu.t)), h('small', null, 'Analisa ' + hhmm(pu.t) + ' · menunggu upload screenshot MT5'))),
                h('div', { className: 'an-inf' }, h('div', { className: 'an-h' }, Ic('Upload', 22), 'Analisa baru belum bisa dimulai'),
                    h('p', null, 'Screenshot MT5 dari posisi sebelumnya belum di-upload. Upload dulu supaya posisinya tercatat. Setelah file di-upload muncul konfirmasi. Analisa baru dimulai dari alarm berikutnya seperti biasa.')),
                sm([['Langkah 1', 'Upload screenshot MT5'], ['Langkah 2', 'Konfirmasi file di-upload'], ['Langkah 3', 'Analisa di alarm berikutnya']]),
                h('button', { type: 'button', className: 'an-cta on', onClick: A.uploadFirst }, 'Upload sekarang'));
        }
        if (v === 'taken') {
            const yes = ui.yes !== false;
            return h(Frame, { title: 'Posisi tersimpan', sub: [ui.desc, ui.code, ui.test ? 'MODE UJI' : ''].filter(Boolean).join(' · '), onClose: () => A.answerTaken(false) },
                h('div', { className: 'an-q' }, 'Sesi ' + ui.ss.name + ' diambil di alarm ' + ui.time + ' ini?'),
                op(yes, false, 'Ya, sesi ' + ui.ss.name + ' selesai', (ui.test ? 'Mode uji: tidak ada alarm yang dimatikan. ' : A.cfg().muteH2 ? 'Sisa alarm susulan sesi ini mati otomatis hari ini. ' : '') + 'Analisa wajib lagi mulai sesi berikutnya.', () => A.setUi(Object.assign({}, ui, { yes: true }))),
                op(!yes, true, 'Belum, masih mau analisa lagi', 'Alarm susulan tetap bunyi dan wajib analisa baru.', () => A.setUi(Object.assign({}, ui, { yes: false }))),
                h('button', { type: 'button', className: 'an-cta on', onClick: () => A.answerTaken(yes) }, 'Simpan pilihan'));
        }
        return null;
    }
    const setPickRun = (ui, run) => A.setUi(Object.assign({}, ui, { run }));

    function AnaRoot() {
        const [, tk] = React.useState(0);
        React.useEffect(() => {
            const f = () => tk(n => n + 1), iv = setInterval(f, 20000);
            const ck = () => setTimeout(f, 400); document.addEventListener('click', ck, true);
            window.addEventListener('ej-ana-change', f); window.addEventListener('focus', f); document.addEventListener('visibilitychange', f);
            return () => { clearInterval(iv); document.removeEventListener('click', ck, true); window.removeEventListener('ej-ana-change', f); window.removeEventListener('focus', f); document.removeEventListener('visibilitychange', f); };
        }, []);
        const ui = A.ui();
        React.useEffect(() => { document.body.classList.toggle('an-sheet', !!ui); return () => document.body.classList.remove('an-sheet'); }, [!!ui]);
        return ui ? h(Sheet, { ui, key: ui.v }) : null;
    }
    const mount = () => { const el = document.createElement('div'); el.id = 'ana-root'; document.body.appendChild(el); ReactDOM.createRoot(el).render(h(AnaRoot)); };
    if (document.body) mount(); else document.addEventListener('DOMContentLoaded', mount);

    /* ===== Halaman pengaturan (Tools > Analisa entry) ===== */
    function AnaPage({ onBack }) {
        const { cfg } = A.useAna();
        const [ed, setEd] = React.useState(null), [ask, setAsk] = React.useState(false);
        const accs = A.accounts();
        const sw = (key, t, s) => h('div', { className: 'pin-row', key }, h('div', { className: 'pin-tx' }, h('b', null, t), h('small', null, s)),
            h('button', { type: 'button', className: 'pin-sw' + (cfg[key] ? ' on' : ''), role: 'switch', 'aria-checked': !!cfg[key], 'aria-label': t, onClick: () => A.setCfg({ [key]: !cfg[key] }) }));
        return h('section', { className: 'an-page' },
            h(SubHead, { title: 'Analisa sebelum entry', tool: true, onBack }),
            h('div', { className: 'pin-grp' },
                sw('on', 'Wajib analisa sebelum entry', 'Posisi tanpa analisa setelah alarm dicatat pelanggaran'),
                sw('askTaken', 'Tanya "sesi diambil?"', 'Muncul setelah posisi disimpan'),
                sw('muteH2', 'Matikan alarm susulan', 'Otomatis bila sesi sudah diambil. Alarm asli tidak berubah'),
                sw('askPrev', 'Tanya posisi sesi lalu', 'Muncul di alarm sesi baru. Masih running = analisa dibatalkan')),
            h('p', { className: 'pin-note' }, 'Analisa berlaku sampai posisi ditambah (manual atau upload MT5), atau ada analisa baru. Hangus saat sesi baru dimulai. Hasil analisa asli tersimpan online, jadi tidak hilang karena Mode uji atau pasang ulang aplikasi.'),
            h('div', { className: 'an-lb', style: { marginTop: 22 } }, 'Akun dan sesi'),
            h('div', { className: 'ss-grp' }, accs.map(a => { const on = A.sessOn(a.id); return h('div', { className: 'ss-ac', key: a.id },
                h('div', { className: 'ss-hd' }, h('b', null, a.name), h('small', null, a.n + ' posisi'),
                    h('button', { type: 'button', className: 'ss-all', onClick: () => A.setAccSess(a.id, on.length === A.SS.length ? [] : A.SS.map(x => x[0])) }, on.length === A.SS.length ? 'Kosongkan' : 'Semua')),
                h('div', { className: 'ss-row' }, A.SS.map(x => { const o = on.indexOf(x[0]) >= 0, tm = String(Math.floor(x[2] / 60)).padStart(2, '0') + ':' + String(x[2] % 60).padStart(2, '0');
                    return h('button', { type: 'button', key: x[0], className: 'ss-c' + (o ? ' on' : ''), role: 'checkbox', 'aria-checked': o, 'aria-label': a.name + ' ' + x[1],
                        onClick: () => A.setAccSess(a.id, o ? on.filter(y => y !== x[0]) : on.concat([x[0]])) },
                        h('i', null, o ? h(Icon, { name: 'Check', size: 12, strokeWidth: 3.2 }) : null), h('b', null, x[1]), h('small', null, tm)); }))); })),
            h('p', { className: 'ss-ct' }, 'Analisa hanya wajib di sesi yang dicentang. Akun tanpa centang tidak ditanya dan tidak dinilai. Alarm sesi memakai tombol analisa bila ', h('u', null, 'ada akun'), ' yang mencentang sesi itu.'),
            h('div', { className: 'an-lb', style: { marginTop: 22 } }, 'Teks pertanyaan'),
            h('div', { className: 'pin-grp an-lst' },
                A.QK.map((k, i) => { const q = A.qs(k); return ed && ed.k === k ? h(Editor, { key: 'e' + k, v: ed, set: setEd, ok: () => { if (!ed.t.trim()) return; A.setQ(k, { t: ed.t, s: ed.s }); setEd(null); }, no: () => setEd(null) })
                    : h('div', { className: 'an-ed', key: k },
                        h('span', { className: 'an-n' }, i + 1),
                        h('div', { className: 'pin-tx' }, h('b', null, q.t), q.s ? h('small', null, q.s) : null),
                        h('button', { type: 'button', className: 'an-ib', 'aria-label': 'Ubah', onClick: () => setEd({ k, t: q.t, s: q.s || '' }) }, Ic('Pencil', 16))); })),
            h('p', { className: 'pin-note' }, 'Pilihan area (Pembalikan, Follow Trend, Retest, Lanjutan, Zona Jenuh) dan urutan pertanyaan tetap, hanya kalimatnya yang bisa diubah.'),
            !A.qsDefault() && (ask ? h('div', { className: 'an-ask' }, h('p', null, 'Semua pertanyaan kembali ke kalimat bawaan. Lanjutkan?'), h('div', null, h('button', { type: 'button', onClick: () => setAsk(false) }, 'Batal'), h('button', { type: 'button', className: 'p', onClick: () => { A.resetQs(); setAsk(false); } }, 'Kembalikan')))
                : h('button', { type: 'button', className: 'an-rs', onClick: () => setAsk(true) }, 'Kembalikan ke bawaan')),
            h('div', { className: 'an-lb', style: { marginTop: 22 } }, 'Mode uji'),
            h('div', { className: 'pin-grp' }, sw('test', 'Mode uji', 'Analisa bisa dimulai kapan saja, tanpa menunggu jam alarm')),
            cfg.test && h(React.Fragment, null,
                h('div', { className: 'an-lb' }, 'Pura-pura sekarang jam'),
                h('div', { className: 'an-ty' }, A.TS.map(t => { const p = t.split('|'); return h('button', { type: 'button', key: t, className: cfg.ts === t ? 'on' : '', onClick: () => A.setCfg({ ts: t }) }, A.sessName(p[0]) + ' A' + p[1], h('small', null, A.slotTime(p[0], +p[1]))); }))),
            cfg.test && h('button', { type: 'button', className: 'an-cta on', onClick: A.start }, 'Mulai analisa uji'),
            h('p', { className: 'pin-note' }, cfg.test ? 'Mode uji aktif: hasil analisa tidak dihitung sebagai pelanggaran dan tidak mematikan alarm. Posisi yang kamu simpan tetap masuk jurnal, hapus sendiri kalau tidak perlu. Matikan setelah selesai mencoba.' : 'Dipakai untuk mencoba alurnya di luar jam alarm. Selama aktif ada label MODE UJI di popup.'),
            h('p', { className: 'pin-note' }, 'Kode hasil analisa (ENTRY-FT-H1, ENTRY-RET-H2, dan seterusnya) memakai daftar di Kode & Alasan. H1 dipakai untuk Analisa 1, H2 Analisa 2, H3 Analisa 3, H4 Analisa 4 dan seterusnya. Jam sesi dan jumlah analisa diatur di halaman Alarm. Pengaturan ini tersimpan di HP ini.'));
    }
    function Editor({ v, set, ok, no }) {
        return h('div', { className: 'an-edt' },
            h('input', { value: v.t, maxLength: 140, placeholder: 'Pertanyaan', autoFocus: true, 'aria-label': 'Pertanyaan', onChange: e => set(Object.assign({}, v, { t: e.target.value })) }),
            h('input', { value: v.s, maxLength: 140, placeholder: 'Keterangan (boleh kosong)', 'aria-label': 'Keterangan', onChange: e => set(Object.assign({}, v, { s: e.target.value })) }),
            h('div', null, h('button', { type: 'button', onClick: no }, 'Batal'), h('button', { type: 'button', className: 'p', disabled: !v.t.trim(), onClick: ok }, 'Simpan')));
    }
    window.AnaPage = AnaPage;
})();
