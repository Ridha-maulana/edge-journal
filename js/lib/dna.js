/* Rumus Trader DNA (v5.14.5, v5.14.6: alasan SL ikut dibaca, v5.15.0: pelanggaran dibaca dari flag kode di katalog): murni kepatuhan SOP Metode Satu Warna H1, bukan hasil profit.
   Semua posisi closed yang ada dihitung (tanpa syarat jumlah minimal, tanpa koreksi sampel kecil).
   Tujuh jenis pelanggaran (flag), tiap flag punya bobot keparahan:
     Z zona terlarang (entry di Zona Pembalikan < 0.0% / Zona Jenuh > 161.8%)  1.0  -> Ketahanan Zona
     O overtrade (> 1 posisi per sesi atau > 3 per hari WIB)                   1.0  -> Risiko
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
    const SEV = { Z: 1, O: 1, L: 1, C: .6, M: .6, P: .6, X: .6, V: .6 };
    const DIM = { disiplin: ['C', 'X', 'V'], risiko: ['O', 'L', 'M', 'P'], ketahanan: ['Z'] };
    const WEIGHT = { disiplin: .30, risiko: .30, ketahanan: .25, konsistensi: .15 };
    const NAME = { Z: 'Zona terlarang', O: 'Overtrade', L: 'Lot tak baku', C: 'Warna bodi', M: 'Target mepet', P: 'SL/TP tidak terpasang', X: 'Exit manual', V: 'Pelanggaran aturan lain' };
    const GRADE = {
        S: ['SOP Automaton', 'Eksekusi mekanis sempurna.'],
        A: ['SOP Disciplined', 'Sangat patuh, deviasi minimal.'],
        B: ['SOP Developing', 'Arah sudah benar, masih ada kebocoran kecil.'],
        C: ['SOP Fragile', 'Rentan guncangan, sering tergoda melanggar.'],
        D: ['Impulsive Trader', 'Didominasi FOMO dan overtrade.']
    };
    const num = v => (v === null || v === undefined || v === '') ? null : Number(v);
    const maxSev = (F, ks) => Math.max(0, ...ks.filter(k => F[k]).map(k => SEV[k]));
    function calc(trades) {
        const T = (trades || []).filter(t => t && t.status === 'closed').slice().sort(byDateAsc);
        const N = T.length, perDay = {}, perSes = {}, rows = [];
        T.forEach((t, i) => {
            const F = {}, en = t.en || '', hasTime = String(t.date).length > 10;
            const ts = +new Date(t.date), day = wib(t.date).day, s = hasTime ? sesOf(ts) : '', ses = s && s !== 'Sepi' ? s : '';
            /* v5.15.0: jenis pelanggaran dibaca dari tiap kode (flag dna di katalog, bisa diubah lewat Kode & Alasan), bukan dari tulisan kodenya */
            const fl = (window.RVC ? window.RVC.flagsOf(t) : []).concat(window.ENC ? [window.ENC.flagOf(t)] : []);
            fl.forEach(k => { if (k && SEV[k]) F[k] = 1; });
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
            rows.push({ t, i, F, ses, day, sk, bad: Object.keys(F).length > 0 });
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
        const total = T.reduce((a, t) => a + (Number(t.pnl) || 0), 0), Vz = count.Z || 0, Vl = (count.O || 0) + (count.L || 0);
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
    return { calc, NAME, GRADE, WEIGHT, SEV };
})();
