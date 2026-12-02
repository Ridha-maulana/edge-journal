/* Katalog kode review posisi (v5.14.6: 10 TP, 12 alasan SL, 5 ERR; v5.13.3), dari "Katalog Catatan & Review Posisi" Metode Satu Warna.
   Setiap trade closed punya kode di field trade.rv: TP-... (take profit), SL-... (stop loss) atau ERR-... (pelanggaran SOP).
   v5.14.6: SL boleh punya BANYAK alasan, disimpan di trade.rvs (array kode); trade.rv = alasan pertama supaya fitur lama tetap jalan.
   Kode SL lama (SL-FT-H1 dst) tetap dikenali (legacy) tapi tidak muncul lagi di pilihan.
   name = teks lengkap (daftar pilihan & Keterangan kode), card = teks ringkas satu baris untuk kartu My Jurnal. */
"use strict";
window.RVC = (function () {
    const TYPES = {
        tp: { id: 'tp', tag: 'TP', name: 'Take Profit', col: '#22b573' },
        sl: { id: 'sl', tag: 'SL', name: 'Stop Loss', col: '#ef6b7b' },
        er: { id: 'er', tag: 'ERR', name: 'Pelanggaran SOP', col: '#f0b429' }
    };
    /* [kode, teks lengkap, teks kartu, warna, warna teks di atas warna] */
    const FT = 'Follow Trend (0 - 100%)', RET = 'Retest (100 - 38.2%)', LJ = 'Lanjutan (100 - 161.8%)', EX = 'Zona Pembalikan (< 0.0%)', TR = 'Zona Jenuh (> 161.8%)';
    const LIST = {
        tp: [
            ['TP-EXT0-H1', EX + ' [Jam 1]', 'Zona Pembalikan < 0.0%', '#3b82f6', '#fff'], ['TP-EXT0-H2', EX + ' [+1 Jam]', 'Zona Pembalikan < 0.0%+1 Jam', '#93c5fd', '#071a33'],
            ['TP-FT-H1', FT + ' [Jam 1]', FT, '#12a366', '#07130c'], ['TP-FT-H2', FT + ' [+1 Jam]', 'Follow Trend 0-100%+1 Jam', '#4fd493', '#07130c'],
            ['TP-RET-H1', RET + ' [Jam 1]', RET, '#14b8a6', '#04201d'], ['TP-RET-H2', RET + ' [+1 Jam]', RET + '+1 Jam', '#6ee7d3', '#04201d'],
            ['TP-LANJ-H1', LJ + ' [Jam 1]', LJ, '#7bc62d', '#101d05'], ['TP-LANJ-H2', LJ + ' [+1 Jam]', 'Lanjutan 100-161.8%+1 Jam', '#c3ea6c', '#101d05'],
            ['TP-TER-H1', TR + ' [Jam 1]', 'Zona Jenuh > 161.8%', '#6366f1', '#fff'], ['TP-TER-H2', TR + ' [+1 Jam]', 'Zona Jenuh > 161.8%+1 Jam', '#a5b4fc', '#12143a']],
        sl: [] /* diisi dari SLR di bawah (v5.14.6) */,
        er: [
            ['ERR-EXT0', 'Zona Pembalikan Arah (< 0.0%)', 'Zona Pembalikan Arah (< 0.0%)', '#f97316', '#1f1405'],
            ['ERR-FORBIDDEN', 'Zona Jenuh (> 161.8%)', 'Zona Jenuh (> 161.8%)', '#b45309', '#fff'], ['ERR-NOCOLOR', 'Warna Bodi Tidak Searah', 'Warna Bodi Tidak Searah', '#f59e0b', '#1f1405'],
            ['ERR-MEPET', 'Jarak Target Mepet', 'Jarak Target Mepet', '#fcd34d', '#1f1405'], ['ERR-OVERTRADE', 'Melebihi Limit Posisi', 'Melebihi Limit Posisi', '#fdf0b0', '#1f1405']]
    };
    /* v5.14.6: alasan SL (boleh banyak). [kode, nama, deskripsi, evaluasi, kelompok] */
    const SLG = { a: ['Kesalahan analisa', '#ef6b7b'], m: ['Kondisi pasar', '#60a5fa'], v: ['Pelanggaran SOP', '#f0b429', 'ikut Rapor DNA'] };
    const SLR = [
        ['SL-SNR', 'Salah menentukan area S&R', 'Area Support atau Resistance yang dipakai belum valid.', 'Tunggu S&R terbentuk utuh dan terkonfirmasi sebelum entry.', 'a'],
        ['SL-WARNA', 'Warna bodi H1 berbalik, harga lanjut Retest', 'Bodi H1 berbalik arah setelah entry, lalu harga melanjutkan Retest.', 'Pastikan bodi H1 satu warna saat alarm. Ragu = pakai Opsi +1 Jam.', 'a'],
        ['SL-RET', 'Koreksi menembus terlalu dalam', 'Koreksi Retest melewati area entry sampai kena SL.', 'Cek kedalaman koreksi sebelum entry Retest.', 'a'],
        ['SL-LANJ', 'Rejection tajam kembali ke range', 'Harga ditolak di zona Lanjutan lalu kembali ke range.', 'Waspadai entry Lanjutan yang dekat batas zona.', 'a'],
        ['SL-BALIK', 'Terjadi pembalikan arah', 'Tren utama berbalik setelah entry.', 'Bagian dari risiko, SL sudah melindungi akun. Catat tanda awal yang terlewat.', 'm'],
        ['SL-FAKE', 'Fakeout (tembus palsu)', 'Harga menembus lalu kembali ke arah semula.', 'Pertimbangkan Opsi +1 Jam bila candle belum meyakinkan.', 'm'],
        ['SL-WICK', 'Tersapu ekor / wick', 'Arah benar, namun ekor candle menyapu SL sebelum ke target.', 'Tidak ada yang diubah bila SL sudah sesuai SOP.', 'm'],
        ['SL-NEWS', 'Ada news / lonjakan volatilitas', 'Lonjakan volatilitas dari berita besar.', 'Cek kalender berita sebelum entry.', 'm'],
        ['SL-ZONA', 'Entry di zona terlarang', 'Entry di Zona Pembalikan (< 0.0%) atau Zona Jenuh (> 161.8%).', 'Bekukan analisa sampai S&R baru terbentuk atau reset terpenuhi.', 'v'],
        ['SL-NOCOLOR', 'Warna bodi tidak searah', 'Entry saat bodi H1 tidak searah atau filter +1 Jam diabaikan.', 'Ikuti checklist warna bodi sebelum entry.', 'v'],
        ['SL-MEPET', 'Jarak target mepet', 'Entry saat jarak ke target kurang dari 150 pips.', 'Skip bila jarak target mepet.', 'v'],
        ['SL-OVER', 'Melebihi limit posisi', 'Posisi ke-2 dalam satu sesi atau ke-4 dalam satu hari.', 'Maksimal 1 posisi per sesi dan 3 per hari.', 'v']];
    /* kode SL lama (sebelum v5.14.6): tetap dikenali untuk data lama, tidak muncul di pilihan */
    const SL_OLD = [
        ['SL-EXT0-H1', EX + ' [Jam 1]', 'Zona Pembalikan < 0.0%', '#a21caf', '#fff'], ['SL-EXT0-H2', EX + ' [+1 Jam]', 'Zona Pembalikan < 0.0%+1 Jam', '#e879f9', '#2e0a35'],
        ['SL-FT-H1', FT + ' [Jam 1]', FT, '#d03a4c', '#fff'], ['SL-FT-H2', FT + ' [+1 Jam]', 'Follow Trend 0-100%+1 Jam', '#f0707f', '#2a0a0f'],
        ['SL-RET-H1', RET + ' [Jam 1]', RET, '#b5245f', '#fff'], ['SL-RET-H2', RET + ' [+1 Jam]', RET + '+1 Jam', '#f06a9b', '#2a0a18'],
        ['SL-TER-H1', TR + ' [Jam 1]', 'Zona Jenuh > 161.8%', '#7c3aed', '#fff'], ['SL-TER-H2', TR + ' [+1 Jam]', 'Zona Jenuh > 161.8%+1 Jam', '#c4b5fd', '#1c0f3d']];
    const MAP = {}, GRP = {};
    Object.keys(LIST).forEach(t => LIST[t].forEach(r => { MAP[r[0]] = { code: r[0], t: t, name: r[1], card: r[2], col: r[3], ink: r[4] }; }));
    SL_OLD.forEach(r => { MAP[r[0]] = { code: r[0], t: 'sl', name: r[1], card: r[2], col: r[3], ink: r[4], legacy: true }; });
    SLR.forEach(r => { const g = SLG[r[4]]; MAP[r[0]] = { code: r[0], t: 'sl', name: r[1], card: r[1], col: g[1], ink: '#fff', desc: r[2], eval: r[3], grp: g[0], legacy: false }; LIST.sl.push([r[0]]); });
    const grpTag = c => { const m = /^TP-(EXT0|FT|RET|LANJ|TER)-/.exec(c); return m ? m[1] : ''; };
    /* kelompok untuk pop-up pilihan (v5.14.6) */
    const TPG = [['FT', 'Follow Trend \u00B7 0 \u2013 100%'], ['RET', 'Retest \u00B7 100 \u2013 38.2%'], ['LANJ', 'Lanjutan \u00B7 100 \u2013 161.8%'], ['EXT0', 'Zona Pembalikan \u00B7 < 0.0% (pelanggaran SOP)'], ['TER', 'Zona Jenuh \u00B7 > 161.8% (pelanggaran SOP)']];
    function groups(t) {
        if (t === 'sl') return ['a', 'm', 'v'].map(k => ({ id: k, name: SLG[k][0], col: SLG[k][1], note: SLG[k][2] || '', items: SLR.filter(r => r[4] === k).map(r => ({ code: r[0], t: r[1], s: '', col: SLG[k][1] })) }));
        if (t === 'tp') return TPG.map(([k, n]) => { const its = LIST.tp.filter(r => grpTag(r[0]) === k).map(r => MAP[r[0]]); return { id: k, name: n, col: its[0].col, note: '', items: its.map(c => ({ code: c.code, t: c.code, s: /-H1$/.test(c.code) ? 'Jam 1 (alarm utama)' : '+1 Jam (opsi)', col: c.col })) }; });
        const e1 = LIST.er.filter(r => /EXT0|FORBIDDEN/.test(r[0])).map(r => MAP[r[0]]), e2 = LIST.er.filter(r => !/EXT0|FORBIDDEN/.test(r[0])).map(r => MAP[r[0]]);
        return [{ id: 'z', name: 'Zona terlarang', col: '#f97316', note: '', items: e1.map(c => ({ code: c.code, t: c.code, s: c.name, col: c.col })) }, { id: 'e', name: 'Aturan eksekusi', col: '#f59e0b', note: '', items: e2.map(c => ({ code: c.code, t: c.code, s: c.name, col: c.col })) }];
    }
    /* semua kode alasan satu posisi: trade.rvs (SL banyak alasan) kalau ada, kalau tidak trade.rv */
    const codesOf = tr => { if (!tr) return []; const a = Array.isArray(tr.rvs) ? tr.rvs.filter(c => MAP[c]) : []; return a.length ? a : (MAP[tr.rv] ? [tr.rv] : []); };
    const joinNames = (tr, key) => codesOf(tr).map(c => MAP[c][key]).join(' + ');
    return {
        TYPES: TYPES, ORDER: ['tp', 'sl', 'er'], SLG: SLG,
        get: code => (code && MAP[code]) || null,
        typeOf: code => (code && MAP[code]) ? MAP[code].t : '',
        list: t => (LIST[t] || []).map(r => MAP[r[0]]),
        groups: groups, codesOf: codesOf,
        /* true bila review posisi ini sudah lengkap (SL minimal 1 alasan) */
        complete: tr => codesOf(tr).length > 0,
        /* teks satu baris untuk kartu jurnal: semua alasan SL digabung, kalau tidak ada kode pakai catatan lama */
        cardText: trade => { const c = codesOf(trade); return c.length ? c.map(x => MAP[x].card).join(' + ') : (trade && trade.review) || 'Belum ada review'; },
        csvText: trade => { const c = codesOf(trade); return c.map(x => x + ' - ' + MAP[x].name).join(' ; '); },
        /* flag pelanggaran SOP dari kode review (untuk Rapor DNA) */
        hasAny: (trade, re) => codesOf(trade).some(c => re.test(c))
    };
})();
