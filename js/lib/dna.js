/* Rumus Trader DNA (v5.14.5, v5.14.6: alasan SL ikut dibaca, v5.15.0: pelanggaran dibaca dari flag kode di katalog, v5.15.2: Riven): murni kepatuhan SOP Metode Satu Warna H1, bukan hasil profit.
   Semua posisi closed yang ada dihitung (tanpa syarat jumlah minimal, tanpa koreksi sampel kecil).
   Sembilan jenis pelanggaran (flag), tiap flag punya bobot keparahan:
     Z zona terlarang (entry di Zona Pembalikan < 0.0% / Zona Jenuh > 161.8%)  1.0  -> Ketahanan Zona
     O overtrade (> 1 posisi per sesi atau > 3 per hari WIB)                   1.0  -> Risiko
     R riven (satu posisi saja: posisi baru dibuka saat posisi lain masih terbuka (dobel, kapan pun),
              atau DI LUAR JAM JADWAL: dalam 60 menit setelah posisi rugi ditutup (1 jam), atau di sesi yang sama
              setelah posisi rugi ditutup (sesi). v5.16.3: masuk di jam jadwal (jam alarm :14 sampai :22 pada 09, 10, 17, 18, 21, 22 WIB)
              tidak dihitung 1 jam / sesi, batas 1 posisi per sesi dijaga Overtrade. Dicatat pada posisi yang baru)       1.0  -> Risiko
     L lot tidak baku (bukan 0.01)                                             1.0  -> Risiko
     M jarak target mepet (ERR-MEPET)                                          0.6  -> Risiko
     P SL atau TP tidak terpasang                                              0.6  -> Risiko
     C warna bodi tidak searah (ERR-NOCOLOR)                                   0.6  -> Disiplin
     X exit manual (bukan kena SL / TP, termasuk BE)                           0.6  -> Disiplin
     V pelanggaran aturan lain (kode buatan sendiri di kelompok Pelanggaran SOP)  0.6  -> Disiplin
   Skor dimensi = 100 x (N - jumlah bobot terbesar per posisi) / N.
   Konsistensi = 100 x (0.4 sesi bersih + 0.3 hari bersih + 0.3 EWMA kepatuhan, lambda 0.15).
   Skor akhir = 0.30 Disiplin + 0.30 Risiko + 0.25 Ketahanan + 0.15 Konsistensi. Grade S>=95, A>=85, B>=75, C>=60, D. */
"use strict";
window.DNA = (function () {
    const SEV = { Z: 1, O: 1, R: 1, L: 1, C: .6, M: .6, P: .6, X: .6, V: .6 };
    const DIM = { disiplin: ['C', 'X', 'V'], risiko: ['O', 'R', 'L', 'M', 'P'], ketahanan: ['Z'] };
    const WEIGHT = { disiplin: .30, risiko: .30, ketahanan: .25, konsistensi: .15 };
    const NAME = { Z: 'Zona terlarang', O: 'Overtrade', R: 'Riven', L: 'Lot tak baku', C: 'Warna bodi', M: 'Target mepet', P: 'SL/TP tidak terpasang', X: 'Exit manual', V: 'Pelanggaran aturan lain' };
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
    /* Jam jadwal masuk (WIB, sama dengan alarm Metode): jendela :14 sampai :22 pada jam 09, 10 (Asia), 17, 18 (London), 21, 22 (New York).
       Alarm berbunyi :14:30 dan alarm tutup :21:30, jadi menit 14 sampai 21 dianggap jam jadwal. */
    const SLOT_H = [9, 10, 17, 18, 21, 22];
    function onSlot(ts) {
        const w = ts + 7 * HOUR, h = Math.floor((w % 86400000) / HOUR), m = Math.floor((w % HOUR) / 60000);
        return SLOT_H.indexOf(h) >= 0 && m >= 14 && m < 22;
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
       Perilaku = Riven, Overtrade, Exit manual, Lot tak baku, Aturan lain (termasuk entry di luar jadwal). Analisa = Zona terlarang, Warna bodi, Target mepet.
       "Setelah loss" = posisi yang dibuka dalam 24 jam setelah posisi tepat sebelumnya ditutup rugi (BE tidak dihitung rugi). Selain itu = normal.
       Vonis: selisih >= 20 poin (setelah loss vs normal) = emosi; kebersihan perilaku < 75 = belum jadi kebiasaan; zona/warna/target salah >= 25% atau posisi bersih (>= 10) menang < 45% = analisa;
       selain itu hampir operator (75-84) atau operator sejati (>= 85). Di bawah 100 posisi = indikasi. */
    const BEH = ['R', 'O', 'X', 'L', 'V'], ANA = ['Z', 'C', 'M'];
    function operator(R) {
        if (!R || !R.rows || !R.rows.length) return null;
        const rows = R.rows, N = rows.length, pct = (a, b) => b ? a / b * 100 : 0;
        let nA = 0, vA = 0, nN = 0, vN = 0, nBeh = 0, nAna = 0;
        const grp = { c: { n: 0, w: 0, s: 0 }, v: { n: 0, w: 0, s: 0 } };
        rows.forEach((r, i) => {
            const b = BEH.some(k => r.F[k]); if (b) nBeh++; if (ANA.some(k => r.F[k])) nAna++;
            let after = false; const prev = i ? rows[i - 1].t : null;
            if (prev && isLoss(prev)) { const ref = hasT(prev.closeDate) ? tsOf(prev.closeDate) : tsOf(prev.date), cur = tsOf(r.t.date); after = isFinite(ref) && isFinite(cur) && cur >= ref && cur - ref <= 24 * HOUR; }
            if (after) { nA++; if (b) vA++; } else { nN++; if (b) vN++; }
            const g = r.bad ? grp.v : grp.c, pnl = Number(r.t.pnl) || 0; g.n++; if (pnl > 0) g.w++; g.s += pnl;
        });
        const rA = pct(vA, nA), rN = pct(vN, nN), gap = rA - rN, beh = pct(N - nBeh, N), anaRate = pct(nAna, N);
        const fin = g => ({ n: g.n, win: pct(g.w, g.n), avg: g.n ? g.s / g.n : 0 });
        const clean = fin(grp.c), viol = fin(grp.v), enough = nA >= 5 && nN >= 5;
        let v;
        if (N < 10) v = 'data';
        else if (enough && gap >= 20 && vA >= 2) v = 'emosi';
        else if (beh < 75) v = 'kebiasaan';
        else if (anaRate >= 25 || (clean.n >= 10 && clean.win < 45)) v = 'analisa';
        else v = beh >= 85 ? 'operator' : 'hampir';
        const ratio = rN > 0 ? rA / rN : 0;
        const sop = clean.n < 10 ? 'Posisi bersih baru ' + clean.n + '. Belum cukup untuk menilai SOP.'
            : clean.win >= 55 && clean.avg > 0 && clean.win > viol.win ? 'SOP bekerja saat dipatuhi. Yang perlu dibenahi adalah disiplin, bukan aturannya.'
            : clean.win < 45 || clean.avg <= 0 ? 'Posisi yang mengikuti SOP pun belum menguntungkan. Ini sinyal meninjau SOP di evaluasi 100 posisi, bukan menambah aturan baru.'
            : 'Hasil posisi bersih dan yang melanggar belum jauh berbeda. Tambah data sebelum menyimpulkan.';
        return { N, v, beh, nBeh, nA, vA, nN, vN, rA, rN, gap, ratio, enough, anaRate, nAna, clean, viol, sop, hint: N < 100 };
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
            let rv = '', rvs = [];
            if (hasTime) { const rr = rivenAt(P, ts); if (rr) { F.R = 1; rv = rr.k; rvs = rr.ks.concat(rr.off && rr.k === 'dobel' ? ['luar'] : []); } }
            const vn = (window.RVC ? window.RVC.codesOf(t).filter(c => (window.RVC.get(c) || {}).dna === 'V').map(c => window.RVC.get(c).name) : []);
            if (t.zone === 'balik' || t.zone === 'jenuh') F.Z = 1;
            /* otomatis dari data posisi */
            if (Math.abs((Number(t.lots) || 0) - .01) > 1e-9) F.L = 1;
            if (num(t.sl) === null || num(t.tp) === null || !Number(t.sl) || !Number(t.tp)) F.P = 1;
            const em = exitMethodOf(t);
            if (em === 'BE' || em === 'Manual') F.X = 1;
            const sk = day + '|' + ses;
            perDay[day] = (perDay[day] || 0) + 1;
            if (ses) perSes[sk] = (perSes[sk] || 0) + 1;
            if (perDay[day] > 3 || (ses && perSes[sk] > 1)) F.O = 1;
            rows.push({ t, i, F, ses, day, sk, rv, rvs, vn, bad: Object.keys(F).length > 0 });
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
        const total = T.reduce((a, t) => a + (Number(t.pnl) || 0), 0), Vz = count.Z || 0, Vl = (count.O || 0) + (count.R || 0) + (count.L || 0);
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
