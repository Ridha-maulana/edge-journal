/* Versi aplikasi, format uang, tanggal, waktu WIB, sesi trading, helper kecil */
"use strict";
const APP_VERSION = '5.17.22';
// Dialog & toast sendiri (alert/confirm browser diblokir di halaman terhosting)
function fmtLong(iso) { return new Date(iso + 'T12:00').toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }); }
const money = (n, currency = 'USD') => new Intl.NumberFormat('en-US', { style: 'currency', currency, minimumFractionDigits: 0, maximumFractionDigits: 2 }).format(Number(n) || 0);
const number = n => new Intl.NumberFormat('en-US', { maximumFractionDigits: 2 }).format(Number(n) || 0);
const isoNow = () => { const d = new Date(); return new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 16); }; // waktu lokal HP, bukan UTC
const dateOnly = value => String(value || '').slice(0, 10);
const uid = prefix => `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
function fmtHold(min) { if (!isFinite(min) || min <= 0)
    return '—'; if (min < 60)
    return `${Math.round(min)} mnt`; if (min < 1440) {
    const h = Math.floor(min / 60), m = Math.round(min % 60);
    return m ? `${h} j ${m} mnt` : `${h} j`;
} const d = Math.floor(min / 1440), h = Math.round((min % 1440) / 60); return h ? `${d} hr ${h} j` : `${d} hr`; }
const WIB_FMT = new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Jakarta', hourCycle: 'h23', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', weekday: 'short' });
function _wibRaw(d) { const p = {}; WIB_FMT.formatToParts(new Date(d)).forEach(x => { p[x.type] = x.value; }); return { day: `${p.year}-${p.month}-${p.day}`, month: `${p.year}-${p.month}`, year: p.year, mi: Number(p.month) - 1, hour: Number(p.hour), wd: p.weekday }; }
/* hasil dihitung sekali per waktu (Intl.formatToParts lambat; dipanggil berkali-kali per posisi) */
/* urut waktu naik: waktu tiap posisi dihitung sekali (membuat Date di dalam sort sangat boros) */
const _TS_C = new Map();
function tsOf(s) { let v = _TS_C.get(s); if (v === undefined) { v = +new Date(s); if (_TS_C.size > 50000) _TS_C.clear(); _TS_C.set(s, v); } return v; }
function byDateAsc(a, b) { return tsOf(a.date) - tsOf(b.date); }
const _WIB_C = new Map();
function wib(d) { const k = +new Date(d); let r = _WIB_C.get(k); if (r === undefined) { r = _wibRaw(d); if (_WIB_C.size > 20000) _WIB_C.clear(); _WIB_C.set(k, r); } return r; }
/* Sesi tetap sesuai alarm (WIB, v5.17.3): Asia 08:14 sampai 15:14, London 15:14 sampai 20:14 (v5.17.19: London buka 15:14), New York 20:14 sampai 08:14 hari berikutnya.
   Sama dengan jam alarm Metode: alarm pertama :14:30 dan opsi kedua +1 jam di tiap awal sesi. Tidak ada lagi sesi "Sepi". */
const SES_FIX = [['Asia', 8 * 60 + 14], ['London', 15 * 60 + 14], ['New York', 20 * 60 + 14]];
const _SES_C = new Map();
function sesOf(ts) {
    const ck = +ts, hit = _SES_C.get(ck); if (hit !== undefined) return hit;
    const m = Math.floor((((ck + 7 * 3600000) % 86400000) + 86400000) % 86400000 / 60000);
    const res = m >= SES_FIX[0][1] && m < SES_FIX[1][1] ? 'Asia' : m >= SES_FIX[1][1] && m < SES_FIX[2][1] ? 'London' : 'New York';
    if (_SES_C.size > 20000) _SES_C.clear(); _SES_C.set(ck, res); return res;
}
/* rentang jam WIB sebuah kelompok, mis. "08:14–16:14" */
function sesRangeWib(name) {
    const i = SES_FIX.findIndex(x => x[0] === name); if (i < 0) return '';
    const f = x => String(Math.floor(x / 60)).padStart(2, '0') + ':' + String(x % 60).padStart(2, '0');
    return f(SES_FIX[i][1]) + '–' + f(SES_FIX[(i + 1) % 3][1]);
}
const SESSIONS = [{ name: 'Asia' }, { name: 'London' }, { name: 'New York' }, { name: 'Sepi' }];
const sumOf = (a, f) => a.reduce((x, t) => x + (Number(f(t)) || 0), 0);
const tone = n => n > 0 ? 'pos' : n < 0 ? 'neg' : '';
