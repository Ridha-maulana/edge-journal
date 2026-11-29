/* Metode Satu Warna: isi SOP bawaan + penyimpanan teks hasil ubahan (v5.11.4).
   Teks ubahan ikut disimpan di data jurnal (edge-journal-v3, field "metode") sehingga ikut sinkron ke akun online.
   Selama belum diubah, field itu tidak ada dan aplikasi memakai teks bawaan di bawah ini. */
"use strict";
(function () {
    const STORE = 'edge-journal-v3', LOCAL = 'ej-metode-v1'; /* LOCAL: salinan di HP ini, dipakai selama data jurnal belum pernah tersimpan */
    /* tipe: pairs = baris "Judul | isi", lines = satu baris satu butir, text = satu paragraf.
       Katalog kode (entryCodes, tpCodes, slCodes, errCodes): judul = "KODE · nama", isi = deskripsi. */
    const TYPES = { info: 'pairs', alarmNote: 'text', alarms: 'pairs', zones: 'pairs', unlockIntro: 'text', unlock: 'lines', unlockEnd: 'text', entryNote: 'text', entryCodes: 'pairs', skipIntro: 'text', skip: 'pairs', flowNote: 'text', flow: 'lines', tpCodes: 'pairs', slCodes: 'pairs', errCodes: 'pairs', logIntro: 'text', logFormat: 'text' };
    const VER = 6; /* isi ubahan versi lama (sebelum SOP Master Lengkap, PDF 4 halaman) diabaikan, aplikasi memakai teks bawaan baru */
    const DEF = {
        info: [['Nama sistem', 'Metode Satu Warna (H1 Pure Mechanical System)'], ['Timeframe acuan', 'H1 Murni (Single Timeframe). Bebas dari lagging H4, mengunci harga diskon optimal di awal pergantian candle.'], ['Pasar dan ukuran lot', 'GOLD (XAU/USD) dan Major Forex Pairs. Fixed 0.01 lot (Strict Risk Management: dilarang averaging / martingale).'], ['Parameter exit', 'SL 150 pips / TP 225 pips (R:R = 1 : 1.5) atau SL 200 pips. Wajib dipasang langsung saat eksekusi posisi.'], ['Batas posisi harian', 'Maksimal 3 posisi per hari. Hanya 1 posisi per sesi: Sesi Asia, Sesi London, Sesi New York.']],
        alarmNote: 'Trading hanya dilakukan saat alarm berbunyi. Di luar jam alarm, aplikasi MT5 wajib ditutup secara disiplin.',
        alarms: [['Sesi Asia', '09:14:30 | 09:21:30 | 10:14:30 | 10:21:30'], ['Sesi London', '17:14:30 | 17:21:30 | 18:14:30 | 18:21:30'], ['Sesi New York', '21:14:30 | 21:21:30 | 22:14:30 | 22:21:30']],
        zones: [['Follow Trend 0.0 – 100.0%', 'Follow Trend Utama: awal dorongan impulsif. Syarat: tren utama H1 selaras + bodi H1 SATU WARNA + ruang gerak cukup.'], ['Retest / Koreksi 38.2 – 100%', 'Area ayunan normal harga. Syarat: tren utama S&R selaras + bodi H1 SATU WARNA + jarak target tidak mepet.'], ['Lanjutan Follow Trend 100 – 161.8%', 'Breakout lanjutan 100%. Wajib 1 candle ekstrem + 1 candle breakout + tren H1 + bodi H1 SATU WARNA.'], ['Zona Terlarang (Ekstensi Jenuh) > 161.8%', 'Area jenuh impulsif. DILARANG ENTRY (SKIP TOTAL) hingga syarat reset terpenuhi.']],
        unlockIntro: 'Status DILARANG ENTRY pada area > 161.8% otomatis SELESAI / BATAL dan diizinkan untuk dianalisis ulang HANYA JIKA memenuhi 2 syarat validasi berikut:',
        unlock: ['Pembentukan candle ekstrem: terbentuk 1 candle paling atas (High tertinggi untuk bullish) atau 1 candle paling bawah (Low terendah untuk bearish).', 'Konfirmasi breakout: candle ekstrem tersebut WAJIB dilewati / ditembus secara terkonfirmasi oleh 1 candle berikutnya (bodi atau ekor menembus titik puncak / dasar candle ekstrem).'],
        unlockEnd: 'Setelah 2 syarat ini terpenuhi, zona terlarang resmi di-reset. Tarik ulang Fibonacci dari titik High / Low ekstrem baru tersebut. Selama syarat belum lengkap, DILARANG KERAS ENTRY.',
        entryNote: '8 kode ini yang dipilih di form Tambah eksekusi (Alasan entry). H1 = alarm utama (:14 WIB), H2 = opsi +1 jam (:14 WIB jam berikutnya). Kode ENTRY-TER hanya dipakai pasca-reset zona terlarang (1 candle ekstrem + 1 candle break).',
        entryCodes: [['ENTRY-FT-H1 · Follow Trend (0 - 100%) · Alarm Utama (:14 WIB)', 'Tren S&R H1 selaras + Bodi H1 SATU WARNA + Ruang cukup.'], ['ENTRY-FT-H2 · Follow Trend (0 - 100%) · Opsi +1 Jam (:14 WIB)', 'Skip jam 1. Bodi H1 jam 2 berubah SATU WARNA dengan tren.'], ['ENTRY-RET-H1 · Retest (100 - 38.2%) · Alarm Utama (:14 WIB)', 'Tren S&R H1 selaras + Koreksi selesai + Bodi H1 SATU WARNA.'], ['ENTRY-RET-H2 · Retest (100 - 38.2%) · Opsi +1 Jam (:14 WIB)', 'Skip jam 1 (wick/retest). Bodi H1 jam 2 terkonfirmasi SATU WARNA.'], ['ENTRY-LANJ-H1 · Lanjutan (100 - 161.8%) · Alarm Utama (:14 WIB)', 'Wajib 1 candle ekstrem + 1 break 100% + Bodi H1 SATU WARNA.'], ['ENTRY-LANJ-H2 · Lanjutan (100 - 161.8%) · Opsi +1 Jam (:14 WIB)', 'Breakout 100-161.8% terkonfirmasi di jam kedua pasca wick.'], ['ENTRY-TER-H1 · Zona Terlarang (> 161.8%) · Alarm Utama (:14 WIB)', 'Pasca-Reset: Terkonfirmasi 1 candle ekstrem + 1 candle break. Bodi H1 SATU WARNA.'], ['ENTRY-TER-H2 · Zona Terlarang (> 161.8%) · Opsi +1 Jam (:14 WIB)', 'Pasca-Reset (+1H): Konfirmasi 2 candle terpenuhi, bodi H1 jam 2 searah pasca wick.']],
        skipIntro: 'Masalah: saat tren turun, jam alarm pertama sering kali harga sedang retest sebentar (membentuk ekor / wick), sehingga candle H1 masih berwarna Hijau. Jika tren utama H1 turun, namun candle H1 pada alarm pertama (misal 21:14:30) berwarna Hijau: SKIP JAM PERTAMA dan tutup MT5. Buka kembali MT5 saat Alarm Opsi +1 Jam (22:14:30) berbunyi. Jika candle H1 pada jam kedua berubah warna menjadi Merah (searah), ENTRY SELL (mendapatkan harga diskon optimal). Jika jam kedua tetap Hijau / tidak searah, SKIP TOTAL SESI TERSEBUT.',
        skip: [['Zona Terlarang belum valid', 'Harga berada di Zona Terlarang (> 161.8%) dan belum ada konfirmasi 1 candle melewati candle puncak / dasar ekstrem.'], ['Warna H1 tidak searah', 'Warna bodi candle H1 saat alarm berbunyi tidak satu warna / tidak searah dengan tren utama S&R H1.'], ['Jarak ke target mepet', 'Jarak harga ke level target Fibonacci (38.2% / 50.0%) sudah terlalu dekat / mepet (< 150 pips).'], ['Sideways murni', 'Kondisi pasar sideways murni (bodi candle H1 berjejer rata tanpa pola ayunan yang jelas).'], ['Sudah ada 1 posisi', 'Sudah terdapat 1 posisi terbuka di sesi berjalan tersebut (maksimal 1 posisi per sesi).']],
        flowNote: 'Centang dalam hati satu per satu sebelum menekan Buy / Sell.',
        flow: ['Langkah 1, verifikasi jam alarm (:14 WIB): apakah eksekusi dilakukan tepat saat alarm berbunyi (:14:30 WIB) dan belum ada posisi terbuka di sesi berjalan?', 'Langkah 2, validasi zona Fibonacci: apakah harga berada di zona 0-100% (FT), 100-38.2% (Retest), atau 100-161.8% (Lanjutan)? Jika > 161.8% tanpa break candle ekstrem: STOP.', 'Langkah 3, verifikasi warna bodi candle H1: apakah bodi candle H1 SATU WARNA dengan tren utama S&R H1? Jika YA, lanjut eksekusi. Jika TIDAK, aktifkan protokol SKIP-WAIT-H2 (tunggu jam 2).', 'Langkah 4, setting parameter exit dan tutup MT5: entry fixed 0.01 lot, pasang SL 150/200 pips dan TP 225 pips, lalu tutup MT5 saat alarm penutup (:21:30 WIB) berbunyi.'],
        tpCodes: [['TP-FT-H1 · Follow Trend (0-100%) [Jam 1]', 'Entry jam 1 (:14 WIB) zona 0-100%, bodi H1 satu warna, langsung hit TP.'], ['TP-FT-H2 · Follow Trend (0-100%) [+1 Jam]', 'Skip jam 1 (beda warna), entry jam 2 (:14 WIB) zona 0-100% bodi searah. Hit TP.'], ['TP-RET-H1 · Retest (100-38.2%) [Jam 1]', 'Entry jam 1 zona 100-38.2%, pembalikan swing terkonfirmasi dan hit TP.'], ['TP-RET-H2 · Retest (100-38.2%) [+1 Jam]', 'Skip jam 1 (wick/retest), entry jam 2 zona 100-38.2% pasca wick tersaring. Hit TP.'], ['TP-LANJ-H1 · Lanjutan (100-161.8%) [Jam 1]', 'Entry jam 1 breakout 100-161.8% terkonfirmasi 1 ekstrem + 1 break. Hit TP.'], ['TP-LANJ-H2 · Lanjutan (100-161.8%) [+1 Jam]', 'Entry jam 2 breakout 100-161.8% setelah menyaring ekor konfirmasi. Hit TP.']],
        slCodes: [['SL-FT-H1 · Follow Trend (0-100%) [Jam 1]', 'Entry Follow Trend jam 1 (0-100%), namun tren utama berbalik ke SL.'], ['SL-FT-H2 · Follow Trend (0-100%) [+1 Jam]', 'Entry Follow Trend jam 2 (+1H), namun harga mengalami fakeout ke SL.'], ['SL-RET-H1 · Retest (100-38.2%) [Jam 1]', 'Entry Retest jam 1 (100-38.2%), namun koreksi tembus terlalu dalam.'], ['SL-RET-H2 · Retest (100-38.2%) [+1 Jam]', 'Entry Retest jam 2 (+1H), namun ayunan gagal berlanjut dan menyentuh SL.'], ['SL-LANJ · Lanjutan (100-161.8%)', 'Entry Lanjutan 100-161.8%, kena rejection tajam kembali ke range.'], ['SL-WICK · Swept by Ekor / Wick', 'Arah benar, namun ekor candle sempat menyapu SL sebelum ke TP.'], ['SL-NEWS · Spike News / Volatilitas', 'Kena SL akibat lonjakan volatilitas mendadak dari berita besar.']],
        errCodes: [['ERR-FORBIDDEN · Zona Terlarang (> 161.8%)', 'Entry di area > 161.8% tanpa konfirmasi 1 candle ekstrem + 1 break.'], ['ERR-NOCOLOR · Warna Bodi Tidak Searah', 'Entry saat alarm padahal bodi candle H1 tidak satu warna dengan tren utama.'], ['ERR-MEPET · Jarak Target Mepet', 'Paksa entry saat jarak ke target Fibonacci (38.2% / 50%) terlalu dekat.'], ['ERR-OVERTRADE · Melebihi Limit Posisi', 'Entry lebih dari 1 posisi per sesi atau melebihi 3 posisi per hari.']],
        logIntro: 'Format lengkap catatan logbook (entry dan review). Kumpulkan 100 posisi tanpa mengubah SOP, lalu evaluasi dari kode entry dan kode review.',
        logFormat: '[25-NOV-2026 | 22:14 WIB] SELL GOLD | Entry: ENTRY-RET-H2 | SL: 150 | TP: 225\n[RESULT: TP (+$30.12)] Tag Review: TP-RET-H2 | Note: Retest 100-38.2%. Jam 1 beda warna, jam 2 berubah merah searah. Diskon optimal di pucuk wick.'
    };
    const SECS = [
        { n: 1, id: 'parameter', title: 'Parameter sistem dan manajemen risiko', fields: [['info', 'Parameter sistem', 'Satu baris satu butir, format: Judul | isi']] },
        { n: 2, id: 'alarm', title: 'Infrastruktur waktu dan jadwal alarm 3 sesi', fields: [['alarmNote', 'Catatan jadwal alarm'], ['alarms', 'Jadwal alarm sesi', 'Satu baris satu sesi, format: Sesi | Alarm utama | Tutup MT5 | Opsi +1 jam | Tutup opsi']] },
        { n: 3, id: 'zoning', title: 'Zoning Fibonacci dan area harga', fields: [['zones', 'Tangga zona Fibonacci', 'Satu baris satu zona, format: Judul + rentang | isi. Warna mengikuti urutan baris.'], ['unlockIntro', 'Aturan baku zona terlarang: pembuka'], ['unlock', 'Aturan baku zona terlarang: 2 syarat validasi', 'Satu baris satu syarat'], ['unlockEnd', 'Aturan baku zona terlarang: penutup']] },
        { n: 4, id: 'entry', title: 'Matriks kode entry (Fibonacci dan waktu)', fields: [['entryNote', 'Pengantar kode entry'], ['entryCodes', 'Kode entry', 'Satu baris satu kode, format: KODE · zona · waktu | syarat konfirmasi']] },
        { n: 5, id: 'skip', title: 'Aturan opsi +1 jam dan kondisi wajib skip', fields: [['skipIntro', 'Aturan Opsi +1 Jam'], ['skip', 'Kondisi wajib Skip', 'Satu baris satu butir, format: Judul | isi']] },
        { n: 6, id: 'alur', title: 'Checklist biner 4 langkah sebelum entry', fields: [['flowNote', 'Pengantar checklist'], ['flow', 'Langkah checklist', 'Satu baris satu langkah']] },
        { n: 7, id: 'tp', title: 'Kategori Take Profit (6 kode)', fields: [['tpCodes', 'Kode Take Profit', 'Satu baris satu kode, format: KODE · zona dan waktu | deskripsi']] },
        { n: 8, id: 'sl', title: 'Kategori Stop Loss (7 kode)', fields: [['slCodes', 'Kode Stop Loss', 'Satu baris satu kode, format: KODE · zona atau alasan | deskripsi']] },
        { n: 9, id: 'err', title: 'Kategori pelanggaran SOP (4 kode)', fields: [['errCodes', 'Kode pelanggaran', 'Satu baris satu kode, format: KODE · jenis pelanggaran | deskripsi']] },
        { n: 10, id: 'log', title: 'Format pencatatan jurnal 100 posisi', fields: [['logIntro', 'Pengantar format'], ['logFormat', 'Contoh catatan logbook']] }
    ];
    /* pilihan alasan entry di form Tambah trade: tiap id disimpan di trade.zone */
    const ZONES = [
        { id: 'retest', name: 'Retest / Koreksi', range: '38.2 – 100%', tone: 'a' },
        { id: 'follow', name: 'Follow Trend', range: '0.0 – 100.0%', tone: 'g' },
        { id: 'lanjut', name: 'Lanjutan Follow Trend', range: '100 – 161.8%', tone: 'g' },
        { id: 'jenuh', name: 'Ekstensi Jenuh', range: '> 161.8%', tone: 'r', banned: true, note: 'Dilarang entry' }
    ];
    const zoneOf = id => ZONES.find(z => z.id === id) || null;
    const zoneText = id => { const z = zoneOf(id); return z ? z.name + ' ' + z.range : ''; };
    const clone = o => JSON.parse(JSON.stringify(o));
    const str = v => typeof v === 'string';
    function clean(data) {
        const out = clone(DEF);
        if (!data || typeof data !== 'object') return out;
        Object.keys(TYPES).forEach(k => {
            const v = data[k], t = TYPES[k];
            if (t === 'text' && str(v)) out[k] = v;
            else if (t === 'lines' && Array.isArray(v) && v.every(str)) out[k] = v.filter(x => x.trim());
            else if (t === 'pairs' && Array.isArray(v) && v.every(p => Array.isArray(p) && str(p[0]) && str(p[1]))) out[k] = v.filter(p => p[0].trim() || p[1].trim()).map(p => [p[0], p[1]]);
        });
        return out;
    }
    const subs = [];
    function read() {
        try { const o = JSON.parse(localStorage.getItem(STORE) || 'null'); if (o && o.metode) return (o.metode.data && o.metode.v === VER) ? clean(o.metode.data) : clone(DEF); } catch (e) { }
        try { const m = JSON.parse(localStorage.getItem(LOCAL) || 'null'); if (m && m.data && m.v === VER) return clean(m.data); } catch (e) { }
        return clone(DEF);
    }
    let cur = read();
    const notify = () => subs.slice().forEach(f => { try { f(cur); } catch (e) { } });
    /* data = objek isi baru; null = kembali ke teks bawaan */
    function save(data) {
        const next = data ? clean(data) : clone(DEF);
        const same = JSON.stringify(next) === JSON.stringify(DEF);
        const m = { v: VER, data: same ? null : next, t: Date.now() };
        try { localStorage.setItem(LOCAL, JSON.stringify(m)); } catch (e) { }
        try {
            const raw = localStorage.getItem(STORE), o = raw ? JSON.parse(raw) : null;
            if (o && Array.isArray(o.accounts)) {
                o.metode = m;
                localStorage.setItem(STORE, JSON.stringify(o));
            }
            if (typeof markLocalChanged === 'function') markLocalChanged();
        } catch (e) { }
        cur = next; notify();
    }
    window.addEventListener('ej-state-applied', () => { cur = read(); notify(); });
    function useMetode() {
        const [d, setD] = React.useState(cur);
        React.useEffect(() => { const f = v => setD(v); subs.push(f); setD(cur); return () => { const i = subs.indexOf(f); if (i >= 0) subs.splice(i, 1); }; }, []);
        return d;
    }
    const toText = (k, v) => TYPES[k] === 'pairs' ? v.map(p => p[0] + (p[1] ? ' | ' + p[1] : '')).join('\n') : TYPES[k] === 'lines' ? v.join('\n') : v;
    function fromText(k, s) {
        const t = TYPES[k], rows = String(s || '').split(/\r?\n/).map(x => x.trim()).filter(Boolean);
        if (t === 'text') return String(s || '').trim();
        if (t === 'lines') return rows;
        return rows.map(r => { const i = r.indexOf('|'); return i < 0 ? [r, ''] : [r.slice(0, i).trim(), r.slice(i + 1).trim()]; });
    }
    /* indeks pencarian: tiap butir bisa dicari lewat judul atau isinya, lalu membuka bagian yang tepat */
    function searchIndex(d) {
        const L = [];
        const add = (n, title, sub, key, tab) => L.push({ n, title, sub, key: key || '', tab });
        SECS.forEach(s => add(s.n, 'Bagian ' + s.n + ': ' + s.title, 'Metode Satu Warna', 'bagian sop'));
        d.info.forEach(p => add(1, p[0], 'Metode › Parameter', p[1]));
        d.alarms.forEach(p => add(2, p[0], 'Metode › Jadwal alarm', p[1] + ' alarm sesi jam'));
        d.zones.forEach(p => add(3, p[0], 'Metode › Zona Fibonacci', p[1] + ' zona fibonacci'));
        add(3, 'Aturan baku zona terlarang', 'Metode › Zona terlarang > 161.8%', d.unlockIntro + ' ' + d.unlock.join(' ') + ' ' + d.unlockEnd + ' reset fibonacci candle ekstrem breakout');
        const cod = (n, arr, lab) => arr.forEach(p => { const i = p[0].indexOf(' \u00B7 '); add(n, i < 0 ? p[0] : p[0].slice(0, i), 'Metode › ' + lab, (i < 0 ? '' : p[0].slice(i + 3)) + ' ' + p[1]); });
        cod(4, d.entryCodes, 'Kode entry'); add(4, 'Matriks kode entry', 'Metode › Kode entry', d.entryNote + ' alasan entry');
        add(5, 'Aturan Opsi +1 Jam', 'Metode › Opsi +1 jam', d.skipIntro + ' opsi jam kedua');
        d.skip.forEach(p => add(5, p[0], 'Metode › Kondisi Skip', p[1] + ' skip lewati tidak entry'));
        d.flow.forEach((x, i) => add(6, 'Langkah ' + (i + 1), 'Metode › Checklist', x));
        cod(7, d.tpCodes, 'Kode Take Profit'); cod(8, d.slCodes, 'Kode Stop Loss'); cod(9, d.errCodes, 'Kode pelanggaran SOP');
        add(10, 'Format pencatatan jurnal', 'Metode › Logbook', d.logIntro + ' ' + d.logFormat);
        return L;
    }
    window.METODE = { DEF, SECS, TYPES, ZONES, zoneOf, zoneText, save, useMetode, toText, fromText, searchIndex, get: () => cur };
})();
