/* Rumus Trader DNA (v5.14.5, v5.14.6: alasan SL ikut dibaca, v5.15.0: pelanggaran dibaca dari flag kode di katalog, v5.15.2: Riven): murni kepatuhan SOP Metode Satu Warna H1, bukan hasil profit.
   Semua posisi closed yang ada dihitung (tanpa syarat jumlah minimal, tanpa koreksi sampel kecil).
   Sebelas jenis pelanggaran (flag), tiap flag punya bobot keparahan:
     Z zona terlarang (entry di Zona Pembalikan < 0.0% / Zona Jenuh > 161.8%)  1.0  -> Ketahanan Zona
     O overtrade (> 1 posisi per sesi atau > 3 per hari WIB)                   1.0  -> Risiko
     R riven (satu posisi saja: posisi baru dibuka saat posisi lain masih terbuka (dobel, kapan pun),
              atau DI LUAR JAM JADWAL: dalam 60 menit setelah posisi rugi ditutup (1 jam), atau di sesi yang sama
              setelah posisi rugi ditutup (sesi). v5.16.3: masuk di jam jadwal (jam alarm :14 sampai :22 pada 08, 09, 15, 16, 20, 21 WIB)
              tidak dihitung 1 jam / sesi, batas 1 posisi per sesi dijaga Overtrade. Dicatat pada posisi yang baru)       1.0  -> Risiko
     L lot tidak baku (beda dari lot standar)                                            1.0  -> Risiko
     M jarak target mepet (ERR-MEPET)                                          0.6  -> Risiko
     P SL atau TP tidak terpasang                                              0.6  -> Risiko
     C warna bodi tidak searah (ERR-NOCOLOR)                                   0.6  -> Disiplin
     X exit manual (bukan kena SL / TP, termasuk BE)                           0.6  -> Disiplin
     V pelanggaran aturan lain (kode buatan sendiri di kelompok Pelanggaran SOP)  0.6  -> Disiplin
     A tanpa analisa (v5.16.9: posisi baru tanpa analisa sebelum entry setelah alarm, cap trade.an = 0)  1.0  -> Disiplin
     S tidak sesuai analisa (v5.16.9: syarat belum lengkap saat entry, atau zona kode entry beda dari hasil analisa)  0.6  -> Disiplin
   Skor dimensi = 100 x (N - jumlah bobot terbesar per posisi) / N.
   Konsistensi = 100 x (0.4 sesi bersih + 0.3 hari bersih + 0.3 EWMA kepatuhan, lambda 0.15).
   Skor akhir = 0.30 Disiplin + 0.30 Risiko + 0.25 Ketahanan + 0.15 Konsistensi. Grade S>=95, A>=85, B>=75, C>=60, D. */
"use strict";
window.DNA = (function () {
    const SEV = { Z: 1, O: 1, R: 1, L: 1, A: 1, K: .6, T: .6, C: .6, M: .6, P: .6, X: .6, V: .6, S: .6 };
    const DIM = { disiplin: ['C', 'X', 'V', 'A', 'S'], risiko: ['O', 'R', 'L', 'K', 'T', 'M', 'P'], ketahanan: ['Z'] };
    const WEIGHT = { disiplin: .30, risiko: .30, ketahanan: .25, konsistensi: .15 };
    const NAME = { Z: 'Zona terlarang', O: 'Overtrade', R: 'Riven', L: 'Lot tak baku', K: 'SL tak baku', T: 'TP tak baku', C: 'Warna bodi', M: 'Target mepet', P: 'SL/TP tidak terpasang', X: 'Exit manual', V: 'Pelanggaran aturan lain', A: 'Tanpa analisa', S: 'Tidak sesuai analisa' };
    const GRADE = {
        S: ['SOP Automaton', 'Eksekusi mekanis sempurna.'],
        A: ['SOP Disciplined', 'Sangat patuh, deviasi minimal.'],
        B: ['SOP Developing', 'Arah sudah benar, masih ada kebocoran kecil.'],
        C: ['SOP Fragile', 'Rentan guncangan, sering tergoda melanggar.'],
        D: ['Impulsive Trader', 'Didominasi FOMO dan overtrade.']
    };
    const RIV = { dobel: 'Riven · posisi dobel', jam: 'Riven · 1 jam', sesi: 'Riven · sesi', luar: 'Di luar jadwal' }, RANK = { sesi: 1, jam: 2, dobel: 3 }, HOUR = 3600000;
    const hasT = d => String(d || '').length > 10;
    const isLoss = t => (Number(t.pnl) || 0) < 0 && exitMethodOf(t) !== 'BE';
    /* satu sesi yang sama tanpa terputus dari jam tutup c sampai jam buka o (dicek tiap 15 menit) */
    function sameSes(c, o) {
        const n = sesOf(c); if (!n || n === 'Sepi' || o - c > 12 * HOUR || sesOf(o) !== n) return false;
        for (let x = c + 900000; x < o; x += 900000) if (sesOf(x) !== n) return false;
        return true;
    }
    /* Jam jadwal masuk (WIB, sama dengan alarm Metode): jendela :14 sampai :22 pada jam 08, 09 (Asia), 15, 16 (London), 20, 21 (New York).
       Alarm berbunyi :14:30 dan alarm tutup :21:30, jadi menit 14 sampai 21 dianggap jam jadwal. */
    const SLOT_H = [8, 9, 15, 16, 20, 21];
    /* v5.17.66: jam jadwal = jam Analisa 1, 2, 3, ... tiap sesi dari halaman Alarm (jendela 8 menit sejak jam alarm). Tanpa data alarm, jam bawaan lama dipakai. */
    function onSlot(ts) {
        const w = ts + 7 * HOUR, h = Math.floor((w % 86400000) / HOUR), m = Math.floor((w % HOUR) / 60000);
        let L = null; try { L = window.EJAlarm && window.EJAlarm.sched ? window.EJAlarm.sched() : null; } catch (e) { }
        if (!L) return SLOT_H.indexOf(h) >= 0 && m >= 14 && m < 22;
        const mm = h * 60 + m;
        return L.some(s => s.slots.some(sl => ((mm - sl.min) % 1440 + 1440) % 1440 < 8));
    }
    /* Riven untuk posisi yang dibuka pada waktu ts. P = semua posisi (terbuka dan closed) urut waktu buka naik.
       Dobel (posisi lain masih terbuka) selalu Riven. 1 jam / sesi hanya bila masuk DI LUAR jam jadwal.
       Hasil: k = jenis terberat, ks = semua jenis yang kena (dobel, jam, sesi), off = true bila di luar jam jadwal.
       Posisi tanpa jam, atau closed tanpa waktu close, dilewati. Posisi terbuka lebih dari 24 jam dianggap data lama. */
    function rivenAt(P, ts) {
        if (!isFinite(ts)) return null; let best = null; const off = !onSlot(ts), ks = [];
        for (let j = P.length - 1; j >= 0; j--) {
            const A = P[j], as = tsOf(A.date);
            if (as >= ts) continue; if (as < ts - 72 * HOUR) break; if (!hasT(A.date)) continue;
            let k = '', ac = 0;
            if (A.status === 'open') { if (ts - as <= 24 * HOUR) k = 'dobel'; }
            else if (A.status === 'closed' && hasT(A.closeDate)) {
                ac = tsOf(A.closeDate); if (!isFinite(ac)) continue;
                if (ac > ts) k = 'dobel'; else if (isLoss(A) && off) k = ts - ac <= HOUR ? 'jam' : sameSes(ac, ts) ? 'sesi' : '';
            }
            if (!k) continue;
            if (ks.indexOf(k) < 0) ks.push(k);
            if (!best || RANK[k] > RANK[best.k]) best = { k, a: A, ac, gap: Math.round((ts - ac) / 60000), ses: k === 'sesi' ? sesOf(ts) : '' };
        }
        if (!best) return null;
        best.ks = ks.sort((a, b) => RANK[b] - RANK[a]); best.off = off;
        return best;
    }

    /* v5.16.4: Operator. Apakah pelanggaran datang dari emosi (terpicu loss) atau dari SOP / analisa?
       Perilaku = Riven, Overtrade, Exit manual, Lot tak baku, SL/TP tak baku, Aturan lain (termasuk entry di luar jadwal). Analisa = Zona terlarang, Warna bodi, Target mepet.
       "Setelah loss" = posisi yang dibuka dalam 24 jam setelah posisi tepat sebelumnya ditutup rugi (BE tidak dihitung rugi). Selain itu = normal.
       Vonis: selisih >= 20 poin (setelah loss vs normal) = emosi; kebersihan perilaku < 75 = belum jadi kebiasaan; zona/warna/target salah >= 25% atau posisi bersih (>= 10) menang < 45% = analisa;
       selain itu hampir operator (75-84) atau operator sejati (>= 85). Di bawah 100 posisi = indikasi. */
    /* v5.17.9: peringkat = persen posisi bersih (tanpa satu pun pelanggaran) dari semua posisi tertutup. Batas bawah masuk ke peringkat itu. Kurang dari 10 posisi = data belum lengkap. */
    const RANKS = [
        { k: 'legenda', name: 'Legenda', lo: 90, hi: 100, col: '#fbbf24', d: 'Hampir tidak pernah melanggar. SOP sudah otomatis.' },
        { k: 'elite', name: 'Elite', lo: 80, hi: 90, col: '#34d399', d: 'Pelanggaran jarang. Tinggal merapikan kebocoran kecil.' },
        { k: 'pro', name: 'Pro', lo: 70, hi: 80, col: '#2dd4bf', d: 'Sebagian besar posisi bersih. Kebiasaan mulai terbentuk.' },
        { k: 'rookie', name: 'Rookie', lo: 60, hi: 70, col: '#34d399', d: 'Lebih dari separuh posisi bersih, tapi masih sering melanggar.' },
        { k: 'newbie', name: 'Newbie SOP', lo: 40, hi: 60, col: '#f5b84b', d: 'Posisi bersih dan melanggar hampir sama banyak.' },
        { k: 'pelanggar', name: 'Pelanggar SOP Sistem', lo: 0, hi: 40, col: '#ff6b81', d: 'Kebanyakan posisi melanggar. SOP belum dijalankan.' }];
    const rankOf = (cleanN, N) => N < 10 ? -1 : RANKS.findIndex(r => cleanN * 100 >= r.lo * N);
    /* jumlah posisi bersih berturut-turut yang dibutuhkan agar persen bersih mencapai t (pakai bilangan bulat, tanpa pembulatan desimal) */
    const needTo = (cleanN, N, t) => Math.max(0, Math.ceil((t * N - 100 * cleanN) / (100 - t)));
    const BEH = ['R', 'O', 'X', 'L', 'K', 'T', 'V', 'A', 'S'], ANA = ['Z', 'C', 'M'];
    const TYPE_ORDER = ['X', 'R', 'O', 'L', 'K', 'T', 'V', 'A', 'S', 'Z', 'C', 'M', 'P'];
    function operator(R, fmt) {
        if (!R || !R.rows || !R.rows.length) return null;
        const rows = R.rows, N = rows.length, pct = (a, b) => b ? a / b * 100 : 0;
        const m$ = fmt || (x => (x >= 0 ? '+' : '-') + money(Math.abs(x), undefined, true)), pnlOf = r => Number(r.t.pnl) || 0, isB = r => BEH.some(k => r.F[k]);
        let nA = 0, vA = 0, nN = 0, vN = 0, nBeh = 0, nAna = 0;
        const grp = { c: { n: 0, w: 0, s: 0 }, v: { n: 0, w: 0, s: 0 } }, aft = [], dayN = {}, dayFirst = {}, ord = [];
        rows.forEach((r, i) => {
            const b = isB(r); if (b) nBeh++; if (ANA.some(k => r.F[k])) nAna++;
            let after = false; const prev = i ? rows[i - 1].t : null;
            if (prev && isLoss(prev)) { const ref = hasT(prev.closeDate) ? tsOf(prev.closeDate) : tsOf(prev.date), cur = tsOf(r.t.date); after = isFinite(ref) && isFinite(cur) && cur >= ref && cur - ref <= 24 * HOUR; }
            aft.push(after); if (after) { nA++; if (b) vA++; } else { nN++; if (b) vN++; }
            const g = r.bad ? grp.v : grp.c, pnl = pnlOf(r); g.n++; if (pnl > 0) g.w++; g.s += pnl;
            dayN[r.day] = (dayN[r.day] || 0) + 1; ord.push(dayN[r.day]); if (!(r.day in dayFirst)) dayFirst[r.day] = i;
        });
        const rA = pct(vA, nA), rN = pct(vN, nN), gap = rA - rN, beh = pct(N - nBeh, N), anaRate = pct(nAna, N);
        const fin = g => ({ n: g.n, win: pct(g.w, g.n), avg: g.n ? g.s / g.n : 0, sum: g.s });
        const clean = fin(grp.c), viol = fin(grp.v), enough = nA >= 5 && nN >= 5;
        const cleanN = clean.n, pc = pct(cleanN, N), rk = rankOf(cleanN, N), streakC = R.streak || 0;
        let v;
        if (N < 10) v = 'data';
        else if (enough && gap >= 20 && vA >= 2) v = 'emosi';
        else if (beh < 75) v = 'kebiasaan';
        else if (anaRate >= 25 || (clean.n >= 10 && clean.win < 45)) v = 'analisa';
        else v = beh >= 85 ? 'operator' : 'hampir';
        const ratio = rN > 0 ? rA / rN : 0;
        const sop = clean.n < 10 ? 'Posisi bersih baru ' + clean.n + '. Belum cukup untuk menilai SOP.'
            : clean.win >= 55 && clean.avg > 0 && clean.win > viol.win ? 'SOP bekerja saat dipatuhi. Yang rugi adalah posisi hasil pelanggaran, bukan aturannya.'
            : clean.win < 45 || clean.avg <= 0 ? 'Posisi yang mengikuti SOP pun belum menguntungkan. Ini sinyal meninjau SOP di evaluasi 100 posisi, bukan menambah aturan baru.'
            : 'Hasil posisi bersih dan yang melanggar belum jauh berbeda. Tambah data sebelum menyimpulkan, dan jangan ubah SOP dulu.';
        /* jejak: satu kotak per posisi (maks 400 terakhir, bisa digeser). v: 0 sesuai, 2 melanggar perilaku, 1 hanya salah analisa */
        const from = Math.max(0, N - 400), dots = rows.slice(from).map((r, k) => ({ a: aft[from + k] ? 1 : 0, v: isB(r) ? 2 : (ANA.some(x => r.F[x]) ? 1 : 0) }));
        let streakB = 0; for (let i = N - 1; i >= 0 && !isB(rows[i]); i--) streakB++;
        const cnt = {}; rows.forEach(r => Object.keys(r.F).forEach(k => { cnt[k] = (cnt[k] || 0) + 1; }));
        const types = TYPE_ORDER.filter(k => cnt[k]).map(k => ({ k, name: k === 'V' ? 'Aturan lain' : k === 'R' ? 'Riven (1 jam, sesi, dobel)' : NAME[k], n: cnt[k], beh: BEH.indexOf(k) >= 0 })).sort((a, b) => b.n - a.n);
        /* pemicu: dibaca dari data, tiap pola diberi bukti angka */
        const F = k => rows.map((r, i) => ({ r, i })).filter(x => x.r.F[k]), pats = [], bd = (a, b) => b ? a / b : 0;
        const X = F('X'); if (X.length) {
            const l = X.filter(x => pnlOf(x.r) < 0).length, w = X.filter(x => pnlOf(x.r) > 0).length, n = X.length;
            if (bd(l, n) >= .6) pats.push({ k: 'X', t: 'Exit manual', n, ev: `**${l} dari ${n}** dilakukan saat posisi sedang rugi, sebelum SL kena.`, why: 'takut rugi membesar', tone: 'emosi' });
            else if (bd(w, n) >= .6) pats.push({ k: 'X', t: 'Exit manual', n, ev: `**${w} kali saat posisi untung** dan ${l} kali saat rugi. Kamu menutup sebelum TP atau SL kena.`, why: 'tidak sabar menunggu TP atau SL', tone: 'kebiasaan' });
            else pats.push({ k: 'X', t: 'Exit manual', n, ev: `${w} kali saat untung, ${l} kali saat rugi, ${n - w - l} kali impas. Tidak ada satu pola tunggal.`, why: 'aturan exit belum melekat', tone: 'kebiasaan' });
        }
        const Rr = F('R'); if (Rr.length) {
            const n = Rr.length, nl = Rr.filter(x => x.r.rvs.indexOf('jam') >= 0 || x.r.rvs.indexOf('sesi') >= 0).length, nd = Rr.filter(x => x.r.rvs.indexOf('dobel') >= 0).length, gs = Rr.filter(x => x.r.rg !== null).map(x => x.r.rg), avg = gs.length ? Math.round(gs.reduce((a, b) => a + b, 0) / gs.length) : 0;
            if (bd(nl, n) >= .6) pats.push({ k: 'R', t: 'Riven', n, ev: `**${nl} dari ${n}** terjadi setelah loss${avg ? `. Rata-rata kamu masuk lagi **${avg} menit** setelah posisi rugi tertutup` : ''}.`, why: 'ingin membalas loss', tone: 'emosi' });
            else if (bd(nd, n) >= .5) pats.push({ k: 'R', t: 'Riven', n, ev: `Hanya ${nl} dari ${n} setelah loss. **${nd} lainnya posisi dobel**: posisi baru dibuka saat posisi lain masih berjalan.`, why: 'aturan satu posisi belum melekat', tone: 'kebiasaan' });
            else pats.push({ k: 'R', t: 'Riven', n, ev: `${nl} setelah loss di luar jam jadwal dan ${nd} posisi dobel.`, why: 'masuk di luar jam jadwal', tone: 'kebiasaan' });
        }
        const Oo = F('O'); if (Oo.length) {
            const n = Oo.length, ds = Oo.filter(x => { const f = rows[dayFirst[x.r.day]]; return f && isLoss(f.t); }).length, pw = Oo.filter(x => x.i && pnlOf(rows[x.i - 1]) > 0).length;
            if (bd(ds, n) >= .6) pats.push({ k: 'O', t: 'Overtrade', n, ev: `**${ds} dari ${n}** terjadi di hari yang diawali loss.`, why: 'mengejar kerugian', tone: 'emosi' });
            else if (bd(pw, n) >= .6) pats.push({ k: 'O', t: 'Overtrade', n, ev: `**${pw} dari ${n}** dibuka tepat setelah posisi menang, saat hari itu sedang lancar.`, why: 'ingin menambah saat sedang lancar', tone: 'kebiasaan' });
            else pats.push({ k: 'O', t: 'Overtrade', n, ev: `Melebihi batas 1 posisi per sesi atau 3 posisi per hari.`, why: 'batas harian belum jadi kebiasaan', tone: 'kebiasaan' });
        }
        const Ll = F('L'); if (Ll.length) {
            const n = Ll.length, aw = Ll.filter(x => x.i && pnlOf(rows[x.i - 1]) > 0).length, al = Ll.filter(x => aft[x.i]).length, big = Ll.filter(x => Number(x.r.t.lots) > (window.LOTSTD ? window.LOTSTD.at(+new Date(x.r.t.date) || Date.now()) : .01)).length;
            if (bd(al, n) >= .6) pats.push({ k: 'L', t: 'Lot tak baku', n, ev: `**${al} dari ${n}** dibuka setelah loss${big ? `, ${big} kali dengan lot lebih besar` : ''}.`, why: 'ingin menutup loss lebih cepat', tone: 'emosi' });
            else if (bd(aw, n) >= .6) pats.push({ k: 'L', t: 'Lot tak baku', n, ev: `**${aw} dari ${n}** dibuka setelah posisi menang${big ? `, ${big} kali dengan lot lebih besar` : ''}.`, why: 'percaya diri setelah menang', tone: 'kebiasaan' });
            else pats.push({ k: 'L', t: 'Lot tak baku', n, ev: `Lot beda dari lot standar sebanyak ${n} kali, tidak mengikuti hasil posisi sebelumnya.`, why: 'lot baku belum jadi kebiasaan', tone: 'kebiasaan' });
        }
        const Aa = F('A'); if (Aa.length) {
            const n = Aa.length, al = Aa.filter(x => aft[x.i]).length;
            if (bd(al, n) >= .6) pats.push({ k: 'A', t: 'Tanpa analisa', n, ev: `**${al} dari ${n}** dibuka setelah loss tanpa mengisi analisa.`, why: 'ingin cepat masuk setelah loss', tone: 'emosi' });
            else pats.push({ k: 'A', t: 'Tanpa analisa', n, ev: `**${n} posisi** dibuka tanpa mengisi analisa setelah alarm.`, why: 'langsung entry tanpa membaca chart', tone: 'kebiasaan' });
        }
        const Ss = F('S'); if (Ss.length) {
            const n = Ss.length, nb = Ss.filter(x => x.r.t.an && x.r.t.an.ok === false).length;
            pats.push({ k: 'S', t: 'Tidak sesuai analisa', n, ev: `**${nb} posisi** dibuka padahal syarat belum lengkap, ${n - nb} posisi memakai kode yang beda dari hasil analisa.`, why: 'mengabaikan hasil analisa sendiri', tone: 'kebiasaan' });
        }
        const Vv = F('V'); if (Vv.length) {
            const c = {}; Vv.forEach(x => x.r.vn.forEach(nm => { c[nm] = (c[nm] || 0) + 1; })); const top = Object.keys(c).sort((a, b) => c[b] - c[a]).slice(0, 3);
            pats.push({ k: 'V', t: 'Aturan lain', n: Vv.length, ev: top.length ? `Aturan buatanmu yang dilanggar: **${top.map(x => x + ' (' + c[x] + 'x)').join(', ')}**.` : `Melanggar aturan buatanmu sendiri ${Vv.length} kali.`, why: 'aturan belum jadi kebiasaan', tone: 'kebiasaan' });
        }
        [['K', 'SL tak baku', 'jarak SL dihitung ulang tiap entry'], ['T', 'TP tak baku', 'jarak TP dihitung ulang tiap entry']].forEach(a => {
            const A = F(a[0]); if (!A.length) return; const w = A.filter(x => pnlOf(x.r) > 0).length, sum = A.reduce((t, x) => t + pnlOf(x.r), 0);
            pats.push({ k: a[0], t: a[1], n: A.length, ev: `**${A.length} posisi** dengan ${a[0] === 'K' ? 'SL' : 'TP'} beda dari standar akun, menang ${Math.round(bd(w, A.length) * 100)}% dengan total ${m$(sum)}.`, why: a[2], tone: 'kebiasaan' });
        });
        [['Z', 'Zona terlarang', 'menilai zona entry'], ['C', 'Warna bodi', 'membaca warna bodi H1'], ['M', 'Target mepet', 'menilai jarak target']].forEach(a => {
            const A = F(a[0]); if (!A.length) return; const w = A.filter(x => pnlOf(x.r) > 0).length, sum = A.reduce((t, x) => t + pnlOf(x.r), 0);
            pats.push({ k: a[0], t: a[1], n: A.length, ev: `**${A.length} posisi**, menang ${Math.round(bd(w, A.length) * 100)}% dengan total ${m$(sum)}.`, why: a[2] + ' (analisa / SOP)', tone: 'sop' });
        });
        pats.sort((a, b) => b.n - a.n);
        /* bukti: pelanggaran terbaru beserta keadaan saat itu */
        const evid = rows.filter(r => r.bad).slice(-4).reverse().map(r => {
            const chips = [], cx = [], pnl = pnlOf(r);
            Object.keys(r.F).forEach(k => {
                if (k === 'R') (r.rvs && r.rvs.length ? r.rvs : [r.rv]).forEach(x => chips.push([RIV[x] || NAME.R, 1]));
                else if (k === 'V' && r.vn.length) r.vn.forEach(nm => chips.push([nm, 1]));
                else chips.push([NAME[k], BEH.indexOf(k) >= 0 ? 1 : 0]);
            });
            if (r.F.R) {
                if (r.rg !== null) cx.push(`Dibuka ${r.rg} menit setelah loss ${m$(r.rgp)}, bukan di jam jadwal.`);
                if (r.rvs.indexOf('dobel') >= 0) cx.push('Dibuka saat posisi lain masih berjalan.' + (r.rvs.indexOf('luar') >= 0 ? ' Juga di luar jam jadwal.' : ''));
            }
            if (r.F.O) cx.push(`Posisi ke-${ord[r.i]} hari itu.`);
            if (r.F.X) cx.push(exitMethodOf(r.t) === 'BE' ? 'Ditutup di titik impas (BE), bukan oleh SL atau TP.' : `Ditutup manual di ${m$(pnl)}. ${pnl > 0 ? 'TP' : 'SL'} belum kena, kamu keluar sendiri.`);
            if (r.F.L) cx.push(`Lot ${r.t.lots}, aturan baku ${window.LOTSTD ? window.LOTSTD.at(+new Date(r.t.date) || Date.now()) : 0.01}.`);
            if (r.F.K) cx.push(`SL ${r.pSl} pips, aturan baku ${r.sd.sl} pips.`);
            if (r.F.T) cx.push(`TP ${r.pTp} pips, aturan baku ${r.sd.tp} pips.`);
            if (r.F.Z) cx.push(r.t.zone === 'balik' ? 'Entry di Zona Pembalikan, dilarang.' : 'Entry di Zona Jenuh, dilarang.');
            if (r.F.A) cx.push('Dibuka tanpa analisa setelah alarm.');
            if (r.F.S) cx.push(r.t.an && r.t.an.ok === false ? 'Syarat analisa belum lengkap saat entry.' : 'Kode entry beda dari hasil analisa.');
            if (r.F.C) cx.push('Warna bodi H1 tidak searah.'); if (r.F.M) cx.push('Jarak target mepet.'); if (r.F.P) cx.push('SL atau TP tidak terpasang.');
            return { date: String(r.t.date), id: r.i + 1, chips, text: cx.join(' ') };
        });
        /* sasaran */
        const thr = beh < 75 ? 75 : 85, need = Math.max(0, Math.ceil((thr / 100 * N - (N - nBeh)) / (1 - thr / 100)));
        const rank = rk >= 0 ? RANKS[rk] : null, nextRank = rk > 0 ? RANKS[rk - 1] : null, needNext = nextRank ? needTo(cleanN, N, nextRank.lo) : 0;
        const emo = enough && gap >= 20 && vA >= 2, anaBad = anaRate >= 25 || (clean.n >= 10 && clean.win < 45);
        const goal = !rank ? null
            : nextRank ? { t: `Sasaran: ${needNext} posisi bersih berturut-turut`, d: `Persen bersih naik ke ${nextRank.lo}% dan peringkat menjadi ${nextRank.name}. Bersih beruntun sekarang: ${streakC} posisi.` }
            : { t: 'Pertahankan peringkat Legenda', d: N >= 100 ? 'Datamu sudah lebih dari 100 posisi. Ini titik yang tepat untuk meninjau SOP. Ubah satu hal, lalu uji 100 posisi berikutnya.' : `Jangan ubah aturan di tengah jalan. Tinjau SOP di 100 posisi, kurang ${100 - N} lagi.` };
        /* cara memperbaiki: dari pola teratas */
        const FIX = { X: ['Setelah entry, jangan sentuh posisi', 'Tutup MT5 sampai TP atau SL kena. Sasaran: 0 exit manual dalam 20 posisi.'],
            R: ['Satu posisi saja', 'Posisi kedua baru boleh dibuka setelah yang pertama tertutup, dan hanya di jam jadwal.'],
            O: ['Berhenti di batas harian', 'Setelah posisi ke-3 hari itu (atau 1 per sesi), tutup MT5 dan tunggu besok.'],
            L: ['Samakan lot dengan lot standar', 'Set lot standar di MT5 sama dengan Lot standar di Risk calculator. Lot standar hanya bisa diubah tanggal 1 sampai 5.'],
            V: ['Tempel aturan buatanmu di dekat chart', 'Baca aturan itu sebelum menekan tombol entry.'],
            A: ['Isi analisa tiap alarm', 'Jawab pertanyaan Analisa sebelum entry (muncul dari layar alarm) sebelum membuka form posisi. Tanpa analisa, jangan entry.'],
            S: ['Entry hanya dengan hasil analisa', 'Syarat belum lengkap berarti tunggu alarm +1 jam atau lewati. Pakai kode yang sama dengan hasil analisa.'],
            Z: ['Bekukan analisa di zona terlarang', 'Tunggu S&R baru terbentuk utuh atau reset candle ekstrem terpenuhi.'],
            C: ['Cek warna bodi H1 sebelum entry', 'Bodi beda warna? Pakai Opsi +1 Jam, jangan paksa entry.'],
            K: ['Pasang SL sesuai standar akun', 'Hitung jarak SL dengan Risk calculator sebelum entry. Standar SL ada di Standar akun.'],
            T: ['Pasang TP sesuai standar akun', 'Hitung jarak TP dengan Risk calculator sebelum entry. Standar TP ada di Standar akun.'],
            M: ['Lewati target mepet', 'Bila jarak target kurang dari 150 pips, jangan entry.'] };
        const fixes = []; const addFx = f => { if (f && !fixes.some(x => x[0] === f[0])) fixes.push(f); };
        if (v === 'emosi') { addFx(['Aturan jika-maka, ditulis sebelum loss', 'Jika posisi rugi, tutup MT5 dan tunggu alarm jadwal berikutnya. Jangan buka chart.']); addFx(['Dua loss beruntun, selesai hari itu', 'Hentikan hari itu sebelum emosi sempat bekerja.']); }
        if (v === 'analisa') addFx(['Catat level S&R tiap entry', 'Tinjau catatan itu di evaluasi 100 posisi. Ubah SOP hanya di titik evaluasi.']);
        pats.forEach(p => addFx(p.k === 'R' && p.tone === 'emosi' ? ['Aturan jika-maka, ditulis sebelum loss', 'Jika posisi rugi, tutup MT5 dan tunggu alarm jadwal berikutnya. Jangan buka chart.'] : FIX[p.k]));
        return { N, v, beh, nBeh, nA, vA, nN, vN, rA, rN, gap, ratio, enough, anaRate, nAna, clean, viol, sop, hint: N < 100, dots, from, streakB, cnt, types, pats: pats.slice(0, 4), evid, nViol: R.bad.length, goal, fixes: fixes.slice(0, 3), need, thr, cleanN, pc, rk, rank, nextRank, needNext, needs: RANKS.map(r => needTo(cleanN, N, r.lo)), streakC, emo, anaBad, RANKS };
    }
    const sortedAll = trades => (trades || []).filter(t => t && t.date).slice().sort(byDateAsc);
    const num = v => (v === null || v === undefined || v === '') ? null : Number(v);
    const maxSev = (F, ks) => Math.max(0, ...ks.filter(k => F[k]).map(k => SEV[k]));
    function calc(trades) {
        const T = (trades || []).filter(t => t && t.status === 'closed').slice().sort(byDateAsc);
        const N = T.length, perDay = {}, perSes = {}, rows = [], P = sortedAll(trades);
        T.forEach((t, i) => {
            const F = {}, en = t.en || '', hasTime = String(t.date).length > 10;
            const ts = +new Date(t.date), day = wib(t.date).day, s = hasTime ? sesOf(ts) : '', ses = s && s !== 'Sepi' ? s : '';
            /* v5.15.0: jenis pelanggaran dibaca dari tiap kode (flag dna di katalog, bisa diubah lewat Kode & Alasan), bukan dari tulisan kodenya */
            const fl = (window.RVC ? window.RVC.flagsOf(t) : []).concat(window.ENC ? [window.ENC.flagOf(t)] : []);
            fl.forEach(k => { if (k && SEV[k]) F[k] = 1; });
            let rv = '', rvs = [], rg = null, rgp = null;
            if (hasTime) { const rr = rivenAt(P, ts); if (rr) { F.R = 1; rv = rr.k; rvs = rr.ks.concat(rr.off && rr.k === 'dobel' ? ['luar'] : []); if (rr.k === 'jam' || rr.k === 'sesi') { rg = rr.gap; rgp = Number(rr.a && rr.a.pnl) || 0; } } }
            const vn = (window.RVC ? window.RVC.codesOf(t).filter(c => (window.RVC.get(c) || {}).dna === 'V').map(c => window.RVC.get(c).name) : []);
            if (t.zone === 'balik' || t.zone === 'jenuh') F.Z = 1;
            /* v5.16.9: cap analisa sebelum entry. an = 0 tanpa analisa; an objek: syarat belum lengkap atau zona beda dari hasil analisa */
            if (t.an === 0) F.A = 1; else if (t.an && typeof t.an === 'object' && (t.an.ok === false || (t.an.z && t.zone && t.an.z !== t.zone))) F.S = 1;
            /* otomatis dari data posisi */
            const SD = window.LOTSTD ? window.LOTSTD.std(hasTime ? ts : Date.now()) : { lot: .01, sl: null, tp: null }, stdL = SD.lot; if (Math.abs((Number(t.lots) || 0) - stdL) > 1e-9) F.L = 1;
            /* v5.17.26: SL dan TP baku per akun (pips). Toleransi 5 pips. Standar kosong atau SL/TP tidak terpasang (flag P) tidak dihitung di sini. */
            let pSl = null, pTp = null; const pz = typeof pipSizeOf === 'function' ? pipSizeOf(t.symbol) : 0, ent = Number(t.entry);
            if (pz > 0 && ent > 0) {
                if (Number(t.sl) > 0) pSl = Math.round(Math.abs(ent - Number(t.sl)) / pz * 10) / 10;
                if (Number(t.tp) > 0) pTp = Math.round(Math.abs(Number(t.tp) - ent) / pz * 10) / 10;
                if (SD.sl && pSl !== null && Math.abs(pSl - SD.sl) > 5) F.K = 1;
                if (SD.tp && pTp !== null && Math.abs(pTp - SD.tp) > 5) F.T = 1;
            }
            if (num(t.sl) === null || num(t.tp) === null || !Number(t.sl) || !Number(t.tp)) F.P = 1;
            const em = exitMethodOf(t);
            if (em === 'BE' || em === 'Manual') F.X = 1;
            const sk = day + '|' + ses;
            perDay[day] = (perDay[day] || 0) + 1;
            if (ses) perSes[sk] = (perSes[sk] || 0) + 1;
            if (perDay[day] > 3 || (ses && perSes[sk] > 1)) F.O = 1;
            rows.push({ t, i, F, ses, day, sk, rv, rvs, rg, rgp, vn, sd: SD, pSl, pTp, bad: Object.keys(F).length > 0 });
        });
        const count = {}; rows.forEach(r => Object.keys(r.F).forEach(k => { count[k] = (count[k] || 0) + 1; }));
        const dim = {};
        Object.keys(DIM).forEach(name => {
            const ks = DIM[name]; let pen = 0; rows.forEach(r => { pen += maxSev(r.F, ks); });
            dim[name] = { score: N ? (N - pen) / N * 100 : 0, viol: rows.filter(r => ks.some(k => r.F[k])).length };
        });
        /* konsistensi: sesi bersih, hari bersih, tren terbaru (EWMA) */
        const ses = {}, days = {};
        rows.forEach(r => { const b = r.bad ? 1 : 0; if (r.ses) { (ses[r.sk] = ses[r.sk] || [0, 0]); ses[r.sk][0] += b; ses[r.sk][1]++; } (days[r.day] = days[r.day] || [0, 0]); days[r.day][0] += b; days[r.day][1]++; });
        const sK = Object.keys(ses), dK = Object.keys(days), sOK = sK.filter(k => !ses[k][0]).length, dOK = dK.filter(k => !days[k][0]).length;
        let ew = null; rows.forEach(r => { const c = 1 - maxSev(r.F, Object.keys(SEV)); ew = ew === null ? c : .15 * c + .85 * ew; });
        const ewma = (ew === null ? 0 : ew) * 100;
        dim.konsistensi = { score: N ? 40 * (sK.length ? sOK / sK.length : (dK.length ? dOK / dK.length : 0)) + 30 * (dK.length ? dOK / dK.length : 0) + .3 * ewma : 0, sesOK: sOK, sesN: sK.length, dayOK: dOK, dayN: dK.length, ewma: ewma };
        const overall = Object.keys(WEIGHT).reduce((a, k) => a + WEIGHT[k] * dim[k].score, 0);
        const grade = overall >= 95 ? 'S' : overall >= 85 ? 'A' : overall >= 75 ? 'B' : overall >= 60 ? 'C' : 'D';
        let streak = 0; for (let i = rows.length - 1; i >= 0 && !rows[i].bad; i--) streak++;
        const total = T.reduce((a, t) => a + (Number(t.pnl) || 0), 0), Vz = count.Z || 0, Vl = rows.filter(r => r.F.O || r.F.R || r.F.L).length;
        const crit = [overall >= 85, Vz === 0, Vl === 0];
        return {
            N, rows, count, dim, overall, grade, streak, total, Vz, Vl, crit,
            sop: N > 0 && crit.every(Boolean),
            bad: rows.filter(r => r.bad),
            clean: N - rows.filter(r => r.bad).length,
            lucky: total > 0 && (grade === 'C' || grade === 'D'),
            luckyN: rows.filter(r => r.F.Z && (Number(r.t.pnl) || 0) > 0).length
        };
    }
    return { calc, operator, NAME, GRADE, WEIGHT, SEV, RIV, rivenAt, onSlot, sortedAll };
})();
