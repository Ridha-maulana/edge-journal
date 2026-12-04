/* Kunci PIN (v5.16.1): layar kunci saat aplikasi dibuka ulang, buat / ubah / hapus PIN di Tools, batas percobaan salah.
   PIN 6 angka, bukan berurutan (123456, 654321) dan bukan angka sama semua (111111).
   Disimpan hanya di perangkat ini dalam bentuk hash PBKDF2-SHA256 + salt acak (tidak pernah angka aslinya).
   Salah 5 kali: terkunci 30 detik, lalu 1 menit, 5 menit, 15 menit (hitungan tetap berjalan walau aplikasi ditutup).
   Lupa PIN: masukkan password akun (verifikasi ulang ke akun online), lalu PIN dihapus dan bisa dibuat baru. */
"use strict";
Object.assign(ICONS, {
    Lock: [["rect", { x: 3, y: 11, width: 18, height: 11, rx: 2, ry: 2 }], ["path", { d: "M7 11V7a5 5 0 0 1 10 0v4" }]],
    KeyRound: [["path", { d: "M2.586 17.414A2 2 0 0 0 2 18.828V21a1 1 0 0 0 1 1h3a1 1 0 0 0 1-1v-1a1 1 0 0 1 1-1h1a1 1 0 0 0 1-1v-1a1 1 0 0 1 1-1h.172a2 2 0 0 0 1.414-.586l.814-.814a6.5 6.5 0 1 0-4-4z" }], ["circle", { cx: 16.5, cy: 7.5, r: ".5", fill: "currentColor" }]],
    PinTimer: [["line", { x1: 10, x2: 14, y1: 2, y2: 2 }], ["line", { x1: 12, x2: 15, y1: 14, y2: 11 }], ["circle", { cx: 12, cy: 14, r: 8 }]],
    PinDelete: [["path", { d: "M10 5a2 2 0 0 0-1.344.519l-6.328 5.74a1 1 0 0 0 0 1.481l6.328 5.741A2 2 0 0 0 10 19h10a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2z" }], ["path", { d: "m12 9 6 6" }], ["path", { d: "m18 9-6 6" }]],
    PinCheck: [["circle", { cx: 12, cy: 12, r: 9 }], ["path", { d: "m8.5 12.5 2.5 2.5 4.5-5" }]],
    PinCircle: [["circle", { cx: 12, cy: 12, r: 9 }]]
});
window.PIN = (function () {
    const K = 'ej-pin-v1', KC = 'ej-pin-cfg', KA = 'ej-pin-att', ITER = 150000, DELAYS = [30, 60, 300, 900];
    const rd = (k, d) => { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch (e) { return d; } };
    const wr = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch (e) { return false; } };
    const b64 = buf => btoa(String.fromCharCode.apply(null, Array.from(new Uint8Array(buf))));
    const unb = s => Uint8Array.from(atob(s), c => c.charCodeAt(0));
    const changed = () => { try { window.dispatchEvent(new Event('ej-pin-change')); } catch (e) { } };
    const supported = () => !!(window.crypto && crypto.subtle && crypto.subtle.deriveBits && crypto.getRandomValues);
    async function derive(pin, salt, iter) {
        const key = await crypto.subtle.importKey('raw', new TextEncoder().encode(pin), 'PBKDF2', false, ['deriveBits']);
        return b64(await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt, iterations: iter }, key, 256));
    }
    const enabled = () => !!rd(K, null);
    async function set(pin) {
        const salt = crypto.getRandomValues(new Uint8Array(16));
        const h = await derive(pin, salt, ITER);
        if (!wr(K, { s: b64(salt), h, i: ITER })) throw new Error('Tidak bisa menyimpan PIN di perangkat ini.');
        try { localStorage.removeItem(KA); } catch (e) { }
        changed();
    }
    async function check(pin) {
        const r = rd(K, null); if (!r) return false;
        return (await derive(pin, unb(r.s), r.i || ITER)) === r.h;
    }
    function clear() { try { localStorage.removeItem(K); localStorage.removeItem(KA); } catch (e) { } changed(); }
    const att = () => rd(KA, { n: 0, until: 0 });
    const wait = () => Math.max(0, Math.ceil(((att().until || 0) - Date.now()) / 1000));
    function fail() {
        const a = att(); a.n = (a.n || 0) + 1;
        if (a.n % 5 === 0) a.until = Date.now() + DELAYS[Math.min(a.n / 5 - 1, DELAYS.length - 1)] * 1000;
        wr(KA, a);
        return { left: a.n % 5 === 0 ? 0 : 5 - (a.n % 5), wait: wait() };
    }
    function ok() { try { localStorage.removeItem(KA); } catch (e) { } }
    const AUTO = [{ v: 'open', l: 'Saat aplikasi dibuka ulang' }, { v: '0', l: 'Setiap keluar dari aplikasi' }, { v: '1', l: 'Setelah 1 menit di latar' }, { v: '5', l: 'Setelah 5 menit di latar' }, { v: '15', l: 'Setelah 15 menit di latar' }];
    const cfg = () => { const c = rd(KC, {}); return { auto: AUTO.some(a => a.v === c.auto) ? c.auto : 'open' }; };
    const setCfg = c => { wr(KC, { ...cfg(), ...c }); changed(); };
    /* aturan PIN: hasil per aturan, null = belum 6 angka */
    function rules(pin) {
        if (pin.length < 6) return { len: false, seq: null, same: null, good: false };
        const d = pin.split('').map(Number), same = d.every(x => x === d[0]);
        const seq = d.every((x, i) => i === 0 || x - d[i - 1] === 1) || d.every((x, i) => i === 0 || d[i - 1] - x === 1);
        return { len: /^\d{6}$/.test(pin), seq: !seq, same: !same, good: /^\d{6}$/.test(pin) && !seq && !same };
    }
    const fmtWait = s => String(Math.floor(s / 60)).padStart(2, '0') + ':' + String(s % 60).padStart(2, '0');
    return { supported, enabled, set, check, clear, wait, fail, ok, AUTO, cfg, setCfg, rules, fmtWait };
})();
function usePinState() {
    const [, setN] = useState(0);
    useEffect(() => { const f = () => setN(n => n + 1); window.addEventListener('ej-pin-change', f); return () => window.removeEventListener('ej-pin-change', f); }, []);
    return { enabled: window.PIN.enabled(), cfg: window.PIN.cfg() };
}
function usePinCloud() {
    const [st, setSt] = useState(() => (window.cloudSync && window.cloudSync.getStatus && window.cloudSync.getStatus()) || null);
    useEffect(() => { let off = null, t = null, tries = 0; const at = () => { if (window.cloudSync && window.cloudSync.subscribe) off = window.cloudSync.subscribe(setSt); else if (tries++ < 20) t = setTimeout(at, 300); }; at(); return () => { if (off) off(); clearTimeout(t); }; }, []);
    const hint = (() => { try { return localStorage.getItem('edge-auth-hint') === '1'; } catch (e) { return false; } })();
    const email = (st && st.user && st.user.email) || (typeof loginEmailGet === 'function' ? loginEmailGet() : '') || '';
    const configured = !!(window.FIREBASE_CONFIG && window.FIREBASE_CONFIG.apiKey);
    return { st, email, hasAcct: configured && !!((st && st.user) || hint), configured };
}
/* satu layar PIN: judul, 6 titik, pesan, papan angka. value = angka yang sudah diketik */
function PinScreen({ title, sub, value, err, msg, ok, mid, foot, off, onDigit, onDel, onClose, steps, topLabel }) {
    const h = React.createElement, hold = useRef({ onDigit, onDel });
    hold.current = { onDigit, onDel };
    useEffect(() => {
        const k = e => { if (e.ctrlKey || e.metaKey || e.altKey) return; if (/^[0-9]$/.test(e.key)) { hold.current.onDigit(e.key); e.preventDefault(); } else if (e.key === 'Backspace') { hold.current.onDel(); e.preventDefault(); } };
        window.addEventListener('keydown', k); return () => window.removeEventListener('keydown', k);
    }, []);
    return h("div", { className: "pin-screen" },
        h("div", { className: "pin-top" }, onClose ? h("button", { type: "button", className: "pin-x", "aria-label": "Kembali", onClick: onClose }, h(Icon, { name: "ChevronLeft", size: 24 })) : h("span", null),
            steps ? h("div", { className: "pin-steps", "aria-label": "Langkah " + steps[0] + " dari " + steps[1] }, [1, 2].map(n => h("i", { key: n, className: n <= steps[0] ? 'a' : '' }))) : null, h("span", null)),
        h("h1", { className: "pin-h" }, title),
        h("p", { className: "pin-sub" }, sub || ''),
        mid && mid.before,
        h("div", { className: "pin-dots" + (err ? ' err' : ''), role: "img", "aria-label": value.length + " dari 6 angka" }, [0, 1, 2, 3, 4, 5].map(i => h("i", { key: i, className: i < value.length ? 'f' : '' }))),
        h("p", { className: "pin-msg" + (ok ? ' ok' : ''), role: "status", "aria-live": "polite" }, msg || ''),
        mid && mid.after,
        h("div", { className: "pin-sp" }),
        h("div", { className: "pin-pad" + (off ? ' off' : '') }, [1, 2, 3, 4, 5, 6, 7, 8, 9].map(n => h("button", { key: n, type: "button", disabled: off, "aria-label": String(n), onClick: () => onDigit(String(n)) }, n)),
            h("span", null), h("button", { type: "button", disabled: off, "aria-label": "0", onClick: () => onDigit('0') }, "0"),
            h("button", { type: "button", className: "del", disabled: off, "aria-label": "Hapus angka terakhir", onClick: onDel }, h(Icon, { name: "PinDelete", size: 26 }))),
        h("div", { className: "pin-ft" }, foot || null));
}
/* mengurus ketikan 6 angka. onDone(pin) mengembalikan true bila ditolak (titik bergetar merah, lalu dikosongkan) */
function usePinEntry(onDone) {
    const [v, setV] = useState(''), [err, setErr] = useState(false), busy = useRef(false), cur = useRef('');
    const reset = () => { cur.current = ''; setV(''); setErr(false); busy.current = false; };
    const add = d => {
        if (busy.current || cur.current.length >= 6) return;
        cur.current += d; setV(cur.current);
        if (cur.current.length === 6) {
            busy.current = true;
            Promise.resolve(onDone(cur.current)).then(bad => { if (bad) { setErr(true); setTimeout(reset, 700); } else { setTimeout(reset, 150); } }, () => { setErr(true); setTimeout(reset, 700); });
        }
    };
    const del = () => { if (busy.current || !cur.current) return; cur.current = cur.current.slice(0, -1); setV(cur.current); };
    return { v, err, add, del, reset };
}
/* verifikasi PIN lama (dipakai: ubah / hapus PIN) */
function PinVerify({ title, sub, onOk, onCancel }) {
    const [msg, setMsg] = useState(''), [wait, setWait] = useState(window.PIN.wait());
    useBackLayer(true, onCancel);
    useEffect(() => { if (wait <= 0) return; const t = setInterval(() => { const w = window.PIN.wait(); setWait(w); if (w <= 0) setMsg(''); }, 500); return () => clearInterval(t); }, [wait > 0]);
    const en = usePinEntry(async pin => {
        if (window.PIN.wait() > 0) return true;
        if (await window.PIN.check(pin)) { window.PIN.ok(); onOk(); return false; }
        const f = window.PIN.fail(); setWait(f.wait); setMsg(f.wait ? '' : 'PIN salah · sisa ' + f.left + ' percobaan'); return true;
    });
    return React.createElement("div", { className: "pin-layer" }, React.createElement(PinScreen, { title: wait ? 'Terkunci sementara' : title, sub: wait ? 'Terlalu banyak PIN salah. Coba lagi dalam' : sub, value: en.v, err: en.err, msg: wait ? window.PIN.fmtWait(wait) : msg, off: wait > 0, onDigit: en.add, onDel: en.del, onClose: onCancel }));
}
/* buat PIN baru: langkah 1 (pilih) dan 2 (ulangi) */
function PinSetup({ title, onDone, onCancel }) {
    const [first, setFirst] = useState(''), [msg, setMsg] = useState('');
    useBackLayer(true, onCancel);
    const en = usePinEntry(async pin => {
        if (!first) {
            const r = window.PIN.rules(pin);
            if (!r.good) { setMsg(!r.seq ? 'Jangan pakai angka berurutan' : 'Jangan pakai angka yang sama semua'); return true; }
            setMsg(''); setFirst(pin); return false;
        }
        if (pin !== first) { setMsg('PIN tidak sama, ulangi dari awal'); setTimeout(() => setFirst(''), 700); return true; }
        try { await window.PIN.set(pin); } catch (e) { setMsg((e && e.message) || 'PIN gagal disimpan'); return true; }
        onDone(); return false;
    });
    const r = window.PIN.rules(first ? '' : en.v), h = React.createElement;
    const row = (okv, t) => h("div", { key: t, className: okv ? 'ok' : (okv === false && en.v.length === 6 ? 'bad' : '') }, h(Icon, { name: okv ? 'PinCheck' : 'PinCircle', size: 18 }), t);
    return h("div", { className: "pin-layer" }, h(PinScreen, {
        title: first ? 'Ulangi PIN' : title, sub: first ? 'Masukkan PIN yang sama sekali lagi' : 'Pilih 6 angka yang sulit ditebak', value: en.v, err: en.err, msg, steps: [first ? 2 : 1, 2],
        mid: first ? null : { after: h("div", { className: "pin-rules" }, row(r.len, '6 angka'), row(r.seq, 'Bukan angka berurutan (123456, 654321)'), row(r.same, 'Bukan angka sama semua (111111)')) },
        onDigit: en.add, onDel: en.del, onClose: first ? () => { setFirst(''); setMsg(''); en.reset(); } : onCancel
    }));
}
/* layar kunci utama, dipasang di boot.js di atas seluruh aplikasi */
function PinLock() {
    const [en, setEn] = useState(() => window.PIN.enabled()), [locked, setLocked] = useState(() => window.PIN.enabled());
    const [wait, setWait] = useState(() => window.PIN.wait()), [msg, setMsg] = useState(''), [forgot, setForgot] = useState(false);
    const cl = usePinCloud();
    useEffect(() => { const f = () => { setEn(window.PIN.enabled()); if (!window.PIN.enabled()) setLocked(false); }; window.addEventListener('ej-pin-change', f); return () => window.removeEventListener('ej-pin-change', f); }, []);
    useEffect(() => {
        let hid = 0;
        const f = () => {
            if (!window.PIN.enabled()) return; const a = window.PIN.cfg().auto;
            if (document.hidden) { hid = Date.now(); if (a === '0') setLocked(true); }
            else if (hid) { if (a !== 'open' && a !== '0' && Date.now() - hid >= Number(a) * 60000) setLocked(true); hid = 0; }
        };
        document.addEventListener('visibilitychange', f); return () => document.removeEventListener('visibilitychange', f);
    }, []);
    useEffect(() => { if (!locked || wait <= 0) return; const t = setInterval(() => { const w = window.PIN.wait(); setWait(w); if (w <= 0) setMsg(''); }, 500); return () => clearInterval(t); }, [locked, wait > 0]);
    const unlock = () => { window.PIN.ok(); setMsg(''); setWait(0); setForgot(false); setLocked(false); };
    const entry = usePinEntry(async pin => {
        if (window.PIN.wait() > 0) return true;
        if (await window.PIN.check(pin)) { unlock(); return false; }
        const f = window.PIN.fail(); setWait(f.wait); setMsg(f.wait ? '' : 'PIN salah · sisa ' + f.left + ' percobaan'); return true;
    });
    useEffect(() => { if (locked) { entry.reset(); setForgot(false); } }, [locked]);
    if (!(en && locked)) return null;
    const h = React.createElement;
    const canForgot = cl.configured && !!cl.email;
    const body = forgot ? h(PinForgot, { email: cl.email, onBack: () => setForgot(false), onDone: () => { window.PIN.clear(); unlock(); } })
        : h(PinScreen, { title: wait ? 'Terkunci sementara' : 'Masukkan PIN', sub: wait ? 'Terlalu banyak PIN salah. Coba lagi dalam' : 'Masukkan 6 angka PIN kamu', value: entry.v, err: entry.err, msg: wait ? window.PIN.fmtWait(wait) : msg, off: wait > 0, onDigit: entry.add, onDel: entry.del,
            foot: canForgot ? h("button", { type: "button", className: "pin-lnk", onClick: () => setForgot(true) }, "Lupa PIN? Pakai password akun") : null });
    return h("div", { className: "pin-lock", role: "dialog", "aria-modal": "true", "aria-label": "Aplikasi terkunci" }, body);
}
/* lupa PIN: verifikasi ulang password akun online, lalu PIN dihapus */
function PinForgot({ email, onBack, onDone }) {
    const [pw, setPw] = useState(''), [busy, setBusy] = useState(false), [msg, setMsg] = useState('');
    const h = React.createElement;
    async function go(e) {
        e.preventDefault(); if (!pw || busy) return; setBusy(true); setMsg('');
        try { await window.cloudSync.signIn(email, pw); onDone(); } catch (er) { setMsg(/network|offline|internet/i.test((er && er.message) || '') ? 'Perlu koneksi internet.' : 'Password akun salah.'); }
        setBusy(false);
    }
    return h("div", { className: "pin-screen pin-forgot" },
        h("div", { className: "pin-top" }, h("button", { type: "button", className: "pin-x", "aria-label": "Kembali", onClick: onBack }, h(Icon, { name: "ChevronLeft", size: 24 })), h("span", null), h("span", null)),
        h("h1", { className: "pin-h" }, "Reset PIN"),
        h("p", { className: "pin-sub" }, "Masukkan password akun " + email + ". PIN lama dihapus, lalu kamu bisa membuat PIN baru di Tools."),
        h("form", { className: "pin-form", onSubmit: go },
            h("input", { type: "password", value: pw, autoComplete: "current-password", placeholder: "Password akun", "aria-label": "Password akun", onChange: e => setPw(e.target.value) }),
            msg && h("p", { className: "pin-msg", role: "alert" }, msg),
            h("button", { type: "submit", className: "pin-go", disabled: busy || !pw }, busy ? 'Memeriksa…' : 'Reset PIN')));
}
/* Tools > Kunci PIN */
function PinPage({ onBack }) {
    const { enabled, cfg } = usePinState(), cl = usePinCloud(), [flow, setFlow] = useState(null);
    const h = React.createElement, close = () => setFlow(null);
    const can = window.PIN.supported();
    const startOff = () => setFlow('off');
    const sw = h("button", { type: "button", className: "pin-sw" + (enabled ? ' on' : ''), role: "switch", "aria-checked": enabled, "aria-label": "Kunci dengan PIN", disabled: !enabled && !(can && cl.hasAcct), onClick: () => enabled ? startOff() : setFlow('new') });
    const row = (icon, name, sub, right, cls, onClick, extra) => h(onClick ? "button" : "div", { type: onClick ? "button" : undefined, className: "pin-row" + (cls ? ' ' + cls : ''), onClick },
        h("span", { className: "pin-ic" }, h(Icon, { name: icon, size: 19 })), h("span", { className: "pin-tx" }, h("b", null, name), h("small", null, sub)), right || null, extra || null);
    return h("section", null,
        h(SubHead, { title: "Kunci PIN", onBack }),
        h("div", { className: "pin-grp" }, row('Lock', 'Kunci dengan PIN', enabled ? 'Minta PIN saat aplikasi dibuka' : 'Aplikasi minta 6 angka PIN setiap dibuka ulang', sw)),
        !enabled && !can && h("p", { className: "pin-note" }, "Perangkat atau peramban ini tidak mendukung penyimpanan PIN yang aman (perlu koneksi https)."),
        !enabled && can && !cl.hasAcct && h("p", { className: "pin-note" }, "Masuk ke akun online dulu (Profil atau Tools). PIN yang lupa direset dengan password akun, jadi akun diperlukan."),
        !enabled && can && cl.hasAcct && h("p", { className: "pin-note" }, "PIN hanya mengunci tampilan aplikasi di HP ini. Data online tetap diamankan lewat akunmu."),
        enabled && h(React.Fragment, null,
            h("div", { className: "pin-lab" }, "Kapan terkunci"),
            h("div", { className: "pin-grp" }, row('PinTimer', 'Kunci otomatis', (window.PIN.AUTO.find(a => a.v === cfg.auto) || window.PIN.AUTO[0]).l, h(Icon, { name: "ChevronRight", size: 16 }), 'pin-sel', null,
                h("div", { className: "pin-over" }, h(TSelect, { value: cfg.auto, onChange: v => window.PIN.setCfg({ auto: v }), options: window.PIN.AUTO.map(a => ({ v: a.v, l: a.l })), title: "Kunci otomatis" })))),
            h("div", { className: "pin-lab" }, "PIN"),
            h("div", { className: "pin-grp" },
                row('KeyRound', 'Ubah PIN', 'Minta PIN lama dulu', h(Icon, { name: "ChevronRight", size: 16 }), '', () => setFlow('change')),
                row('Trash2', 'Hapus PIN', 'Minta PIN dulu, lalu kunci dimatikan', null, 'danger', startOff)),
            h("p", { className: "pin-note" }, "PIN hanya tersimpan di perangkat ini dalam bentuk acak (tidak bisa dibaca). Lupa PIN: di layar kunci pilih “Lupa PIN” lalu masukkan password akun.")),
        flow === 'new' && h(PinSetup, { title: "Buat PIN", onDone: close, onCancel: close }),
        flow === 'off' && h(PinVerify, { title: "Masukkan PIN", sub: "Untuk mematikan kunci PIN", onOk: () => { window.PIN.clear(); close(); }, onCancel: close }),
        flow === 'change' && h(PinVerify, { title: "PIN lama", sub: "Masukkan PIN yang sekarang", onOk: () => setFlow('change2'), onCancel: close }),
        flow === 'change2' && h(PinSetup, { title: "PIN baru", onDone: close, onCancel: close }));
}
window.PinPage = PinPage;
window.PinLock = PinLock;
