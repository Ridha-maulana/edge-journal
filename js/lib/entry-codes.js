/* Katalog kode entry (v5.13.4), dari "4. Matriks Kode Entry" SOP Master Metode Satu Warna.
   Setiap trade baru punya satu kode di field trade.en (ENTRY-FT-H1 ... ENTRY-LANJ-H2, atau ENTRY-LUAR untuk entry di luar SOP).
   trade.zone tetap diisi dari kode (follow / retest / lanjut / jenuh) supaya data dan fitur lama tetap jalan. */
"use strict";
window.ENC = (function () {
    const FT = { id: 'follow', tag: 'FT', name: 'Follow Trend', range: '0 – 100%', tone: 'g' };
    const RET = { id: 'retest', tag: 'RET', name: 'Retest', range: '100 – 38.2%', tone: 'a' };
    const LJ = { id: 'lanjut', tag: 'LANJ', name: 'Lanjutan', range: '100 – 161.8%', tone: 'g' };
    const OUT = { id: 'jenuh', tag: 'LUAR', name: 'Di luar SOP', range: '> 161.8%', tone: 'r' };
    /* [kode, zona, jam (1 / 2), nama zona lengkap, syarat konfirmasi, warna, warna teks di atas warna] */
    const ROWS = [
        ['ENTRY-FT-H1', FT, 1, 'Follow Trend (0 - 100%)', 'Tren S&R H1 selaras + bodi H1 SATU WARNA + ruang cukup.', '#0f9d5e', '#fff'],
        ['ENTRY-FT-H2', FT, 2, 'Follow Trend (0 - 100%)', 'Skip jam 1. Bodi H1 jam 2 berubah SATU WARNA dengan tren.', '#5fdc9f', '#07130c'],
        ['ENTRY-RET-H1', RET, 1, 'Retest (100 - 38.2%)', 'Tren S&R H1 selaras + koreksi selesai + bodi H1 SATU WARNA.', '#f0b429', '#1f1405'],
        ['ENTRY-RET-H2', RET, 2, 'Retest (100 - 38.2%)', 'Skip jam 1 (wick/retest). Bodi H1 jam 2 terkonfirmasi SATU WARNA.', '#f8d983', '#1f1405'],
        ['ENTRY-LANJ-H1', LJ, 1, 'Lanjutan (100 - 161.8%)', 'Wajib 1 candle ekstrem + 1 break 100% + bodi H1 SATU WARNA.', '#27c9a5', '#04201d'],
        ['ENTRY-LANJ-H2', LJ, 2, 'Lanjutan (100 - 161.8%)', 'Breakout 100-161.8% terkonfirmasi di jam kedua pasca wick.', '#a4f0dc', '#04201d'],
        ['ENTRY-LUAR', OUT, 0, 'Zona Terlarang (> 161.8%)', 'Di luar SOP: entry di zona terlarang tanpa konfirmasi 1 candle ekstrem + 1 break.', '#ef6b7b', '#2a0a0f']
    ];
    const MAP = {}, LIST = [];
    ROWS.forEach(r => {
        const z = r[1], out = !r[2];
        const e = { code: r[0], short: out ? 'LUAR' : z.tag + '-H' + r[2], zone: z.id, zname: z.name, range: z.range, tone: z.tone, h: r[2], banned: out,
            hour: out ? 'Melanggar SOP' : r[2] === 1 ? 'Jam 1' : '+1 Jam', alarm: out ? '' : r[2] === 1 ? 'Alarm utama (:14 WIB)' : 'Opsi +1 jam (:14 WIB)',
            name: r[3], req: r[4], col: r[5], ink: r[6] };
        e.card = out ? 'LUAR · Zona terlarang' : e.short + ' · ' + z.name;
        MAP[e.code] = e; LIST.push(e);
    });
    const GROUPS = [FT, RET, LJ, OUT].map(z => ({ id: z.id, tag: z.tag, name: z.name, range: z.range, items: LIST.filter(e => e.zone === z.id) }));
    return {
        LIST: LIST, GROUPS: GROUPS, SOP: LIST.filter(e => !e.banned),
        get: code => (code && MAP[code]) || null,
        zoneOf: code => (code && MAP[code]) ? MAP[code].zone : '',
        /* teks pendek untuk kartu My Jurnal; kosong kalau trade belum punya kode entry */
        cardText: trade => { const e = trade && MAP[trade.en]; return e ? e.card : ''; },
        csvText: trade => { const e = trade && MAP[trade.en]; return e ? e.code + ' - ' + e.name + (e.h ? ' [' + e.hour + ']' : '') : ''; }
    };
})();
