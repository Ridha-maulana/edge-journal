/* Analisa sebelum entry (v5.16.9, tanya-jawab v5.16.10, alarm + popup tetap v5.16.11). Setelah alarm sesi berbunyi (jam 08, 09, 15, 16, 20, 21 menit :14 sampai :59), analisa wajib dijawab sebelum posisi ditambah.
   Alur: 4 pertanyaan berurutan (S&R dikonfirmasi M30, sedang tren, area Fibonacci, candle searah tren). Jawaban "Tidak" tetap lanjut sampai akhir.
   v5.17.12: pertanyaan 3 ditambah arah tren (naik / turun). Butir CND-02 jadi pertanyaan warna candle: Follow Trend dan Lanjutan searah tren (naik hijau, turun merah), Retest / Koreksi kebalikan (naik merah, turun hijau). Area terlarang tidak menanyakan arah.
   Aturan:
   - Hasil analisa tersimpan sampai satu posisi ditambah (manual atau upload screenshot MT5) atau ada analisa baru. Hangus saat sesi baru dimulai.
     ok = semua Ya dan area Follow Trend / Retest / Lanjutan: kode ENTRY-FT/RET/LANJ-H1/H2. Area Pembalikan / Zona Jenuh = terlarang (kode terlarang terisi, tercatat pelanggaran Zona).
     Ada jawaban Tidak = tanpa kode, posisi tetap bisa ditambah dengan peringatan dan tercatat Tidak sesuai analisa.
   - Posisi baru dicap trade.an: objek { i, t, z, h, ok } bila ada analisa, 0 bila tanpa analisa. Rapor DNA membaca cap ini (flag A tanpa analisa, S tidak sesuai analisa).
     Cap hanya dipasang untuk posisi yang dibuka dalam 3 jam terakhir (bukan isi ulang data lama).
   - Setelah posisi disimpan: "Sesi diambil di alarm ini?" Ya = sisa alarm susulan sesi itu (opsi +1 jam) dilewati hari ini.
   - Alarm sesi baru: "Posisi sesi sebelumnya masih running?" Ya = analisa dibatalkan (bukan pelanggaran), ditanya lagi di alarm +1 jam.
   - v5.17.2: berlaku per akun dan per sesi (CFG.sess, dicentang di Tools). Alarm sesi memakai tombol analisa bila ada akun yang mencentang sesi itu. Mode uji: slot alarm dipalsukan supaya alur bisa dicoba kapan saja (tidak dihitung pelanggaran, tidak mematikan alarm).
   - v5.16.11: popup pertanyaan tidak bisa ditutup (S.open disimpan, muncul lagi di pertanyaan yang belum dijawab saat aplikasi dibuka ulang, sampai selesai atau sesi berganti).
     Dibuka dari layar alarm (tombol Mulai analisa, ringGate) atau tombol Buat analisa di form. Hasil: Tambah posisi / upload file (tanya sekarang atau nanti) / hapus.
     Upload nanti: S.pu menyimpan hasil analisa sampai screenshot MT5 di-upload dan posisinya disimpan (status Menunggu upload di menu tambah dan form).
   - v5.17.8: hasil analisa asli (S.cur) dan hasil Mode uji (S.tc) disimpan terpisah. Mode uji tidak pernah menimpa atau menghapus hasil asli, dan draf analisa asli disimpan saat Mode uji dinyalakan lalu dikembalikan saat dimatikan.
     Hasil asli juga disalin ke kunci ej-ana-real yang ikut tersimpan online (js/lib/prefs-sync.js), jadi kartu info tetap ada setelah aplikasi dipasang ulang atau file zip baru diunggah. Kartu hilang hanya bila sesi baru dimulai, posisi sudah ditambah, atau ada analisa baru.
   v5.17.66: jam sesi dan jumlah analisa dibaca dari halaman Alarm (EJAlarm.sched). Alarm utama = Analisa 1, tiap alarm susulan berjenis Analisa = Analisa 2, 3, dan seterusnya. Satu sesi boleh dianalisa berkali-kali, tetapi sesi yang sudah diambil (Ya, ambil posisi) melewati sisa analisa. Analisa 3 memakai kode H3, Analisa 4 kode H4, Analisa ke-5 dan seterusnya kode H4.
   Pengaturan (ej-ana-cfg) dan hasil analisa asli (ej-ana-real) ikut tersimpan online lewat js/lib/prefs-sync.js; status berjalan lainnya (ej-ana-st: draf, popup terbuka, hasil uji) tetap di HP ini. */
"use strict";
window.ANA = (function () {
    const KC = 'ej-ana-cfg', KS = 'ej-ana-st', KR = 'ej-ana-real', KP = 'ej-ana-pu', MIN = 60000, HR = 3600000;
    const rd = (k, d) => { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch (e) { return d; } };
    const wr = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { } };
    const pad = n => String(n).padStart(2, '0');
    const ymd = d => d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
    /* zona: urutan tampil di pertanyaan 3. ZK = zona yang boleh entry */
    const ZK = ['follow', 'retest', 'lanjut'];
    const ZALL = ['balik', 'follow', 'retest', 'lanjut', 'jenuh'];
    const ZN = { balik: ['Pembalikan', '< 0%'], follow: ['Follow Trend', '0 – 100%'], retest: ['Retest / Koreksi', '100 – 38.2%'], lanjut: ['Lanjutan Follow Trend', '100 – 161.8%'], jenuh: ['Zona Jenuh', '> 161.8%'] };
    const ZSUB = { balik: 'Fibonacci 0 ke bawah', follow: 'Fibonacci 0 ke 100%', retest: 'Fibonacci 100 ke 38.2%', lanjut: 'Fibonacci 100 ke 161.8%', jenuh: 'Fibonacci di atas 161.8%' };
    /* v5.17.35: pertanyaan 3 berupa 5 pertanyaan ceklis, satu per area; area yang dicentang menyalakan tombol hasilnya */
    const ZQ = {
        balik: ['< 0%', 'Apakah harga sudah melewati Fibonacci 0%, yaitu ada di area < 0%?', 'Centang bila ya. Ini area pembalikan, terlarang.'],
        follow: ['0 – 100%', 'Apakah harga sudah sampai di Fibonacci 50–38,2% lalu mulai balik arah ke 100%?', 'Pantulan dari koreksi, kembali searah tren.'],
        retest: ['100 – 38,2%', 'Apakah harga masih di bawah Fibonacci 100% dan di atas 50–38,2%, masih satu arah dan belum ada pembalikan?', 'Harga sedang koreksi menuju area 50–38,2%.'],
        lanjut: ['100 – 161,8%', 'Apakah harga sudah melewati Fibonacci 100% dan masih di bawah 161,8%?', 'Harga lanjut searah tren melewati 100%.'],
        jenuh: ['> 161,8%', 'Apakah harga sudah melewati Fibonacci 161,8%?', 'Terlalu jauh, area jenuh dan terlarang.']
    };
    const isForb = z => z === 'balik' || z === 'jenuh';
    /* v5.17.66: sesi dan slot analisa dibaca dari halaman Alarm (EJAlarm.sched). SS, PREV, TS diubah di tempat tiap alarm berubah, jadi referensi lama tetap benar.
       SS = [id, nama, menit mulai] urut jam mulai. SCH = sesi lengkap dengan slot: Analisa 1 (alarm utama), Analisa 2, 3, dan seterusnya (alarm susulan berjenis Analisa). */
    const SS = [], PREV = {}, TS = []; let SCH = [];
    const DEFSCH = [['asia', 'Asia', 8 * 60 + 14], ['london', 'London', 15 * 60 + 14], ['ny', 'New York', 20 * 60 + 14]].map(x => ({ id: x[0], name: x[1], start: x[2], slots: [0, 60].map((o, k) => ({ h: k + 1, off: o, min: (x[2] + o) % 1440 })) }));
    function refreshSch() {
        let L = null; try { L = window.EJAlarm && window.EJAlarm.sched ? window.EJAlarm.sched() : null; } catch (e) { }
        SCH = L && L.length ? L : DEFSCH;
        SS.length = 0; SCH.forEach(x => SS.push([x.id, x.name, x.start]));
        Object.keys(PREV).forEach(k => delete PREV[k]); SCH.forEach((x, i) => { PREV[x.id] = SCH[(i + SCH.length - 1) % SCH.length].name; });
        TS.length = 0; SCH.forEach(x => x.slots.forEach(sl => TS.push(x.id + '|' + sl.h)));
    }
    refreshSch();
    const schOf = id => SCH.find(x => x.id === id);
    /* pertanyaan: urutan tetap, teks boleh diubah di Tools */
    const QK = ['sr', 'tr', 'zone', 'cd'];
    const QL = { sr: 'S&R dikonfirmasi M30', tr: 'Sedang tren', zone: 'Area posisi', cd: 'Candle searah tren' };
    const QD = {
        sr: { t: 'Apakah kamu sudah menentukan area Support dan Resistance, dan sudah dikonfirmasi di timeframe M30?', s: 'Candle area S&R dipastikan di M30, bukan hanya di H1.' },
        tr: { t: 'Apakah sekarang sedang tren?', s: 'Bukan sideways dan bukan baru berbalik.' },
        zone: { t: 'Di mana area posisi harga sekarang?', s: '' },
        cd: { t: 'Apakah candle H1 sudah memenuhi syarat entry?', s: 'Centang butir yang terpenuhi. Warna ditentukan dari area dan arah tren di pertanyaan 3.' }
    };
    /* v5.17.4: butir ceklis fisik tiap pertanyaan (Dokumen Master Spesifikasi Ceklis SOP H1). Pertanyaan 3 tetap pilihan area. */
    /* v5.17.37: pertanyaan tambahan di pertanyaan 3 (di bawah arah tren), hanya untuk area Retest: jarak entri cukup untuk TP. Dicentang = cukup. Tidak dicentang = tidak boleh entry. */
    const JK = ['JRK-01', 'Jarak entri cukup untuk TP', 'Tidak mendekati angka Fibonacci 38% atau 0%.'];
    /* v5.17.44: pertanyaan 1 dan 2 mengikuti dokumen "4 Pertanyaan Lengkap & Contoh Gambar". P1 dua butir (Resistance, Support M30). P2 satu poin tren dan satu poin sideways; bila poin tren dipilih, arah tren (naik / turun) dipilih di pertanyaan 2 juga. Sideways = pertanyaan 3 dan 4 dilewati. */
    const CK = {
        sr: [['SR-01', 'Area Resistance M30', 'Terlihat pantulan atau penolakan harga yang tegas pada batas atas di timeframe M30 (bisa dalam tren naik maupun tren turun).'],
            ['SR-02', 'Area Support M30', 'Terlihat pantulan atau penolakan harga yang tegas pada batas bawah di timeframe M30 (bisa dalam tren turun maupun tren naik).']],
        trn: [['TRN-01', 'Ciri pola tren', 'Struktur ayunan bertingkat searah (tren naik maupun tren turun). Memilih poin ini membuka pilihan arah tren.']],
        sdw: [['SDW-01', 'Ciri pola sideways', 'Harga bergerak menyamping, tumpang tindih (overlap), dan bolak-balik di rentang sempit. Bila dicentang, pertanyaan 3 dan 4 dilewati.']],
        cd: [['CND-01', 'H1 & M30 belum lewat setengah SL', 'Jangan masuk bila candle H1 dan M30 sudah running lebih dari setengah batas Stop Loss (contoh SL 150 pip: sudah lewat 75 pip = jangan masuk). Centang bila belum lewat, jangan centang bila sudah.'],
            ['CND-02', 'Bodi H1 satu warna searah', 'Bodi H1 tertutup SATU WARNA murni: hijau untuk Buy, merah untuk Sell.'],
            ['CND-03', 'Didorong bodi, bukan wick', 'Arah pergerakan didorong bodi murni, bukan ekor penolakan yang berlawanan.']]
    };
    /* v5.17.44: poin tren dan poin sideways saling meniadakan. side = poin sideways dicentang, trend = poin tren dicentang, weak = belum memilih */
    function trendOf(ck) {
        const t = CK.trn.filter(x => ck && ck[x[0]]).length, w = CK.sdw.filter(x => ck && ck[x[0]]).length;
        return { t, w, v: w > 0 ? 'side' : t > 0 ? 'trend' : 'weak' };
    }
    const subs = []; let ui = null;
    /* v5.17.2: sess = { idAkun: ['asia','london','ny'] } sesi yang dianalisa per akun. null = semua akun, semua sesi. Akun yang belum ada di daftar = semua sesi. Pengaturan lama (scope all / sel + accs) diubah otomatis. */
    const cfg0 = () => {
        const c = Object.assign({ on: true, askTaken: true, muteH2: true, askPrev: true, qs: null, sess: null, test: false, ts: 'asia|1' }, rd(KC, {}));
        if (c.scope === 'sel' && !c.migrated && !(c.sess && typeof c.sess === 'object')) {
            const all = SS.map(x => x[0]), sel = c.accs || [], m = {};
            accounts().forEach(a => { m[a.id] = sel.indexOf(a.id) >= 0 ? all.slice() : []; });
            c.sess = m;
        }
        delete c.scope; delete c.accs; delete c.migrated;
        return c;
    };
    let CFG = cfg0();
    let S = Object.assign({ cur: null, tc: null, drR: null, dec: {}, dr: null, open: null, pu: null }, rd(KS, {}));
    /* hasil asli ikut online (ej-ana-real). Yang lebih baru menang; id sama: yang sudah dipakai menang. Hasil uji lama yang tersimpan di S.cur dipindah ke S.tc. */
    const newerAna = (a, b) => !b || (!!a && (a.id === b.id ? (!!a.used && !b.used) || (a.ub || []).length > (b.ub || []).length : (a.t || 0) > (b.t || 0)));
    /* v5.17.36: status Menunggu upload (S.pu) ikut online lewat kunci ej-ana-pu. Saat selesai dipakai ditulis penanda gone supaya HP lain ikut menghapus. */
    const newerPu = (a, b) => !b || (!!a && (a.id === b.id ? (!!a.gone && !b.gone) || (a.ub || []).length > (b.ub || []).length : (a.t || 0) > (b.t || 0)));
    let puId = '', puRaw = '';
    function wrPu() {
        const p = S.pu;
        if (p) { const j = JSON.stringify(p); if (j !== puRaw) { puRaw = j; try { localStorage.setItem(KP, j); } catch (e) { } } puId = p.id; }
        else if (puId) { const j = JSON.stringify({ id: puId, gone: 1, t: Date.now() }); puRaw = j; puId = ''; try { localStorage.setItem(KP, j); } catch (e) { } }
    }
    function mergePu() { const kp = rd(KP, null); if (!kp) return; if (newerPu(kp, S.pu)) { S.pu = kp.gone ? null : kp; puRaw = JSON.stringify(kp); } puId = S.pu ? S.pu.id : ''; }
    function wrReal() { if (S.cur && !S.cur.test) wr(KR, S.cur); }
    function mergeReal() { const kr = rd(KR, null); if (kr && !kr.test && newerAna(kr, S.cur)) S.cur = kr; }
    if (S.cur && S.cur.test) { if (!S.tc) S.tc = S.cur; S.cur = null; }
    mergeReal(); wrReal();
    function prune() { const lim = ymd(new Date(Date.now() - 4 * 86400000)); Object.keys(S.dec).forEach(k => { const d = k.split('|')[1]; if (d && d < lim) delete S.dec[k]; }); }
    prune();
    mergePu(); if (S.pu && S.pu.t < Date.now() - 3 * 86400000) S.pu = null; wrPu();
    const K = (t, sk, h) => (CFG.test ? '~' : '') + t + '|' + sk + (h ? '|' + h : '');
    function notify() { subs.slice().forEach(f => { try { f(); } catch (e) { } }); try { window.dispatchEvent(new Event('ej-ana-change')); } catch (e) { } }
    function save() { wr(KS, S); wrPu(); notify(); }
    function clearTest() { S.tc = null; S.open = null; Object.keys(S.dec).forEach(k => { if (k[0] === '~') delete S.dec[k]; }); }
    function setCfg(p) {
        const was = CFG.test, ts = CFG.ts; CFG = Object.assign({}, CFG, p); wr(KC, CFG);
        if (was !== CFG.test || (CFG.test && ts !== CFG.ts)) {
            if (was !== CFG.test) { if (CFG.test) { S.drR = S.dr; S.dr = null; } else { S.dr = S.drR || null; S.drR = null; } } else S.dr = null;
            clearTest(); ui = null; wr(KS, S);
        }
        notify();
    }

    /* ===== Teks pertanyaan ===== */
    const qs = k => { const o = CFG.qs && CFG.qs[k]; return { t: (o && String(o.t || '').trim()) || QD[k].t, s: o && o.t ? String(o.s || '') : QD[k].s }; };
    function setQ(k, v) { const all = Object.assign({}, CFG.qs || {}); all[k] = { t: String(v.t || '').trim().slice(0, 140), s: String(v.s || '').trim().slice(0, 140) }; if (!all[k].t) delete all[k]; setCfg({ qs: all }); }
    function resetQs() { setCfg({ qs: null }); }
    const qsDefault = () => !CFG.qs || !Object.keys(CFG.qs).length;

    /* ===== Akun ===== */
    function store() { try { return JSON.parse(localStorage.getItem('edge-journal-v3') || '{}'); } catch (e) { return {}; } }
    function accounts() { const s = store(); return (s.accounts || []).map(a => ({ id: a.id, name: a.name || 'Akun', n: (a.trades || []).length })); }
    function activeId() { const s = store(); return s.activeAccountId || ((s.accounts || [])[0] || {}).id || ''; }
    /* akun aid mengerjakan analisa di sesi sid? */
    function accOn(aid, sid) { const m = CFG.sess; if (!m || typeof m !== 'object' || !Array.isArray(m[aid])) return true; return m[aid].indexOf(sid) >= 0; }
    const sessOn = aid => SS.map(x => x[0]).filter(id => accOn(aid, id));
    function setAccSess(aid, list) {
        const m = Object.assign({}, CFG.sess || {}); accounts().forEach(a => { if (!Array.isArray(m[a.id])) m[a.id] = SS.map(x => x[0]); });
        m[aid] = SS.map(x => x[0]).filter(id => list.indexOf(id) >= 0); setCfg({ sess: m });
    }
    /* sid = sesi (asia / london / ny), bawaan sesi sekarang. Berlaku bila akun aktif mencentang sesi itu */
    const applies = sid => CFG.test || accOn(activeId(), sid || sessOf(Date.now()).id);
    /* ada akun mana pun yang mencentang sesi sid (dipakai alarm sesi, karena alarm tidak terikat akun) */
    const anyOn = sid => CFG.test || accounts().some(a => accOn(a.id, sid));

    /* ===== Waktu: sesi dan slot alarm ===== */
    function sessOf(ts) {
        const d = new Date(ts), m = d.getHours() * 60 + d.getMinutes(); let s = null;
        SS.forEach(x => { if (m >= x[2]) s = x; });
        if (s) return { id: s[0], name: s[1], sk: ymd(d) + '|' + s[0], start: new Date(d.getFullYear(), d.getMonth(), d.getDate(), Math.floor(s[2] / 60), s[2] % 60).getTime() };
        const l = SS[SS.length - 1], p = new Date(d.getFullYear(), d.getMonth(), d.getDate() - 1, Math.floor(l[2] / 60), l[2] % 60);
        return { id: l[0], name: l[1], sk: ymd(p) + '|' + l[0], start: p.getTime() };
    }
    const hmOf = min => pad(Math.floor(min / 60)) + ':' + pad(min % 60);
    const slotTime = (sid, h) => { const sc = schOf(sid), sl = sc && sc.slots.find(x => x.h === h); return sl ? hmOf(sl.min) : ''; };
    const slotCount = sid => { const sc = schOf(sid); return sc ? sc.slots.length : 0; };
    const sessName = id => (SS.find(x => x[0] === id) || [])[1] || '';
    /* semua slot sebuah sesi dengan jendelanya: dari jam slot sampai pergantian jam, paling jauh sampai slot berikutnya atau sesi berikutnya */
    function slotList(ss) {
        const sc = schOf(ss.id); if (!sc) return [];
        const i = SCH.indexOf(sc), gap = ((SCH[(i + 1) % SCH.length].start - sc.start + 1440) % 1440) || 1440, end = ss.start + gap * 60000;
        return sc.slots.map((sl, k) => {
            const a = ss.start + sl.off * 60000, nx = k + 1 < sc.slots.length ? ss.start + sc.slots[k + 1].off * 60000 : end, d = new Date(a);
            return { id: ss.id, name: ss.name, sk: ss.sk, h: sl.h, hour: d.getHours(), time: pad(d.getHours()) + ':' + pad(d.getMinutes()), a, b: Math.min(nx, end, a + (60 - d.getMinutes()) * 60000) };
        }).filter(x => x.b > x.a);
    }
    function realSlot(ts) {
        const hit = slotList(sessOf(ts)).find(x => ts >= x.a && ts < x.b); if (!hit) return null;
        return { id: hit.id, name: hit.name, sk: hit.sk, h: hit.h, hour: hit.hour, time: hit.time };
    }
    function slotAt(ts) {
        if (CFG.test) {
            const p = String(CFG.ts || 'asia|1').split('|'), id = p[0], sc = schOf(id); if (!sc) return null;
            const h = sc.slots.some(x => x.h === +p[1]) ? +p[1] : 1, sl = sc.slots.find(x => x.h === h) || sc.slots[0];
            return { id, name: sessName(id), sk: sessOf(ts).sk, h, hour: Math.floor(sl.min / 60), time: hmOf(sl.min), test: 1 };
        }
        return realSlot(ts);
    }

    /* ===== Kode hasil analisa ===== */
    function codeFor(z, h) {
        const E = (window.ENC && window.ENC.ofZone) ? window.ENC.ofZone(z).filter(e => !e.hidden) : [];
        const hh = h > 4 ? 4 : h, e = E.find(x => x.h === hh) || E[0]; return e ? e.code : '';
    }
    const zoneOfCode = c => (window.ENC && window.ENC.zoneOf) ? window.ENC.zoneOf(c) : '';

    /* ===== v5.18.5: catatan harian analisa (dipakai popup tanggal di Kalender) =====
       { 'YYYY-MM-DD': { 'sesi|h': { t, u, ok, z, forb, side, no: [kode butir], code, r } } }. r = keputusan: yes, up, no, del, run.
       Disimpan 180 hari dan ikut online lewat js/lib/prefs-sync.js. Mode uji tidak dicatat. */
    const KG = 'ej-ana-log';
    function logPut(sk, hh, patch) {
        if (CFG.test || !sk) return;
        const p = sk.split('|'), L = rd(KG, {}), d = L[p[0]] || (L[p[0]] = {}), key = p[1] + '|' + hh;
        d[key] = Object.assign({}, d[key], patch, { u: Date.now() });
        const lim = ymd(new Date(Date.now() - 180 * 86400000)); Object.keys(L).forEach(k => { if (k < lim) delete L[k]; });
        wr(KG, L);
    }
    const butirIds = no => (no || []).map(x => x === 'Pola tren belum dipilih' ? 'TRN-01' : (/^[A-Z]{2,3}-\d\d/.exec(x) || [''])[0]).filter(Boolean);
    function logAna(c) { logPut(c.sk, c.h, { t: c.t, ok: !!c.ok, z: c.zone || '', forb: !!c.forb, side: c.side ? 1 : 0, no: butirIds(c.no), code: c.code || '', r: '' }); }
    function butirName(id) { const all = [].concat(CK.sr, CK.trn, CK.sdw, CK.cd, [JK]); const x = all.find(y => y[0] === id); return x ? x[1] : id; }
    /* baris per sesi yang dicentang akun aktif, untuk satu tanggal */
    function dayLog(iso) {
        const d = rd(KG, {})[iso] || {}, aid = activeId();
        return SS.filter(x => accOn(aid, x[0])).map(x => ({ id: x[0], name: x[1], time: hmOf(x[2]), items: Object.keys(d).filter(k => k.split('|')[0] === x[0]).map(k => Object.assign({ h: +k.split('|')[1] }, d[k])).sort((a, b) => a.h - b.h) }));
    }

    /* ===== Status ===== */
    /* v5.17.14: analisa dipakai per akun. Satu hasil analisa berlaku untuk semua akun yang mencentang sesi itu, dan tiap akun boleh memakainya satu kali */
    const usedBy = (c, aid) => !!c && (!!c.used || (c.ub || []).indexOf(aid || activeId()) >= 0);
    const appliesTo = c => accounts().filter(a => accOn(a.id, c.sid));
    function markUsed(c) { const aid = activeId(), ub = (c.ub || []).slice(); if (ub.indexOf(aid) < 0) ub.push(aid); return Object.assign({}, c, { ub, used: appliesTo(c).every(a => ub.indexOf(a.id) >= 0) }); }
    function scope(c) { const ub = (c && c.ub) || [], ap = appliesTo(c || {}); return ap.length < 2 ? null : { used: ap.filter(a => ub.indexOf(a.id) >= 0).map(a => a.name), left: ap.filter(a => ub.indexOf(a.id) < 0).map(a => a.name) }; }
    function cur(now) { const c = CFG.test ? S.tc : S.cur; if (!c || usedBy(c)) return null; return sessOf(now || Date.now()).sk === c.sk ? c : null; }
    function banner(now) {
        const ss = sessOf(now); if (!CFG.on || !applies(ss.id)) return null;
        const sl = slotAt(now);
        if (S.dec[K('T', ss.sk)]) return null;
        const c = cur(now);
        if (c) return c.ok ? { k: 'ready', code: c.code, cur: c } : { k: 'bad', cur: c };
        if (sl && S.dec[K('R', sl.sk, sl.h)]) return null;
        if (sl) return { k: 'pending', slot: sl };
        return null;
    }
    function openPositions() {
        try { const s = store(); const a = (s.accounts || []).find(x => x.id === s.activeAccountId) || (s.accounts || [])[0]; return ((a && a.trades) || []).filter(t => t.status === 'open').sort((x, y) => String(y.date).localeCompare(String(x.date))); } catch (e) { return []; }
    }

    /* ===== Alur sheet ===== */
    const getUi = () => ui;
    function setUi(v) { ui = v; notify(); }
    function close() { if (ui && ui.v === 'taken') { ui = null; notify(); return; } setUi(null); }
    /* v5.17.19: di alarm opsi kedua (H2), kalau di sesi yang sama ada posisi dari analisa alarm pertama (hasil menunggu upload, hasil yang sudah dipakai, atau posisi terbuka di aplikasi), tanya dulu apakah posisi itu masih running. Analisa baru tidak menimpa hasil lama sebelum pertanyaan ini dijawab. */
    function sameOf(sl) {
        if (CFG.test || sl.h < 2 || S.dec[K('R', sl.sk, sl.h - 1)]) return null;
        const pu = pending(), c = S.cur && S.cur.sk === sl.sk && S.cur.h < sl.h && usedBy(S.cur) ? S.cur : null, op = openPositions();
        const p = pu && pu.sk === sl.sk ? pu : null;
        return (p || c || op.length) ? { pu: p, c, open: op } : null;
    }
    function needPrev(sl) { return CFG.askPrev && !S.dec[K('P', sl.sk, sl.h)] && (sl.h === 1 || !!S.dec[K('R', sl.sk, sl.h - 1)] || !!sameOf(sl)); }
    function start() {
        const now = Date.now(), sl = slotAt(now); if (!sl || ui) return;
        const c = cur(now); if (c && c.h === sl.h && !CFG.test) { setUi({ v: 'result', sl, c }); return; }
        if (!needPrev(sl) && gateUp(sl)) return;
        if (needPrev(sl)) { S.open = { v: 'prev', sl, test: CFG.test ? 1 : 0 }; wr(KS, S); setUi({ v: 'prev', sl, open: openPositions(), same: sameOf(sl) }); return; }
        openAna(sl);
    }
    const blankDr = () => ({ sr: null, tr: null, zone: null, cd: null, ck: {}, zs: null, dir: null });
    /* v5.17.12: arah tren sekarang (up / down) dan warna candle H1 yang dibutuhkan.
       Follow Trend dan Lanjutan: searah tren (naik = hijau, turun = merah). Retest / Koreksi: kebalikan (naik = merah, turun = hijau). */
    const needColor = (zone, dir) => { if (!dir || isForb(zone) || !zone) return null; const base = dir === 'up' ? 'hijau' : 'merah', inv = base === 'hijau' ? 'merah' : 'hijau'; return zone === 'retest' ? inv : base; };
    function pickZone(z) { if (!S.dr) S.dr = blankDr(); S.dr = Object.assign({}, S.dr, { zs: S.dr.zs === z ? null : z }); save(); }
    function pickDir(v) { if (!S.dr) S.dr = blankDr(); S.dr = Object.assign({}, S.dr, { dir: S.dr.dir === v ? null : v }); save(); notify(); }
    const zoneReady = () => !!(S.dr && S.dr.zs);
    function submitZone() { if (zoneReady()) answer('zone', S.dr.zs); }
    const slk = sl => sl.sk + '|' + sl.h;
    const stale = sl => !!(S.dr && S.dr.slk && S.dr.slk !== slk(sl));
    function openAna(sl) { if (!S.dr || stale(sl)) S.dr = blankDr(); S.dr.slk = slk(sl); S.open = { v: 'ana', sl, test: CFG.test ? 1 : 0 }; save(); setUi({ v: 'ana', sl }); }
    /* v5.17.37: analisa baru tidak boleh dimulai sebelum screenshot MT5 posisi sebelumnya di-upload (hasil yang masih Menunggu upload) */
    function gateUp(sl) {
        const pu = pending(); if (CFG.test || !pu) return false;
        if (S.dr && !stale(sl) && step() > 0) return false; /* analisa yang sedang dikerjakan boleh dilanjutkan */
        S.open = { v: 'upfirst', sl, test: 0 }; wr(KS, S); setUi({ v: 'upfirst', sl, pu }); return true;
    }
    function uploadFirst() { S.open = null; save(); setUi(null); try { window.dispatchEvent(new Event('ej-open-upload')); } catch (e) { } }
    function resetDraft() { S.dr = null; save(); }
    function answerPrev(running) {
        const sl = ui && ui.sl; if (!sl) return;
        if (running) {
            S.dec[K('R', sl.sk, sl.h)] = Date.now(); S.open = null; save(); logPut(sl.sk, sl.h, { t: Date.now(), r: 'run' }); setUi({ v: 'run', sl, same: !!ui.same });
            /* v5.17.37: posisi sesi lalu masih running: alarm Tutup MT5 dimatikan, langsung ke alarm H2 sesi ini */
            if (!CFG.test && CFG.muteH2 && window.EJAlarm && window.EJAlarm.cutRest) { try { window.EJAlarm.cutRest(Date.now(), true); } catch (e) { } }
        }
        else { S.dec[K('P', sl.sk, sl.h)] = 1; delete S.dec[K('R', sl.sk, sl.h)]; if (gateUp(sl)) return; openAna(sl); }
    }
    /* jawaban: sr / tr / cd = true atau false, zone = id zona. Setelah pertanyaan ke-4 dijawab, hasil langsung dibuat */
    const step = () => { const d = S.dr || blankDr(); const i = QK.findIndex(k => d[k] == null); return i < 0 ? QK.length : i; };
    function answer(k, v) {
        if (!S.dr) S.dr = blankDr();
        S.dr = Object.assign({}, S.dr, { [k]: v });
        /* v5.18.5: area Pembalikan / Zona Jenuh sudah pasti terlarang, pertanyaan 4 dilewati, kode hasil langsung tampil */
        if (k === 'zone' && isForb(v)) { S.dr.cd = null; finish(); return; }
        if (step() >= QK.length) { finish(); return; }
        save();
    }
    function tick(id) {
        if (!S.dr) S.dr = blankDr(); const ck = Object.assign({}, S.dr.ck || {}); let dir = S.dr.dir;
        if (ck[id]) delete ck[id]; else { ck[id] = true; if (id === 'SDW-01') delete ck['TRN-01']; if (id === 'TRN-01') delete ck['SDW-01']; }
        if (!ck['TRN-01']) dir = null;
        S.dr = Object.assign({}, S.dr, { ck, dir }); save(); notify();
    }
    /* pertanyaan 2 siap dilanjut: sideways, atau tren dengan arah sudah dipilih */
    const trReady = () => { const d = S.dr || {}, v = trendOf(d.ck).v; return v === 'side' || (v === 'trend' && !!d.dir); };
    /* Lanjut pada pertanyaan berbutir: sr / cd lolos bila semua butir tercentang, tr lolos bila rumus tren terpenuhi */
    function submitCk(k) {
        const ck = (S.dr && S.dr.ck) || {};
        if (k === 'tr') {
            if (!trReady()) return;
            if (trendOf(ck).v === 'side') { S.dr = Object.assign({}, S.dr, { tr: false, side: true }); finish(); return; }
            answer('tr', true); return;
        }
        answer(k, CK[k].every(x => ck[x[0]]));
    }
    function back() {
        if (!S.dr) return; const i = step(); if (i <= 0) return;
        S.dr = Object.assign({}, S.dr, { [QK[i - 1]]: null }); save();
    }
    function finish() {
        const now = Date.now(), d = S.dr, sl = ui && ui.sl; if (!d || !sl) return;
        const forb = isForb(d.zone), no = [], ck = d.ck || {}, nc = needColor(d.zone, d.dir), miss = k => CK[k].filter(x => !ck[x[0]]).map(x => x[0] + ' ' + ((k === 'cd' && x[0] === 'CND-02' && nc) ? 'Candle H1 bukan ' + nc.toUpperCase() + ' (tren ' + (d.dir === 'up' ? 'naik' : 'turun') + ', ' + ZN[d.zone][0] + ')' : x[1]));
        if (d.sr === false) miss('sr').forEach(x => no.push(x));
        if (d.tr === false) { if (d.side) no.push('SDW-01 Market sedang sideways. Pertanyaan 3 dan 4 dilewati'); else no.push('Pola tren belum dipilih'); }
        if (forb) no.push('Area ' + ZN[d.zone][0]);
        if (!forb && d.zone === 'retest' && !ck[JK[0]]) no.push(JK[0] + ' Jarak entri belum cukup untuk TP, terlalu dekat Fibonacci 38% atau 0%');
        if (d.cd === false) miss('cd').forEach(x => no.push(x));
        const ok = no.length === 0;
        const c = { id: 'an' + now.toString(36), t: now, sk: sl.sk, sid: sl.id, h: sl.h, zone: d.zone, ok, forb, side: d.side ? 1 : 0, a: { sr: d.sr, tr: d.tr, zone: d.zone, cd: d.cd, ck, dir: (forb || d.side) ? null : d.dir }, no, code: (ok || forb) ? codeFor(d.zone, sl.h) : '', used: false };
        if (CFG.test) c.test = 1;
        if (CFG.test) S.tc = c; else { S.cur = c; wrReal(); logAna(c); } S.dr = null; S.open = null; if (!CFG.test) S.pu = null; delete S.dec[K('R', sl.sk, sl.h)]; save(); setUi({ v: 'result', sl, c });
    }

    /* ===== v5.16.11: hasil analisa > upload (sekarang / nanti), hapus, layar alarm, info di form ===== */
    function askUpload() { const c = ui && ui.c; if (c) setUi({ v: 'up', sl: ui.sl, c }); }
    function backResult() { const c = ui && ui.c; if (c) setUi({ v: 'result', sl: ui.sl, c }); }
    function toUpload(go) {
        const c = ui && ui.c; if (!c) return;
        if (!CFG.test) { logPut(c.sk, c.h, { r: 'up' }); S.pu = { id: c.id, t: c.t, sk: c.sk, sid: c.sid, h: c.h, zone: c.zone, ok: c.ok, forb: c.forb, side: c.side || 0, no: c.no || [], code: c.code || '' }; save(); }
        setUi(null);
        if (go) { try { window.dispatchEvent(new Event('ej-open-upload')); } catch (e) { } }
    }
    /* v5.17.19: pertanyaan ke-5 setelah hasil BOLEH. Ya = sesi diambil (kunci sesi, alarm susulan mati). Tidak = alarm susulan tetap bunyi, analisa ulang bukan pelanggaran */
    function takeYes() { const c = ui && ui.c; if (c) setUi({ v: 'how', sl: ui.sl, c }); }
    function takeNo() { const c = ui && ui.c; if (c && !c.test) logPut(c.sk, c.h, { r: 'no' }); setUi(null); }
    function takeGo(how) {
        const c = ui && ui.c; if (!c) return;
        if (!CFG.test) {
            S.dec[K('T', c.sk)] = Date.now(); save(); logPut(c.sk, c.h, { r: 'yes' });
            if (CFG.muteH2 && window.EJAlarm && window.EJAlarm.cutRest) { try { window.EJAlarm.cutRest(Date.now()); } catch (e) { } }
        }
        if (how === 'upload') { toUpload(true); return; }
        setUi(null); try { window.dispatchEvent(new Event('ej-open-add')); } catch (e) { }
    }
    /* v5.17.34: sesi sudah diambil tetapi alarm susulan masih terpasang (tanda hilang): pasang lagi. Dicek tiap 20 detik dan saat aplikasi dibuka. */
    function reassertCut() {
        try {
            if (CFG.test || !CFG.muteH2 || !window.EJAlarm || !window.EJAlarm.cutRest) return;
            const now = Date.now(), ss = sessOf(now), sk = ss.sk, v = S.dec[K('T', sk)];
            if (window.EJAlarm.cutOf(now)) return;
            if (v) { window.EJAlarm.cutRest(typeof v === 'number' && v > 1e12 ? v : now); return; }
            for (let k = slotCount(ss.id); k >= 1; k--) { const r = S.dec[K('R', sk, k)]; if (r > 1e12) { window.EJAlarm.cutRest(r, true); break; } }
        } catch (e) { }
    }
    setInterval(reassertCut, 20000); setTimeout(reassertCut, 3000);
    document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') reassertCut(); });
    function del() {
        const c = ui && ui.c; if (!c) return;
        if (!c.test) logPut(c.sk, c.h, { r: 'del' });
        if (S.tc && S.tc.id === c.id) S.tc = null; if (S.cur && S.cur.id === c.id) { S.cur = Object.assign({}, S.cur, { used: true }); wrReal(); } if (S.pu && S.pu.id === c.id) S.pu = null;
        save(); setUi(null);
    }
    /* v5.17.29: hanya akun yang mencentang sesi analisa itu yang melihat status Menunggu upload (akun tanpa sesi itu tidak) */
    const pending = () => (S.pu && !CFG.test && CFG.on && !(S.pu.ub || []).includes(activeId()) && (!S.pu.sid || accOn(activeId(), S.pu.sid))) ? S.pu : null;
    /* layar alarm: bila alarm berbunyi di jam sesi dan sesi belum diambil, tombol Matikan jadi tombol analisa.
       Alarm tidak terikat akun, jadi cukup bila ada satu akun yang mencentang sesi itu. Mode uji ikut (slot asli jam sekarang).
       mode: start = Mulai analisa, resume = Lanjut analisa (jawaban terakhir belum selesai), add = Tambah posisi (analisa sudah selesai) */
    /* v5.17.37: apakah waktu t = alarm jam analisa (menit 14, jam sesi) dan ada akun yang mencentang sesinya. Dipakai pemberitahuan HP: tombol Mulai analisa. */
    function slotAlarm(t) {
        try {
            if (!CFG.on) return false; const ss = sessOf(t), sc = schOf(ss.id); if (!sc || !anyOn(ss.id)) return false;
            return sc.slots.some(sl => Math.floor((ss.start + sl.off * 60000) / 60000) === Math.floor(t / 60000));
        } catch (e) { return false; }
    }
    function ringGate(r) {
        if (!CFG.on) return null;
        const now = Date.now(), rs = realSlot(now); if (!rs || !anyOn(rs.id)) return null;
        if (S.dec[K('T', rs.sk)] || S.dec[K('R', rs.sk, rs.h)]) return null;
        const sl = CFG.test ? (slotAt(now) || rs) : rs, c = cur(now);
        if (c && c.h === sl.h) return { sl, mode: 'add', n: QK.length, c };
        /* v5.17.4: analisa dari alarm sebelumnya (mis. jam 08) tidak berlaku untuk opsi kedua (jam 09), analisa baru wajib */
        const n = S.dr && !stale(sl) ? Math.min(step(), QK.length - 1) : 0;
        return n > 0 ? { sl, mode: 'resume', n } : { sl, mode: 'start', n: 0 };
    }
    /* tombol di layar alarm ditekan */
    function ringGo(g) {
        if (!g) return;
        if (g.mode === 'add') { try { window.dispatchEvent(new Event('ej-open-add')); } catch (e) { } return; }
        start();
    }
    /* kartu info di form Tambah posisi: ok / bad (analisa ada), pd (menunggu upload), none (belum ada analisa). up = posisi dari screenshot */
    function info(dateStr, up) {
        const now = Date.now(), ots = dateStr ? tsOf2(dateStr) : now, pu = pending();
        if (!CFG.on || !applies(sessOf(isFinite(ots) ? ots : now).id)) return null;
        let c = null;
        if (up && pu && sessOf(isFinite(ots) ? ots : now).sk === pu.sk) c = pu;
        else if (recent(ots, now)) c = matchCur(ots, now);
        if (c) return { k: c.ok ? 'ok' : 'bad', c: { t: c.t, code: c.code, zone: c.zone, forb: !!c.forb, side: !!c.side, no: c.no || [], test: !!c.test }, pend: !!(pu && pu.id === c.id), scope: c.test ? null : scope(c) };
        if (pu) return { k: 'pd', c: { t: pu.t, code: pu.code, zone: pu.zone, forb: !!pu.forb, side: !!pu.side, no: pu.no || [] }, pend: true };
        if (!up && recent(ots, now)) { const sl = slotAt(now); if (sl && !S.dec[K('T', sl.sk)] && !S.dec[K('R', sl.sk, sl.h)]) return { k: 'none', slot: sl }; }
        return null;
    }
    function restore() {
        const o = S.open; if (!o) return;
        const ok = CFG.on && (CFG.test || anyOn(o.sl.id)) && !!o.test === !!CFG.test && (CFG.test || sessOf(Date.now()).sk === o.sl.sk);
        if (!ok) { S.open = null; wr(KS, S); return; }
        ui = { v: o.v, sl: o.sl, open: o.v === 'prev' ? openPositions() : undefined, same: o.v === 'prev' ? sameOf(o.sl) : undefined, pu: o.v === 'upfirst' ? pending() : undefined };
        if (o.v === 'upfirst' && !ui.pu) { ui = null; S.open = null; wr(KS, S); return; }
    }

    /* ===== Posisi baru ===== */
    const tsOf2 = s => { const m = String(s || '').match(/^(\d{4})-(\d\d)-(\d\d)T(\d\d):(\d\d)/); return m ? new Date(+m[1], +m[2] - 1, +m[3], +m[4], +m[5]).getTime() : NaN; };
    function recent(ots, now) { return isFinite(ots) && ots >= now - 3 * HR && ots <= now + 15 * MIN; }
    function matchCur(ots, now) {
        const c = cur(now); if (!c || sessOf(ots).sk !== c.sk || c.t > ots + MIN) return null;
        if (!c.test) { const rs = realSlot(ots); if (rs && (rs.sk !== c.sk || rs.h !== c.h)) return null; }
        return c;
    }
    /* kode yang diisi otomatis ke form posisi baru (kosong bila tidak ada analisa yang cocok atau jawabannya Tidak) */
    function prefillEn(dateStr, up) {
        const now = Date.now(), ots = dateStr ? tsOf2(dateStr) : now, pu = pending(); if (!CFG.on || !applies(sessOf(isFinite(ots) ? ots : now).id)) return '';
        if (up && pu && sessOf(isFinite(ots) ? ots : now).sk === pu.sk) return pu.code || '';
        if (!recent(ots, now)) return ''; const c = matchCur(ots, now); return c ? c.code : '';
    }
    /* peringatan di form posisi bila hasil analisa tidak memenuhi aturan */
    function warn(dateStr) {
        const now = Date.now(), ots = dateStr ? tsOf2(dateStr) : now; if (!CFG.on || !applies(sessOf(isFinite(ots) ? ots : now).id)) return null;
        if (!recent(ots, now)) return null; const c = matchCur(ots, now);
        return c && !c.ok ? { forb: !!c.forb, side: !!c.side, zone: c.zone, no: c.no || [], t: c.t, test: !!c.test } : null;
    }
    /* cap analisa untuk posisi baru: objek, 0 (tanpa analisa), atau undefined (tidak dinilai) */
    function tag(d, up) {
        if (!CFG.on || !d || CFG.test) return undefined; const now = Date.now(), ots = tsOf2(d.date), pu = pending(); if (!applies(sessOf(isFinite(ots) ? ots : now).id)) return undefined;
        if (up && pu && sessOf(isFinite(ots) ? ots : now).sk === pu.sk) return { i: pu.id, t: pu.t, z: pu.zone, h: pu.h, ok: pu.ok || !!pu.forb };
        if (!recent(ots, now)) return undefined;
        const c = matchCur(ots, now);
        return c ? { i: c.id, t: c.t, z: c.zone, h: c.h, ok: c.ok || !!c.forb } : 0;
    }
    /* dipanggil setelah posisi baru tersimpan */
    /* v5.17.37: setiap upload screenshot MT5 (di luar alarm juga) diakhiri popup konfirmasi File sudah di-upload. Pertanyaan Sesi diambil (bila ada) muncul setelah Mengerti. */
    function saved(d, up) {
        savedCore(d, up);
        if (up && d && !CFG.test) setUi({ v: 'upok2', code: d.en || '', desc: [d.symbol, d.side, d.lots].filter(Boolean).join(' '), next: ui && ui.v === 'taken' ? ui : null });
    }
    function upOk2() { const nx = ui && ui.next; setUi(nx || null); }
    function savedCore(d, up) {
        if (!d || !CFG.on) return;
        const now = Date.now(); { const o0 = tsOf2(d.date); if (!applies(sessOf(isFinite(o0) ? o0 : now).id)) return; }
        if (up && S.pu && !CFG.test) { const m = markUsed(S.pu); S.pu = m.used ? null : m; save(); }
        if (CFG.test) {
            if (!CFG.askTaken) return; const sl = slotAt(now); if (!sl) return;
            setUi({ v: 'taken', test: 1, ss: Object.assign({}, sessOf(now), { name: sl.name }), sid: sl.id, h: sl.h, time: sl.time, code: d.en || '', desc: [d.symbol, d.side, d.lots].filter(Boolean).join(' ') }); return;
        }
        if (d.an === undefined) return;
        if (d.an && S.cur && S.cur.id === d.an.i) { logPut(S.cur.sk, S.cur.h, { r: 'yes' }); S.cur = markUsed(S.cur); wrReal(); }
        save();
        if (!CFG.askTaken) return;
        const ots = tsOf2(d.date), ss = sessOf(isFinite(ots) ? ots : now); if (S.dec[K('T', ss.sk)]) return;
        const sid = d.an ? (S.cur && S.cur.sid) || ss.id : ss.id, h = d.an ? d.an.h : 1;
        setUi({ v: 'taken', ss, sid, h, time: slotTime(sid, h), code: d.en || '', desc: [d.symbol, d.side, d.lots].filter(Boolean).join(' ') });
    }
    function answerTaken(yes) {
        const t = ui; if (!t || t.v !== 'taken') return;
        if (t.test) { setUi(null); return; }
        if (yes) { S.dec[K('T', t.ss.sk)] = 1; save(); if (CFG.muteH2 && window.EJAlarm && window.EJAlarm.cutRest) { try { window.EJAlarm.cutRest(Date.now()); } catch (e) { } } }
        setUi(null);
    }
    function useAna() {
        const [, tk] = React.useState(0);
        React.useEffect(() => { const f = () => tk(n => n + 1); subs.push(f); return () => { const i = subs.indexOf(f); if (i >= 0) subs.splice(i, 1); }; }, []);
        return { cfg: CFG, st: S };
    }
    /* pengaturan baru dari akun online (js/lib/prefs-sync.js) */
    window.addEventListener('ej-prefs-applied', () => { CFG = cfg0(); const before = S.cur, bp = S.pu; mergeReal(); mergePu(); if (S.cur !== before || S.pu !== bp) wr(KS, S); notify(); });
    try { if (window.EJAlarm && window.EJAlarm.subscribe) window.EJAlarm.subscribe(() => { refreshSch(); notify(); }); } catch (e) { }
    restore();
    /* hasil analisa terakhir yang sudah ada dimasukkan sekali ke catatan harian */
    if (S.cur && !S.cur.test && S.cur.sk) { const p = S.cur.sk.split('|'); if (!(rd(KG, {})[p[0]] || {})[p[1] + '|' + S.cur.h]) logAna(S.cur); }
    return {
        slotCount, slotList, ZK, ZALL, ZN, ZSUB, ZQ, isForb, needColor, pickZone, pickDir, trReady, zoneReady, submitZone, CK, trendOf, tick, submitCk, SS, PREV, TS, QK, QL, QD, cfg: () => CFG, setCfg, qs, setQ, resetQs, qsDefault, accounts, activeId, applies, anyOn, accOn, sessOn, setAccSess, state: () => S, draft: () => S.dr, step, sessOf, slotAt, slotTime, sessName, codeFor, zoneOfCode, cur, banner, openPositions,
        JK, upOk2, ui: getUi, close, start, answerPrev, answer, back, finish, prefillEn, warn, tag, saved, scope, answerTaken, useAna, openAna, setUi, askUpload, uploadFirst, takeYes, takeNo, takeGo, backResult, toUpload, del, pending, ringGate, ringGo, slotAlarm, info, dayLog, butirName
    };
})();
