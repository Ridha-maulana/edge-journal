/* Katalog kode review posisi (v5.15.0: bisa diubah dari aplikasi lewat Tools > Kode & Alasan; v5.14.6: 10 TP, 12 alasan SL, 5 ERR).
   Setiap trade closed punya kode di field trade.rv: TP-... (take profit), SL-... (stop loss) atau ERR-... (pelanggaran SOP).
   SL boleh punya BANYAK alasan, disimpan di trade.rvs (array kode); trade.rv = alasan pertama supaya fitur lama tetap jalan.
   Kode SL lama (SL-FT-H1 dst) tetap dikenali (legacy) tapi tidak muncul lagi di pilihan.
   v5.15.0: daftar di sini adalah BAWAAN. Ubahan pengguna (nama, deskripsi, evaluasi, kode, sembunyikan, kode baru) disimpan oleh window.CODES
   dan diterapkan lewat RVC.rebuild(). Kode yang diganti tetap terbaca lewat alias, jadi posisi lama tidak rusak.
   name = teks lengkap (daftar pilihan & Keterangan kode), card = teks ringkas satu baris untuk kartu My Jurnal.
   dna = jenis pelanggaran untuk Rapor DNA (Z zona, C warna, M mepet, O overtrade, V pelanggaran aturan lain, '' tidak ikut). */
"use strict";
window.RVC = (function () {
    const TYPES = {
        tp: { id: 'tp', tag: 'TP', name: 'Take Profit', col: '#22b573' },
        sl: { id: 'sl', tag: 'SL', name: 'Stop Loss', col: '#ef6b7b' },
        er: { id: 'er', tag: 'ERR', name: 'Pelanggaran SOP', col: '#f0b429' }
    };
    const FT = 'Follow Trend (0 - 100%)', RET = 'Retest (100 - 38.2%)', LJ = 'Lanjutan (100 - 161.8%)', EX = 'Zona Pembalikan (< 0.0%)', TR = 'Zona Jenuh (> 161.8%)';
    /* kelompok: urutan tampil di pop-up pilihan, urutan simpan, nama, warna, jenis DNA bawaan kelompok */
    const GDEF = {
        tp: [['FT', 'Follow Trend · 0 – 100%', '#12a366', ''], ['RET', 'Retest · 100 – 38.2%', '#14b8a6', ''], ['LANJ', 'Lanjutan · 100 – 161.8%', '#7bc62d', ''],
            ['EXT0', 'Zona Pembalikan · < 0.0% (pelanggaran SOP)', '#3b82f6', 'Z'], ['TER', 'Zona Jenuh · > 161.8% (pelanggaran SOP)', '#6366f1', 'Z']],
        sl: [['a', 'Kesalahan analisa', '#ef6b7b', ''], ['m', 'Kondisi pasar', '#60a5fa', ''], ['v', 'Pelanggaran SOP', '#f0b429', 'V']],
        er: [['z', 'Zona terlarang', '#f97316', 'Z'], ['e', 'Aturan eksekusi', '#f59e0b', 'V']]
    };
    const SLG = { a: ['Kesalahan analisa', '#ef6b7b'], m: ['Kondisi pasar', '#60a5fa'], v: ['Pelanggaran SOP', '#f0b429', 'ikut Rapor DNA'] };
    const GNOTE = { sl: { v: 'ikut Rapor DNA' }, tp: {}, er: {} };
    /* [kode, nama lengkap, teks kartu, warna, warna teks, kelompok, dna, jam] */
    const TP_ROWS = [
        ['TP-EXT0-H1', EX + ' [Jam 1]', 'Zona Pembalikan < 0.0%', '#3b82f6', '#fff', 'EXT0', 'Z', 1], ['TP-EXT0-H2', EX + ' [+1 Jam]', 'Zona Pembalikan < 0.0%+1 Jam', '#93c5fd', '#071a33', 'EXT0', 'Z', 2],
        ['TP-FT-H1', FT + ' [Jam 1]', FT, '#12a366', '#07130c', 'FT', '', 1], ['TP-FT-H2', FT + ' [+1 Jam]', 'Follow Trend 0-100%+1 Jam', '#4fd493', '#07130c', 'FT', '', 2],
        ['TP-RET-H1', RET + ' [Jam 1]', RET, '#14b8a6', '#04201d', 'RET', '', 1], ['TP-RET-H2', RET + ' [+1 Jam]', RET + '+1 Jam', '#6ee7d3', '#04201d', 'RET', '', 2],
        ['TP-LANJ-H1', LJ + ' [Jam 1]', LJ, '#7bc62d', '#101d05', 'LANJ', '', 1], ['TP-LANJ-H2', LJ + ' [+1 Jam]', 'Lanjutan 100-161.8%+1 Jam', '#c3ea6c', '#101d05', 'LANJ', '', 2],
        ['TP-TER-H1', TR + ' [Jam 1]', 'Zona Jenuh > 161.8%', '#6366f1', '#fff', 'TER', 'Z', 1], ['TP-TER-H2', TR + ' [+1 Jam]', 'Zona Jenuh > 161.8%+1 Jam', '#a5b4fc', '#12143a', 'TER', 'Z', 2],
        /* v5.17.68: TP untuk Analisa 3 (H3) dan Analisa 4 (H4), sejalan dengan kode entry. Analisa ke-5 dan seterusnya memakai H4. */
        ['TP-EXT0-H3', EX + ' [+2 Jam]', 'Zona Pembalikan < 0.0%+2 Jam', '#2563eb', '#fff', 'EXT0', 'Z', 3, 'Anda mendapatkan Target Tercapai setelah melakukan pelanggaran mengambil posisi di area penembusan angka Fibonacci 0.0% pada jam ketiga (+2H).'], ['TP-EXT0-H4', EX + ' [+3 Jam]', 'Zona Pembalikan < 0.0%+3 Jam', '#bfdbfe', '#071a33', 'EXT0', 'Z', 4, 'Anda mendapatkan Target Tercapai setelah melakukan pelanggaran mengambil posisi di area penembusan angka Fibonacci 0.0% pada jam keempat (+3H).'],
        ['TP-FT-H3', FT + ' [+2 Jam]', 'Follow Trend 0-100%+2 Jam', '#2bb673', '#07130c', 'FT', '', 3, 'Skip jam 1 dan 2 (beda warna), entry jam 3 (:14 WIB) zona 0-100% bodi searah. Hit TP.'], ['TP-FT-H4', FT + ' [+3 Jam]', 'Follow Trend 0-100%+3 Jam', '#a7ecca', '#07130c', 'FT', '', 4, 'Skip jam 1 sampai 3 (beda warna), entry jam 4 (:14 WIB) zona 0-100% bodi searah. Hit TP.'],
        ['TP-RET-H3', RET + ' [+2 Jam]', RET + '+2 Jam', '#0d9488', '#fff', 'RET', '', 3, 'Skip jam 1 dan 2 (wick/retest), entry jam 3 zona 100-38.2% pasca wick tersaring. Hit TP.'], ['TP-RET-H4', RET + ' [+3 Jam]', RET + '+3 Jam', '#b2f5ea', '#04201d', 'RET', '', 4, 'Skip jam 1 sampai 3 (wick/retest), entry jam 4 zona 100-38.2% pasca wick tersaring. Hit TP.'],
        ['TP-LANJ-H3', LJ + ' [+2 Jam]', 'Lanjutan 100-161.8%+2 Jam', '#5ea51c', '#101d05', 'LANJ', '', 3, 'Skip jam 1 dan 2, entry jam 3 zona 100-161.8% setelah breakout terkonfirmasi. Hit TP.'], ['TP-LANJ-H4', LJ + ' [+3 Jam]', 'Lanjutan 100-161.8%+3 Jam', '#e1f5ae', '#101d05', 'LANJ', '', 4, 'Skip jam 1 sampai 3, entry jam 4 zona 100-161.8% setelah breakout terkonfirmasi. Hit TP.'],
        ['TP-TER-H3', TR + ' [+2 Jam]', 'Zona Jenuh > 161.8%+2 Jam', '#4f46e5', '#fff', 'TER', 'Z', 3, 'Anda mendapatkan Target Tercapai setelah melakukan pelanggaran mengambil posisi di zona jenuh > 161.8% pada jam ketiga (+2H).'], ['TP-TER-H4', TR + ' [+3 Jam]', 'Zona Jenuh > 161.8%+3 Jam', '#cdd5fe', '#12143a', 'TER', 'Z', 4, 'Anda mendapatkan Target Tercapai setelah melakukan pelanggaran mengambil posisi di zona jenuh > 161.8% pada jam keempat (+3H).']];
    const ER_ROWS = [
        ['ERR-EXT0', 'Zona Pembalikan Arah (< 0.0%)', 'Zona Pembalikan Arah (< 0.0%)', '#f97316', '#1f1405', 'z', 'Z'],
        ['ERR-FORBIDDEN', 'Zona Jenuh (> 161.8%)', 'Zona Jenuh (> 161.8%)', '#b45309', '#fff', 'z', 'Z'], ['ERR-NOCOLOR', 'Warna Bodi Tidak Searah', 'Warna Bodi Tidak Searah', '#f59e0b', '#1f1405', 'e', 'C'],
        ['ERR-MEPET', 'Jarak Target Mepet', 'Jarak Target Mepet', '#fcd34d', '#1f1405', 'e', 'M'], ['ERR-OVERTRADE', 'Melebihi Limit Posisi', 'Melebihi Limit Posisi', '#fdf0b0', '#1f1405', 'e', 'O']];
    /* alasan SL (boleh banyak). [kode, nama, deskripsi, evaluasi, kelompok, dna] */
    const SLR = [
        ['SL-SNR', 'Salah menentukan area S&R', 'Area Support atau Resistance yang dipakai belum valid.', 'Tunggu S&R terbentuk utuh dan terkonfirmasi sebelum entry.', 'a', ''],
        ['SL-WARNA', 'Warna bodi H1 berbalik, harga lanjut Retest', 'Bodi H1 berbalik arah setelah entry, lalu harga melanjutkan Retest.', 'Pastikan bodi H1 satu warna saat alarm. Ragu = pakai Opsi +1 Jam.', 'a', ''],
        ['SL-RET', 'Koreksi menembus terlalu dalam', 'Koreksi Retest melewati area entry sampai kena SL.', 'Cek kedalaman koreksi sebelum entry Retest.', 'a', ''],
        ['SL-LANJ', 'Rejection tajam kembali ke range', 'Harga ditolak di zona Lanjutan lalu kembali ke range.', 'Waspadai entry Lanjutan yang dekat batas zona.', 'a', ''],
        ['SL-BALIK', 'Terjadi pembalikan arah', 'Tren utama berbalik setelah entry.', 'Bagian dari risiko, SL sudah melindungi akun. Catat tanda awal yang terlewat.', 'm', ''],
        ['SL-FAKE', 'Fakeout (tembus palsu)', 'Harga menembus lalu kembali ke arah semula.', 'Pertimbangkan Opsi +1 Jam bila candle belum meyakinkan.', 'm', ''],
        ['SL-WICK', 'Tersapu ekor / wick', 'Arah benar, namun ekor candle menyapu SL sebelum ke target.', 'Tidak ada yang diubah bila SL sudah sesuai SOP.', 'm', ''],
        ['SL-NEWS', 'Ada news / lonjakan volatilitas', 'Lonjakan volatilitas dari berita besar.', 'Cek kalender berita sebelum entry.', 'm', ''],
        ['SL-ZONA', 'Entry di zona terlarang', 'Entry di Zona Pembalikan (< 0.0%) atau Zona Jenuh (> 161.8%).', 'Bekukan analisa sampai S&R baru terbentuk atau reset terpenuhi.', 'v', 'Z'],
        ['SL-NOCOLOR', 'Warna bodi tidak searah', 'Entry saat bodi H1 tidak searah atau filter +1 Jam diabaikan.', 'Ikuti checklist warna bodi sebelum entry.', 'v', 'C'],
        ['SL-MEPET', 'Jarak target mepet', 'Entry saat jarak ke target kurang dari 150 pips.', 'Skip bila jarak target mepet.', 'v', 'M'],
        ['SL-OVER', 'Melebihi limit posisi', 'Posisi ke-2 dalam satu sesi atau ke-4 dalam satu hari.', 'Maksimal 1 posisi per sesi dan 3 per hari.', 'v', 'O']];
    /* kode SL lama (sebelum v5.14.6): tetap dikenali untuk data lama, tidak muncul di pilihan */
    const SL_OLD = [
        ['SL-EXT0-H1', EX + ' [Jam 1]', 'Zona Pembalikan < 0.0%', '#a21caf', '#fff'], ['SL-EXT0-H2', EX + ' [+1 Jam]', 'Zona Pembalikan < 0.0%+1 Jam', '#e879f9', '#2e0a35'],
        ['SL-FT-H1', FT + ' [Jam 1]', FT, '#d03a4c', '#fff'], ['SL-FT-H2', FT + ' [+1 Jam]', 'Follow Trend 0-100%+1 Jam', '#f0707f', '#2a0a0f'],
        ['SL-RET-H1', RET + ' [Jam 1]', RET, '#b5245f', '#fff'], ['SL-RET-H2', RET + ' [+1 Jam]', RET + '+1 Jam', '#f06a9b', '#2a0a18'],
        ['SL-TER-H1', TR + ' [Jam 1]', 'Zona Jenuh > 161.8%', '#7c3aed', '#fff'], ['SL-TER-H2', TR + ' [+1 Jam]', 'Zona Jenuh > 161.8%+1 Jam', '#c4b5fd', '#1c0f3d']];
    /* deskripsi TP / ERR bawaan diambil dari teks Metode bawaan */
    const metDesc = key => { const m = {}; try { ((window.METODE && window.METODE.DEF[key]) || []).forEach(p => { m[p[0].split(' · ')[0].trim()] = p[1]; }); } catch (e) { } return m; };
    const TPD = metDesc('tpCodes'), ERD = metDesc('errCodes');
    /* daftar bawaan lengkap per jenis, dalam urutan simpan */
    const BASE = { tp: [], sl: [], er: [] };
    TP_ROWS.forEach(r => BASE.tp.push({ id: r[0], code: r[0], t: 'tp', name: r[1], card: r[2], col: r[3], ink: r[4], desc: TPD[r[0]] || r[8] || '', eval: '', gid: r[5], dna: r[6], h: r[7] }));
    SLR.forEach(r => BASE.sl.push({ id: r[0], code: r[0], t: 'sl', name: r[1], card: r[1], col: GDEF.sl.find(g => g[0] === r[4])[2], ink: '#fff', desc: r[2], eval: r[3], gid: r[4], dna: r[5], h: 0 }));
    ER_ROWS.forEach(r => BASE.er.push({ id: r[0], code: r[0], t: 'er', name: r[1], card: r[2], col: r[3], ink: r[4], desc: ERD[r[0]] || '', eval: '', gid: r[5], dna: r[6], h: 0 }));
    let MAP = {}, VIS = { tp: [], sl: [], er: [] }, ALL = { tp: [], sl: [], er: [] }, ALIAS = {};
    const gInfo = (t, gid) => GDEF[t].find(g => g[0] === gid) || GDEF[t][0];
    const gDna = (t, gid) => gInfo(t, gid)[3];
    const gIndex = (t, gid) => Math.max(0, GDEF[t].findIndex(g => g[0] === gid));
    /* urutan di daftar kode: TP mengikuti urutan bawaan (EXT0, FT, RET, LANJ, TER), jenis lain mengikuti urutan kelompok */
    const ORDER_TP = ['EXT0', 'FT', 'RET', 'LANJ', 'TER'];
    const gOrder = (t, gid) => t === 'tp' ? Math.max(0, ORDER_TP.indexOf(gid)) : gIndex(t, gid);
    const cleanCode = s => String(s || '').trim().toUpperCase().replace(/\s+/g, '');
    /* S = { ov: { idBawaan: { code, name, desc, eval, gid, col, h, hidden } }, add: [ { id, type, code, name, desc, eval, gid, col, h, hidden } ], alias: { kodeLama: kodeBaru } } */
    function rebuild(S) {
        S = S || {}; const ov = S.ov || {}, add = Array.isArray(S.add) ? S.add : [];
        MAP = {}; ALL = { tp: [], sl: [], er: [] }; VIS = { tp: [], sl: [], er: [] }; ALIAS = {};
        const mk = (b, o, custom) => {
            const gid = (custom || (b.t !== 'tp' && o && o.gid)) ? ((o && o.gid) || b.gid) : b.gid;
            const dna = custom ? gDna(b.t, gid) : (gid === b.gid ? b.dna : gDna(b.t, gid));
            const name = (o && o.name) || b.name, g = gInfo(b.t, gid);
            const col = (o && o.col) || (custom || gid !== b.gid ? (b.t === 'tp' ? (BASE.tp.find(x => x.gid === gid) || b).col : g[2]) : b.col);
            const it = { id: b.id, code: (o && o.code) || b.code, t: b.t, name: name, card: custom || (o && o.name) ? name : b.card, col: col, ink: custom ? '#fff' : b.ink,
                desc: o && typeof o.desc === 'string' ? o.desc : b.desc, eval: o && typeof o.eval === 'string' ? o.eval : b.eval, gid: gid, gname: g[1], dna: dna,
                h: custom ? ((o && o.h) | 0) : b.h, hidden: !!(o && o.hidden), custom: !!custom, legacy: false };
            if (b.t === 'sl') it.grp = g[1];
            return it;
        };
        ['tp', 'sl', 'er'].forEach(t => {
            BASE[t].forEach(b => { const it = mk(b, ov[b.id], false); ALL[t].push(it); });
            add.filter(a => a.type === t && a.code).forEach(a => { const it = mk({ id: a.id, code: a.code, t: t, name: a.name || a.code, card: a.name || a.code, col: '#9aa4ad', ink: '#fff', desc: '', eval: '', gid: a.gid || GDEF[t][0][0], dna: '', h: 0 }, a, true); ALL[t].push(it); });
            ALL[t].forEach(it => { MAP[it.code] = it; });
            VIS[t] = ALL[t].filter(it => !it.hidden).map((it, i) => ({ it, i })).sort((a, b) => gOrder(t, a.it.gid) - gOrder(t, b.it.gid) || a.i - b.i).map(x => x.it);
        });
        SL_OLD.forEach(r => { if (!MAP[r[0]]) MAP[r[0]] = { id: r[0], code: r[0], t: 'sl', name: r[1], card: r[2], col: r[3], ink: r[4], legacy: true, hidden: true, dna: /EXT0|TER/.test(r[0]) ? 'Z' : '', desc: '', eval: '', gid: '', h: 0 }; });
        const al = S.alias || {};
        Object.keys(al).forEach(k => { if (!MAP[k] && al[k] && MAP[al[k]]) { MAP[k] = MAP[al[k]]; ALIAS[k] = al[k]; } });
    }
    const canon = c => { const m = c && MAP[c]; return m ? m.code : ''; };
    /* kelompok untuk pop-up pilihan: hanya kelompok yang ada isinya */
    function groups(t) {
        const list = VIS[t] || [];
        return GDEF[t].map(g => ({ g, its: list.filter(it => it.gid === g[0]) })).filter(x => x.its.length).map(({ g, its }) => ({ id: g[0], name: g[1], col: t === 'tp' ? its[0].col : g[2], note: (GNOTE[t] && GNOTE[t][g[0]]) || '',
            items: its.map(c => ({ code: c.code, t: t === 'sl' ? c.name : c.code, s: t === 'sl' ? '' : t === 'er' ? c.name : (c.custom ? c.name + (c.h === 1 ? ' · Jam 1' : c.h > 1 ? ' · +' + (c.h - 1) + ' Jam' : '') : (c.h === 1 ? 'Jam 1 (alarm utama)' : c.h === 2 ? '+1 Jam (opsi)' : c.h > 2 ? '+' + (c.h - 1) + ' Jam (opsi ke-' + c.h + ')' : '')), col: c.col })) }));
    }
    /* untuk halaman kelola: semua kelompok (juga yang kosong), item lengkap termasuk yang disembunyikan */
    function manage(t) { return GDEF[t].map(g => ({ id: g[0], name: g[1], col: g[2], note: (GNOTE[t] && GNOTE[t][g[0]]) || '', dna: g[3], items: (ALL[t] || []).filter(it => it.gid === g[0]) })); }
    /* semua kode alasan satu posisi: trade.rvs (SL banyak alasan) kalau ada, kalau tidak trade.rv. Selalu kode terbaru (alias diselesaikan) */
    const codesOf = tr => {
        if (!tr) return []; const out = [], seen = {};
        const a = Array.isArray(tr.rvs) ? tr.rvs : []; (a.length ? a : [tr.rv]).forEach(c => { const k = canon(c); if (k && !seen[k]) { seen[k] = 1; out.push(k); } });
        return out;
    };
    const joinNames = (tr, key) => codesOf(tr).map(c => MAP[c][key]).join(' + ');
    rebuild({});
    return {
        TYPES: TYPES, ORDER: ['tp', 'sl', 'er'], SLG: SLG, GDEF: GDEF, BASE: BASE, rebuild: rebuild, canon: canon, cleanCode: cleanCode,
        get: code => (code && MAP[code]) || null,
        typeOf: code => (code && MAP[code]) ? MAP[code].t : '',
        list: t => (VIS[t] || []).slice(),
        all: t => (ALL[t] || []).slice(),
        groups: groups, manage: manage, codesOf: codesOf,
        /* semua kode yang dikenal (juga yang disembunyikan dan alias), untuk cek kode kembar */
        known: code => !!MAP[code],
        /* true bila review posisi ini sudah lengkap (SL minimal 1 alasan) */
        complete: tr => codesOf(tr).length > 0,
        /* teks satu baris untuk kartu jurnal: semua alasan SL digabung, kalau tidak ada kode pakai catatan lama */
        cardText: trade => { const c = codesOf(trade); return c.length ? c.map(x => MAP[x].card).join(' + ') : (trade && trade.review) || 'Belum ada review'; },
        csvText: trade => { const c = codesOf(trade); return c.map(x => x + ' - ' + MAP[x].name).join(' ; '); },
        /* jenis pelanggaran Rapor DNA dari semua kode review posisi (Z, C, M, O, V) */
        flagsOf: trade => codesOf(trade).map(c => MAP[c].dna).filter(Boolean),
        hasAny: (trade, re) => codesOf(trade).some(c => re.test(c))
    };
})();
