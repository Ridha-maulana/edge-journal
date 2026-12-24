/* Dua jenis libur (v5.18.5).
   1) Libur pasar dunia: day(iso). Hanya hari saat emas di MT5 benar-benar tutup. Dipakai Kalender, Alarm, dan "Sesi trading Anda" di Jam pasar.
      Dihitung dari aturan tanggal, jadi berlaku untuk tahun berapa pun:
      - Jumat Agung (Paskah dikurangi 2 hari): emas tutup.
      - Natal 25 Desember; bila jatuh Sabtu pindah ke Jumat 24, bila Minggu pindah ke Senin 26.
      - Tahun Baru 1 Januari; bila jatuh Minggu pindah ke Senin 2, bila Sabtu tidak ada libur hari kerja.
   2) Libur bursa per negara: bursa(pasar, iso) dan half(pasar, iso). Hanya informasi untuk garis waktu dan daftar "Pasar dunia".
      Tidak bisa dihitung, harus diisi dari jadwal resmi tiap tahun (NYSE, LSE, JPX, HKEX, ASX, MOM Singapura, Deutsche Boerse, pemerintah Selandia Baru,
      kalender libur BEI Peng-00171/BEI.POP/09-2025 dan Peng-00169/BEI.POP/09-2026, libur nasional Tiongkok). Data sampai 31 Desember 2027.
   Sabtu dan Minggu selalu tutup dan tidak dicatat di sini. */
"use strict";
window.LIBUR = (function () {
    const cache = {};
    /* Minggu Paskah (kalender Gregorian) */
    const easter = y => {
        const a = y % 19, b = Math.floor(y / 100), c = y % 100, d = Math.floor(b / 4), e = b % 4, f = Math.floor((b + 8) / 25), g = Math.floor((b - f + 1) / 3),
            h = (19 * a + b - d - g + 15) % 30, i = Math.floor(c / 4), k = c % 4, l = (32 + 2 * e + 2 * i - h - k) % 7, m = Math.floor((a + 11 * h + 22 * l) / 451);
        return [Math.floor((h + l - 7 * m + 114) / 31), (h + l - 7 * m + 114) % 31 + 1];
    };
    const iso = d => d.toISOString().slice(0, 10);
    const at = (y, m, d) => new Date(Date.UTC(y, m - 1, d));
    const year = y => {
        if (cache[y]) return cache[y];
        const out = {}, e = easter(y);
        out[iso(at(y, e[0], e[1] - 2))] = ['Jumat Agung', 'Emas tutup, forex tetap buka.'];
        const x = at(y, 12, 25).getUTCDay();
        out[iso(at(y, 12, x === 6 ? 24 : x === 0 ? 26 : 25))] = ['Natal', 'Forex dan emas tutup.'];
        const n = at(y, 1, 1).getUTCDay();
        if (n !== 6) out[iso(at(y, 1, n === 0 ? 2 : 1))] = ['Tahun Baru', 'Forex dan emas tutup.'];
        return (cache[y] = out);
    };
    /* day('YYYY-MM-DD') -> [nama, keterangan] atau null */
    const day = s => year(+String(s).slice(0, 4))[s] || null;
    /* libur bursa: tiap baris 'MM-DD Nama' dipisah titik koma */
    const RAW = {
        ny: {
            2026: '01-01 Tahun Baru;01-19 Hari Martin Luther King;02-16 Presidents\u2019 Day;04-03 Jumat Agung;05-25 Memorial Day;06-19 Juneteenth;07-03 Hari Kemerdekaan AS;09-07 Labor Day;11-26 Thanksgiving;12-25 Natal',
            2027: '01-01 Tahun Baru;01-18 Hari Martin Luther King;02-15 Presidents\u2019 Day;03-26 Jumat Agung;05-31 Memorial Day;06-18 Juneteenth;07-05 Hari Kemerdekaan AS;09-06 Labor Day;11-25 Thanksgiving;12-24 Natal'
        },
        lon: {
            2026: '01-01 Tahun Baru;04-03 Jumat Agung;04-06 Senin Paskah;05-04 May Day;05-25 Spring Bank Holiday;08-31 Summer Bank Holiday;12-25 Natal;12-28 Boxing Day',
            2027: '01-01 Tahun Baru;03-26 Jumat Agung;03-29 Senin Paskah;05-03 May Day;05-31 Spring Bank Holiday;08-30 Summer Bank Holiday;12-27 Natal;12-28 Boxing Day'
        },
        tok: {
            2026: '01-01 Tahun Baru;01-02 Awal tahun;01-12 Hari Kedewasaan;02-11 Hari Pendirian Negara;02-23 Ulang Tahun Kaisar;03-20 Ekuinoks Musim Semi;04-29 Hari Showa;05-04 Hari Hijau;05-05 Hari Anak;05-06 Hari Konstitusi;07-20 Hari Laut;08-11 Hari Gunung;09-21 Hari Lansia;09-22 Libur Nasional;09-23 Ekuinoks Musim Gugur;10-12 Hari Olahraga;11-03 Hari Budaya;11-23 Hari Buruh Syukur;12-31 Akhir tahun',
            2027: '01-01 Tahun Baru;01-11 Hari Kedewasaan;02-11 Hari Pendirian Negara;02-23 Ulang Tahun Kaisar;03-22 Ekuinoks Musim Semi;04-29 Hari Showa;05-03 Hari Konstitusi;05-04 Hari Hijau;05-05 Hari Anak;07-19 Hari Laut;08-11 Hari Gunung;09-20 Hari Lansia;09-23 Ekuinoks Musim Gugur;10-11 Hari Olahraga;11-03 Hari Budaya;11-23 Hari Buruh Syukur;12-31 Akhir tahun'
        },
        hkg: {
            2026: '01-01 Tahun Baru;02-17 Imlek;02-18 Imlek;02-19 Imlek;04-03 Jumat Agung;04-06 Ceng Beng;04-07 Paskah;05-01 Hari Buruh;05-25 Waisak;06-19 Perahu Naga;07-01 Hari Jadi Hong Kong;10-01 Hari Nasional;10-19 Chung Yeung;12-25 Natal',
            2027: '01-01 Tahun Baru;02-08 Imlek;02-09 Imlek;03-26 Jumat Agung;03-29 Senin Paskah;04-05 Ceng Beng;05-13 Waisak;06-09 Perahu Naga;07-01 Hari Jadi Hong Kong;09-16 Pertengahan Musim Gugur;10-01 Hari Nasional;10-08 Chung Yeung;12-27 Natal'
        },
        sha: {
            2026: '01-01 Tahun Baru;01-02 Tahun Baru;02-16 Imlek;02-17 Imlek;02-18 Imlek;02-19 Imlek;02-20 Imlek;02-23 Imlek;04-06 Ceng Beng;05-01 Hari Buruh;05-04 Hari Buruh;05-05 Hari Buruh;06-19 Perahu Naga;09-25 Pertengahan Musim Gugur;10-01 Hari Nasional;10-02 Hari Nasional;10-05 Hari Nasional;10-06 Hari Nasional;10-07 Hari Nasional',
            2027: '01-01 Tahun Baru;02-05 Imlek;02-08 Imlek;02-09 Imlek;02-10 Imlek;02-11 Imlek;02-12 Imlek;04-05 Ceng Beng;05-03 Hari Buruh;05-04 Hari Buruh;05-05 Hari Buruh;06-09 Perahu Naga;09-15 Pertengahan Musim Gugur;10-01 Hari Nasional;10-04 Hari Nasional;10-05 Hari Nasional;10-06 Hari Nasional;10-07 Hari Nasional'
        },
        sgp: {
            2026: '01-01 Tahun Baru;02-17 Imlek;02-18 Imlek;04-03 Jumat Agung;05-01 Hari Buruh;05-27 Idul Adha;06-01 Waisak;08-10 Hari Nasional;11-09 Deepavali;12-25 Natal',
            2027: '01-01 Tahun Baru;02-08 Imlek;03-10 Idul Fitri;03-26 Jumat Agung;05-17 Idul Adha;05-20 Waisak;08-09 Hari Nasional;10-28 Deepavali'
        },
        jkt: {
            2026: '01-01 Tahun Baru;01-16 Isra Mikraj;02-16 Cuti Imlek;02-17 Imlek;03-18 Cuti Nyepi;03-19 Nyepi;03-20 Cuti Lebaran;03-23 Cuti Lebaran;03-24 Cuti Lebaran;04-03 Jumat Agung;05-01 Hari Buruh;05-14 Kenaikan Isa;05-15 Cuti Kenaikan;05-27 Idul Adha;05-28 Cuti Idul Adha;06-01 Hari Pancasila;06-16 Tahun Baru Islam;08-17 Kemerdekaan;08-25 Maulid;12-24 Cuti Natal;12-25 Natal;12-31 Akhir tahun',
            2027: '01-01 Tahun Baru;01-05 Isra Mikraj;02-05 Cuti Imlek;03-08 Nyepi;03-09 Cuti Lebaran;03-10 Idul Fitri;03-11 Idul Fitri;03-12 Cuti Lebaran;03-15 Cuti Lebaran;03-25 Cuti Jumat Agung;03-26 Jumat Agung;05-06 Kenaikan Isa;05-17 Idul Adha;05-18 Cuti Idul Adha;05-19 Cuti Waisak;05-20 Waisak;06-01 Hari Pancasila;08-17 Kemerdekaan;12-24 Cuti Natal;12-31 Akhir tahun'
        },
        syd: {
            2026: '01-01 Tahun Baru;01-26 Australia Day;04-03 Jumat Agung;04-06 Senin Paskah;06-08 Ulang Tahun Raja;12-25 Natal;12-28 Boxing Day',
            2027: '01-01 Tahun Baru;01-26 Australia Day;03-26 Jumat Agung;03-29 Senin Paskah;06-14 Ulang Tahun Raja;12-27 Natal;12-28 Boxing Day'
        },
        wlg: {
            2026: '01-01 Tahun Baru;01-02 Tahun Baru;02-06 Waitangi Day;04-03 Jumat Agung;04-06 Senin Paskah;04-27 ANZAC Day;06-01 Ulang Tahun Raja;07-10 Matariki;10-26 Labour Day;12-25 Natal;12-28 Boxing Day',
            2027: '01-01 Tahun Baru;01-04 Tahun Baru;02-08 Waitangi Day;03-26 Jumat Agung;03-29 Senin Paskah;04-26 ANZAC Day;06-07 Ulang Tahun Raja;06-25 Matariki;10-25 Labour Day;12-27 Natal;12-28 Boxing Day'
        },
        fra: {
            2026: '01-01 Tahun Baru;04-03 Jumat Agung;04-06 Senin Paskah;05-01 Hari Buruh;12-24 Malam Natal;12-25 Natal;12-31 Malam Tahun Baru',
            2027: '01-01 Tahun Baru;03-26 Jumat Agung;03-29 Senin Paskah;12-24 Malam Natal;12-31 Malam Tahun Baru'
        }
    };
    /* tutup lebih awal: jam tutup waktu setempat [jam, menit] */
    const HALF = {
        ny: { at: [13, 0], d: ['2026-11-27', '2026-12-24', '2027-11-26'] },
        lon: { at: [12, 30], d: ['2026-12-24', '2026-12-31', '2027-12-24', '2027-12-31'] },
        syd: { at: [14, 10], d: ['2026-12-24', '2026-12-31', '2027-12-24', '2027-12-31'] },
        hkg: { at: [12, 0], d: ['2026-02-16', '2026-12-24', '2026-12-31', '2027-02-05', '2027-12-24', '2027-12-31'] }
    };
    const DATA = {};
    Object.keys(RAW).forEach(m => { DATA[m] = {}; Object.keys(RAW[m]).forEach(y => RAW[m][y].split(';').forEach(t => { DATA[m][y + '-' + t.slice(0, 5)] = t.slice(6); })); });
    /* bursa('ny', 'YYYY-MM-DD') -> nama libur atau ''. Tahun yang belum ada datanya: bursa selain Tokyo dan Shanghai ikut libur pasar dunia. */
    const bursa = (m, s) => {
        if (RAW[m] && RAW[m][String(s).slice(0, 4)]) return DATA[m][s] || '';
        const w = m !== 'tok' && m !== 'sha' && day(s); return w ? w[0] : '';
    };
    const half = (m, s) => HALF[m] && HALF[m].d.indexOf(s) >= 0 ? HALF[m].at : null;
    return { day, year, bursa, half };
})();
