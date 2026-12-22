/* Katalog kode entry (v5.14.4), dari "4. Matriks Kode Entry" SOP Master Metode Satu Warna (PDF terbaru, 10 kode).
   Setiap trade baru punya satu kode di field trade.en: ENTRY-FT / RET / LANJ (entry sah) dan ENTRY-TER / EXT0 (catatan pelanggaran zona terlarang), masing-masing H1 (alarm utama) dan H2 (opsi +1 jam).
   trade.zone tetap diisi dari kode (follow / retest / lanjut / jenuh / balik) supaya data dan fitur lama tetap jalan.
   v5.15.0: daftar ini BAWAAN. Kode bisa diubah / ditambah / disembunyikan dari Tools > Kode & Alasan (disimpan oleh window.CODES, diterapkan lewat ENC.rebuild()).
   Kode yang diganti tetap terbaca lewat alias. dna: Z untuk zona terlarang (Zona Jenuh dan Zona Pembalikan). */
"use strict";
window.ENC = (function () {
    const FT = { id: 'follow', tag: 'FT', name: 'Follow Trend', range: '0 – 100%', tone: 'g' };
    const RET = { id: 'retest', tag: 'RET', name: 'Retest', range: '100 – 38.2%', tone: 'a' };
    const LJ = { id: 'lanjut', tag: 'LANJ', name: 'Lanjutan', range: '100 – 161.8%', tone: 'g' };
    const TER = { id: 'jenuh', tag: 'TER', name: 'Zona Jenuh', range: '> 161.8%', tone: 'r' };
    const EXT0 = { id: 'balik', tag: 'EXT0', name: 'Zona Pembalikan', range: '< 0.0%', tone: 'r' };
    const ZONES = [FT, RET, LJ, TER, EXT0];
    const ZBY = {}; ZONES.forEach(z => { ZBY[z.id] = z; });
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
        ['ENTRY-EXT0-H2', EXT0, 2, 'Zona Pembalikan (< 0.0%)', 'Anda nekat masuk pasar di area penembusan Fibonacci 0.0% pada jam kedua (+1H) sebelum S&R baru terbentuk lengkap.', '#fdba74'],
        /* v5.17.67: Analisa 3 (H3) dan Analisa 4 (H4), kode sendiri, tidak digabung ke H2. Analisa ke-5 dan seterusnya memakai H4. */
        ['ENTRY-FT-H3', FT, 3, 'Follow Trend (0 - 100%)', 'Skip jam 1 dan 2. Bodi H1 jam 3 berubah SATU WARNA dengan tren (Entry Sah).', '#2bb673'],
        ['ENTRY-FT-H4', FT, 4, 'Follow Trend (0 - 100%)', 'Skip jam 1 sampai 3. Bodi H1 jam 4 berubah SATU WARNA dengan tren (Entry Sah).', '#9be8c4'],
        ['ENTRY-RET-H3', RET, 3, 'Retest (100 - 38.2%)', 'Skip jam 1 dan 2 (wick/retest). Bodi H1 jam 3 terkonfirmasi SATU WARNA (Entry Sah).', '#e09a12'],
        ['ENTRY-RET-H4', RET, 4, 'Retest (100 - 38.2%)', 'Skip jam 1 sampai 3 (wick/retest). Bodi H1 jam 4 terkonfirmasi SATU WARNA (Entry Sah).', '#fbe9b8'],
        ['ENTRY-LANJ-H3', LJ, 3, 'Lanjutan (100 - 161.8%)', 'Breakout 100-161.8% terkonfirmasi di jam ketiga pasca wick (Entry Sah).', '#2fc890'],
        ['ENTRY-LANJ-H4', LJ, 4, 'Lanjutan (100 - 161.8%)', 'Breakout 100-161.8% terkonfirmasi di jam keempat pasca wick (Entry Sah).', '#d6f8ea'],
        ['ENTRY-TER-H3', TER, 3, 'Zona Jenuh (> 161.8%)', 'Anda nekat masuk pasar di zona jenuh > 161.8% pada jam ketiga (+2H) tanpa memenuhi konfirmasi reset candle ekstrem.', '#e04a5e'],
        ['ENTRY-TER-H4', TER, 4, 'Zona Jenuh (> 161.8%)', 'Anda nekat masuk pasar di zona jenuh > 161.8% pada jam keempat (+3H) tanpa memenuhi konfirmasi reset candle ekstrem.', '#fac9cf'],
        ['ENTRY-EXT0-H3', EXT0, 3, 'Zona Pembalikan (< 0.0%)', 'Anda nekat masuk pasar di area penembusan Fibonacci 0.0% pada jam ketiga (+2H) sebelum S&R baru terbentuk lengkap.', '#ea580c'],
        ['ENTRY-EXT0-H4', EXT0, 4, 'Zona Pembalikan (< 0.0%)', 'Anda nekat masuk pasar di area penembusan Fibonacci 0.0% pada jam keempat (+3H) sebelum S&R baru terbentuk lengkap.', '#fed7aa']
    ];
    const ZCOL = {}; ROWS.forEach(r => { if (!ZCOL[r[1].id]) ZCOL[r[1].id] = r[5]; });
    const base = ROWS.map(r => ({ id: r[0], code: r[0], z: r[1], h: r[2], zfull: r[3], req: r[4], col: r[5] }));
    const hourOf = h => h === 1 ? 'Jam 1' : h === 2 ? '+1 Jam' : h === 3 ? '+2 Jam' : h === 4 ? '+3 Jam' : '';
    const alarmOf = h => h === 1 ? 'Alarm utama (:14 WIB)' : h === 2 ? 'Opsi +1 jam (:14 WIB)' : h === 3 ? 'Opsi ke-3 (Analisa 3)' : h === 4 ? 'Opsi ke-4 (Analisa 4)' : '';
    let MAP = {}, LIST = [], ALL = [], ALIAS = {};
    const api = {
        LIST: [], GROUPS: [], ZONES: ZONES,
        get: code => (code && MAP[code]) || null,
        zoneOf: code => (code && MAP[code]) ? MAP[code].zone : '',
        /* kode milik satu zona (H1 lalu H2), juga yang disembunyikan supaya data lama tetap tampil di Performa */
        ofZone: zone => ALL.filter(e => e.zone === zone),
        canon: code => (code && MAP[code]) ? MAP[code].code : '',
        known: code => !!MAP[code],
        all: () => ALL.slice(),
        /* untuk halaman kelola: semua zona (juga yang kosong) dengan semua kode termasuk yang disembunyikan */
        manage: () => ZONES.map(z => ({ id: z.id, tag: z.tag, name: z.name, range: z.range, col: ZCOL[z.id], note: z.tone === 'r' ? 'dilarang' : '', items: ALL.filter(e => e.zone === z.id) })),
        /* teks pendek untuk kartu My Jurnal; kosong kalau trade belum punya kode entry */
        cardText: trade => { const e = trade && MAP[trade.en]; return e ? e.card : ''; },
        csvText: trade => { const e = trade && MAP[trade.en]; return e ? e.code + ' - ' + e.name + (e.hour ? ' [' + e.hour + ']' : '') : ''; },
        /* jenis pelanggaran Rapor DNA dari kode entry: Z untuk Zona Jenuh / Zona Pembalikan */
        flagOf: trade => { const e = trade && MAP[trade.en]; return e ? e.dna : ''; }
    };
    /* S = { ov: { idBawaan: { code, desc, col, hidden } }, add: [ { id, type: 'en', code, desc, gid (id zona), h (1/2), col, hidden } ], alias } */
    function rebuild(S) {
        S = S || {}; const ov = S.ov || {}, add = Array.isArray(S.add) ? S.add : [];
        MAP = {}; ALL = []; ALIAS = {};
        const mk = (b, o, custom) => {
            const z = b.z, code = (o && o.code) || b.code, short = code.replace(/^ENTRY-/, '');
            const e = { id: b.id, code: code, short: short, zone: z.id, zname: z.name, range: z.range, tone: z.tone, h: b.h, hour: hourOf(b.h), alarm: alarmOf(b.h),
                name: b.zfull, req: o && typeof o.desc === 'string' ? o.desc : b.req, col: (o && o.col) || b.col, hidden: !!(o && o.hidden), custom: !!custom, dna: z.tone === 'r' ? 'Z' : '' };
            e.card = short + ' · ' + z.name; e.sub = z.name + (e.hour ? ' · ' + e.hour : '');
            return e;
        };
        base.forEach(b => ALL.push(mk(b, ov[b.id], false)));
        add.filter(a => a.type === 'en' && a.code).forEach(a => {
            const z = ZBY[a.gid] || FT, zr = ROWS.find(r => r[1].id === z.id);
            ALL.push(mk({ id: a.id, code: a.code, z: z, h: (a.h | 0) >= 1 && (a.h | 0) <= 4 ? a.h | 0 : 1, zfull: zr ? zr[3] : z.name, req: '', col: a.col || ZCOL[z.id] }, a, true));
        });
        /* urutan: per zona (FT, RET, LANJ, TER, EXT0), tiap zona H1 lalu H2 lalu kode buatan sendiri */
        ALL = ZONES.map(z => ALL.filter(e => e.zone === z.id).map((e, i) => ({ e, i })).sort((a, b) => (a.e.custom ? 1 : 0) - (b.e.custom ? 1 : 0) || a.e.h - b.e.h || a.i - b.i).map(x => x.e)).reduce((a, b) => a.concat(b), []);
        ALL.forEach(e => { MAP[e.code] = e; });
        const al = S.alias || {};
        Object.keys(al).forEach(k => { if (!MAP[k] && al[k] && MAP[al[k]]) { MAP[k] = MAP[al[k]]; ALIAS[k] = al[k]; } });
        api.LIST = ALL.filter(e => !e.hidden);
        api.GROUPS = ZONES.map(z => ({ id: z.id, tag: z.tag, name: z.name, range: z.range, items: api.LIST.filter(e => e.zone === z.id) })).filter(g => g.items.length);
    }
    rebuild({});
    api.rebuild = rebuild;
    return api;
})();
