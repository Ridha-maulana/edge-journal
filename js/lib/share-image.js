/* Menggambar gambar ringkasan untuk dibagikan (v5.17.41: desain Lilin) */
"use strict";
function drawShareImage(d) {
    const W = 1080, H = 1920, c = document.createElement('canvas');
    c.width = W; c.height = H;
    const x = c.getContext('2d');
    const up = d.total >= 0;
    const pct = (v, s) => (s && v >= 0 ? '+' : '') + v.toFixed(2).replace('.', ',') + '%';
    const mask = '••••••';
    const rr = (a, b, w, h, r) => { x.beginPath(); x.moveTo(a + r, b); x.arcTo(a + w, b, a + w, b + h, r); x.arcTo(a + w, b + h, a, b + h, r); x.arcTo(a, b + h, a, b, r); x.arcTo(a, b, a + w, b, r); x.closePath(); };
    const T = (s, px, py, size, color, weight, align, font) => { x.font = `${weight || 500} ${size}px ${font}`; x.fillStyle = color; x.textAlign = align || 'left'; x.textBaseline = 'alphabetic'; x.fillText(s, px, py); };
    const fit = (s, size, weight, font, maxW) => { let z = size; for (; z > 40; z -= 4) { x.font = `${weight} ${z}px ${font}`; if (x.measureText(s).width <= maxW) break; } return z; };
    const sign = up ? '+' : '';
    const big = d.hide ? pct(d.growthPct, true) : sign + d.fmt(d.total);
    /* tanda petir: bentuk sendiri, sudut tegas */
    const bolt = (cx, cy, s, color, lw) => {
        const P = [[.60, .08], [.24, .56], [.47, .56], [.40, .92], [.78, .40], [.54, .40]];
        x.beginPath(); P.forEach((p, i) => { const px = cx + (p[0] - .5) * s, py = cy + (p[1] - .5) * s; i ? x.lineTo(px, py) : x.moveTo(px, py); }); x.closePath();
        if (lw) { x.strokeStyle = color; x.lineWidth = lw; x.lineJoin = 'round'; x.stroke(); } else { x.fillStyle = color; x.lineJoin = 'round'; x.strokeStyle = color; x.lineWidth = s * .05; x.fill(); x.stroke(); }
    };
    const smooth = (P) => { x.beginPath(); x.moveTo(P[0][0], P[0][1]); for (let i = 0; i < P.length - 1; i++) {
        const p0 = P[i - 1] || P[i], p1 = P[i], p2 = P[i + 1], p3 = P[i + 2] || p2;
        x.bezierCurveTo(p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6, p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6, p2[0], p2[1]); } };
    const vals = d.vals, n = vals.length;

    {
        /* Lilin (v5.17.41): hitam pekat, lilin besar seperti halaman utama, tiket di bawah; font mengikuti font aplikasi */
        const F = (document.body && getComputedStyle(document.body).fontFamily) || 'system-ui, sans-serif', G = '#1fcf86', R = '#f0506a', col = up ? G : R, L = 80, Rr = 1000;
        x.fillStyle = '#05070a'; x.fillRect(0, 0, W, H);
        x.strokeStyle = '#5b7cff'; x.lineWidth = 7; x.beginPath(); x.arc(L + 44, 150, 41, 0, 7); x.stroke(); bolt(L + 44, 150, 50, '#fff');
        T('Edge Journal', L + 112, 158, 42, '#fff', 700, 'left', F); T(d.account, Rr, 158, 36, '#9fb0ff', 600, 'right', F);
        T(`${d.periodText}  ·  ${d.days} hari aktif`, L, 290, 32, '#7e8798', 500, 'left', F);
        let chg = vals.map((v, i) => i ? [vals[i - 1], v] : null).filter(Boolean);
        if (chg.length > 12) { const K = 12, out = []; for (let k = 0; k < K; k++) { const a = Math.floor(k * chg.length / K), b = Math.floor((k + 1) * chg.length / K) - 1; out.push([chg[a][0], chg[b][1]]); } chg = out; }
        const m = chg.length;
        if (!m) T('Belum ada eksekusi pada periode ini', 540, 700, 32, '#566070', 500, 'center', F);
        const cT = 350, cB = 1060, all = vals.concat([0]), lo = Math.min(...all), hi = Math.max(...all), sp = (hi - lo) || 1, py = v => cT + 40 + (hi - v) / sp * (cB - cT - 80);
        [0, 1, 2, 3].forEach(i => { const yy = cT + 40 + i * (cB - cT - 80) / 3, val = hi - i * sp / 3; x.setLineDash([6, 12]); x.strokeStyle = '#161b23'; x.lineWidth = 2; x.beginPath(); x.moveTo(L, yy); x.lineTo(Rr - 150, yy); x.stroke(); x.setLineDash([]);
            T(d.hide ? '' : (val >= 0 ? '+' : '') + d.fmt(val), Rr, yy + 9, 25, '#566070', 500, 'right', F); });
        const bw = Math.min(92, (Rr - 150 - L) / Math.max(m, 1) * .72), step = (Rr - 150 - L - bw) / Math.max(m - 1, 1);
        chg.forEach((p, i) => { const a = py(p[0]), b = py(p[1]), top = Math.min(a, b), hh = Math.max(Math.abs(a - b), 14), bx = L + i * step, upc = p[1] >= p[0], last = i === m - 1;
            x.fillStyle = upc ? G : R; x.fillRect(bx + bw / 2 - 3, top - 22, 6, hh + 44); x.fillStyle = last ? (upc ? G : R) : (upc ? '#17a96f' : '#c94259'); rr(bx, top, bw, hh, 12); x.fill();
            if (last) { x.strokeStyle = 'rgba(255,255,255,.55)'; x.lineWidth = 3; rr(bx - 10, top - 32, bw + 20, hh + 64, 18); x.stroke(); } });
        T(d.labels[0], L, cB + 56, 26, '#566070', 500, 'left', F); if (n > 1) T(d.labels[n - 1], Rr - 150, cB + 56, 26, '#566070', 500, 'right', F);
        const fs = fit(big, 190, 700, F, Rr - L); T(big, L - 4, cB + 56 + 70 + fs * .78, fs, col, 700, 'left', F);
        T(pct(d.growthPct, true) + ' dari saldo awal', L, cB + 56 + 70 + fs * .78 + 76, 36, col, 600, 'left', F);
        /* tiket */
        const tT = 1450, tH = 360; x.fillStyle = '#0e131a'; rr(L - 20, tT, Rr - L + 40, tH, 40); x.fill();
        const dy = tT + 180; x.globalCompositeOperation = 'destination-out'; x.fillStyle = '#000'; x.beginPath(); x.arc(L - 20, dy, 26, 0, 7); x.arc(Rr + 20, dy, 26, 0, 7); x.fill(); x.globalCompositeOperation = 'source-over';
        x.fillStyle = '#05070a'; x.beginPath(); x.arc(L - 20, dy, 26, 0, 7); x.arc(Rr + 20, dy, 26, 0, 7); x.fill();
        x.setLineDash([4, 14]); x.lineCap = 'round'; x.strokeStyle = '#2a3342'; x.lineWidth = 4; x.beginPath(); x.moveTo(L + 20, dy); x.lineTo(Rr - 20, dy); x.stroke(); x.setLineDash([]);
        T('Saldo awal', L + 24, tT + 76, 27, '#7e8798', 500, 'left', F); T(d.hide ? mask : d.fmt(d.start), L + 24, tT + 136, 50, '#fff', 700, 'left', F);
        x.strokeStyle = '#5b7cff'; x.lineWidth = 6; x.lineCap = 'round'; x.lineJoin = 'round'; x.beginPath(); x.moveTo(500, tT + 112); x.lineTo(560, tT + 112); x.moveTo(538, tT + 92); x.lineTo(562, tT + 112); x.lineTo(538, tT + 132); x.stroke();
        T('Saldo sekarang', Rr - 24, tT + 76, 27, '#7e8798', 500, 'right', F); T(d.hide ? mask : d.fmt(d.now), Rr - 24, tT + 136, 50, col, 700, 'right', F);
        T('Bulan terbaik', L + 24, dy + 66, 27, '#7e8798', 500, 'left', F); T(d.best, L + 24, dy + 126, 42, '#fff', 700, 'left', F);
        T('Drawdown terdalam', Rr - 24, dy + 66, 27, '#7e8798', 500, 'right', F); T(d.dd, Rr - 24, dy + 126, 42, R, 700, 'right', F);
        T('Dibuat dengan Edge Journal', 540, 1870, 25, '#4a5260', 500, 'center', F);
    }
    return c;
}
