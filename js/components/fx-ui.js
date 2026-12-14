/* v5.17.26: Tools > Konversi mata uang (tab Kurs dan Akun) dan Standar akun (lot, SL, TP per akun). */
"use strict";
(function () {
    const h = React.createElement, L = window.LOTSTD, FX = window.FX;
    const num = v => { const n = Number(String(v == null ? '' : v).replace(',', '.')); return isFinite(n) ? n : NaN; };
    const dec = n => String(n).replace('.', ',');
    const curName = c => { const x = (window.CURRENCIES || []).find(o => o.v === c); return x ? x.l : c; };
    const fmtRate = (r, to) => r >= 100 ? r.toLocaleString('id-ID', { maximumFractionDigits: 0 }) : r >= 1 ? r.toLocaleString('id-ID', { maximumFractionDigits: 2 }) : r.toLocaleString('id-ID', { maximumFractionDigits: 5 });
    const when = t => t ? new Date(t).toLocaleString('id-ID', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' }).replace(/\./g, ':') : '';
    function useStd() {
        const [, tk] = React.useState(0);
        React.useEffect(() => { const f = () => tk(n => n + 1); window.addEventListener('ej-lot-change', f); window.addEventListener('ej-prefs-applied', f); return () => { window.removeEventListener('ej-lot-change', f); window.removeEventListener('ej-prefs-applied', f); }; }, []);
    }
    function Field({ label, unit, value, onChange, disabled, hint }) {
        return h('div', { className: 'fx-fd' }, h('div', { className: 'fx-lb' }, label),
            h('div', { className: 'fx-in' + (disabled ? ' off' : '') }, h('input', { inputMode: 'decimal', value: value, disabled: !!disabled, 'aria-label': label, onChange: e => onChange(e.target.value) }), h('i', null, unit)),
            hint ? h('small', { className: 'fx-ht' }, hint) : null);
    }
    function SyncLine({ right }) { return h('div', { className: 'cd-sync' }, h('i', null), 'Tersimpan otomatis dan ikut sinkron saat login online', h('span', null, right)); }

    /* ---------- Standar akun ---------- */
    function AcctStd({ account, onBack, onOpenFx, onUpdateAcc, inline, embed }) {
        useStd();
        const now = Date.now(), cur = L.cur(account.id), open = L.canEdit(now), hs = L.hist(account.id);
        const [lot, setLot] = React.useState(dec(cur.lot)), [sl, setSl] = React.useState(cur.sl ? dec(cur.sl) : ''), [tp, setTp] = React.useState(cur.tp ? dec(cur.tp) : '');
        const [fxm, setFxm] = React.useState(account.fxm ? String(account.fxm) : '1'), [adv, setAdv] = React.useState(false);
        React.useEffect(() => { const c = L.cur(account.id); setLot(dec(c.lot)); setSl(c.sl ? dec(c.sl) : ''); setTp(c.tp ? dec(c.tp) : ''); setFxm(account.fxm ? String(account.fxm) : '1'); }, [account.id, hs.length]);
        const lotOk = num(lot) > 0, slOk = sl === '' || num(sl) > 0, tpOk = tp === '' || num(tp) > 0;
        const rr = num(sl) > 0 && num(tp) > 0 ? num(tp) / num(sl) : 0;
        /* di luar tanggal 1-5: hanya SL/TP yang belum punya standar yang boleh diisi */
        const lotLock = !open, slLock = !open && cur.sl !== null, tpLock = !open && cur.tp !== null;
        const dirty = Math.abs(num(lot) - cur.lot) > 1e-12 || (sl === '' ? null : num(sl)) !== cur.sl || (tp === '' ? null : num(tp)) !== cur.tp;
        const save = () => {
            if (!lotOk || !slOk || !tpOk) { notify('Isi angka lebih dari 0, atau kosongkan SL/TP bila belum ada standar.'); return; }
            const ok = L.set({ lot: num(lot), sl: sl === '' ? null : num(sl), tp: tp === '' ? null : num(tp) }, now, account.id);
            notify(ok ? 'Standar akun disimpan.' : 'Standar terkunci sampai ' + L.nextOpen(now) + '.');
        };
        const saveFx = () => { const m = num(fxm); if (!(m > 0)) { notify('Pengali harus lebih dari 0.'); return; } onUpdateAcc && onUpdateAcc(account.id, { fxm: m }); notify('Pengali P&L disimpan.'); };
        const body = [
            embed ? h('div', { key: 'sh', className: 'fx-sec' }, h('b', null, 'Standar akun'), h('span', null, hs[0] ? 'diubah ' + when(hs[0].t) : 'bawaan')) : h(SyncLine, { key: 'sy', right: hs[0] ? 'diubah ' + when(hs[0].t) : 'bawaan' }),
            embed ? null : h('div', { key: 'g', className: 'cd-g' }, h('span', { className: 'gn' }, account.name)),
            embed ? h('button', { key: 'cb', type: 'button', className: 'fx-row2', onClick: onOpenFx, disabled: !onOpenFx }, h('span', null, 'Mata uang'), h('span', { className: 'v' }, curName(account.currency), onOpenFx ? h('i', null, 'Konversi ›') : null))
                : h('div', { key: 'cu' }, h('div', { className: 'fx-lb' }, 'Mata uang'), h('button', { type: 'button', className: 'fx-in fx-link', onClick: onOpenFx, disabled: !onOpenFx }, h('b', null, curName(account.currency)), h('i', null, 'Konversi ›'))),
            h('div', { key: 'r1', className: 'fx-two' },
                h(Field, { label: 'Lot standar', unit: 'lot', value: lot, onChange: setLot, disabled: lotLock }),
                h('div', { className: 'fx-fd' }, h('div', { className: 'fx-lb' }, 'R:R'), h('div', { className: 'fx-in off' }, h('b', null, rr ? dec(Math.round(rr * 100) / 100) : '—'), h('i', null, 'otomatis')))),
            h('div', { key: 'r2', className: 'fx-two' },
                h(Field, { label: 'SL standar', unit: 'pips', value: sl, onChange: setSl, disabled: slLock }),
                h(Field, { label: 'TP standar', unit: 'pips', value: tp, onChange: setTp, disabled: tpLock })),
            embed ? null : h('div', { key: 'ag', className: 'cd-g' }, h('span', { className: 'gn' }, 'Aturan ubah')),
            h('p', { key: 'an', className: 'fx-note' }, (open ? 'Sekarang tanggal 1 sampai 5: lot, SL, dan TP bisa diubah. ' : 'Terkunci sampai ' + L.nextOpen(now) + ' (bisa diubah tanggal 1 sampai 5). SL atau TP yang masih kosong boleh diisi sekarang. ') + 'Posisi yang beda dari standar masuk pelanggaran di Rapor DNA.'),
            hs.length ? (embed ? h('div', { key: 'hg', className: 'fx-sec' }, h('b', null, 'Riwayat standar')) : h('div', { key: 'hg', className: 'cd-g' }, h('span', { className: 'gn' }, 'Riwayat standar'))) : null,
            hs.slice(0, 6).map((x, i) => h('div', { key: x.ym, className: 'fx-kv' }, h('span', null, x.name.slice(0, 3) + ' ' + x.year + (i === 0 ? ' · sekarang' : '')), h('span', null, dec(x.lot) + ' lot'), h('b', null, x.sl || x.tp ? 'SL ' + (x.sl ? dec(x.sl) : '—') + ' · TP ' + (x.tp ? dec(x.tp) : '—') : 'SL/TP kosong'))),
            h('button', { key: 'sv', type: 'button', className: 'fx-btn', disabled: !dirty || (lotLock && slLock && tpLock), onClick: save }, 'Simpan standar'),
            onOpenFx && !embed ? h('button', { key: 'fx', type: 'button', className: 'fx-btn2', onClick: onOpenFx }, 'Buka Konversi mata uang') : null,
            h('button', { key: 'ad', type: 'button', className: 'fx-btn2 fx-adv', onClick: () => setAdv(!adv) }, adv ? 'Tutup lanjutan' : 'Lanjutan: pengali P&L'),
            adv ? h('div', { key: 'av', className: 'fx-adv-b' },
                h(Field, { label: 'Pengali P&L', unit: '×', value: fxm, onChange: setFxm }),
                h('p', { className: 'fx-note' }, 'Dipakai untuk posisi baru: P&L, risiko, reward, dan lot saran dihitung dalam dolar AS lalu dikali angka ini. Isi 1 untuk akun USD. Konversi mata uang mengisinya otomatis dari kurs. Posisi lama tidak berubah.'),
                h('button', { type: 'button', className: 'fx-btn2', onClick: saveFx }, 'Simpan pengali')) : null
        ];
        if (embed) return h('div', { className: 'fx-embed' }, body);
        if (inline) return h('div', { className: 'cd-pn fx-pn' }, h('button', { type: 'button', className: 'fx-back', onClick: onBack }, '‹ Kembali'), body);
        return h('section', null, h(SubHead, { title: 'Standar akun', sub: 'Lot, SL, dan TP standar akun ' + acc.name, tool: true, onBack: onBack }), h('div', { className: 'acc-panel sp-panel cd-pn fx-pn' }, body));
    }

    /* ---------- Konversi mata uang ---------- */
    function FxPage({ onBack, accounts, account, onUpdateAcc, onOpenStd, tab: tab0 }) {
        useStd(); const fx = FX.useFx();
        const [tab, setTab] = React.useState(tab0 || 'kurs');
        const curs = window.CURRENCIES || [];
        /* Kurs */
        const [amt, setAmt] = React.useState('100'), [from, setFrom] = React.useState(account.currency || 'USD'), [to, setTo] = React.useState(account.currency === 'IDR' ? 'USD' : 'IDR');
        /* Akun */
        const [aid, setAid] = React.useState(account.id), acc = accounts.find(a => a.id === aid) || account;
        const [nto, setNto] = React.useState(acc.currency), [keep, setKeep] = React.useState('new');
        const c0 = L.cur(acc.id);
        const [lot, setLot] = React.useState(dec(c0.lot)), [sl, setSl] = React.useState(c0.sl ? dec(c0.sl) : ''), [tp, setTp] = React.useState(c0.tp ? dec(c0.tp) : '');
        React.useEffect(() => { const c = L.cur(aid); setLot(dec(c.lot)); setSl(c.sl ? dec(c.sl) : ''); setTp(c.tp ? dec(c.tp) : ''); }, [aid]);
        React.useEffect(() => { setNto(acc.currency); }, [aid, acc.currency]);
        const curOpts = (base, now) => curs.map(c => { const rr = base && c.v !== base ? FX.rate(base, c.v) : null; return { v: c.v, l: c.l, d: c.v === now ? 'Dipakai sekarang' : rr ? '1 ' + base + ' = ' + fmtRate(rr) + ' ' + c.v : '' }; });
        const selRow = (left, sub) => (cur, open) => h('button', { type: 'button', className: 'fx-sel1', onClick: open }, h('b', null, left), sub ? h('em', null, sub) : null, h(ChevronDown, { size: 16 }));
        const curBtn = (cur, open) => h('button', { type: 'button', className: 'fx-cur', onClick: open }, cur.v, h(ChevronDown, { size: 15 }));
        const stTitle = fx.busy ? 'Mengambil kurs...' : fx.err ? (fx.ok ? 'Tidak ada internet' : 'Kurs belum tersedia') : fx.fresh ? 'Kurs online' : 'Kurs belum diperbarui';
        const stNote = fx.ok ? (fx.err ? 'Memakai kurs terakhir yang diambil ' + when(fx.t) + '. Hubungkan internet lalu tekan Perbarui.' : 'Terakhir diambil ' + when(fx.t) + '. Otomatis diperbarui tiap 6 jam saat halaman ini dibuka.') : 'Belum ada kurs. Hubungkan internet lalu tekan Perbarui.';
        const head = [h('div', { key: 'sy', className: 'fx-st' },
                h('div', { className: 'r1' }, h('i', { className: fx.err || (!fx.fresh && !fx.busy) ? 'w' : '' }), stTitle,
                    h('button', { type: 'button', className: fx.busy ? 'sp' : '', disabled: fx.busy, onClick: () => FX.refresh(true) }, h(Icon, { name: 'AmSync', size: 14 }), 'Perbarui')),
                h('p', null, stNote)),
            h('div', { key: 'tb', className: 'fx-tabs', role: 'tablist' },
                h('button', { type: 'button', role: 'tab', 'aria-selected': tab === 'kurs', className: tab === 'kurs' ? 'on' : '', onClick: () => setTab('kurs') }, 'Kurs'),
                h('button', { type: 'button', role: 'tab', 'aria-selected': tab === 'akun', className: tab === 'akun' ? 'on' : '', onClick: () => setTab('akun') }, 'Akun'))];
        let body;
        if (tab === 'kurs') {
            const a = num(amt), r = FX.rate(from, to), res = r && a >= 0 ? a * r : null;
            body = [h('div', { key: 'l1', className: 'fx-lb' }, 'Jumlah'),
                h('div', { key: 'in', className: 'fx-in' }, h('input', { inputMode: 'decimal', value: amt, 'aria-label': 'Jumlah', onChange: e => setAmt(e.target.value) }), h(TSelect, { title: 'Dari mata uang', sheet: true, sub: 'Mata uang yang kamu punya', value: from, options: curs.map(c => ({ v: c.v, l: c.l })), onChange: setFrom, trigger: curBtn })),
                h('div', { key: 'l2', className: 'fx-lb' }, 'Ke mata uang'),
                h(TSelect, { key: 'to', title: 'Ke mata uang', sheet: true, sub: 'Mata uang tujuan', value: to, options: curOpts(from, null), onChange: setTo, trigger: selRow(curName(to)) }),
                h('div', { key: 'bg', className: 'fx-big' }, res === null ? 'Kurs belum tersedia' : money(res, to, true)),
                h('p', { key: 'sb', className: 'fx-sub' }, r ? '1 ' + from + ' = ' + fmtRate(r) + ' ' + to : (fx.err || 'Hubungkan internet untuk mengambil kurs.')),
                r ? h('div', { key: 'cg', className: 'cd-g' }, h('span', { className: 'gn' }, 'Jumlah yang sama di mata uang lain')) : null,
                r ? curs.filter(c => c.v !== from && c.v !== to).map(c => { const rr = FX.rate(from, c.v); return rr ? h('div', { key: c.v, className: 'cd-r fx-row' }, h('span', { className: 't' }, h('b', null, c.l), h('small', null, '1 ' + from + ' = ' + fmtRate(rr) + ' ' + c.v)), h('b', null, a >= 0 ? money(a * rr, c.v, true) : '—')) : null; }) : null,
                h('p', { key: 'nt', className: 'fx-note' }, 'Kurs diambil dari internet dan disimpan di HP. Tanpa internet, memakai kurs terakhir dan tertulis jam diperbaruinya. Sumber: ExchangeRate-API. USC dihitung dari USD × 100. Kurs hanya perkiraan, bukan kurs broker.')];
        } else {
            const same = nto === acc.currency, r = same ? 1 : FX.rate(acc.currency, nto), bal = Number(acc.balance) || 0, balNow = acctNowBal(acc);
            const open0 = L.canEdit(Date.now()), lotLock = same && !open0, slLock = same && !open0 && c0.sl !== null, tpLock = same && !open0 && c0.tp !== null;
            const nOld = acc.trades.filter(t => t.status !== 'open').length;
            const sym = (() => { const m = {}; acc.trades.forEach(t => { m[t.symbol] = (m[t.symbol] || 0) + 1; }); const k = Object.keys(m).sort((x, y) => m[y] - m[x])[0]; return k || 'XAUUSD'; })();
            const m0 = Number(acc.fxm) > 0 ? Number(acc.fxm) : 1, m1 = r ? m0 * r : m0;
            const slN = num(sl), tpN = num(tp), lotN = num(lot);
            const risk0 = slN > 0 && lotN > 0 ? slN * (pipSizeOf(sym) || .0001) * lotN * contractSize0(sym) * m0 : 0, risk1 = risk0 && r ? risk0 / m0 * m1 : 0;
            const pct = balNow > 0 && risk0 ? risk0 / balNow * 100 : 0, pctF = v => v ? v.toLocaleString('id-ID', { maximumFractionDigits: 2 }) + '%' : '';
            const bak = FX.bakLast(acc.id);
            const valid = r && lotN > 0 && (sl === '' || slN > 0) && (tp === '' || tpN > 0);
            const dirty = Math.abs(lotN - c0.lot) > 1e-12 || (sl === '' ? null : slN) !== c0.sl || (tp === '' ? null : tpN) !== c0.tp;
            const blocked = same && (!dirty || (lotLock && slLock && tpLock));
            const apply = () => {
                if (!valid) { notify(r ? 'Isi lot, SL, dan TP dengan angka lebih dari 0.' : 'Kurs belum tersedia.'); return; }
                if (same) { const ok = L.set({ lot: lotN, sl: sl === '' ? null : slN, tp: tp === '' ? null : tpN }, Date.now(), acc.id); notify(ok ? 'Standar akun disimpan.' : 'Standar terkunci sampai ' + L.nextOpen() + '.'); return; }
                const to = nto;
                askConfirm('Ubah akun "' + acc.name + '" dari ' + acc.currency + ' ke ' + to + '? Kurs 1 ' + acc.currency + ' = ' + fmtRate(r) + ' ' + to + '. ' + (keep === 'new' ? 'Semua angka riwayat ikut ' + to + '.' : 'Posisi lama tetap tertulis dalam ' + acc.currency + ', total dihitung ke ' + to + '.') + ' Cadangan akun dibuat otomatis, bisa dibatalkan.', 'Ya, terapkan', false).then(ok => {
                    if (!ok) return;
                    const before = L.cur(acc.id);
                    FX.bakAdd(Object.assign({}, acc, { _std: before }), 'konversi ' + acc.currency + '>' + to);
                    const p = FX.convertPatch(acc, to, keep, r); if (!p) { notify('Kurs belum tersedia.'); return; }
                    delete p._r; delete p._dec;
                    onUpdateAcc(acc.id, p);
                    L.set({ lot: lotN, sl: sl === '' ? null : slN, tp: tp === '' ? null : tpN }, Date.now(), acc.id, true);
                    notify('Akun "' + acc.name + '" sekarang memakai ' + to + '.');
                });
            };
            const undo = () => askConfirm('Kembalikan akun "' + acc.name + '" ke kondisi sebelum konversi (' + when(bak.t) + ')? Posisi yang kamu catat sesudah konversi ikut hilang.', 'Ya, kembalikan', false).then(ok => {
                if (!ok) return; const b = bak.acc, st = b._std; const patch = { currency: b.currency, balance: b.balance, trades: b.trades, capitalHistory: b.capitalHistory || [], fxm: b.fxm };
                onUpdateAcc(acc.id, patch); if (st) L.set({ lot: st.lot, sl: st.sl, tp: st.tp }, Date.now(), acc.id, true); FX.bakDrop(acc.id); notify('Akun dikembalikan ke ' + b.currency + '.');
            });
            const kv = (k, a, b2, ed, cls) => h('div', { className: 'fx-kv' + (cls ? ' ' + cls : '') }, h('span', null, k), h('span', null, a), ed ? ed : h('b', null, b2));
            const ed = (v, set, unit, dis) => h('div', { className: 'fx-ed' + (dis ? ' off' : '') }, h('input', { inputMode: 'decimal', value: v, disabled: !!dis, 'aria-label': unit || 'Lot', onChange: e => set(e.target.value) }), unit ? h('i', null, unit) : null);
            body = [h('div', { key: 'l1', className: 'fx-lb' }, 'Akun'),
                h(TSelect, { key: 'ac', title: 'Pilih akun', value: aid, sheet: true, sub: 'Standar mengikuti akun yang dipilih', options: accounts.map(a => ({ v: a.id, l: a.name, d: a.currency + ' · ' + money(acctNowBal(a), a.currency) + ' · ' + a.trades.length + ' eksekusi' })), onChange: setAid, trigger: selRow(acc.name, acc.currency + ' · ' + money(acctNowBal(acc), acc.currency)) }),
                h('div', { key: 'l2', className: 'fx-lb' }, 'Mata uang'),
                h(TSelect, { key: 'nt', title: 'Mata uang', sheet: true, sub: 'Pilih mata uang akun', value: nto, options: curOpts(acc.currency, acc.currency), onChange: setNto, trigger: selRow(curName(nto), same ? 'tidak diubah' : r ? '1 ' + acc.currency + ' = ' + fmtRate(r) : '') }),
                r ? null : h('p', { key: 'rt', className: 'fx-sub warn' }, fx.err || 'Kurs belum tersedia. Hubungkan internet.'),
                same ? null : h('div', { key: 'l3', className: 'fx-lb' }, 'Posisi yang sudah tutup (' + nOld + ')'),
                same ? null : h('div', { key: 'sg', className: 'fx-seg' }, h('button', { type: 'button', className: keep === 'new' ? 'on' : '', onClick: () => setKeep('new') }, 'Ikut mata uang baru'), h('button', { type: 'button', className: keep === 'old' ? 'on' : '', onClick: () => setKeep('old') }, 'Tetap mata uang lama')),
                same ? h('p', { key: 'sn', className: 'fx-note' }, 'Mata uang tetap ' + acc.currency + '. Hanya standar di bawah yang disimpan, tidak ada konversi.' + (open0 ? '' : ' Lot, SL, dan TP terkunci sampai ' + L.nextOpen() + ' (bisa diubah tanggal 1 sampai 5). SL atau TP yang masih kosong boleh diisi sekarang.')) : h('p', { key: 'sn', className: 'fx-note' }, keep === 'new' ? 'Semua angka riwayat dikali kurs, jadi seluruh halaman memakai ' + curSym(nto).trim() + '.' : 'Posisi lama tetap tertulis dalam ' + acc.currency + ' di My Journal. Semua total (kartu, grafik, statistik, DNA) dihitung ke ' + nto + ' pakai kurs hari ini.'),
                h('div', { key: 'cg', className: 'cd-g' }, h('span', { className: 'gn' }, same ? 'Standar akun' : 'Sebelum dan sesudah')),
                kv('Saldo', same ? '' : money(balNow, acc.currency, true), same ? money(balNow, acc.currency, true) : r ? money(balNow * r, nto, true) : '—'),
                kv('Lot standar', dec(c0.lot), '', ed(lot, setLot, '', lotLock)),
                kv('SL standar', c0.sl ? dec(c0.sl) + ' pips' : 'kosong', '', ed(sl, setSl, 'pips', slLock)),
                kv('TP standar', c0.tp ? dec(c0.tp) + ' pips' : 'kosong', '', ed(tp, setTp, 'pips', tpLock)),
                kv('Risiko per posisi', same ? '' : risk0 ? money(risk0, acc.currency, true) + (pct ? ' · ' + pctF(pct) : '') : '—', same ? (risk0 ? money(risk0, acc.currency, true) + (pct ? ' · ' + pctF(pct) : '') : '—') : risk1 ? money(risk1, nto, true) + (pct ? ' · ' + pctF(pct) : '') : '—', null, 'fx-rk'),
                risk0 ? h('p', { key: 'rs', className: 'fx-ht' }, 'Hitungan risiko memakai ' + sym + ', paling sering kamu pakai.') : null,
                h('button', { key: 'ap', type: 'button', className: 'fx-btn', disabled: !valid || blocked, onClick: apply }, same ? 'Simpan standar' : 'Terapkan ke akun'),
                bak ? h('button', { key: 'un', type: 'button', className: 'fx-btn2', onClick: undo }, 'Batalkan konversi terakhir (' + when(bak.t) + ')') : null,
                onOpenStd ? h('button', { key: 'os', type: 'button', className: 'fx-btn2', onClick: onOpenStd }, 'Buka Standar akun') : null,
                h('p', { key: 'fn', className: 'fx-note' }, 'Lot, SL dan TP di kolom kanan bisa kamu ubah sebelum diterapkan. Hasilnya langsung jadi standar akun dan dipakai Rapor DNA. Kurs 1 USD = 100 USC. Cadangan akun dibuat otomatis, jadi bisa dibatalkan.')];
        }
        return h('section', null, h(SubHead, { title: 'Konversi mata uang', tool: true, onBack: onBack }), h('div', { className: 'acc-panel sp-panel cd-pn fx-pn' }, head, body));
    }
    window.AcctStd = AcctStd; window.FxPage = FxPage;
})();
