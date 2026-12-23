/* Versi aplikasi, format uang, tanggal, waktu WIB, sesi trading, helper kecil */
"use strict";
const APP_VERSION = '5.17.69';
// Dialog & toast sendiri (alert/confirm browser diblokir di halaman terhosting)
function fmtLong(iso) { return new Date(iso + 'T12:00').toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }); }
/* v5.17.23: daftar mata uang akun. USC = akun cent (saldo dalam cent dolar AS, tampil seperti di MT5). v = kode, s = tampil di kolom, l = tampil di daftar */
window.CURRENCIES = [
    { v: 'USD', s: 'USD', l: 'USD \u00B7 Dolar AS' }, { v: 'USC', s: 'USC', l: 'USC \u00B7 Cent dolar AS' }, { v: 'EUR', s: 'EUR', l: 'EUR \u00B7 Euro' }, { v: 'GBP', s: 'GBP', l: 'GBP \u00B7 Poundsterling' },
    { v: 'IDR', s: 'IDR', l: 'IDR \u00B7 Rupiah' }, { v: 'JPY', s: 'JPY', l: 'JPY \u00B7 Yen Jepang' }, { v: 'AUD', s: 'AUD', l: 'AUD \u00B7 Dolar Australia' }, { v: 'CAD', s: 'CAD', l: 'CAD \u00B7 Dolar Kanada' },
    { v: 'CHF', s: 'CHF', l: 'CHF \u00B7 Franc Swiss' }, { v: 'SGD', s: 'SGD', l: 'SGD \u00B7 Dolar Singapura' }, { v: 'MYR', s: 'MYR', l: 'MYR \u00B7 Ringgit Malaysia' }, { v: 'CNY', s: 'CNY', l: 'CNY \u00B7 Yuan China' }
];
/* Lambang uang mengikuti akun aktif di semua halaman (v5.17.23). _CUR = mata uang akun aktif, diisi App lewat setCur(). IDR dan JPY tanpa desimal. */
const CUR_SYM = { USD: '$', USC: '\u00A2', EUR: '\u20AC', GBP: '\u00A3', IDR: 'Rp', JPY: '\u00A5', AUD: 'A$', CAD: 'C$', CHF: 'Fr.', SGD: 'S$', MYR: 'RM', CNY: 'CN\u00A5' };
const CUR_DEC = { IDR: 0, JPY: 0 };
let _CUR = 'USD';
window.setMoneyCur = c => { _CUR = c || 'USD'; };
const kfmt = a => a >= 1e6 ? (a / 1e6).toFixed(1).replace('.', ',') + 'M' : (a / 1000).toFixed(1).replace('.', ',') + 'k';
const curSym = c => { const k = c || _CUR; return CUR_SYM[k] != null ? CUR_SYM[k] : k + ' '; };
/* fixed = selalu 2 desimal (0 untuk IDR/JPY), dipakai kalkulator dan kartu beranda */
const money = (n, currency, fixed) => {
    const k = currency || _CUR, v = Number(n) || 0, dec = k in CUR_DEC ? 0 : 2;
    const body = new Intl.NumberFormat('id-ID', { minimumFractionDigits: fixed ? dec : 0, maximumFractionDigits: dec }).format(Math.abs(v));
    return (v < 0 && /[1-9]/.test(body) ? '-' : '') + curSym(k) + body;
};
/* v5.17.51: uang singkat untuk kartu halaman utama. IDR/JPY mulai ribuan (rb, jt, M), USC mulai 100 ribu, mata uang lain mulai sejuta; di bawah itu tampil penuh seperti money() */
const _MS_TH = { IDR: 1e3, JPY: 1e3, USC: 1e5 };
const moneyS = (n, currency, fixed) => {
    const k = currency || _CUR, v = Number(n) || 0, a = Math.abs(v), th = k in _MS_TH ? _MS_TH[k] : 1e6;
    if (!(a >= th)) return money(n, currency, fixed);
    const u = a >= 1e9 ? ['M', 1e9] : a >= 1e6 ? ['jt', 1e6] : ['rb', 1e3], x = a / u[1];
    return (v < 0 ? '-' : '') + curSym(k) + (x >= 100 ? x.toFixed(1) : x.toFixed(2)).replace('.', ',') + u[0];
};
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
const _WD3 = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'], _P2 = n => (n < 10 ? '0' : '') + n;
/* v5.17.41: WIB = UTC+7 tetap (tanpa DST), dihitung dengan aritmetika; hasil sama dengan Intl tetapi puluhan kali lebih cepat di HP */
function _wibRaw(d) { const t = +new Date(d); if (isNaN(t)) return _wibIntl(d); const u = new Date(t + 25200000), y = String(u.getUTCFullYear()), mo = _P2(u.getUTCMonth() + 1); return { day: `${y}-${mo}-${_P2(u.getUTCDate())}`, month: `${y}-${mo}`, year: y, mi: u.getUTCMonth(), hour: u.getUTCHours(), wd: _WD3[u.getUTCDay()] }; }
function _wibIntl(d) { const p = {}; WIB_FMT.formatToParts(new Date(d)).forEach(x => { p[x.type] = x.value; }); return { day: `${p.year}-${p.month}-${p.day}`, month: `${p.year}-${p.month}`, year: p.year, mi: Number(p.month) - 1, hour: Number(p.hour), wd: p.weekday }; }
/* hasil dihitung sekali per waktu (Intl.formatToParts lambat; dipanggil berkali-kali per posisi) */
/* urut waktu naik: waktu tiap posisi dihitung sekali (membuat Date di dalam sort sangat boros) */
const _TS_C = new Map();
function tsOf(s) { let v = _TS_C.get(s); if (v === undefined) { v = +new Date(s); if (_TS_C.size > 50000) _TS_C.clear(); _TS_C.set(s, v); } return v; }
function byDateAsc(a, b) { return tsOf(a.date) - tsOf(b.date); }
const _WIB_C = new Map();
function wib(d) { const k = +new Date(d); let r = _WIB_C.get(k); if (r === undefined) { r = _wibRaw(d); if (_WIB_C.size > 20000) _WIB_C.clear(); _WIB_C.set(k, r); } return r; }
/* Sesi tetap sesuai alarm (WIB, v5.17.3): Asia 08:14 sampai 15:14, London 15:14 sampai 20:14 (v5.17.19: London buka 15:14), New York 20:14 sampai 08:14 hari berikutnya.
   Sama dengan jam alarm Metode: alarm pertama :14:30 dan opsi kedua +1 jam di tiap awal sesi. Tidak ada lagi sesi "Sepi". */
/* v5.17.66: jam mulai sesi dibaca dari halaman Alarm (alarm yang diberi tanda Sesi pasar). Daftar ini diubah di tempat oleh setSesFix (js/lib/alarms.js), diurut dari jam mulai terkecil. Tanpa alarm bertanda, jam bawaan dipakai. */
const SES_DEF = [['Asia', 8 * 60 + 14], ['London', 15 * 60 + 14], ['New York', 20 * 60 + 14]];
const SES_FIX = SES_DEF.map(x => x.slice());
const _SES_C = new Map();
function setSesFix(list) {
    const l = (Array.isArray(list) && list.length >= 2 ? list : SES_DEF).map(x => [x[0], x[1]]).sort((a, b) => a[1] - b[1]);
    if (JSON.stringify(l) === JSON.stringify(SES_FIX)) return false;
    SES_FIX.length = 0; l.forEach(x => SES_FIX.push(x)); _SES_C.clear(); return true;
}
function sesOf(ts) {
    const ck = +ts, hit = _SES_C.get(ck); if (hit !== undefined) return hit;
    const m = Math.floor((((ck + 7 * 3600000) % 86400000) + 86400000) % 86400000 / 60000);
    let res = SES_FIX[SES_FIX.length - 1][0]; SES_FIX.forEach(x => { if (m >= x[1]) res = x[0]; });
    if (_SES_C.size > 20000) _SES_C.clear(); _SES_C.set(ck, res); return res;
}
/* rentang jam WIB sebuah kelompok, mis. "08:14–15:14" */
function sesRangeWib(name) {
    const i = SES_FIX.findIndex(x => x[0] === name); if (i < 0) return '';
    const f = x => String(Math.floor(x / 60)).padStart(2, '0') + ':' + String(x % 60).padStart(2, '0');
    return f(SES_FIX[i][1]) + '–' + f(SES_FIX[(i + 1) % SES_FIX.length][1]);
}
const SESSIONS = [{ name: 'Asia' }, { name: 'London' }, { name: 'New York' }, { name: 'Sepi' }];
const sumOf = (a, f) => a.reduce((x, t) => x + (Number(f(t)) || 0), 0);
const tone = n => n > 0 ? 'pos' : n < 0 ? 'neg' : '';
