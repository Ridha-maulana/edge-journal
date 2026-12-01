/* Katalog kode entry (v5.14.4), dari "4. Matriks Kode Entry" SOP Master Metode Satu Warna (PDF terbaru, 10 kode).
   Setiap trade baru punya satu kode di field trade.en: ENTRY-FT / RET / LANJ (entry sah) dan ENTRY-TER / EXT0 (catatan pelanggaran zona terlarang), masing-masing H1 (alarm utama) dan H2 (opsi +1 jam).
   trade.zone tetap diisi dari kode (follow / retest / lanjut / jenuh / balik) supaya data dan fitur lama tetap jalan. */
"use strict";
window.ENC = (function () {
    const FT = { id: 'follow', tag: 'FT', name: 'Follow Trend', range: '0 – 100%', tone: 'g' };
    const RET = { id: 'retest', tag: 'RET', name: 'Retest', range: '100 – 38.2%', tone: 'a' };
    const LJ = { id: 'lanjut', tag: 'LANJ', name: 'Lanjutan', range: '100 – 161.8%', tone: 'g' };
    const TER = { id: 'jenuh', tag: 'TER', name: 'Zona Jenuh', range: '> 161.8%', tone: 'r' };
    const EXT0 = { id: 'balik', tag: 'EXT0', name: 'Zona Pembalikan', range: '< 0.0%', tone: 'r' };
    /* [kode, zona, jam (1 / 2), nama zona lengkap, syarat konfirmasi, warna] */
    const ROWS = [
        ['ENTRY-FT-H1', FT, 1, 'Follow Trend (0 - 100%)', 'Tren S&R H1 selaras + Bodi H1 SATU WARNA + Ruang cukup (Entry Sah).', '#0f8f55'],
        ['ENTRY-FT-H2', FT, 2, 'Follow Trend (0 - 100%)', 'Skip jam 1. Bodi H1 jam 2 berubah SATU WARNA dengan tren (Entry Sah).', '#5fdc9f'],
        ['ENTRY-RET-H1', RET, 1, 'Retest (100 - 38.2%)', 'Tren S&R H1 selaras + Koreksi selesai + Bodi H1 SATU WARNA (Entry Sah).', '#f0b429'],
        ['ENTRY-RET-H2', RET, 2, 'Retest (100 - 38.2%)', 'Skip jam 1 (wick/retest). Bodi H1 jam 2 terkonfirmasi SATU WARNA (Entry Sah).', '#f8d983'],
        ['ENTRY-LANJ-H1', LJ, 1, 'Lanjutan (100 - 161.8%)', 'Wajib 1 candle ekstrem + 1 break 100% + Bodi H1 SATU WARNA (Entry Sah).', '#4be0a8'],
        ['ENTRY-LANJ-H2', LJ, 2, 'Lanjutan (100 - 161.8%)', 'Breakout 100-161.8% terkonfirmasi di jam kedua pasca wick (Entry Sah).', '#b6f3dc'],
        ['ENTRY-TER-H1', TER, 1, 'Zona Jenuh (> 161.8%)', 'Anda nekat masuk pasar saat harga berada di atas level Fibonacci 161.8% (Jam 1) tanpa adanya konfirmasi reset 2 candle.', '#ef6b7b'],
        ['ENTRY-TER-H2', TER, 2, 'Zona Jenuh (> 161.8%)', 'Anda nekat masuk pasar di zona jenuh > 161.8% pada jam kedua (+1H) tanpa memenuhi konfirmasi reset candle ekstrem.', '#f6aab3'],
        ['ENTRY-EXT0-H1', EXT0, 1, 'Zona Pembalikan (< 0.0%)', 'Anda nekat masuk pasar saat penembusan level Fibonacci 0.0% (Jam 1) sebelum terbentuk Support & Resistance baru.', '#f97316'],
        ['ENTRY-EXT0-H2', EXT0, 2, 'Zona Pembalikan (< 0.0%)', 'Anda nekat masuk pasar di area penembusan Fibonacci 0.0% pada jam kedua (+1H) sebelum S&R baru terbentuk lengkap.', '#fdba74']
    ];
    const MAP = {}, LIST = [];
    ROWS.forEach(r => {
        const z = r[1];
        const e = { code: r[0], short: z.tag + '-H' + r[2], zone: z.id, zname: z.name, range: z.range, tone: z.tone, h: r[2],
            hour: r[2] === 1 ? 'Jam 1' : '+1 Jam', alarm: r[2] === 1 ? 'Alarm utama (:14 WIB)' : 'Opsi +1 jam (:14 WIB)',
            name: r[3], req: r[4], col: r[5] };
        e.card = e.short + ' · ' + z.name;
        MAP[e.code] = e; LIST.push(e);
    });
    const GROUPS = [FT, RET, LJ, TER, EXT0].map(z => ({ id: z.id, tag: z.tag, name: z.name, range: z.range, items: LIST.filter(e => e.zone === z.id) }));
    return {
        LIST: LIST, GROUPS: GROUPS,
        get: code => (code && MAP[code]) || null,
        zoneOf: code => (code && MAP[code]) ? MAP[code].zone : '',
        /* kode milik satu zona (H1 lalu H2) */
        ofZone: zone => LIST.filter(e => e.zone === zone),
        /* teks pendek untuk kartu My Jurnal; kosong kalau trade belum punya kode entry */
        cardText: trade => { const e = trade && MAP[trade.en]; return e ? e.card : ''; },
        csvText: trade => { const e = trade && MAP[trade.en]; return e ? e.code + ' - ' + e.name + ' [' + e.hour + ']' : ''; }
    };
})();
