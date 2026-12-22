/* Penyimpanan kode yang bisa diubah dari aplikasi (v5.15.0): kode Entry, TP, SL, dan ERR.
   Yang disimpan hanya UBAHAN dari daftar bawaan (review-codes.js dan entry-codes.js):
     ov    = { idBawaan: { code, name, desc, eval, gid, col, h, hidden } }   ubahan kode bawaan
     add   = [ { id, type: 'en'|'tp'|'sl'|'er', code, name, desc, eval, gid, h, hidden } ]   kode buatan sendiri
     alias = { kodeLama: kodeBaru }   kode yang pernah diganti, supaya posisi lama tetap terbaca
   Data ikut tersimpan di data jurnal (edge-journal-v3, field "codes") sehingga ikut sinkron ke akun online, sama seperti alarm dan teks Metode.
   Kode yang dihapus hanya disembunyikan (hidden), tidak pernah benar-benar hilang, supaya jurnal dan Performa lama tidak rusak. */
"use strict";
window.CODES = (function () {
    const STORE = 'edge-journal-v3', LOCAL = 'ej-codes-v1';
    const PREFIX = { en: 'ENTRY-', tp: 'TP-', sl: 'SL-', er: 'ERR-' };
    const TYPE_NAME = { en: 'Entry', tp: 'TP', sl: 'SL', er: 'ERR' };
    const subs = [];
    const empty = () => ({ v: 1, seq: 0, ov: {}, add: [], alias: {}, t: 0 });
    const str = v => typeof v === 'string';
    function clean(x) {
        const o = empty(); if (!x || typeof x !== 'object') return o;
        if (x.ov && typeof x.ov === 'object') Object.keys(x.ov).forEach(k => {
            const v = x.ov[k]; if (!v || typeof v !== 'object') return;
            const r = {}; ['code', 'name', 'desc', 'eval', 'gid', 'col'].forEach(f => { if (str(v[f])) r[f] = v[f]; });
            if (v.h === 0 || v.h === 1 || v.h === 2 || v.h === 3 || v.h === 4) r.h = v.h; if (v.hidden) r.hidden = true;
            o.ov[k] = r;
        });
        if (Array.isArray(x.add)) x.add.forEach(a => {
            if (!a || typeof a !== 'object' || !str(a.id) || !PREFIX[a.type] || !str(a.code) || !a.code) return;
            const r = { id: a.id, type: a.type, code: a.code }; ['name', 'desc', 'eval', 'gid', 'col'].forEach(f => { if (str(a[f])) r[f] = a[f]; });
            r.h = (a.h | 0) >= 1 && (a.h | 0) <= 4 ? a.h | 0 : 0; if (a.hidden) r.hidden = true;
            o.add.push(r);
        });
        if (x.alias && typeof x.alias === 'object') Object.keys(x.alias).forEach(k => { if (str(x.alias[k]) && x.alias[k] && k !== x.alias[k]) o.alias[k] = x.alias[k]; });
        o.seq = Math.max(x.seq | 0, ...o.add.map(a => parseInt(String(a.id).replace(/\D/g, ''), 10) || 0));
        o.t = Number(x.t) || 0;
        return o;
    }
    function read() {
        try { const o = JSON.parse(localStorage.getItem(STORE) || 'null'); if (o && o.codes && typeof o.codes === 'object') return clean(o.codes); } catch (e) { }
        try { const m = JSON.parse(localStorage.getItem(LOCAL) || 'null'); if (m && typeof m === 'object') return clean(m); } catch (e) { }
        return empty();
    }
    let st = read(), ver = 0;
    function apply() { try { window.RVC.rebuild(st); window.ENC.rebuild(st); } catch (e) { } }
    apply();
    const notify = () => { ver++; subs.slice().forEach(f => { try { f(ver); } catch (e) { } }); };
    const isEmpty = s => !Object.keys(s.ov).length && !s.add.length && !Object.keys(s.alias).length;
    function persist() {
        st.t = Date.now();
        try { localStorage.setItem(LOCAL, JSON.stringify(st)); } catch (e) { }
        try {
            const raw = localStorage.getItem(STORE), o = raw ? JSON.parse(raw) : null;
            if (o && Array.isArray(o.accounts)) { o.codes = st; localStorage.setItem(STORE, JSON.stringify(o)); }
            if (typeof markLocalChanged === 'function') markLocalChanged();
        } catch (e) { }
        apply(); notify();
    }
    /* data baru datang dari akun online (atau login di HP baru) */
    window.addEventListener('ej-state-applied', () => { st = read(); apply(); notify(); });
    function useCodes() {
        const [v, setV] = React.useState(ver);
        React.useEffect(() => { const f = n => setV(n); subs.push(f); setV(ver); return () => { const i = subs.indexOf(f); if (i >= 0) subs.splice(i, 1); }; }, []);
        return v;
    }
    const cat = t => t === 'en' ? window.ENC : window.RVC;
    const itemsOf = t => t === 'en' ? window.ENC.all() : window.RVC.all(t);
    /* kelompok untuk halaman kelola, bentuk sama untuk semua jenis: { id, name, col, note, items } */
    function manage(t) { return t === 'en' ? window.ENC.manage().map(g => ({ id: g.id, name: g.name + ' · ' + g.range, col: g.col, note: g.note, items: g.items })) : window.RVC.manage(t); }
    function setAlias(oldC, newC) {
        if (!oldC || !newC || oldC === newC) return; const al = st.alias;
        Object.keys(al).forEach(k => { if (al[k] === oldC) al[k] = newC; });
        al[oldC] = newC; if (al[newC]) delete al[newC];
        Object.keys(al).forEach(k => { if (k === al[k]) delete al[k]; });
    }
    /* '' bila kode boleh dipakai, kalau tidak pesan kesalahan */
    function checkCode(type, raw, self) {
        const c = window.RVC.cleanCode(raw), p = PREFIX[type];
        if (!c || c === p) return 'Tulis kode';
        if (!c.startsWith(p)) return 'Kode harus diawali ' + p;
        if (c.length > 32) return 'Kode terlalu panjang (maksimal 32 huruf)';
        if (!/^[A-Z0-9][A-Z0-9_-]*$/.test(c)) return 'Hanya huruf besar, angka, tanda - dan _';
        if (c !== self && (window.RVC.known(c) || window.ENC.known(c) || st.alias[c])) return 'Kode ini sudah dipakai';
        return '';
    }
    function findAdd(id) { return st.add.find(a => a.id === id); }
    const FIELDS = ['code', 'name', 'desc', 'eval', 'gid', 'col', 'h', 'hidden'];
    /* ubah satu kode (bawaan atau buatan sendiri). patch boleh berisi: code, name, desc, eval, gid, h, hidden */
    function update(item, patch) {
        const type = item.t === 'en' || item.zone ? 'en' : item.t;
        const oldCode = item.code; let newCode = patch.code !== undefined ? window.RVC.cleanCode(patch.code) : oldCode;
        const a = item.custom ? findAdd(item.id) : null;
        if (item.custom) {
            if (!a) return;
            FIELDS.forEach(f => { if (patch[f] !== undefined) a[f] = f === 'code' ? newCode : patch[f]; });
            if (!patch.hidden && patch.hidden !== undefined) delete a.hidden;
        } else {
            const o = st.ov[item.id] = st.ov[item.id] || {};
            FIELDS.forEach(f => {
                if (patch[f] === undefined) return;
                if (f === 'code') { if (newCode === item.id) delete o.code; else o.code = newCode; }
                else if (f === 'hidden') { if (patch.hidden) o.hidden = true; else delete o.hidden; }
                else if (f === 'gid' && (type === 'tp' || type === 'en')) return;
                else if (f === 'h') return;
                else o[f] = patch[f];
            });
            if (!Object.keys(o).length) delete st.ov[item.id];
        }
        if (newCode !== oldCode) setAlias(oldCode, newCode);
        persist();
    }
    function add(type, rec) {
        const id = 'c' + (++st.seq);
        st.add.push({ id: id, type: type, code: window.RVC.cleanCode(rec.code), name: rec.name || '', desc: rec.desc || '', eval: rec.eval || '', gid: rec.gid || '', h: (rec.h | 0) >= 1 && (rec.h | 0) <= 4 ? rec.h | 0 : 0 });
        persist(); return id;
    }
    /* kembalikan satu jenis ke bawaan: ubahan kode bawaan dihapus, kode buatan sendiri disembunyikan (tidak dihapus) */
    function reset(type) {
        const base = type === 'en' ? window.ENC.all().filter(e => !e.custom).map(e => e.id) : window.RVC.BASE[type].map(b => b.id);
        const nowCode = {}; itemsOf(type).forEach(i => { nowCode[i.id] = i.code; });
        base.forEach(id => { if (st.ov[id]) { if (nowCode[id] && nowCode[id] !== id) setAlias(nowCode[id], id); delete st.ov[id]; } });
        st.add.forEach(a => { if (a.type === type) a.hidden = true; });
        persist();
    }
    /* jumlah pemakaian tiap kode di semua akun: { kode: n } */
    function counts(type) {
        const m = {};
        try {
            const o = JSON.parse(localStorage.getItem(STORE) || 'null');
            ((o && o.accounts) || []).forEach(ac => (ac.trades || []).forEach(t => {
                if (type === 'en') { const c = window.ENC.canon(t.en); if (c) m[c] = (m[c] || 0) + 1; }
                else window.RVC.codesOf(t).forEach(c => { if (window.RVC.typeOf(c) === type) m[c] = (m[c] || 0) + 1; });
            }));
        } catch (e) { }
        return m;
    }
    /* untuk halaman Metode: pasangan [ 'KODE · nama', 'deskripsi' ] dari daftar kode yang berlaku sekarang (tanpa yang disembunyikan) */
    function pairs(type) {
        if (type === 'en') return window.ENC.LIST.map(e => [e.code + ' · ' + e.name + (e.alarm ? ' · ' + e.alarm : ''), e.req || '']);
        return window.RVC.list(type).map(c => [c.code + ' · ' + c.name, (c.desc || '') + (c.eval ? ' Evaluasi: ' + c.eval : '')]);
    }
    /* untuk backup: kode yang diubah ikut diekspor dan dipulihkan; null bila masih bawaan */
    function exportData() { return isEmpty(st) ? null : JSON.parse(JSON.stringify(st)); }
    function load(x) { if (!x || typeof x !== 'object') return; st = clean(x); persist(); }
    function total() { return window.ENC.LIST.length + ['tp', 'sl', 'er'].reduce((n, t) => n + window.RVC.list(t).length, 0); }
    return { PREFIX, TYPE_NAME, useCodes, manage, checkCode, update, add, reset, counts, pairs, total, exportData, load, state: () => st, items: itemsOf, cat };
})();
