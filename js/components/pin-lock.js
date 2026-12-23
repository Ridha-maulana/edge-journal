/* Kunci aplikasi (v5.16.2): layar kunci saat aplikasi dibuka ulang. Kunci utama = PIN 6 angka ATAU pola (hubungkan minimal 4 dari 9 titik),
   ditambah sidik jari / wajah (hanya di APK 1.8.0+, lewat plugin EjBiometric: sistem Android yang mencocokkan, aplikasi tidak menyimpan data biometrik).
   PIN: bukan berurutan (123456, 654321) dan bukan angka sama semua (111111).
   Kunci utama disimpan hanya di perangkat ini sebagai hash PBKDF2-SHA256 + salt acak (tidak pernah aslinya).
   Salah 5 kali: terkunci 30 detik, lalu 1 menit, 5 menit, 15 menit (hitungan tetap berjalan walau aplikasi ditutup).
   Lupa kunci: masukkan password akun (verifikasi ulang ke akun online), lalu kunci dihapus dan bisa dibuat baru. */
"use strict";
Object.assign(ICONS, {
    Lock: [["rect", { x: 3, y: 11, width: 18, height: 11, rx: 2, ry: 2 }], ["path", { d: "M7 11V7a5 5 0 0 1 10 0v4" }]],
    KeyRound: [["path", { d: "M2.586 17.414A2 2 0 0 0 2 18.828V21a1 1 0 0 0 1 1h3a1 1 0 0 0 1-1v-1a1 1 0 0 1 1-1h1a1 1 0 0 0 1-1v-1a1 1 0 0 1 1-1h.172a2 2 0 0 0 1.414-.586l.814-.814a6.5 6.5 0 1 0-4-4z" }], ["circle", { cx: 16.5, cy: 7.5, r: ".5", fill: "currentColor" }]],
    PinTimer: [["line", { x1: 10, x2: 14, y1: 2, y2: 2 }], ["line", { x1: 12, x2: 15, y1: 14, y2: 11 }], ["circle", { cx: 12, cy: 14, r: 8 }]],
    PinDelete: [["path", { d: "M10 5a2 2 0 0 0-1.344.519l-6.328 5.74a1 1 0 0 0 0 1.481l6.328 5.741A2 2 0 0 0 10 19h10a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2z" }], ["path", { d: "m12 9 6 6" }], ["path", { d: "m18 9-6 6" }]],
    PinCheck: [["circle", { cx: 12, cy: 12, r: 9 }], ["path", { d: "m8.5 12.5 2.5 2.5 4.5-5" }]],
    PinCircle: [["circle", { cx: 12, cy: 12, r: 9 }]],
    Fingerprint: [["path", { d: "M2 12a10 10 0 0 1 18-6M5 19.5C5.5 18 6 15 6 12a6 6 0 0 1 .34-2M12 10a2 2 0 0 0-2 2c0 2-.5 5-2 8M12 12c0 4-1 7-3 9M17.3 12.4c0 3-.4 6.2-1.3 8.6M8.7 4A8 8 0 0 1 20 12c0 .8 0 1.6-.1 2.4" }]],
    ScanFace: [["path", { d: "M4 8V6a2 2 0 0 1 2-2h2M16 4h2a2 2 0 0 1 2 2v2M20 16v2a2 2 0 0 1-2 2h-2M8 20H6a2 2 0 0 1-2-2v-2" }], ["path", { d: "M9 10v1M15 10v1M9.5 15c.7.7 1.5 1 2.5 1s1.8-.3 2.5-1M12 10v3" }]],
    PinHash: [["path", { d: "M4 9h16M4 15h16M10 3L8 21M16 3l-2 18" }]],
    PinGrid: [["circle", { cx: 6, cy: 6, r: 1.6 }], ["circle", { cx: 12, cy: 6, r: 1.6 }], ["circle", { cx: 18, cy: 6, r: 1.6 }], ["circle", { cx: 6, cy: 12, r: 1.6 }], ["circle", { cx: 12, cy: 12, r: 1.6 }], ["circle", { cx: 18, cy: 12, r: 1.6 }], ["circle", { cx: 6, cy: 18, r: 1.6 }], ["circle", { cx: 12, cy: 18, r: 1.6 }], ["circle", { cx: 18, cy: 18, r: 1.6 }]]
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
    const type = () => { const r = rd(K, null); return r && r.t === 'pat' ? 'pat' : 'pin'; };
    /* secret: 6 angka (pin) atau urutan titik "03458" (pola) */
    async function set(secret, t) {
        const salt = crypto.getRandomValues(new Uint8Array(16));
        const h = await derive(secret, salt, ITER);
        if (!wr(K, { s: b64(salt), h, i: ITER, t: t === 'pat' ? 'pat' : 'pin' })) throw new Error('Tidak bisa menyimpan kunci di perangkat ini.');
        try { localStorage.removeItem(KA); } catch (e) { }
        changed();
    }
    async function check(secret) {
        const r = rd(K, null); if (!r) return false;
        return (await derive(secret, unb(r.s), r.i || ITER)) === r.h;
    }
    function clear() { try { localStorage.removeItem(K); localStorage.removeItem(KA); } catch (e) { } wr(KC, { ...cfg(), fp: false, face: false }); changed(); }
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
    function cfg() { const c = rd(KC, {}); return { auto: AUTO.some(a => a.v === c.auto) ? c.auto : 'open', fp: !!c.fp, face: !!c.face }; }
    const setCfg = c => { wr(KC, { ...cfg(), ...c }); changed(); };
    /* aturan PIN: hasil per aturan, null = belum 6 angka */
    function rules(pin) {
        if (pin.length < 6) return { len: false, seq: null, same: null, good: false };
        const d = pin.split('').map(Number), same = d.every(x => x === d[0]);
        const seq = d.every((x, i) => i === 0 || x - d[i - 1] === 1) || d.every((x, i) => i === 0 || d[i - 1] - x === 1);
        return { len: /^\d{6}$/.test(pin), seq: !seq, same: !same, good: /^\d{6}$/.test(pin) && !seq && !same };
    }
    const patOk = p => /^[0-8]{4,9}$/.test(p) && new Set(p.split('')).size === p.length;
    const fmtWait = s => String(Math.floor(s / 60)).padStart(2, '0') + ':' + String(s % 60).padStart(2, '0');
    /* sidik jari / wajah: plugin native EjBiometric (APK 1.8.0+). Di browser semuanya tidak tersedia. */
    const bio = (function () {
        let busy = false, last = 0;
        function plug() {
            try { const c = window.Capacitor; if (c && c.isNativePlatform && c.isNativePlatform()) return (c.Plugins && c.Plugins.EjBiometric) || (c.registerPlugin && c.registerPlugin('EjBiometric')) || null; } catch (e) { }
            return null;
        }
        async function status() {
            const p = plug(); if (!p) return { native: false, fp: false, face: false };
            try { const r = await p.status(); return { native: true, fp: !!r.fp, face: !!r.face }; } catch (e) { return { native: true, fp: false, face: false, old: true }; }
        }
        /* face=true: boleh pakai kunci wajah (sistem memilih sidik jari atau wajah); false: hanya yang kuat (sidik jari) */
        async function auth(face) {
            const p = plug(); if (!p || busy) return { ok: false, reason: 'none' };
            busy = true;
            try { const r = await p.authenticate({ face: !!face, title: 'Buka Edge Journal', subtitle: 'Sentuh sensor sidik jari atau lihat ke kamera depan', cancel: 'Pakai kunci aplikasi' }); return { ok: !!(r && r.ok), reason: (r && r.reason) || '' }; }
            catch (e) { return { ok: false, reason: 'error' }; }
            finally { busy = false; last = Date.now(); }
        }
        /* jendela sidik jari sedang tampil atau baru ditutup: abaikan perubahan visibilitas halaman */
        const recent = () => busy || Date.now() - last < 1500;
        /* APK 1.13.0: sensor didengarkan tanpa kartu. Sengaja tidak ikut "busy", supaya kunci otomatis tetap jalan. */
        let hooked = false, failCb = null;
        const canListen = () => { const p = plug(); return !!(p && typeof p.listen === 'function'); };
        const onFail = f => { failCb = f; };
        async function listen() {
            const p = plug(); if (!canListen()) return { ok: false, reason: 'none' };
            if (!hooked && p.addListener) { hooked = true; try { p.addListener('fpFail', () => { if (failCb) failCb(); }); } catch (e) { } }
            try { const r = await p.listen(); return { ok: !!(r && r.ok), reason: (r && r.reason) || '' }; }
            catch (e) { return { ok: false, reason: 'error' }; }
        }
        async function stop() { const p = plug(); if (!canListen()) return; try { await p.stopListen(); } catch (e) { } }
        const label = c => c.fp && c.face ? 'Sidik jari atau wajah' : c.face ? 'Wajah' : 'Sidik jari';
        return { plug, status, auth, recent, label, canListen, onFail, listen, stop };
    })();
    return { supported, enabled, type, set, check, clear, wait, fail, ok, AUTO, cfg, setCfg, rules, patOk, fmtWait, bio };
})();
function usePinState() {
    const [, setN] = useState(0);
    useEffect(() => { const f = () => setN(n => n + 1); window.addEventListener('ej-pin-change', f); return () => window.removeEventListener('ej-pin-change', f); }, []);
    return { enabled: window.PIN.enabled(), cfg: window.PIN.cfg(), type: window.PIN.type() };
}
function usePinCloud() {
    const [st, setSt] = useState(() => (window.cloudSync && window.cloudSync.getStatus && window.cloudSync.getStatus()) || null);
    useEffect(() => { let off = null, t = null, tries = 0; const at = () => { if (window.cloudSync && window.cloudSync.subscribe) off = window.cloudSync.subscribe(setSt); else if (tries++ < 20) t = setTimeout(at, 300); }; at(); return () => { if (off) off(); clearTimeout(t); }; }, []);
    const hint = (() => { try { return localStorage.getItem('edge-auth-hint') === '1'; } catch (e) { return false; } })();
    const email = (st && st.user && st.user.email) || (typeof loginEmailGet === 'function' ? loginEmailGet() : '') || '';
    const configured = !!(window.FIREBASE_CONFIG && window.FIREBASE_CONFIG.apiKey);
    return { st, email, hasAcct: configured && !!((st && st.user) || hint), configured };
}
/* tombol sidik jari / wajah: label dan ikon sesuai pilihan di pengaturan */
/* v5.18.2: sidik jari hanya satu cara (sensor di halaman PIN, tanpa kartu Android). Wajah hanya dipakai bila sidik jari mati. */
const pinBioInfo = () => {
    const c = window.PIN.cfg(); if (!window.PIN.bio.plug()) return null;
    if (c.fp) return window.PIN.bio.canListen() ? { cfg: c, label: 'Sidik jari', icon: 'Fingerprint' } : null;
    return c.face ? { cfg: c, label: 'Wajah', icon: 'ScanFace' } : null;
};
function PinTop({ onClose, steps }) {
    const h = React.createElement;
    return h("div", { className: "pin-top" }, onClose ? h("button", { type: "button", className: "pin-x", "aria-label": "Kembali", onClick: onClose }, h(Icon, { name: "ChevronLeft", size: 24 })) : h("span", null),
        steps ? h("div", { className: "pin-steps", "aria-label": "Langkah " + steps[0] + " dari " + steps[1] }, [1, 2].map(n => h("i", { key: n, className: n <= steps[0] ? 'a' : '' }))) : null, h("span", null));
}
/* satu layar PIN: judul, 6 titik, pesan, papan angka. value = angka yang sudah diketik. bio = {label, icon, onTap} */
function PinScreen({ title, sub, value, err, msg, ok, mid, foot, off, onDigit, onDel, onClose, steps, bio }) {
    const h = React.createElement, hold = useRef({ onDigit, onDel });
    hold.current = { onDigit, onDel };
    useEffect(() => {
        const k = e => { if (e.ctrlKey || e.metaKey || e.altKey) return; if (/^[0-9]$/.test(e.key)) { hold.current.onDigit(e.key); e.preventDefault(); } else if (e.key === 'Backspace') { hold.current.onDel(); e.preventDefault(); } };
        window.addEventListener('keydown', k); return () => window.removeEventListener('keydown', k);
    }, []);
    return h("div", { className: "pin-screen" },
        h(PinTop, { onClose, steps }),
        /* v5.17.8: judul, titik, angka, dan tautan lupa jadi satu blok di tengah layar, jarak titik ke angka rapat */
        h("div", { className: "pin-mid" },
            h("h1", { className: "pin-h" }, title),
            h("p", { className: "pin-sub" }, sub || ''),
            mid && mid.before,
            h("div", { className: "pin-dots" + (err ? ' err' : ''), role: "img", "aria-label": value.length + " dari 6 angka" }, [0, 1, 2, 3, 4, 5].map(i => h("i", { key: i, className: i < value.length ? 'f' : '' }))),
            h("p", { className: "pin-msg" + (ok ? ' ok' : ''), role: "status", "aria-live": "polite" }, msg || ''),
            mid && mid.after,
            h("div", { className: "pin-pad" + (off ? ' off' : '') }, [1, 2, 3, 4, 5, 6, 7, 8, 9].map(n => h("button", { key: n, type: "button", disabled: off, "aria-label": String(n), onClick: () => onDigit(String(n)) }, n)),
                bio ? h("button", { type: "button", className: "del bio", "aria-label": bio.label, onClick: bio.onTap }, h(Icon, { name: bio.icon, size: 26 })) : h("span", null),
                h("button", { type: "button", disabled: off, "aria-label": "0", onClick: () => onDigit('0') }, "0"),
                h("button", { type: "button", className: "del", disabled: off, "aria-label": "Hapus angka terakhir", onClick: onDel }, h(Icon, { name: "PinDelete", size: 26 }))),
            h("div", { className: "pin-ft" }, foot || null)));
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
/* pola 3x3: koordinat titik di kotak 260x260 (sama dengan desain) */
const PAT_DOT = n => [(n % 3) * 100 + 30, Math.floor(n / 3) * 100 + 30];
/* mengurus gambar pola. onDone("03458") mengembalikan true bila ditolak; onShort() dipanggil bila kurang dari 4 titik */
function usePatEntry(onDone, onShort, off) {
    const [path, setPath] = useState([]), [pos, setPos] = useState(null), [err, setErr] = useState(false);
    const cur = useRef([]), act = useRef(false), lock = useRef(false), box = useRef(null), hold = useRef({});
    hold.current = { onDone, onShort, off };
    const reset = () => { cur.current = []; setPath([]); setPos(null); setErr(false); lock.current = false; act.current = false; };
    const local = e => { const r = box.current.getBoundingClientRect(); return [(e.clientX - r.left) * 260 / r.width, (e.clientY - r.top) * 260 / r.height]; };
    const hit = (x, y) => { for (let n = 0; n < 9; n++) { const d = PAT_DOT(n); if (Math.hypot(d[0] - x, d[1] - y) < 38) return n; } return -1; };
    const push = n => {
        const c = cur.current; if (n < 0 || c.includes(n)) return;
        if (c.length) {   // garis yang melewati titik tengah yang belum dipilih: titik itu ikut terpilih (seperti pola Android)
            const a = c[c.length - 1], ra = Math.floor(a / 3), ca = a % 3, rb = Math.floor(n / 3), cb = n % 3;
            if ((ra + rb) % 2 === 0 && (ca + cb) % 2 === 0) { const m = ((ra + rb) / 2) * 3 + (ca + cb) / 2; if (m !== a && m !== n && !c.includes(m)) c.push(m); }
        }
        c.push(n); setPath(c.slice());
        try { if (navigator.vibrate) navigator.vibrate(8); } catch (e) { }
    };
    const down = e => {
        if (hold.current.off || lock.current) return;
        try { e.currentTarget.setPointerCapture(e.pointerId); } catch (er) { }
        act.current = true; cur.current = []; setErr(false); setPath([]);
        const [x, y] = local(e); push(hit(x, y)); setPos([x, y]);
    };
    const move = e => { if (!act.current) return; const [x, y] = local(e); push(hit(x, y)); setPos([x, y]); };
    const up = () => {
        if (!act.current) return; act.current = false; setPos(null);
        const p = cur.current.slice(); if (!p.length) return;
        lock.current = true;
        if (p.length < 4) { hold.current.onShort(); setErr(true); setTimeout(reset, 700); return; }
        Promise.resolve(hold.current.onDone(p.join(''))).then(bad => { if (bad) { setErr(true); setTimeout(reset, 700); } else setTimeout(reset, 150); }, () => { setErr(true); setTimeout(reset, 700); });
    };
    return { path, pos, err, reset, box, bind: { onPointerDown: down, onPointerMove: move, onPointerUp: up, onPointerCancel: up } };
}
function PatPad({ pa, off }) {
    const h = React.createElement, pts = pa.path.map(PAT_DOT).concat(pa.pos && pa.path.length ? [pa.pos] : []);
    return h("div", Object.assign({ className: "pin-pg" + (pa.err ? ' err' : '') + (off ? ' off' : ''), ref: pa.box, role: "application", "aria-label": "Pola 3 kali 3 titik. Geser jari untuk menghubungkan titik." }, pa.bind),
        [0, 1, 2, 3, 4, 5, 6, 7, 8].map(n => { const d = PAT_DOT(n); return h("i", { key: n, className: pa.path.includes(n) ? 'on' : '', style: { left: (d[0] / 2.6) + '%', top: (d[1] / 2.6) + '%' } }); }),
        h("svg", { viewBox: "0 0 260 260", "aria-hidden": "true" }, pts.length > 1 ? h("polyline", { className: "pin-pl", points: pts.map(q => q.join(',')).join(' ') }) : null));
}
function PatScreen({ title, sub, pa, err, msg, mid, foot, off, onClose, steps, bio }) {
    const h = React.createElement;
    return h("div", { className: "pin-screen" },
        h(PinTop, { onClose, steps }),
        h("h1", { className: "pin-h" }, title),
        h("p", { className: "pin-sub" }, sub || ''),
        h(PatPad, { pa, off }),
        h("p", { className: "pin-msg pat", role: "status", "aria-live": "polite" }, msg || ''),
        mid && mid.after,
        h("div", { className: "pin-sp" }),
        bio ? h("button", { type: "button", className: "pin-bio", onClick: bio.onTap }, h(Icon, { name: bio.icon, size: 22 }), bio.label) : null,
        h("div", { className: "pin-ft" }, foot || null));
}
/* layar kunci sesuai jenis kunci utama (pin / pat). Hook entri dibuat oleh pemanggil, supaya urutan hook tetap. */
function LockScreen(p) {
    return p.type === 'pat' ? React.createElement(PatScreen, p) : React.createElement(PinScreen, p);
}
const lockWord = t => t === 'pat' ? 'pola' : 'PIN';
/* verifikasi kunci utama lama (dipakai: ubah / hapus kunci / ganti kunci utama) */
function PinVerify({ title, sub, onOk, onCancel }) {
    const type = window.PIN.type();
    const [msg, setMsg] = useState(''), [wait, setWait] = useState(window.PIN.wait());
    useBackLayer(true, onCancel);
    useEffect(() => { if (wait <= 0) return; const t = setInterval(() => { const w = window.PIN.wait(); setWait(w); if (w <= 0) setMsg(''); }, 500); return () => clearInterval(t); }, [wait > 0]);
    const verify = async secret => {
        if (window.PIN.wait() > 0) return true;
        if (await window.PIN.check(secret)) { window.PIN.ok(); onOk(); return false; }
        const f = window.PIN.fail(); setWait(f.wait); setMsg(f.wait ? '' : (type === 'pat' ? 'Pola' : 'PIN') + ' salah · sisa ' + f.left + ' percobaan'); return true;
    };
    const en = usePinEntry(verify), pa = usePatEntry(verify, () => setMsg('Hubungkan minimal 4 titik'), wait > 0);
    return React.createElement("div", { className: "pin-layer" }, React.createElement(LockScreen, { type, title: wait ? 'Terkunci sementara' : title, sub: wait ? 'Terlalu banyak percobaan salah. Coba lagi dalam' : sub, value: en.v, err: en.err, pa, msg: wait ? window.PIN.fmtWait(wait) : msg, off: wait > 0, onDigit: en.add, onDel: en.del, onClose: onCancel }));
}
/* buat kunci baru (PIN atau pola): langkah 1 (pilih) dan 2 (ulangi) */
function PinSetup({ type, title, onDone, onCancel }) {
    const [first, setFirst] = useState(''), [msg, setMsg] = useState('');
    useBackLayer(true, onCancel);
    const save = async secret => {
        if (!first) {
            if (type === 'pat') { if (!window.PIN.patOk(secret)) { setMsg('Hubungkan minimal 4 titik'); return true; } }
            else { const r = window.PIN.rules(secret); if (!r.good) { setMsg(!r.seq ? 'Jangan pakai angka berurutan' : 'Jangan pakai angka yang sama semua'); return true; } }
            setMsg(''); setFirst(secret); return false;
        }
        if (secret !== first) { setMsg(type === 'pat' ? 'Pola tidak sama, ulangi dari awal' : 'PIN tidak sama, ulangi dari awal'); setTimeout(() => setFirst(''), 700); return true; }
        try { await window.PIN.set(secret, type); } catch (e) { setMsg((e && e.message) || 'Kunci gagal disimpan'); return true; }
        onDone(); return false;
    };
    const en = usePinEntry(save), pa = usePatEntry(save, () => setMsg('Hubungkan minimal 4 titik'), false);
    const h = React.createElement, pat = type === 'pat';
    const row = (okv, t, bad) => h("div", { key: t, className: okv ? 'ok' : (bad ? 'bad' : '') }, h(Icon, { name: okv ? 'PinCheck' : 'PinCircle', size: 18 }), t);
    const r = window.PIN.rules(first ? '' : en.v);
    const rules = first ? null : pat
        ? h("div", { className: "pin-rules" }, row(pa.path.length >= 4, 'Minimal 4 titik', pa.err && pa.path.length < 4))
        : h("div", { className: "pin-rules" }, row(r.len, '6 angka'), row(r.seq, 'Bukan angka berurutan (123456, 654321)', r.seq === false && en.v.length === 6), row(r.same, 'Bukan angka sama semua (111111)', r.same === false && en.v.length === 6));
    return h("div", { className: "pin-layer" }, h(LockScreen, {
        type, title: first ? (pat ? 'Ulangi pola' : 'Ulangi PIN') : title,
        sub: first ? (pat ? 'Gambar pola yang sama sekali lagi' : 'Masukkan PIN yang sama sekali lagi') : (pat ? 'Hubungkan minimal 4 titik' : 'Pilih 6 angka yang sulit ditebak'),
        value: en.v, err: en.err, pa, msg, steps: [first ? 2 : 1, 2], mid: { after: rules },
        onDigit: en.add, onDel: en.del, onClose: first ? () => { setFirst(''); setMsg(''); en.reset(); pa.reset(); } : onCancel
    }));
}
/* pilih kunci utama: PIN atau pola */
function PinPick({ cur, onPick, onCancel }) {
    const [sel, setSel] = useState(cur || 'pin'), h = React.createElement;
    useBackLayer(true, onCancel);
    const opt = (v, icon, name, desc) => h("button", { type: "button", key: v, className: "pin-opt" + (sel === v ? ' on' : ''), role: "radio", "aria-checked": sel === v, onClick: () => setSel(v) },
        h("span", { className: "pin-rd" }), h("span", { className: "pin-tx" }, h("b", null, name), h("small", null, desc)), h("span", { className: "pin-ic" }, h(Icon, { name: icon, size: 19 })));
    return h("div", { className: "pin-layer" }, h("div", { className: "pin-screen pin-pick" },
        h("div", { className: "pin-top" }, h("button", { type: "button", className: "pin-x", "aria-label": "Kembali", onClick: onCancel }, h(Icon, { name: "ChevronLeft", size: 24 })), h("b", { className: "pin-tt" }, "Kunci utama"), h("span", null)),
        h("div", { className: "pin-grp pin-rg", role: "radiogroup", "aria-label": "Kunci utama" },
            opt('pin', 'PinHash', 'PIN 6 angka', 'Angka acak, bukan berurutan. Cepat diketik.'),
            opt('pat', 'PinGrid', 'Pola', 'Hubungkan minimal 4 dari 9 titik dengan satu gerakan.')),
        h("p", { className: "pin-note" }, "Kunci utama tetap dipakai saat sidik jari atau wajah gagal, atau HP baru dihidupkan ulang."),
        h("div", { className: "pin-sp" }),
        h("button", { type: "button", className: "pin-go pin-wide", onClick: () => onPick(sel) }, "Lanjut")));
}
/* sidik jari langsung di halaman PIN (tanpa kartu) bila aktif dan APK-nya mendukung */
const pinInline = () => window.PIN.cfg().fp && window.PIN.bio.canListen();
/* kunci wajah (kartu sistem) menunggu animasi pembuka benar-benar hilang */
function pinAfterSplash(fn) {
    let t = 0;
    const wait = () => { if (document.getElementById('splash')) t = setTimeout(wait, 80); else fn(); };
    wait();
    return () => clearTimeout(t);
}
/* layar kunci utama, dipasang di boot.js di atas seluruh aplikasi */
function PinLock() {
    const [en, setEn] = useState(() => window.PIN.enabled()), [locked, setLocked] = useState(() => window.PIN.enabled()), [, setTk] = useState(0);
    const [wait, setWait] = useState(() => window.PIN.wait()), [msg, setMsg] = useState(''), [forgot, setForgot] = useState(false);
    const cl = usePinCloud(), live = useRef({});
    useEffect(() => { const f = () => { setEn(window.PIN.enabled()); setTk(n => n + 1); if (!window.PIN.enabled()) setLocked(false); }; window.addEventListener('ej-pin-change', f); return () => window.removeEventListener('ej-pin-change', f); }, []);
    const unlock = () => { window.PIN.ok(); setMsg(''); setWait(0); setForgot(false); setLocked(false); };
    /* v5.18.2: fpOff = sensor dimatikan sesudah gagal, pengguna diarahkan memakai PIN. Ketuk ikon untuk mencoba lagi. */
    const [fpOff, setFpOff] = useState(false), note = useRef(0);
    const say = text => { setMsg(text); clearTimeout(note.current); note.current = setTimeout(() => setMsg(m => m === text ? '' : m), 2500); };
    const tryBio = async manual => {
        const b = pinBioInfo(); if (!b) return;
        if (b.cfg.fp) {   // sidik jari: sensornya didengarkan oleh efek di bawah, tidak pernah membuka kartu
            if (manual === true) { if (fpOff) { setMsg(''); setFpOff(false); } else say('Tempelkan jari pada lingkaran sensor'); }
            return;
        }
        if (manual !== true && window.PIN.bio.recent()) return;
        const r = await window.PIN.bio.auth(true);
        if (r.ok) unlock();
    };
    const listening = !!(en && locked && !forgot && !fpOff && pinInline());
    useEffect(() => {
        if (!listening) return;
        let alive = true, timer = 0, run = 0, again = 0;
        const later = ms => { clearTimeout(timer); timer = setTimeout(go, ms); };
        const toPin = text => { setFpOff(true); setMsg(text); };
        const buzz = () => { try { hapticFire(18); } catch (e) { } };   // getar sama seperti menekan menu bawah
        async function go() {
            if (!alive || document.hidden) return;
            const id = ++run, r = await window.PIN.bio.listen();
            if (!alive || id !== run) return;
            if (r.ok) { buzz(); unlock(); }
            else if (r.reason === 'timeout') later(200);
            else if (r.reason === 'lockout') toPin('Sensor terkunci sebentar. Masukkan PIN.');
            else if (r.reason === 'cancel') { if (again++ < 3) later(500); }
            else if (again++ < 1) later(600);
            else toPin('Sidik jari tidak bisa dipakai. Masukkan PIN.');
        }
        window.PIN.bio.onFail(() => { buzz(); toPin('Sidik jari tidak cocok. Masukkan PIN.'); });
        const vis = () => { if (!document.hidden) { again = 0; later(30); } };
        document.addEventListener('visibilitychange', vis);
        /* v5.18.3: halaman PIN sudah berada di atas animasi pembuka, jadi sensor langsung diminta tanpa menunggu animasi dibuang */
        later(30);
        return () => { alive = false; clearTimeout(timer); document.removeEventListener('visibilitychange', vis); window.PIN.bio.onFail(null); window.PIN.bio.stop(); };
    }, [listening]);
    live.current = { locked: locked && en, forgot, tryBio };
    /* v5.17.69: selama terkunci, layar alarm disembunyikan supaya PIN muncul lebih dulu (bunyi tetap jalan) */
    React.useLayoutEffect(() => { document.body.classList.toggle('pin-locked', en && locked); }, [en, locked]);
    useEffect(() => {
        let hid = 0;
        const f = () => {
            if (!window.PIN.enabled() || window.PIN.bio.recent()) return; const a = window.PIN.cfg().auto;
            if (document.hidden) { hid = Date.now(); if (a === '0') setLocked(true); }
            else {
                setFpOff(false);
                if (hid) { if (a !== 'open' && a !== '0' && Date.now() - hid >= Number(a) * 60000) setLocked(true); hid = 0; }
                setTimeout(() => { const L = live.current; if (L.locked && !L.forgot && !document.hidden) L.tryBio(); }, 120);   // kembali ke aplikasi yang terkunci: tawarkan sidik jari lagi
            }
        };
        document.addEventListener('visibilitychange', f); return () => document.removeEventListener('visibilitychange', f);
    }, []);
    useEffect(() => { if (!locked || wait <= 0) return; const t = setInterval(() => { const w = window.PIN.wait(); setWait(w); if (w <= 0) setMsg(''); }, 500); return () => clearInterval(t); }, [locked, wait > 0]);
    const type = window.PIN.type(), bi = pinBioInfo();
    const verify = async secret => {
        if (window.PIN.wait() > 0) return true;
        if (await window.PIN.check(secret)) { unlock(); return false; }
        const f = window.PIN.fail(); setWait(f.wait); setMsg(f.wait ? '' : (window.PIN.type() === 'pat' ? 'Pola' : 'PIN') + ' salah · sisa ' + f.left + ' percobaan'); return true;
    };
    const entry = usePinEntry(verify), pa = usePatEntry(verify, () => setMsg('Hubungkan minimal 4 titik'), wait > 0);
    useEffect(() => {
        if (!locked) return; entry.reset(); pa.reset(); setForgot(false); setFpOff(false);
        let t = 0;
        const stopWait = pinAfterSplash(() => { if (window.PIN.enabled() && !document.hidden) t = setTimeout(() => live.current.tryBio(), 30); });
        return () => { stopWait(); clearTimeout(t); };
    }, [locked]);
    if (!(en && locked)) return null;
    const h = React.createElement, w = lockWord(type);
    const canForgot = cl.configured && !!cl.email;
    const bio = bi ? { label: bi.label, icon: bi.icon, onTap: () => tryBio(true) } : null;
    const body = forgot ? h(PinForgot, { email: cl.email, w, onBack: () => setForgot(false), onDone: () => { window.PIN.clear(); unlock(); } })
        : h(LockScreen, {
            type, title: wait ? 'Terkunci sementara' : (type === 'pat' ? 'Gambar pola' : 'Masukkan PIN'),
            sub: wait ? 'Terlalu banyak percobaan salah. Coba lagi dalam' : type === 'pat' ? 'Hubungkan titik sesuai pola kamu' : (bi ? 'Masukkan 6 angka PIN atau pakai ' + bi.label.toLowerCase() : 'Masukkan 6 angka PIN kamu'),
            value: entry.v, err: entry.err, pa, msg: wait ? window.PIN.fmtWait(wait) : msg, off: wait > 0, onDigit: entry.add, onDel: entry.del, bio,
            foot: canForgot ? h("button", { type: "button", className: "pin-lnk", onClick: () => setForgot(true) }, "Lupa " + w + "? Pakai password akun") : null
        });
    return h("div", { className: "pin-lock", role: "dialog", "aria-modal": "true", "aria-label": "Aplikasi terkunci" }, body);
}
/* lupa kunci: verifikasi ulang password akun online, lalu kunci dihapus */
function PinForgot({ email, w, onBack, onDone }) {
    const [pw, setPw] = useState(''), [busy, setBusy] = useState(false), [msg, setMsg] = useState('');
    const h = React.createElement;
    async function go(e) {
        e.preventDefault(); if (!pw || busy) return; setBusy(true); setMsg('');
        try { await window.cloudSync.signIn(email, pw); onDone(); } catch (er) { setMsg(/network|offline|internet/i.test((er && er.message) || '') ? 'Perlu koneksi internet.' : 'Password akun salah.'); }
        setBusy(false);
    }
    return h("div", { className: "pin-screen pin-forgot" },
        h(PinTop, { onClose: onBack }),
        h("h1", { className: "pin-h" }, "Reset kunci"),
        h("p", { className: "pin-sub" }, "Masukkan password akun " + email + ". Kunci lama (" + w + ", sidik jari, wajah) dihapus, lalu kamu bisa membuat kunci baru di Tools."),
        h("form", { className: "pin-form", onSubmit: go },
            h("input", { type: "password", value: pw, autoComplete: "current-password", placeholder: "Password akun", "aria-label": "Password akun", onChange: e => setPw(e.target.value) }),
            msg && h("p", { className: "pin-msg", role: "alert" }, msg),
            h("button", { type: "submit", className: "pin-go", disabled: busy || !pw }, busy ? 'Memeriksa…' : 'Reset kunci')));
}
/* Tools > Kunci aplikasi */
function PinPage({ onBack }) {
    const { enabled, cfg, type } = usePinState(), cl = usePinCloud(), [flow, setFlow] = useState(null), [bs, setBs] = useState(null), [bmsg, setBmsg] = useState('');
    const h = React.createElement, close = () => setFlow(null);
    const can = window.PIN.supported();
    useEffect(() => { let on = true; window.PIN.bio.status().then(r => { if (on) setBs(r); }); return () => { on = false; }; }, [enabled]);
    const verifyThen = fn => setFlow({ k: 'verify', then: fn });
    const sw = (on, onClick, label, dis) => h("button", { type: "button", className: "pin-sw" + (on ? ' on' : ''), role: "switch", "aria-checked": !!on, "aria-label": label, disabled: !!dis, onClick });
    const row = (icon, name, sub, right, cls, onClick, extra) => h(onClick ? "button" : "div", { type: onClick ? "button" : undefined, className: "pin-row" + (cls ? ' ' + cls : ''), onClick },
        h("span", { className: "pin-ic" }, h(Icon, { name: icon, size: 19 })), h("span", { className: "pin-tx" }, h("b", null, name), h("small", null, sub)), right || null, extra || null);
    const chev = h(Icon, { name: "ChevronRight", size: 16 });
    async function toggleBio(kind) {
        setBmsg('');
        if (cfg[kind]) { window.PIN.setCfg({ [kind]: false }); return; }
        if (kind === 'fp') {
            if (bs && bs.native && bs.fp && window.PIN.bio.canListen()) window.PIN.setCfg({ fp: true });
            else setBmsg('Perbarui APK ke versi 1.13.0 atau lebih baru.');
            return;
        }
        const r = await window.PIN.bio.auth(kind === 'face');
        if (r.ok) window.PIN.setCfg({ [kind]: true });
        else if (r.reason === 'lockout') setBmsg('Sensor terkunci sementara oleh HP. Coba lagi sebentar lagi.');
        else if (r.reason === 'unavailable') setBmsg(kind === 'face' ? 'Kunci wajah di HP ini belum siap. Daftarkan wajah di Pengaturan HP dulu.' : 'Belum ada sidik jari terdaftar di HP. Daftarkan di Pengaturan HP dulu.');
        else if (r.reason !== 'cancel') setBmsg('Verifikasi tidak berhasil. Coba lagi.');
    }
    const bioSub = (kind, ok) => !bs ? 'Memeriksa…' : !bs.native ? 'Hanya di aplikasi Android (APK)' : bs.old ? 'Perbarui APK ke versi 1.8.0 atau lebih baru' : kind === 'fp' && !window.PIN.bio.canListen() ? 'Perbarui APK ke versi 1.13.0 atau lebih baru' : kind === 'face' && cfg.fp ? 'Tidak dipakai selama Sidik jari aktif' : bs[kind] ? ok : kind === 'face' ? 'HP ini tidak punya kunci wajah yang aman, atau wajah belum didaftarkan' : 'HP ini belum punya sidik jari terdaftar';
    const bioRow = (kind, icon, name, ok) => row(icon, name, bioSub(kind, ok), sw(cfg[kind], () => toggleBio(kind), name, !cfg[kind] && !(bs && bs.native && bs[kind])));
    const w = lockWord(type);
    return h("section", { className: "pin-page" },
        h(SubHead, { title: "Kunci aplikasi", tool: true, onBack }),
        h("div", { className: "pin-grp" }, row('Lock', 'Kunci aplikasi', enabled ? 'Minta kunci saat aplikasi dibuka' : 'Aplikasi minta PIN atau pola setiap dibuka ulang', sw(enabled, () => enabled ? verifyThen(() => { window.PIN.clear(); close(); }) : setFlow({ k: 'pick' }), 'Kunci aplikasi', !enabled && !(can && cl.hasAcct)))),
        !enabled && !can && h("p", { className: "pin-note" }, "Perangkat atau peramban ini tidak mendukung penyimpanan kunci yang aman (perlu koneksi https)."),
        !enabled && can && !cl.hasAcct && h("p", { className: "pin-note" }, "Masuk ke akun online dulu (Profil atau Tools). Kunci yang lupa direset dengan password akun, jadi akun diperlukan."),
        !enabled && can && cl.hasAcct && h("p", { className: "pin-note" }, "Kunci hanya mengunci tampilan aplikasi di HP ini. Data online tetap diamankan lewat akunmu."),
        enabled && h(React.Fragment, null,
            h("div", { className: "pin-lab" }, "Cara membuka"),
            h("div", { className: "pin-grp" },
                row(type === 'pat' ? 'PinGrid' : 'PinHash', 'Kunci utama', 'Cadangan bila sidik jari atau wajah gagal', h("span", { className: "pin-val" }, type === 'pat' ? 'Pola' : 'PIN 6 angka'), '', () => verifyThen(() => setFlow({ k: 'pick' })), chev),
                bioRow('fp', 'Fingerprint', 'Sidik jari', 'Sidik jari yang terdaftar di HP'),
                bioRow('face', 'ScanFace', 'Wajah', 'Buka kunci wajah di HP')),
            bmsg && h("p", { className: "pin-note pin-warn", role: "alert" }, bmsg),
            h("div", { className: "pin-lab" }, "Kapan terkunci"),
            h("div", { className: "pin-grp" }, row('PinTimer', 'Kunci otomatis', (window.PIN.AUTO.find(a => a.v === cfg.auto) || window.PIN.AUTO[0]).l, chev, 'pin-sel', null,
                h("div", { className: "pin-over" }, h(TSelect, { value: cfg.auto, onChange: v => window.PIN.setCfg({ auto: v }), options: window.PIN.AUTO.map(a => ({ v: a.v, l: a.l })), title: "Kunci otomatis" })))),
            h("div", { className: "pin-lab" }, "Kunci utama"),
            h("div", { className: "pin-grp" },
                row('KeyRound', 'Ubah ' + w, 'Minta ' + w + ' lama dulu', chev, '', () => verifyThen(() => setFlow({ k: 'setup', t: type }))),
                row('Trash2', 'Hapus kunci', 'Minta ' + w + ' dulu, lalu kunci dimatikan', null, 'danger', () => verifyThen(() => { window.PIN.clear(); close(); }))),
            h("p", { className: "pin-note" }, "Sidik jari dan wajah memakai yang sudah terdaftar di HP. Aplikasi tidak menyimpan data sidik jari atau wajahmu. Kunci utama hanya tersimpan di perangkat ini dalam bentuk acak (tidak bisa dibaca). Lupa kunci: di layar kunci pilih “Lupa” lalu masukkan password akun.")),
        flow && flow.k === 'pick' && h(PinPick, { cur: enabled ? type : 'pin', onPick: t => setFlow({ k: 'setup', t }), onCancel: close }),
        flow && flow.k === 'setup' && h(PinSetup, { type: flow.t, title: flow.t === 'pat' ? 'Buat pola' : 'Buat PIN', onDone: close, onCancel: close }),
        flow && flow.k === 'verify' && h(PinVerify, { title: type === 'pat' ? 'Gambar pola lama' : 'Masukkan PIN', sub: 'Untuk melanjutkan', onOk: flow.then, onCancel: close }));
}
window.PinPage = PinPage;
window.PinLock = PinLock;
