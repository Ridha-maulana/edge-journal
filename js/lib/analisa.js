/* Analisa sebelum entry (v5.16.9). Setelah alarm sesi berbunyi (jam 09, 10, 17, 18, 21, 22 menit :14 sampai :59), analisa wajib dicentang sebelum posisi ditambah.
   Aturan:
   - Hasil analisa (kode ENTRY-FT/RET/LANJ-H1/H2) tersimpan sampai satu posisi ditambah (manual atau upload screenshot MT5) atau ada analisa baru. Hangus saat sesi baru dimulai.
   - Posisi baru dicap trade.an: objek { i, t, z, h, ok } bila ada analisa, 0 bila tanpa analisa. Rapor DNA membaca cap ini (flag A tanpa analisa, S tidak sesuai analisa).
     Cap hanya dipasang untuk posisi yang dibuka dalam 3 jam terakhir (bukan isi ulang data lama).
   - Setelah posisi disimpan: "Sesi diambil di alarm ini?" Ya = sisa alarm susulan sesi itu (opsi +1 jam) dilewati hari ini.
   - Alarm sesi baru: "Posisi sesi sebelumnya masih running?" Ya = analisa dibatalkan (bukan pelanggaran), ditanya lagi di alarm +1 jam.
   Pengaturan dan status disimpan di HP ini (localStorage). */
"use strict";
window.ANA = (function () {
    const KC = 'ej-ana-cfg', KS = 'ej-ana-st', MIN = 60000, HR = 3600000;
    const rd = (k, d) => { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch (e) { return d; } };
    const wr = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { } };
    const pad = n => String(n).padStart(2, '0');
    const ymd = d => d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
    const ZK = ['follow', 'retest', 'lanjut'];
    const ZN = { follow: ['Follow Trend', '0 – 100%'], retest: ['Retest', '100 – 38.2%'], lanjut: ['Lanjutan', '100 – 161.8%'] };
    const SS = [['asia', 'Asia', 9 * 60 + 14], ['london', 'London', 17 * 60 + 14], ['ny', 'New York', 21 * 60 + 14]];
    const PREV = { asia: 'New York', london: 'Asia', ny: 'London' };
    const SH = [9, 10, 17, 18, 21, 22], SID = ['asia', 'asia', 'london', 'london', 'ny', 'ny'];
    const SNR = ['Area S&R sudah ditentukan', 'Candle area S&R sudah dipastikan di M30'], TRN = ['Tren sekarang benar-benar tren', 'Bukan sideways atau baru berbalik'], CLR = ['Warna candle H1 satu warna dengan tren', 'Bodi H1 searah tren, bukan wick'];
    const DEF = {
        follow: [SNR, TRN, CLR, ['Angka Fibonacci sudah benar', 'Harga di area 0.0% ke 100%']],
        retest: [SNR, TRN, ['Koreksi sudah selesai', 'Harga di area 100% ke 38.2%'], CLR],
        lanjut: [SNR, TRN, ['Ada 1 candle ekstrem dan 1 break level 100%', 'Harga di area 100% ke 161.8%'], CLR]
    };
    const subs = []; let ui = null;
    const cfg0 = () => Object.assign({ on: true, askTaken: true, muteH2: true, askPrev: true, items: null }, rd(KC, {}));
    let CFG = cfg0();
    let S = Object.assign({ cur: null, dec: {}, dr: null }, rd(KS, {}));
    function prune() { const lim = ymd(new Date(Date.now() - 4 * 86400000)); Object.keys(S.dec).forEach(k => { const d = k.split('|')[1]; if (d && d < lim) delete S.dec[k]; }); }
    prune();
    function notify() { subs.slice().forEach(f => { try { f(); } catch (e) { } }); try { window.dispatchEvent(new Event('ej-ana-change')); } catch (e) { } }
    function save() { wr(KS, S); notify(); }
    function setCfg(p) { CFG = Object.assign({}, CFG, p); wr(KC, CFG); notify(); }

    /* ===== Syarat per setup ===== */
    const items = z => ((CFG.items && Array.isArray(CFG.items[z]) && CFG.items[z].length) ? CFG.items[z] : DEF[z].map(x => ({ t: x[0], s: x[1] }))).map(x => Array.isArray(x) ? { t: x[0], s: x[1] } : x);
    function setItems(z, list) { const all = Object.assign({}, CFG.items || {}); all[z] = list.filter(x => x && String(x.t || '').trim()).map(x => ({ t: String(x.t).trim().slice(0, 90), s: String(x.s || '').trim().slice(0, 120) })).slice(0, 10); if (!all[z].length) delete all[z]; setCfg({ items: all }); resetDraft(); }
    function resetItems(z) { const all = Object.assign({}, CFG.items || {}); delete all[z]; setCfg({ items: all }); resetDraft(); }
    const isDefault = z => !(CFG.items && CFG.items[z]);

    /* ===== Waktu: sesi dan slot alarm ===== */
    function sessOf(ts) {
        const d = new Date(ts), m = d.getHours() * 60 + d.getMinutes(); let s = null;
        SS.forEach(x => { if (m >= x[2]) s = x; });
        if (s) return { id: s[0], name: s[1], sk: ymd(d) + '|' + s[0], start: new Date(d.getFullYear(), d.getMonth(), d.getDate(), Math.floor(s[2] / 60), s[2] % 60).getTime() };
        const p = new Date(d.getFullYear(), d.getMonth(), d.getDate() - 1, 21, 14);
        return { id: 'ny', name: 'New York', sk: ymd(p) + '|ny', start: p.getTime() };
    }
    function slotAt(ts) {
        const d = new Date(ts), i = SH.indexOf(d.getHours()); if (i < 0 || d.getMinutes() < 14) return null;
        const id = SID[i], sn = SS.find(x => x[0] === id)[1];
        return { id, name: sn, sk: ymd(d) + '|' + id, h: i % 2 ? 2 : 1, hour: d.getHours(), time: pad(d.getHours()) + ':14' };
    }
    const slotTime = (sid, h) => { const i = SID.indexOf(sid); return i < 0 ? '' : pad(SH[i + (h === 2 ? 1 : 0)]) + ':14'; };
    const sessName = id => (SS.find(x => x[0] === id) || [])[1] || '';

    /* ===== Kode hasil analisa ===== */
    function codeFor(z, h) {
        const E = (window.ENC && window.ENC.ofZone) ? window.ENC.ofZone(z).filter(e => !e.hidden) : [];
        const e = E.find(x => x.h === h) || E[0]; return e ? e.code : '';
    }
    const zoneOfCode = c => (window.ENC && window.ENC.zoneOf) ? window.ENC.zoneOf(c) : '';

    /* ===== Status ===== */
    function cur(now) { const c = S.cur; if (!c || c.used) return null; return sessOf(now || Date.now()).sk === c.sk ? c : null; }
    function banner(now) {
        if (!CFG.on) return null;
        const ss = sessOf(now), sl = slotAt(now);
        if (S.dec['T|' + ss.sk]) return null;
        const c = cur(now);
        if (c && c.ok) return { k: 'ready', code: c.code, cur: c };
        if (sl && S.dec['R|' + sl.sk + '|' + sl.h]) return null;
        if (sl && c && !c.ok && c.h === sl.h) return { k: 'bad', slot: sl };
        if (sl) return { k: 'pending', slot: sl };
        return null;
    }
    function openPositions() {
        try { const s = JSON.parse(localStorage.getItem('edge-journal-v3') || '{}'); const a = (s.accounts || []).find(x => x.id === s.activeAccountId) || (s.accounts || [])[0]; return ((a && a.trades) || []).filter(t => t.status === 'open').sort((x, y) => String(y.date).localeCompare(String(x.date))); } catch (e) { return []; }
    }

    /* ===== Alur sheet ===== */
    const getUi = () => ui;
    function setUi(v) { ui = v; notify(); }
    function close() { if (ui && ui.v === 'taken') { ui = null; notify(); return; } setUi(null); }
    function needPrev(sl) { return CFG.askPrev && !S.dec['P|' + sl.sk + '|' + sl.h] && (sl.h === 1 || !!S.dec['R|' + sl.sk + '|1']); }
    function start() {
        const now = Date.now(), sl = slotAt(now); if (!sl) return;
        if (needPrev(sl)) { setUi({ v: 'prev', sl, open: openPositions() }); return; }
        openAna(sl);
    }
    function openAna(sl) { if (!S.dr) S.dr = { zone: 'follow', ck: items('follow').map(() => false) }; save(); setUi({ v: 'ana', sl }); }
    function resetDraft() { S.dr = null; save(); }
    function answerPrev(running) {
        const sl = ui && ui.sl; if (!sl) return;
        if (running) { S.dec['R|' + sl.sk + '|' + sl.h] = 1; save(); setUi({ v: 'run', sl }); }
        else { S.dec['P|' + sl.sk + '|' + sl.h] = 1; delete S.dec['R|' + sl.sk + '|' + sl.h]; openAna(sl); }
    }
    function setZone(z) { S.dr = { zone: z, ck: items(z).map(() => false) }; save(); }
    function toggle(i) { if (!S.dr) return; S.dr = Object.assign({}, S.dr, { ck: S.dr.ck.map((v, n) => n === i ? !v : v) }); save(); }
    function finish(force) {
        const now = Date.now(), d = S.dr, sl = ui && ui.sl; if (!d || !sl) return;
        const n = d.ck.filter(Boolean).length, ok = !force && n === d.ck.length;
        const c = { id: 'an' + now.toString(36), t: now, sk: sl.sk, sid: sl.id, h: sl.h, zone: d.zone, ok, n, tot: d.ck.length, code: ok ? codeFor(d.zone, sl.h) : '', used: false };
        S.cur = c; S.dr = null; delete S.dec['R|' + sl.sk + '|' + sl.h]; save(); setUi({ v: 'result', sl, c });
    }

    /* ===== Posisi baru ===== */
    const tsOf2 = s => { const m = String(s || '').match(/^(\d{4})-(\d\d)-(\d\d)T(\d\d):(\d\d)/); return m ? new Date(+m[1], +m[2] - 1, +m[3], +m[4], +m[5]).getTime() : NaN; };
    function recent(ots, now) { return isFinite(ots) && ots >= now - 3 * HR && ots <= now + 15 * MIN; }
    function matchCur(ots, now) { const c = cur(now); return c && sessOf(ots).sk === c.sk && c.t <= ots + MIN ? c : null; }
    /* kode yang diisi otomatis ke form posisi baru (kosong bila tidak ada analisa yang lolos) */
    function prefillEn(dateStr) {
        if (!CFG.on) return ''; const now = Date.now(), ots = dateStr ? tsOf2(dateStr) : now;
        if (!recent(ots, now)) return ''; const c = matchCur(ots, now); return c && c.ok ? c.code : '';
    }
    /* cap analisa untuk posisi baru: objek, 0 (tanpa analisa), atau undefined (tidak dinilai) */
    function tag(d) {
        if (!CFG.on || !d) return undefined; const now = Date.now(), ots = tsOf2(d.date);
        if (!recent(ots, now)) return undefined;
        const c = matchCur(ots, now);
        return c ? { i: c.id, t: c.t, z: c.zone, h: c.h, ok: c.ok } : 0;
    }
    /* dipanggil setelah posisi baru tersimpan */
    function saved(d) {
        if (!d || d.an === undefined) return;
        const now = Date.now();
        if (d.an && S.cur && S.cur.id === d.an.i) { S.cur = Object.assign({}, S.cur, { used: true }); }
        save();
        if (!CFG.askTaken) return;
        const ots = tsOf2(d.date), ss = sessOf(isFinite(ots) ? ots : now), sid = d.an ? (S.cur && S.cur.sid) || ss.id : ss.id, h = d.an ? d.an.h : 1;
        setUi({ v: 'taken', ss, sid, h, time: slotTime(sid, h), code: d.en || '', desc: [d.symbol, d.side, d.lots].filter(Boolean).join(' ') });
    }
    function answerTaken(yes) {
        const t = ui; if (!t || t.v !== 'taken') return;
        if (yes) { S.dec['T|' + t.ss.sk] = 1; save(); if (CFG.muteH2 && window.EJAlarm && window.EJAlarm.cutRest) { try { window.EJAlarm.cutRest(Date.now()); } catch (e) { } } }
        setUi(null);
    }
    function useAna() {
        const [, tk] = React.useState(0);
        React.useEffect(() => { const f = () => tk(n => n + 1); subs.push(f); return () => { const i = subs.indexOf(f); if (i >= 0) subs.splice(i, 1); }; }, []);
        return { cfg: CFG, st: S };
    }
    return {
        ZK, ZN, SS, PREV, DEF, cfg: () => CFG, setCfg, items, setItems, resetItems, isDefault, state: () => S, draft: () => S.dr, sessOf, slotAt, slotTime, sessName, codeFor, zoneOfCode, cur, banner, openPositions,
        ui: getUi, close, start, answerPrev, setZone, toggle, finish, prefillEn, tag, saved, answerTaken, useAna, openAna, setUi
    };
})();
