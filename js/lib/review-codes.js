/* Katalog kode review posisi (v5.13.3), dari "Katalog Catatan & Review Posisi" Metode Satu Warna.
   Setiap trade closed punya satu kode di field trade.rv: TP-... (take profit), SL-... (stop loss) atau ERR-... (pelanggaran SOP).
   name = teks lengkap (daftar pilihan & Keterangan kode), card = teks ringkas satu baris untuk kartu My Jurnal. */
"use strict";
window.RVC = (function () {
    const TYPES = {
        tp: { id: 'tp', tag: 'TP', name: 'Take Profit', col: '#22b573' },
        sl: { id: 'sl', tag: 'SL', name: 'Stop Loss', col: '#ef6b7b' },
        er: { id: 'er', tag: 'ERR', name: 'Pelanggaran SOP', col: '#f0b429' }
    };
    /* [kode, teks lengkap, teks kartu, warna, warna teks di atas warna] */
    const FT = 'Follow Trend (0 - 100%)', RET = 'Retest (100 - 38.2%)', LJ = 'Lanjutan (100 - 161.8%)';
    const LIST = {
        tp: [
            ['TP-FT-H1', FT + ' [Jam 1]', FT, '#12a366', '#07130c'], ['TP-FT-H2', FT + ' [+1 Jam]', 'Follow Trend 0-100%+1 Jam', '#4fd493', '#07130c'],
            ['TP-RET-H1', RET + ' [Jam 1]', RET, '#14b8a6', '#04201d'], ['TP-RET-H2', RET + ' [+1 Jam]', RET + '+1 Jam', '#6ee7d3', '#04201d'],
            ['TP-LANJ-H1', LJ + ' [Jam 1]', LJ, '#7bc62d', '#101d05'], ['TP-LANJ-H2', LJ + ' [+1 Jam]', 'Lanjutan 100-161.8%+1 Jam', '#c3ea6c', '#101d05']],
        sl: [
            ['SL-FT-H1', FT + ' [Jam 1]', FT, '#d03a4c', '#fff'], ['SL-FT-H2', FT + ' [+1 Jam]', 'Follow Trend 0-100%+1 Jam', '#f0707f', '#2a0a0f'],
            ['SL-RET-H1', RET + ' [Jam 1]', RET, '#b5245f', '#fff'], ['SL-RET-H2', RET + ' [+1 Jam]', RET + '+1 Jam', '#f06a9b', '#2a0a18'],
            ['SL-LANJ', LJ, LJ, '#ff8f6b', '#2a0f08'], ['SL-WICK', 'Swept by Ekor / Wick', 'Swept by Ekor / Wick', '#8e1b2a', '#fff'],
            ['SL-NEWS', 'Spike News / Volatilitas', 'Spike News / Volatilitas', '#ffb8bf', '#2a0a0f']],
        er: [
            ['ERR-FORBIDDEN', 'Zona Terlarang (> 161.8%)', 'Zona Terlarang (> 161.8%)', '#b45309', '#fff'], ['ERR-NOCOLOR', 'Warna Bodi Tidak Searah', 'Warna Bodi Tidak Searah', '#f59e0b', '#1f1405'],
            ['ERR-MEPET', 'Jarak Target Mepet', 'Jarak Target Mepet', '#fcd34d', '#1f1405'], ['ERR-OVERTRADE', 'Melebihi Limit Posisi', 'Melebihi Limit Posisi', '#fdf0b0', '#1f1405']]
    };
    const MAP = {};
    Object.keys(LIST).forEach(t => LIST[t].forEach(r => { MAP[r[0]] = { code: r[0], t: t, name: r[1], card: r[2], col: r[3], ink: r[4] }; }));
    return {
        TYPES: TYPES, ORDER: ['tp', 'sl', 'er'],
        get: code => (code && MAP[code]) || null,
        typeOf: code => (code && MAP[code]) ? MAP[code].t : '',
        list: t => (LIST[t] || []).map(r => MAP[r[0]]),
        /* teks satu baris untuk kartu jurnal: kode review kalau ada, kalau tidak catatan lama */
        cardText: trade => { const c = trade && MAP[trade.rv]; return c ? c.card : (trade && trade.review) || 'Belum ada review'; },
        csvText: trade => { const c = trade && MAP[trade.rv]; return c ? c.code + ' - ' + c.name : ''; }
    };
})();
