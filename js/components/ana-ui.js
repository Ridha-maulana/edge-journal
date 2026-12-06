/* Tampilan Analisa sebelum entry (v5.16.9): banner di atas menu bawah, sheet analisa / hasil / sesi diambil / posisi masih running, dan halaman pengaturan di Tools. Logika ada di js/lib/analisa.js */
"use strict";
Object.assign(ICONS, { Check: [["path", { d: "M20 6 9 17l-5-5" }]], AlertCircle: [["circle", { cx: 12, cy: 12, r: 10 }], ["path", { d: "M12 8v4" }], ["path", { d: "M12 16h.01" }]] });
(function () {
    const h = React.createElement, A = window.ANA, Ic = (n, s, st) => h(Icon, { name: n, size: s || 18, style: st });
    const pad = n => String(n).padStart(2, '0');
    const hhmm = t => { const d = new Date(t); return pad(d.getHours()) + ':' + pad(d.getMinutes()); };
    const openAdd = () => { A.setUi(null); try { window.dispatchEvent(new Event('ej-open-add')); } catch (e) { } };
    const Tick = () => h(Icon, { name: 'Check', size: 16, strokeWidth: 3 });

    function Banner({ b }) {
        const k = b.k, t = k === 'ready' ? 'Analisa siap · ' + b.code : k === 'bad' ? 'Syarat belum lengkap' : 'Analisa ' + b.slot.time + ' belum diisi',
            s = k === 'ready' ? 'Tersimpan sampai kamu tambah posisi (manual atau upload MT5).' : k === 'bad' ? 'Belum boleh entry. Analisa ulang atau tunggu alarm +1 jam.' : 'Isi dulu sebelum entry.';
        return h('div', { className: 'an-bn ' + k, role: 'status' },
            h('span', { className: 'an-bi' }, Ic(k === 'bad' ? 'AlertCircle' : 'ClipboardCheck', 20)),
            h('div', { className: 'an-bt' }, h('b', null, t), h('small', null, s)),
            h('button', { type: 'button', onClick: k === 'ready' ? openAdd : A.start }, k === 'ready' ? 'Tambah' : k === 'bad' ? 'Ulangi' : 'Mulai'));
    }

    function Frame({ title, sub, onClose, children }) {
        useBackLayer(true, onClose);
        return h('div', { className: 'an-bd', onClick: e => { if (e.target === e.currentTarget) onClose(); } },
            h('div', { className: 'an-sh', role: 'dialog', 'aria-label': title },
                h('div', { className: 'an-gr' }),
                h('div', { className: 'an-hd' }, h('div', null, h('h3', null, title), sub ? h('small', null, sub) : null),
                    h('button', { type: 'button', className: 'an-x', 'aria-label': 'Tutup', onClick: onClose }, Ic('X', 20))),
                children));
    }
    const slotChip = sl => h('span', { className: 'an-slot' }, Ic('AlAlarm', 14), h('span', null, 'Alarm ', h('b', null, sl.time), ' · Sesi ', sl.name, ' · ', h('b', null, 'Jam ' + sl.h + ' (H' + sl.h + ')')));
    const sm = rows => h('div', { className: 'an-sm' }, rows.map((r, i) => h('div', { key: i }, h('span', null, r[0]), h('b', null, r[1]))));
    const op = (on, am, t, d, fn) => h('button', { type: 'button', className: 'an-op' + (on ? ' on' : '') + (am ? ' am' : ''), onClick: fn, 'aria-pressed': on }, h('span', { className: 'an-r' }, on ? h(Icon, { name: 'Check', size: 12, strokeWidth: 3 }) : null), h('span', null, h('b', null, t), h('small', null, d)));

    function Sheet({ ui }) {
        const close = () => A.close();
        const v = ui.v, sl = ui.sl;
        if (v === 'ana') {
            const d = A.draft() || { zone: 'follow', ck: [] }, its = A.items(d.zone), n = d.ck.filter(Boolean).length, tot = its.length, all = n === tot && tot > 0;
            return h(Frame, { title: 'Analisa sebelum entry', sub: 'Centang semua syarat. Jujur pada chart.', onClose: close },
                slotChip(sl),
                h('div', { className: 'an-lb' }, 'Setup yang kamu cari'),
                h('div', { className: 'an-ty' }, A.ZK.map(z => h('button', { type: 'button', key: z, className: z === d.zone ? 'on' : '', onClick: () => A.setZone(z) }, A.ZN[z][0], h('small', null, A.ZN[z][1])))),
                h('div', { className: 'an-pg' }, h('span', null, 'Syarat ' + A.ZN[d.zone][0] + ' · ' + n + ' dari ' + tot), h('i', null, h('u', { style: { width: (tot ? n / tot * 100 : 0) + '%' } }))),
                h('div', { className: 'an-ck' }, its.map((it, i) => h('button', { type: 'button', key: d.zone + i, className: d.ck[i] ? 'on' : '', onClick: () => A.toggle(i), 'aria-pressed': !!d.ck[i] },
                    h('span', { className: 'an-c' }, d.ck[i] ? Tick() : null), h('span', null, it.t, it.s ? h('small', null, it.s) : null)))),
                all ? h('button', { type: 'button', className: 'an-cta on', onClick: () => A.finish(false) }, 'Lihat hasil')
                    : h('button', { type: 'button', className: 'an-cta off', disabled: true }, 'Lengkapi ' + (tot - n) + ' syarat lagi'),
                !all && h('button', { type: 'button', className: 'an-cta ghost', onClick: () => A.finish(true) }, 'Ada syarat yang belum terpenuhi'));
        }
        if (v === 'result') {
            const c = ui.c, zn = A.ZN[c.zone][0], nxt = sl.h === 1 ? pad(sl.hour + 1) + ':14' : '';
            return c.ok ? h(Frame, { title: 'Analisa sebelum entry', sub: 'Selesai ' + hhmm(c.t) + ' WIB', onClose: close },
                h('div', { className: 'an-ok' }, h('div', { className: 'an-h' }, h(Icon, { name: 'Check', size: 22, strokeWidth: 3 }), 'Boleh ambil posisi ' + zn),
                    h('span', { className: 'an-cd' }, c.code || 'Kode belum ada'),
                    h('p', null, 'Semua ' + c.tot + ' syarat terpenuhi. Kode ini otomatis terisi di form posisi (manual maupun upload MT5) dan tersimpan sampai posisi ditambah atau ada analisa baru.')),
                sm([['Setup', zn + ' (' + A.ZN[c.zone][1] + ')'], ['Syarat', c.n + ' dari ' + c.tot + ' terpenuhi'], ['Diisi', hhmm(c.t) + ' WIB']]),
                h('button', { type: 'button', className: 'an-cta on', onClick: openAdd }, 'Tambah posisi'),
                h('button', { type: 'button', className: 'an-cta ghost', onClick: close }, 'Tutup'))
                : h(Frame, { title: 'Analisa sebelum entry', sub: 'Selesai ' + hhmm(c.t), onClose: close },
                    h('div', { className: 'an-rd' }, h('div', { className: 'an-h' }, Ic('AlertCircle', 22), 'Belum boleh entry'),
                        h('p', null, 'Syarat belum lengkap (' + c.n + ' dari ' + c.tot + '). ' + (nxt ? 'Tunggu alarm +1 jam (' + nxt + ') untuk analisa ulang. ' : 'Tunggu sesi berikutnya. ') + 'Kalau tetap entry sekarang, posisi dicatat pelanggaran.')),
                    sm([['Setup', zn + ' (' + A.ZN[c.zone][1] + ')'], ['Syarat', c.n + ' dari ' + c.tot + ' terpenuhi'], ['Berikutnya', nxt ? nxt + ' · H2' : 'Sesi berikutnya']]),
                    h('button', { type: 'button', className: 'an-cta on', onClick: close }, nxt ? 'Mengerti, tunggu ' + nxt : 'Mengerti'));
        }
        if (v === 'prev') {
            const pos = ui.open || [], p0 = pos[0], on = ui.run == null ? pos.length > 0 : ui.run;
            return h(Frame, { title: 'Sesi ' + sl.name + ' dimulai', sub: 'Alarm ' + sl.time + ' · sebelum analisa', onClose: close },
                p0 ? h('div', { className: 'an-pos' }, h('span', { className: 'an-d' }), h('div', null, h('b', null, [p0.symbol, p0.side, p0.lots].filter(Boolean).join(' ')), h('small', null, 'Dibuka ' + String(p0.date).slice(11, 16) + ' · masih terbuka' + (pos.length > 1 ? ' · +' + (pos.length - 1) + ' lagi' : ''))))
                    : h('div', { className: 'an-pos none' }, h('div', null, h('b', null, 'Tidak ada posisi terbuka di aplikasi'), h('small', null, 'Kalau di MT5 masih ada yang berjalan, pilih "Masih running".'))),
                h('div', { className: 'an-q' }, 'Posisi sesi ' + (A.PREV[sl.id]) + ' masih running?'),
                op(on, true, 'Masih running', 'Analisa baru dibatalkan. Tidak dihitung pelanggaran.', () => setPickRun(ui, true)),
                op(!on, false, 'Sudah selesai', 'Lanjut ke analisa sebelum entry.', () => setPickRun(ui, false)),
                h('button', { type: 'button', className: 'an-cta on', onClick: () => A.answerPrev(on) }, 'Lanjut'));
        }
        if (v === 'run') {
            const nxt = sl.h === 1 ? pad(sl.hour + 1) + ':14' : '';
            return h(Frame, { title: 'Analisa sesi ' + sl.name + ' dibatalkan', sub: 'Posisi sesi sebelumnya masih berjalan', onClose: close },
                h('div', { className: 'an-inf' }, h('div', { className: 'an-h' }, Ic('AlertCircle', 22), 'Satu posisi dulu sampai tertutup'),
                    h('p', null, 'Kamu memakai sistem satu posisi. Selama posisi sebelumnya belum tertutup, analisa baru tidak diminta dan tidak dicatat pelanggaran. Kalau tetap membuka posisi baru, dicatat Riven posisi dobel dan tanpa analisa.')),
                sm([['Ditanya lagi', nxt ? 'Alarm ' + nxt + ' (+1 jam)' : 'Sesi berikutnya'], ['Banner analisa', 'Disembunyikan']]),
                h('button', { type: 'button', className: 'an-cta on', onClick: close }, 'Mengerti'));
        }
        if (v === 'taken') {
            const yes = ui.yes !== false;
            return h(Frame, { title: 'Posisi tersimpan', sub: [ui.desc, ui.code, ].filter(Boolean).join(' · '), onClose: () => A.answerTaken(false) },
                h('div', { className: 'an-q' }, 'Sesi ' + ui.ss.name + ' diambil di alarm ' + ui.time + ' ini?'),
                op(yes, false, 'Ya, sesi ' + ui.ss.name + ' selesai', (A.cfg().muteH2 ? 'Sisa alarm susulan sesi ini mati otomatis hari ini. ' : '') + 'Analisa wajib lagi mulai sesi berikutnya.', () => A.setUi(Object.assign({}, ui, { yes: true }))),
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
            window.addEventListener('ej-ana-change', f); window.addEventListener('focus', f); document.addEventListener('visibilitychange', f);
            return () => { clearInterval(iv); window.removeEventListener('ej-ana-change', f); window.removeEventListener('focus', f); document.removeEventListener('visibilitychange', f); };
        }, []);
        const ui = A.ui(), b = ui ? null : A.banner(Date.now());
        React.useEffect(() => { document.body.classList.toggle('an-sheet', !!ui); return () => document.body.classList.remove('an-sheet'); }, [!!ui]);
        return h(React.Fragment, null, b ? h(Banner, { b }) : null, ui ? h(Sheet, { ui, key: ui.v }) : null);
    }
    const mount = () => { const el = document.createElement('div'); el.id = 'ana-root'; document.body.appendChild(el); ReactDOM.createRoot(el).render(h(AnaRoot)); };
    if (document.body) mount(); else document.addEventListener('DOMContentLoaded', mount);

    /* ===== Halaman pengaturan (Tools > Analisa entry) ===== */
    function AnaPage({ onBack }) {
        const { cfg } = A.useAna();
        const [z, setZ] = React.useState('follow'), [ed, setEd] = React.useState(null), [ask, setAsk] = React.useState(false);
        const its = A.items(z);
        const sw = (key, t, s) => h('div', { className: 'pin-row', key }, h('div', { className: 'pin-tx' }, h('b', null, t), h('small', null, s)),
            h('button', { type: 'button', className: 'pin-sw' + (cfg[key] ? ' on' : ''), role: 'switch', 'aria-checked': !!cfg[key], 'aria-label': t, onClick: () => A.setCfg({ [key]: !cfg[key] }) }));
        const put = list => { A.setItems(z, list); setEd(null); };
        const mv = (i, d) => { const j = i + d; if (j < 0 || j >= its.length) return; const l = its.slice(); const x = l[i]; l[i] = l[j]; l[j] = x; A.setItems(z, l); };
        return h('section', { className: 'an-page' },
            h(SubHead, { title: 'Analisa sebelum entry', onBack }),
            h('div', { className: 'pin-grp' },
                sw('on', 'Wajib analisa sebelum entry', 'Posisi tanpa analisa setelah alarm dicatat pelanggaran'),
                sw('askTaken', 'Tanya "sesi diambil?"', 'Muncul setelah posisi disimpan'),
                sw('muteH2', 'Matikan alarm susulan', 'Otomatis bila sesi sudah diambil. Alarm asli tidak berubah'),
                sw('askPrev', 'Tanya posisi sesi lalu', 'Muncul di alarm sesi baru. Masih running = analisa dibatalkan')),
            h('p', { className: 'pin-note' }, 'Analisa berlaku sampai posisi ditambah (manual atau upload MT5), atau ada analisa baru. Hangus saat sesi baru dimulai.'),
            h('div', { className: 'an-lb', style: { marginTop: 22 } }, 'Syarat per setup'),
            h('div', { className: 'an-tabs' }, A.ZK.map(k => h('button', { type: 'button', key: k, className: k === z ? 'on' : '', onClick: () => { setZ(k); setEd(null); setAsk(false); } }, A.ZN[k][0]))),
            h('div', { className: 'pin-grp an-lst' },
                its.map((it, i) => ed && ed.i === i ? h(Editor, { key: 'e' + i, v: ed, set: setEd, ok: () => { if (!ed.t.trim()) return; const l = its.slice(); l[i] = { t: ed.t, s: ed.s }; put(l); }, no: () => setEd(null) })
                    : h('div', { className: 'an-ed', key: z + i },
                        h('span', { className: 'an-n' }, i + 1),
                        h('div', { className: 'pin-tx' }, h('b', null, it.t), it.s ? h('small', null, it.s) : null),
                        h('button', { type: 'button', className: 'an-ib', 'aria-label': 'Naik', disabled: i === 0, onClick: () => mv(i, -1) }, Ic('ChevronDown', 16, { transform: 'rotate(180deg)' })),
                        h('button', { type: 'button', className: 'an-ib', 'aria-label': 'Turun', disabled: i === its.length - 1, onClick: () => mv(i, 1) }, Ic('ChevronDown', 16)),
                        h('button', { type: 'button', className: 'an-ib', 'aria-label': 'Ubah', onClick: () => setEd({ i, t: it.t, s: it.s || '' }) }, Ic('Pencil', 16)),
                        h('button', { type: 'button', className: 'an-ib', 'aria-label': 'Hapus', disabled: its.length <= 1, onClick: () => put(its.filter((_, n) => n !== i)) }, Ic('Trash2', 16)))),
                ed && ed.i === its.length ? h(Editor, { v: ed, set: setEd, ok: () => { if (!ed.t.trim()) return; put(its.concat([{ t: ed.t, s: ed.s }])); }, no: () => setEd(null) })
                    : its.length < 10 && h('button', { type: 'button', className: 'an-add', onClick: () => setEd({ i: its.length, t: '', s: '' }) }, Ic('Plus', 16), 'Tambah syarat')),
            !A.isDefault(z) && (ask ? h('div', { className: 'an-ask' }, h('p', null, 'Syarat ' + A.ZN[z][0] + ' kembali ke bawaan. Lanjutkan?'), h('div', null, h('button', { type: 'button', onClick: () => setAsk(false) }, 'Batal'), h('button', { type: 'button', className: 'p', onClick: () => { A.resetItems(z); setAsk(false); } }, 'Kembalikan')))
                : h('button', { type: 'button', className: 'an-rs', onClick: () => setAsk(true) }, 'Kembalikan ke bawaan')),
            h('p', { className: 'pin-note' }, 'Kode hasil analisa (ENTRY-FT-H1, ENTRY-RET-H2, dan seterusnya) memakai daftar di Kode & Alasan, dan H1 atau H2 ditentukan dari jam alarm. Pengaturan ini tersimpan di HP ini.'));
    }
    function Editor({ v, set, ok, no }) {
        return h('div', { className: 'an-edt' },
            h('input', { value: v.t, maxLength: 90, placeholder: 'Syarat, misal: Tren sekarang benar-benar tren', autoFocus: true, 'aria-label': 'Syarat', onChange: e => set(Object.assign({}, v, { t: e.target.value })) }),
            h('input', { value: v.s, maxLength: 120, placeholder: 'Keterangan (boleh kosong)', 'aria-label': 'Keterangan', onChange: e => set(Object.assign({}, v, { s: e.target.value })) }),
            h('div', null, h('button', { type: 'button', onClick: no }, 'Batal'), h('button', { type: 'button', className: 'p', disabled: !v.t.trim(), onClick: ok }, 'Simpan')));
    }
    window.AnaPage = AnaPage;
})();
