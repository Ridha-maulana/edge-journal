/* Metode Satu Warna: isi SOP bawaan + penyimpanan teks hasil ubahan (v5.11.4).
   Teks ubahan ikut disimpan di data jurnal (edge-journal-v3, field "metode") sehingga ikut sinkron ke akun online.
   Selama belum diubah, field itu tidak ada dan aplikasi memakai teks bawaan di bawah ini. */
"use strict";
(function () {
    const STORE = 'edge-journal-v3', LOCAL = 'ej-metode-v1'; /* LOCAL: salinan di HP ini, dipakai selama data jurnal belum pernah tersimpan */
    /* tipe: pairs = baris "Judul | isi", lines = satu baris satu butir, text = satu paragraf.
       Katalog kode (entryCodes, tpCodes, slCodes, errCodes) v5.15.0: isi bawaan saja; yang tampil dan dicari dibaca dari window.CODES (diubah di Tools > Kode & Alasan). Judul = "KODE · nama", isi = deskripsi. */
    const TYPES = { info: 'pairs', alarmNote: 'text', alarms: 'pairs', zones: 'pairs', unlockIntro: 'text', unlock: 'lines', unlockEnd: 'text', entryNote: 'text', entryCodes: 'pairs', skipIntro: 'text', skip: 'pairs', flowNote: 'text', flow: 'lines', tpCodes: 'pairs', slNote: 'text', slCodes: 'pairs', errCodes: 'pairs', logIntro: 'text', logFormat: 'text' };
    const VER = 8; /* v5.14.6: katalog alasan SL baru (12 alasan, boleh banyak). v7: isi ubahan versi lama (sebelum SOP Master dengan Zona Pembalikan Arah, PDF 5 halaman) diabaikan, aplikasi memakai teks bawaan baru */
    const DEF = {
        info: [['Nama sistem', 'Metode Satu Warna (H1 Pure Mechanical System)'], ['Timeframe acuan', 'H1 Murni (Single Timeframe). Bebas dari lagging H4, mengunci harga diskon optimal di awal pergantian candle.'], ['Pasar dan ukuran lot', 'GOLD (XAU/USD) dan Major Forex Pairs. Fixed 0.01 lot (Strict Risk Management: dilarang averaging / martingale).'], ['Parameter exit', 'SL 150 pips / TP 225 pips (R:R = 1 : 1.5) atau SL 200 pips. Wajib dipasang langsung saat eksekusi posisi.'], ['Batas posisi harian', 'Maksimal 3 posisi per hari. Hanya 1 posisi per sesi: Sesi Asia, Sesi London, Sesi New York.']],
        alarmNote: 'Trading hanya dilakukan saat alarm berbunyi. Di luar jam alarm, aplikasi MT5 wajib ditutup secara disiplin.',
        alarms: [['Sesi Asia', '08:14:30 | 08:21:30 | 09:14:30 | 09:21:30'], ['Sesi London', '15:14:30 | 15:21:30 | 16:14:30 | 16:21:30'], ['Sesi New York', '20:14:30 | 20:21:30 | 21:14:30 | 21:21:30']],
        zones: [['Zona Pembalikan Arah < 0.0%', 'Area penembusan struktur 0.0%. DILARANG ENTRY (SKIP TOTAL). Bekukan analisa sampai terbentuk Support Baru dan Resistance Baru untuk tren baru.'], ['Follow Trend 0.0 – 100.0%', 'Follow Trend Utama: awal dorongan impulsif. Syarat: tren utama H1 selaras + bodi H1 SATU WARNA + ruang gerak cukup.'], ['Retest / Koreksi 38.2 – 100%', 'Area ayunan normal harga. Syarat: tren S&R selaras + bodi H1 SATU WARNA + jarak target tidak mepet.'], ['Lanjutan Follow Trend 100 – 161.8%', 'Breakout lanjutan 100%. Wajib 1 candle ekstrem + 1 candle breakout + bodi H1 SATU WARNA.'], ['Zona Jenuh > 161.8%', 'Area jenuh pergerakan impulsif. DILARANG ENTRY (SKIP TOTAL). Pembekuan analisa hingga syarat reset candle ekstrem terpenuhi.']],
        unlockIntro: '',
        unlock: ['Zona Pembalikan Arah (< 0.0%): dilarang keras entry. Jika nekat masuk, eksekusi akan dicatat sebagai pelanggaran SOP (ERR-EXT0 / ENTRY-EXT0).', 'Zona Jenuh (> 161.8%): dilarang keras entry. Jika nekat masuk sebelum reset 2 candle, eksekusi dicatat sebagai pelanggaran SOP (ERR-FORBIDDEN / ENTRY-TER).'],
        unlockEnd: '',
        entryNote: '10 kode ini yang dipilih di form Tambah eksekusi (Alasan entry). H1 = alarm utama (:14 WIB), H2 = opsi +1 jam (:14 WIB jam berikutnya). ENTRY-FT, RET dan LANJ adalah entry sah. ENTRY-EXT0 dan ENTRY-TER adalah catatan pelanggaran zona terlarang.',
        entryCodes: [['ENTRY-EXT0-H1 · Zona Pembalikan (< 0.0%) · Alarm Utama (:14 WIB)', 'Anda nekat masuk pasar saat penembusan level Fibonacci 0.0% (Jam 1) sebelum terbentuk Support & Resistance baru.'], ['ENTRY-EXT0-H2 · Zona Pembalikan (< 0.0%) · Opsi +1 Jam (:14 WIB)', 'Anda nekat masuk pasar di area penembusan Fibonacci 0.0% pada jam kedua (+1H) sebelum S&R baru terbentuk lengkap.'], ['ENTRY-FT-H1 · Follow Trend (0 - 100%) · Alarm Utama (:14 WIB)', 'Tren S&R H1 selaras + Bodi H1 SATU WARNA + Ruang cukup (Entry Sah).'], ['ENTRY-FT-H2 · Follow Trend (0 - 100%) · Opsi +1 Jam (:14 WIB)', 'Skip jam 1. Bodi H1 jam 2 berubah SATU WARNA dengan tren (Entry Sah).'], ['ENTRY-RET-H1 · Retest (100 - 38.2%) · Alarm Utama (:14 WIB)', 'Tren S&R H1 selaras + Koreksi selesai + Bodi H1 SATU WARNA (Entry Sah).'], ['ENTRY-RET-H2 · Retest (100 - 38.2%) · Opsi +1 Jam (:14 WIB)', 'Skip jam 1 (wick/retest). Bodi H1 jam 2 terkonfirmasi SATU WARNA (Entry Sah).'], ['ENTRY-LANJ-H1 · Lanjutan (100 - 161.8%) · Alarm Utama (:14 WIB)', 'Wajib 1 candle ekstrem + 1 break 100% + Bodi H1 SATU WARNA (Entry Sah).'], ['ENTRY-LANJ-H2 · Lanjutan (100 - 161.8%) · Opsi +1 Jam (:14 WIB)', 'Breakout 100-161.8% terkonfirmasi di jam kedua pasca wick (Entry Sah).'], ['ENTRY-TER-H1 · Zona Jenuh (> 161.8%) · Alarm Utama (:14 WIB)', 'Anda nekat masuk pasar saat harga berada di atas level Fibonacci 161.8% (Jam 1) tanpa adanya konfirmasi reset 2 candle.'], ['ENTRY-TER-H2 · Zona Jenuh (> 161.8%) · Opsi +1 Jam (:14 WIB)', 'Anda nekat masuk pasar di zona jenuh > 161.8% pada jam kedua (+1H) tanpa memenuhi konfirmasi reset candle ekstrem.']],
        skipIntro: 'Masalah: saat tren turun, jam alarm pertama sering kali harga sedang retest sebentar (membentuk ekor / wick), sehingga candle H1 masih berwarna Hijau. Jika tren utama H1 turun, namun candle H1 pada alarm pertama (misal 21:14:30) berwarna Hijau: SKIP JAM PERTAMA dan tutup MT5. Buka kembali MT5 saat Alarm Opsi +1 Jam (22:14:30) berbunyi. Jika candle H1 pada jam kedua berubah warna menjadi Merah (searah), ENTRY SELL (mendapatkan harga diskon optimal). Jika jam kedua tetap Hijau / tidak searah, SKIP TOTAL SESI TERSEBUT.',
        skip: [['Zona Pembalikan Arah belum selesai', 'Harga berada di Zona Pembalikan Arah (< 0.0%) dan belum terbentuk Support & Resistance baru secara utuh.'], ['Zona Jenuh belum valid', 'Harga berada di Zona Jenuh (> 161.8%) dan belum ada konfirmasi reset 1 candle melewati candle puncak / dasar ekstrem.'], ['Warna H1 tidak searah', 'Warna bodi candle H1 saat alarm berbunyi tidak satu warna / tidak searah dengan tren utama S&R H1.'], ['Jarak ke target mepet', 'Jarak harga ke level target Fibonacci (38.2% / 50.0%) sudah terlalu dekat / mepet (< 150 pips).'], ['Sideways murni', 'Kondisi pasar sideways murni (bodi candle H1 berjejer rata tanpa pola ayunan yang jelas).'], ['Sudah ada 1 posisi', 'Sudah terdapat 1 posisi terbuka di sesi berjalan tersebut (maksimal 1 posisi per sesi).']],
        flowNote: 'Centang dalam hati satu per satu sebelum menekan Buy / Sell.',
        flow: ['Langkah 1, verifikasi jam alarm (:14 WIB): apakah eksekusi dilakukan tepat saat alarm berbunyi (:14:30 WIB) dan belum ada posisi terbuka di sesi berjalan?', 'Langkah 2, validasi zona Fibonacci: apakah harga berada di zona 0-100% (FT), 100-38.2% (Retest), atau 100-161.8% (Lanjutan)? Jika < 0.0% atau > 161.8% tanpa konfirmasi: STOP.', 'Langkah 3, verifikasi warna bodi candle H1: apakah bodi candle H1 SATU WARNA dengan tren utama S&R H1? Jika YA, lanjut. Jika TIDAK, aktifkan protokol SKIP-WAIT-H2 (tunggu jam 2).', 'Langkah 4, setting parameter exit dan tutup MT5: entry fixed 0.01 lot, pasang SL 150/200 pips dan TP 225 pips, lalu tutup MT5 saat alarm penutup (:21:30 WIB) berbunyi.'],
        tpCodes: [['TP-EXT0-H1 · Zona Pembalikan (< 0.0%) [Jam 1]', 'Anda mendapatkan Target Tercapai setelah melakukan pelanggaran mengambil posisi di area penembusan angka Fibonacci 0.0% (Jam 1).'], ['TP-EXT0-H2 · Zona Pembalikan (< 0.0%) [+1 Jam]', 'Anda mendapatkan Target Tercapai setelah melakukan pelanggaran mengambil posisi di area penembusan angka Fibonacci 0.0% pada jam kedua (+1H).'], ['TP-FT-H1 · Follow Trend (0-100%) [Jam 1]', 'Entry jam 1 (:14 WIB) zona 0-100%, bodi H1 satu warna, langsung hit TP.'], ['TP-FT-H2 · Follow Trend (0-100%) [+1 Jam]', 'Skip jam 1 (beda warna), entry jam 2 (:14 WIB) zona 0-100% bodi searah. Hit TP.'], ['TP-RET-H1 · Retest (100-38.2%) [Jam 1]', 'Entry jam 1 zona 100-38.2%, pembalikan swing terkonfirmasi dan hit TP.'], ['TP-RET-H2 · Retest (100-38.2%) [+1 Jam]', 'Skip jam 1 (wick/retest), entry jam 2 zona 100-38.2% pasca wick tersaring. Hit TP.'], ['TP-LANJ-H1 · Lanjutan (100-161.8%) [Jam 1]', 'Entry jam 1 breakout 100-161.8% terkonfirmasi 1 ekstrem + 1 break. Hit TP.'], ['TP-LANJ-H2 · Lanjutan (100-161.8%) [+1 Jam]', 'Entry jam 2 breakout 100-161.8% setelah menyaring ekor konfirmasi. Hit TP.'], ['TP-TER-H1 · Zona Jenuh (> 161.8%) [Jam 1]', 'Anda mendapatkan Target Tercapai setelah melakukan pelanggaran mengambil posisi di area jenuh di atas angka Fibonacci 161.8% (Jam 1).'], ['TP-TER-H2 · Zona Jenuh (> 161.8%) [+1 Jam]', 'Anda mendapatkan Target Tercapai setelah melakukan pelanggaran mengambil posisi di area jenuh di atas angka Fibonacci 161.8% pada jam kedua (+1H).']],
        slNote: 'Satu posisi SL bisa punya beberapa penyebab. Di form Tutup posisi, pilih semua alasan yang berlaku. Zona dan waktu entry tidak diulang di sini karena sudah tercatat di Kode entry. Alasan kelompok Pelanggaran SOP ikut dihitung di Rapor DNA.',
        slCodes: [['SL-SNR · Salah menentukan area S&R', 'Area Support atau Resistance yang dipakai belum valid. Evaluasi: Tunggu S&R terbentuk utuh dan terkonfirmasi sebelum entry.'], ['SL-WARNA · Warna bodi H1 berbalik, harga lanjut Retest', 'Bodi H1 berbalik arah setelah entry, lalu harga melanjutkan Retest. Evaluasi: Pastikan bodi H1 satu warna saat alarm. Ragu = pakai Opsi +1 Jam.'], ['SL-RET · Koreksi menembus terlalu dalam', 'Koreksi Retest melewati area entry sampai kena SL. Evaluasi: Cek kedalaman koreksi sebelum entry Retest.'], ['SL-LANJ · Rejection tajam kembali ke range', 'Harga ditolak di zona Lanjutan lalu kembali ke range. Evaluasi: Waspadai entry Lanjutan yang dekat batas zona.'], ['SL-BALIK · Terjadi pembalikan arah', 'Tren utama berbalik setelah entry. Evaluasi: Bagian dari risiko, SL sudah melindungi akun. Catat tanda awal yang terlewat.'], ['SL-FAKE · Fakeout (tembus palsu)', 'Harga menembus lalu kembali ke arah semula. Evaluasi: Pertimbangkan Opsi +1 Jam bila candle belum meyakinkan.'], ['SL-WICK · Tersapu ekor / wick', 'Arah benar, namun ekor candle menyapu SL sebelum ke target. Evaluasi: Tidak ada yang diubah bila SL sudah sesuai SOP.'], ['SL-NEWS · Ada news / lonjakan volatilitas', 'Lonjakan volatilitas dari berita besar. Evaluasi: Cek kalender berita sebelum entry.'], ['SL-ZONA · Entry di zona terlarang', 'Entry di Zona Pembalikan (< 0.0%) atau Zona Jenuh (> 161.8%). Evaluasi: Bekukan analisa sampai S&R baru terbentuk atau reset terpenuhi.'], ['SL-NOCOLOR · Warna bodi tidak searah', 'Entry saat bodi H1 tidak searah atau filter +1 Jam diabaikan. Evaluasi: Ikuti checklist warna bodi sebelum entry.'], ['SL-MEPET · Jarak target mepet', 'Entry saat jarak ke target kurang dari 150 pips. Evaluasi: Skip bila jarak target mepet.'], ['SL-OVER · Melebihi limit posisi', 'Posisi ke-2 dalam satu sesi atau ke-4 dalam satu hari. Evaluasi: Maksimal 1 posisi per sesi dan 3 per hari.']],
        errCodes: [['ERR-EXT0 · Zona Pembalikan Arah (< 0.0%)', 'Anda nekat masuk pasar saat terjadi penembusan angka Fibonacci 0.0% sebelum pasar membentuk Support baru (tren turun) atau Resistance baru (tren naik).'], ['ERR-FORBIDDEN · Zona Jenuh (> 161.8%)', 'Anda nekat masuk pasar di area terlarang di atas angka Fibonacci 161.8% tanpa menunggu konfirmasi reset 1 candle ekstrem + 1 break.'], ['ERR-NOCOLOR · Warna Bodi Tidak Searah', 'Entry saat alarm padahal bodi candle H1 tidak satu warna dengan tren utama.'], ['ERR-MEPET · Jarak Target Mepet', 'Paksa entry saat jarak ke target Fibonacci (38.2% / 50%) terlalu dekat (< 150 pips).'], ['ERR-OVERTRADE · Melebihi Limit Posisi', 'Entry lebih dari 1 posisi per sesi atau melebihi 3 posisi per hari.']],
        logIntro: 'Format lengkap catatan logbook (entry dan review). Kumpulkan 100 posisi tanpa mengubah SOP, lalu evaluasi dari kode entry dan kode review.',
        logFormat: '[25-NOV-2026 | 22:14 WIB] SELL GOLD | Entry: ENTRY-RET-H2 | SL: 150 | TP: 225\n[RESULT: TARGET TERCAPAI (+$30.12)] Tag Review: TP-RET-H2 | Note: Retest 100-38.2%. Jam 1 beda warna, jam 2 berubah merah searah. Diskon optimal di pucuk wick.'
    };
    const SECS = [
        { n: 1, id: 'parameter', title: 'Parameter sistem dan manajemen risiko', fields: [['info', 'Parameter sistem', 'Satu baris satu butir, format: Judul | isi']] },
        { n: 2, id: 'alarm', title: 'Infrastruktur waktu dan jadwal alarm 3 sesi', fields: [['alarmNote', 'Catatan jadwal alarm'], ['alarms', 'Jadwal alarm sesi', 'Satu baris satu sesi, format: Sesi | Alarm utama | Tutup MT5 | Opsi +1 jam | Tutup opsi']] },
        { n: 3, id: 'zoning', title: 'Zoning Fibonacci dan area harga', fields: [['zones', 'Tangga zona Fibonacci', 'Satu baris satu zona, format: Judul + rentang | isi. Warna mengikuti urutan baris.'], ['unlockIntro', 'Aturan baku zona terlarang: pembuka'], ['unlock', 'Aturan baku zona terlarang (< 0.0% dan > 161.8%)', 'Satu baris satu aturan'], ['unlockEnd', 'Aturan baku zona terlarang: penutup']] },
        { n: 4, id: 'entry', title: 'Matriks kode entry (Fibonacci dan waktu, 10 kode)', fields: [['entryNote', 'Pengantar kode entry'], ['entryCodes', 'Kode entry', 'Satu baris satu kode, format: KODE · zona · waktu | syarat konfirmasi']] },
        { n: 5, id: 'skip', title: 'Aturan opsi +1 jam dan kondisi wajib skip', fields: [['skipIntro', 'Aturan Opsi +1 Jam'], ['skip', 'Kondisi wajib Skip', 'Satu baris satu butir, format: Judul | isi']] },
        { n: 6, id: 'alur', title: 'Checklist biner 4 langkah sebelum entry', fields: [['flowNote', 'Pengantar checklist'], ['flow', 'Langkah checklist', 'Satu baris satu langkah']] },
        { n: 7, id: 'tp', title: 'Katalog Take Profit: Target Tercapai (10 kode)', fields: [['tpCodes', 'Kode Take Profit', 'Satu baris satu kode, format: KODE · zona dan waktu | deskripsi']] },
        { n: 8, id: 'sl', title: 'Alasan Stop Loss: pilih satu atau lebih (12 alasan)', fields: [['slNote', 'Pengantar alasan SL'], ['slCodes', 'Alasan Stop Loss', 'Satu baris satu alasan, format: KODE · nama alasan | deskripsi dan evaluasi']] },
        { n: 9, id: 'err', title: 'Kategori pelanggaran SOP (5 kode)', fields: [['errCodes', 'Kode pelanggaran', 'Satu baris satu kode, format: KODE · jenis pelanggaran | deskripsi']] },
        { n: 10, id: 'log', title: 'Format pencatatan jurnal 100 posisi', fields: [['logIntro', 'Pengantar format'], ['logFormat', 'Contoh catatan logbook']] }
    ];
    /* pilihan alasan entry di form Tambah trade: tiap id disimpan di trade.zone */
    const ZONES = [
        { id: 'retest', name: 'Retest / Koreksi', range: '38.2 – 100%', tone: 'a' },
        { id: 'follow', name: 'Follow Trend', range: '0.0 – 100.0%', tone: 'g' },
        { id: 'lanjut', name: 'Lanjutan Follow Trend', range: '100 – 161.8%', tone: 'g' },
        { id: 'jenuh', name: 'Zona Jenuh', range: '> 161.8%', tone: 'r', banned: true, note: 'Dilarang entry' },
        { id: 'balik', name: 'Zona Pembalikan Arah', range: '< 0.0%', tone: 'r', banned: true, note: 'Dilarang entry' }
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
    /* v5.17.3: jam alarm sesi tetap 08:14 / 15:14 / 20:14 (London 15:14 sejak v5.17.19). Baris jadwal lama yang belum diubah pengguna diganti jam baru, baris yang sudah diubah dibiarkan. */
    const OLD_AL = { 'Sesi Asia': '09:14:30 | 09:21:30 | 10:14:30 | 10:21:30', 'Sesi London': ['17:14:30 | 17:21:30 | 18:14:30 | 18:21:30', '16:14:30 | 16:21:30 | 17:14:30 | 17:21:30'], 'Sesi New York': '21:14:30 | 21:21:30 | 22:14:30 | 22:21:30' };
    function fixAl(d) {
        if (d && Array.isArray(d.alarms)) d.alarms = d.alarms.map(p => [].concat(OLD_AL[p[0]] || []).indexOf(p[1]) >= 0 ? [p[0], (DEF.alarms.find(q => q[0] === p[0]) || p)[1]] : p);
        return d;
    }
    function read() {
        try { const o = JSON.parse(localStorage.getItem(STORE) || 'null'); if (o && o.metode) return (o.metode.data && o.metode.v === VER) ? fixAl(clean(o.metode.data)) : clone(DEF); } catch (e) { }
        try { const m = JSON.parse(localStorage.getItem(LOCAL) || 'null'); if (m && m.data && m.v === VER) return fixAl(clean(m.data)); } catch (e) { }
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
        add(3, 'Aturan baku zona terlarang', 'Metode › Zona terlarang < 0.0% dan > 161.8%', d.unlockIntro + ' ' + d.unlock.join(' ') + ' ' + d.unlockEnd + ' reset fibonacci candle ekstrem breakout pembalikan arah tembus 0.0 support resistance baru');
        const cod = (n, arr, lab) => arr.forEach(p => { const i = p[0].indexOf(' \u00B7 '); add(n, i < 0 ? p[0] : p[0].slice(0, i), 'Metode › ' + lab, (i < 0 ? '' : p[0].slice(i + 3)) + ' ' + p[1]); });
        const live = (t, k) => window.CODES ? window.CODES.pairs(t) : d[k];
        cod(4, live('en', 'entryCodes'), 'Kode entry'); add(4, 'Matriks kode entry', 'Metode › Kode entry', d.entryNote + ' alasan entry');
        add(5, 'Aturan Opsi +1 Jam', 'Metode › Opsi +1 jam', d.skipIntro + ' opsi jam kedua');
        d.skip.forEach(p => add(5, p[0], 'Metode › Kondisi Skip', p[1] + ' skip lewati tidak entry'));
        d.flow.forEach((x, i) => add(6, 'Langkah ' + (i + 1), 'Metode › Checklist', x));
        cod(7, live('tp', 'tpCodes'), 'Kode Take Profit'); add(8, 'Alasan Stop Loss', 'Metode › Alasan SL', d.slNote + ' penyebab sl banyak alasan'); cod(8, live('sl', 'slCodes'), 'Alasan Stop Loss'); cod(9, live('er', 'errCodes'), 'Kode pelanggaran SOP');
        add(10, 'Format pencatatan jurnal', 'Metode › Logbook', d.logIntro + ' ' + d.logFormat);
        return L;
    }
    window.METODE = { DEF, SECS, TYPES, ZONES, zoneOf, zoneText, save, useMetode, toText, fromText, searchIndex, get: () => cur };
})();
