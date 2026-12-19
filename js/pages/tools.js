/* Halaman Tools: kolom cari, kartu tool ringkas yang bisa diputar 360 derajat, ringkasan bergaya struk (v5.10.2, kartu ringkas v5.15.0) */
"use strict";
function TlCard({ tc, icon, nm, sb, onOpen, dup }) {
    return React.createElement("div", { className: "tl-card", style: { "--tc": tc }, "aria-hidden": dup ? "true" : undefined },
        React.createElement("div", { className: "tl-kt" }, icon),
        React.createElement("b", { className: "tl-nm" }, nm),
        React.createElement("small", { className: "tl-sb" }, sb),
        React.createElement("button", { type: "button", className: "tl-kb", tabIndex: dup ? -1 : undefined, "aria-label": "Buka " + nm, onClick: onOpen }, "Buka"));
}
function TlRow({ name, value, color, desc }) {
    return React.createElement(React.Fragment, null,
        React.createElement("div", { className: "tl-r1" }, React.createElement("b", null, name), React.createElement("em", { style: color ? { color } : null }, value)),
        React.createElement("div", { className: "tl-rd" }, desc),
        React.createElement("div", { className: "tl-dash" }));
}
function Tools({ homeT, onHome, headerVariant, onHeaderVariant, navVariant, onNavVariant, account, onCalcTrade, accounts, onUpdateAcc }) {
    /* v5.17.33: dibuka dari menu Akun (Konversi / Standar akun): langsung ke halaman itu, tanpa sempat tampil daftar Tools */
    const [page, setPage] = useState(() => { const v = window.__toolsOpen; return (v === 'fx' || v === 'std' || v === 'mkt') ? v : null; });
    /* v5.17.33: dibuka dari Account management: tombol kembali dari Konversi / Standar akun pulang ke Account management */
    const [ret] = useState(() => { const r = window.__toolsReturn || null; window.__toolsReturn = null; return { cur: r }; });
    const backFx = () => { const r = ret.cur; if (r) { ret.cur = null; window.__acctOpen = { mode: 'manage', from: r.from || null }; window.dispatchEvent(new CustomEvent('ej-goto', { detail: 'account' })); } else go(null); };
    const [alarmOpen, setAlarmOpen] = useState(false);
    const [q, setQ] = useState('');
    const [dot, setDot] = useState(0);
    const carRef = useRef(null), carT = useRef(0);
    const [ap, setAp] = useState({ dlg: null, scroll: null });
    const [more, setMore] = useState({});
    useEffect(() => { const f = e => { if (e.detail !== 'tools') return; ret.cur = null; setPage(null); setAlarmOpen(false); setQ(''); setAp({ dlg: null, scroll: null }); setMore({}); }; window.addEventListener('tab-home', f); return () => window.removeEventListener('tab-home', f); }, []);
    /* v5.17.26: dibuka dari menu Akun (Konversi / Standar akun) lewat window.__toolsOpen */
    useEffect(() => { const f = () => { const v = window.__toolsOpen; window.__toolsOpen = null; if (v === 'fx' || v === 'std' || v === 'mkt') { setAp({ dlg: null, scroll: null }); setPage(v); } }; f(); window.addEventListener('tools-open', f); return () => window.removeEventListener('tools-open', f); }, []);
    const MT = window.METODE.useMetode();
    window.CODES.useCodes();
    const pinS = usePinState();
    const anaS = window.ANA ? window.ANA.useAna() : { cfg: { on: false } };
    const EJ = useAppearance(), al = window.useAlarmSummary ? window.useAlarmSummary() : { on: 0, next: null };
    const needle = q.trim().toLowerCase();
    /* carousel putar: 3 salinan kartu, mulai dari salinan tengah, lompat diam-diam ke salinan tengah saat mendekati ujung */
    const carGeom = el => { const c = el.children; if (c.length < 2) return null; const n = c.length / 3, stride = c[1].offsetLeft - c[0].offsetLeft; return stride > 0 ? { n, stride, set: n * stride } : null; };
    const carJump = (el, d) => { el.style.scrollSnapType = 'none'; el.scrollLeft += d; requestAnimationFrame(() => { el.style.scrollSnapType = ''; }); };
    useEffect(() => {
        const el = carRef.current; if (!el || page || needle) return;
        const g = carGeom(el); if (g) { el.style.scrollSnapType = 'none'; el.scrollLeft = g.set; requestAnimationFrame(() => { el.style.scrollSnapType = ''; }); setDot(0); }
        return () => clearTimeout(carT.current);
    }, [page, needle]);
    const go = (v, o) => { setAp(o || { dlg: null, scroll: null }); setPage(v); try { window.scrollTo(0, 0); } catch (e) { } };
    const st = EJ.state, th = EJ.THEMES[st.theme], mode = { light: 'Terang', dark: 'Gelap', auto: 'Otomatis' }[st.mode] || '';
    const themeName = th ? th.name : '';
    const bal = money(acctNowBal(account), account.currency);
    const nCodes = window.CODES.total();
    const all = [
        { id: 'risk', tc: '#22c55e', icon: React.createElement(Calculator, { size: 28 }), cat: 'KALKULATOR', title: 'Risk Calculator', nm: 'Risk Calc', sb: 'Saldo ' + bal, desc: 'Perhitungan otomatis Stop Loss, Take Profit & ukuran lot trading.', key: 'risk calculator kalkulator stop loss take profit lot sl tp', open: () => go('risk'),
            sum: { name: 'Risk Calculator', value: 'Saldo ' + bal, desc: 'Hitung SL, TP, dan lot dari saldo akun dan risiko per eksekusi.' } },
        { id: 'alarm', tc: '#f97316', icon: React.createElement(Icon, { name: "AlAlarm", size: 28 }), cat: 'PENGINGAT', title: 'Alarm', nm: 'Alarm', sb: al.on + ' aktif', desc: 'Notifikasi sesi Asia, London & New York, lengkap dengan nada dan durasi.', key: 'alarm pengingat notifikasi sesi asia london new york nada', open: () => setAlarmOpen(true),
            sum: { name: 'Alarm', value: al.on + ' aktif', color: '#f97316', desc: (al.next ? 'Berikutnya ' + al.next.label + ' dalam ' + al.next.dur + '. ' : 'Belum ada alarm aktif. ') + 'Nada dan durasi bisa diatur.' } },
        { id: 'look', tc: '#ec4899', icon: React.createElement(Icon, { name: "Paintbrush", size: 28 }), cat: 'PERSONALISASI', title: 'Tampilan', nm: 'Tampilan', sb: [themeName, mode].filter(Boolean).join(' \u00B7 '), desc: 'Tema, efek kartu, latar, header, dan navigasi aplikasi.', key: 'tampilan tema efek kartu latar header navigasi personalisasi warna', open: () => go('appearance'),
            sum: { name: 'Tampilan', value: themeName, color: '#ec4899', desc: (mode ? mode + ' · ' : '') + 'Ganti tema, efek, header, dan navigasi.' } },
        { id: 'metode', tc: '#eab308', icon: React.createElement(BookOpen, { size: 28 }), cat: 'STRATEGI', title: 'Metode Satu Warna', nm: 'Metode', sb: 'Satu Warna \u00B7 H1', desc: 'SOP H1 Pure Mechanical: zoning Fibonacci, aturan zona terlarang, syarat entry per zona, opsi +1 jam, aturan Skip, jadwal alarm, evaluasi 100 posisi, dan PDF.', key: 'metode satu warna sop strategi h1 murni mekanis retest follow trend skip fibonacci opsi jam sesi asia london new york pdf', open: () => go('metode'),
            sum: { name: 'Metode Satu Warna', value: 'H1 \u00B7 Lot standar', color: '#eab308', desc: 'Cek chart H1 di alarm :14:30 tiap sesi. Zona Retest atau Follow Trend terkonfirmasi = entry, beda warna = tunggu opsi +1 jam atau skip.' } },
        { id: 'codes', tc: '#06b6d4', icon: React.createElement(Icon, { name: "FolderPlus", size: 28 }), cat: 'DATA KODE', title: 'Kode & Alasan', nm: 'Kode & Alasan', sb: nCodes + ' kode', desc: 'Ubah daftar kode Entry, TP, SL, dan ERR.', key: 'kode alasan entry tp sl err tambah ubah sembunyikan sinkron cloud daftar kode', open: () => go('codes'),
            sum: { name: 'Kode & Alasan', value: nCodes + ' kode', color: '#06b6d4', desc: 'Ubah daftar kode Entry, TP, SL, ERR dari sini. Data ikut tersinkron ke cloud.' } },
        { id: 'pin', tc: '#6366f1', icon: React.createElement(Icon, { name: "Lock", size: 28 }), cat: 'KEAMANAN', title: 'Kunci aplikasi', nm: 'Kunci app', sb: pinS.enabled ? (pinS.type === 'pat' ? 'Pola' : 'PIN') + (pinS.cfg.fp || pinS.cfg.face ? ' + bio' : '') : 'Nonaktif', desc: 'PIN atau pola, ditambah sidik jari dan wajah, diminta setiap aplikasi dibuka ulang.', key: 'kunci aplikasi pin pola sidik jari wajah biometrik fingerprint face keamanan password sandi lock kode ubah hapus otomatis lupa', open: () => go('pin'),
            sum: { name: 'Kunci aplikasi', value: pinS.enabled ? (pinS.type === 'pat' ? 'Pola' : 'PIN') : 'Nonaktif', color: pinS.enabled ? '#6366f1' : undefined, desc: 'PIN atau pola diminta saat aplikasi dibuka ulang, bisa dibantu sidik jari atau wajah. Salah 5 kali, aplikasi terkunci sementara.' } }
        ,{ id: 'ana', tc: '#22b573', icon: React.createElement(Icon, { name: "ClipboardCheck", size: 28 }), cat: 'DISIPLIN', title: 'Analisa entry', nm: 'Analisa', sb: anaS.cfg.on ? 'Wajib' : 'Nonaktif', desc: 'Jawab 4 pertanyaan analisa setelah alarm sebelum entry.', key: 'analisa entry checklist centang syarat sebelum alarm sesi wajib kode h1 h2 pelanggaran tanpa analisa', open: () => go('ana'),
            sum: { name: 'Analisa entry', value: anaS.cfg.on ? 'Wajib' : 'Nonaktif', color: anaS.cfg.on ? '#22b573' : undefined, desc: 'Setelah alarm sesi, jawab pertanyaan analisa dulu. Hasilnya jadi kode entry otomatis. Posisi tanpa analisa dicatat pelanggaran di Rapor DNA.' } }
        ,{ id: 'sync', tc: '#0ea5e9', icon: React.createElement(Icon, { name: "Cloud", size: 28 }), cat: 'DATA', title: 'Pengaturan tersimpan', nm: 'Tersimpan', sb: 'Online', desc: 'Pengaturan Tools ikut tersimpan online, tidak perlu atur ulang setelah pasang ulang.', key: 'pengaturan tersimpan online sinkron cloud backup pasang ulang ganti hp data', open: () => go('sync'),
            sum: { name: 'Pengaturan tersimpan', value: 'Online', color: '#0ea5e9', desc: 'Tampilan, analisa, alarm, kode, dan metode ikut tersimpan di akun online. PIN dan nada dering tetap di HP ini.' } },
        { id: 'fx', tc: '#14b8a6', icon: React.createElement(Icon, { name: "Coins", size: 28 }), cat: 'KALKULATOR', title: 'Konversi mata uang', nm: 'Konversi', sb: account.currency + ' \u00B7 kurs online', desc: 'Kurs online, ubah mata uang akun, dan atur lot, SL, TP standar per akun.', key: 'konversi mata uang kurs online usd idr eur gbp usc cent rupiah dolar ubah akun lot sl tp standar pips', open: () => go('fx'),
            sum: { name: 'Konversi mata uang', value: account.currency, color: '#14b8a6', desc: 'Hitung kurs dan ubah mata uang akun. Lot, SL, dan TP standar diatur per akun dan dipakai Rapor DNA.' } }
        ,{ id: 'mkt', tc: '#84cc16', icon: React.createElement(Icon, { name: "Globe", size: 28 }), cat: 'PASAR', title: 'Jam pasar', nm: 'Jam pasar', sb: window.MKT ? window.MKT.summary(Date.now()).n + ' sesi buka' : 'Sesi dunia', desc: 'Jam buka dan tutup sesi pasar dunia (Australia, Asia, London, New York) dengan hitung mundur langsung.', key: 'jam pasar sesi buka tutup market asia london new york sydney tokyo australia wellington frankfurt singapura overlap waktu wib', open: () => go('mkt'),
            sum: { name: 'Jam pasar', value: window.MKT ? window.MKT.summary(Date.now()).n + ' sesi buka' : 'Sesi dunia', color: '#84cc16', desc: 'Jam buka dan tutup sesi Australia, Asia, Eropa, dan New York dalam WIB, lengkap dengan hitung mundur dan garis waktu 24 jam.' } }
    ];
    const onScroll = e => {
        const el = e.currentTarget, g = carGeom(el); if (!g) return;
        setDot(((Math.round(el.scrollLeft / g.stride) % g.n) + g.n) % g.n);
        if (el.scrollLeft < g.stride * 0.6) carJump(el, g.set); else if (el.scrollLeft > g.set * 2 - g.stride * 0.6) carJump(el, -g.set);
        clearTimeout(carT.current);
        carT.current = setTimeout(() => { if (!carRef.current) return; const x = carRef.current.scrollLeft; if (x < g.set * 0.5) carJump(carRef.current, g.set); else if (x > g.set * 1.5) carJump(carRef.current, -g.set); }, 160);
    };
    const TOOL = { mkt: { name: 'PASAR', tc: '#84cc16', icon: 'Globe' }, fx: { name: 'KALKULATOR', tc: '#14b8a6', icon: 'Coins' }, risk: { name: 'KALKULATOR', tc: '#22c55e', icon: 'Calculator' }, alarm: { name: 'PENGINGAT', tc: '#f97316', icon: 'AlAlarm' }, look: { name: 'PERSONALISASI', tc: '#ec4899', icon: 'Paintbrush' }, metode: { name: 'STRATEGI', tc: '#eab308', icon: 'BookOpen' }, codes: { name: 'DATA KODE', tc: '#06b6d4', icon: 'FolderPlus' }, pin: { name: 'KEAMANAN', tc: '#6366f1', icon: 'Lock' }, ana: { name: 'DISIPLIN', tc: '#22b573', icon: 'ClipboardCheck' }, sync: { name: 'DATA', tc: '#0ea5e9', icon: 'Cloud' } };
    /* v5.17.31: daftar tool untuk menu pop up di judul halaman tool (SubHead tool:true) */
    const PT = { risk: 'Risk calculator', alarm: 'Alarm', look: 'Tampilan aplikasi', metode: 'Metode Satu Warna', codes: 'Kode & Alasan', pin: 'Kunci aplikasi', ana: 'Analisa sebelum entry', sync: 'Pengaturan tersimpan', fx: 'Konversi mata uang', mkt: 'Jam pasar' };
    const I2P = { look: 'appearance' }, P2I = { appearance: 'look', std: 'fx' };
    const pickTool = id => { ret.cur = null; if (id === 'alarm') { setAp({ dlg: null, scroll: null }); setPage(null); setAlarmOpen(true); } else { setAlarmOpen(false); go(I2P[id] || id); } };
    window.__toolNav = { items: all.map(t => ({ id: t.id, title: PT[t.id] || t.title, sb: t.sb, cat: t.cat.charAt(0) + t.cat.slice(1).toLowerCase(), icon: TOOL[t.id].icon })), cur: alarmOpen ? 'alarm' : (P2I[page] || page), go: pickTool };
    useEffect(() => () => { window.__toolNav = null; }, []);
    if (page === 'appearance')
        return React.createElement("section", null,
            React.createElement(SubHead, { title: "Tampilan aplikasi", tool: true, onBack: () => go(null) }),
            React.createElement("div", { className: "acc-list" },
                React.createElement(AppearanceRows, { openDlg: ap.dlg, scrollTo: ap.scroll, homeT: homeT, onHome: onHome, headerVariant: headerVariant, onHeaderVariant: onHeaderVariant, navVariant: navVariant, onNavVariant: onNavVariant })));
    if (page === 'metode')
        return React.createElement(window.MetodePage, { onBack: () => go(null), sec: ap.sec, tab: ap.tab });
    if (page === 'codes')
        return React.createElement(window.CodesPage, { onBack: () => go(null), tab: ap.tab });
    if (page === 'fx' && window.FxPage)
        return React.createElement(window.FxPage, { onBack: backFx, accounts: accounts || [account], account: account, onUpdateAcc: onUpdateAcc, onOpenStd: () => go('std') });
    if (page === 'std' && window.AcctStd)
        return React.createElement(window.AcctStd, { account: account, onBack: backFx, onOpenFx: () => go('fx'), onUpdateAcc: onUpdateAcc });
    if (page === 'mkt' && window.MarketPage)
        return React.createElement(window.MarketPage, { onBack: () => { if (window.__mktHome) { window.__mktHome = false; window.dispatchEvent(new CustomEvent('ej-goto', { detail: 'performance' })); setPage(null); } else go(null); } });
    if (page === 'pin')
        return React.createElement(window.PinPage, { onBack: () => go(null) });
    if (page === 'ana')
        return React.createElement(window.AnaPage, { onBack: () => go(null) });
    if (page === 'sync')
        return React.createElement(window.PrefsPage, { onBack: () => go(null) });
    if (page === 'risk')
        return React.createElement("section", null,
            React.createElement(SubHead, { title: "Risk calculator", tool: true, onBack: () => go(null) }),
            React.createElement("div", { className: "acc-panel sp-panel rk-pn" }, window.LotStdCard ? React.createElement(window.LotStdCard) : null, React.createElement(RiskCalc, { account: account, onTrade: onCalcTrade })));
    let results = null;
    if (needle) {
        const E = [];
        all.forEach(t => E.push({ tool: t.id, title: t.title, sub: t.cat.charAt(0) + t.cat.slice(1).toLowerCase() + ' \u203A buka tool', key: t.key, act: t.open, top: 1 }));
        const rk = (title, key) => E.push({ tool: 'risk', title, sub: 'Risk Calculator', key: key || '', act: () => go('risk') });
        rk('Risk %', 'persentase risiko per trade'); rk('Saldo akun', 'balance modal'); rk('Entry', 'harga masuk open'); rk('Stop loss', 'sl batas rugi defisit'); rk('Take profit', 'tp target untung surplus');
        rk('Lot disarankan', 'ukuran posisi volume lots'); rk('Reward', 'rasio risk reward rr'); rk('Mata uang', 'currency usd idr'); rk('Symbol', 'pair instrumen xauusd'); rk('Arah', 'long short buy sell');
        rk('Buat posisi', 'pakai lot ini jurnal catat'); rk('Tukar lot dan risk persen', 'ganti isian');
        const fr = (title, key, pg) => E.push({ tool: 'fx', title, sub: 'Konversi mata uang', key: key || '', act: () => go(pg || 'fx') });
        fr('Kurs mata uang', 'kurs online hitung cepat dolar rupiah euro'); fr('Ubah mata uang akun', 'konversi ganti usd idr usc cent saldo'); fr('Posisi lama ikut atau tetap', 'mata uang lama baru riwayat tutup');
        fr('Standar akun', 'lot standar sl standar tp standar pips r:r per akun', 'std'); fr('SL standar', 'stop loss pips baku tak baku', 'std'); fr('TP standar', 'take profit pips baku tak baku', 'std'); fr('Pengali P&L', 'fxm kali kurs', 'std');
        const ar = (title, key) => E.push({ tool: 'alarm', title, sub: 'Alarm', key: key || '', act: () => setAlarmOpen(true) });
        ar('Nada dering', 'pilih dari daftar nada dering hp suara ringtone'); ar('Berbunyi selama', 'durasi menit lama bunyi'); ar('Getar saat alarm berbunyi', 'getaran vibrasi');
        ar('Hapus setelah alarm berbunyi', 'sekali pakai'); ar('Label', 'nama alarm'); ar('Ulangi', 'hari senin selasa rabu kamis jumat sabtu minggu'); ar('Jam alarm', 'waktu menit detik');
        ar('Tunda', 'snooze'); ar('Alarm susulan', 'pengingat lanjutan'); ar('Alarm baru', 'tambah buat');
        (al.names || []).forEach(n => ar(n, 'alarm saya'));
        const idx = window.apSearchIndex ? window.apSearchIndex(EJ) : [];
        idx.forEach(x => E.push({ tool: 'look', title: x.title, sub: x.sub, key: x.key, act: () => go('appearance', { dlg: x.dlg, scroll: x.scroll }) }));
        window.METODE.searchIndex(MT).forEach(x => E.push({ tool: 'metode', title: x.title, sub: x.sub, key: x.key, act: () => go('metode', { sec: x.n, tab: x.tab }) }));
        const cr = (title, key, tab) => E.push({ tool: 'codes', title, sub: 'Kode & Alasan', key: key || '', act: () => go('codes', { dlg: null, scroll: null, tab }) });
        cr('Tambah kode Entry', 'entry zona baru buat sendiri', 'en'); cr('Tambah kode TP', 'take profit baru buat sendiri', 'tp'); cr('Tambah alasan SL', 'stop loss baru buat sendiri', 'sl'); cr('Tambah kode ERR', 'pelanggaran sop baru buat sendiri', 'er');
        cr('Sembunyikan kode', 'hapus sembunyi tampilkan kembali'); cr('Kembalikan ke bawaan', 'reset awal default'); cr('Ganti nama kode', 'ubah edit rename alias');
        ['en', 'tp', 'sl', 'er'].forEach(t => window.CODES.manage(t).forEach(g => g.items.forEach(it => { if (!it.hidden) E.push({ tool: 'codes', title: t === 'sl' ? it.name : it.code, sub: 'Kode & Alasan \u203A ' + window.CODES.TYPE_NAME[t], key: it.code + ' ' + (it.name || '') + ' ' + (it.zname || ''), act: () => go('codes', { dlg: null, scroll: null, tab: t }) }); })));
        const pr = (title, key) => E.push({ tool: 'pin', title, sub: 'Kunci aplikasi', key: key || '', act: () => go('pin') });
        pr('Kunci aplikasi', 'aktifkan matikan nyalakan keamanan pin pola'); pr('Buat PIN', '6 angka baru'); pr('Buat pola', 'gambar titik sembilan'); pr('Kunci utama', 'ganti pin pola metode');
        pr('Sidik jari', 'fingerprint biometrik buka cepat'); pr('Wajah', 'face scan kunci wajah biometrik'); pr('Ubah PIN', 'ganti pin lama'); pr('Ubah pola', 'ganti pola lama'); pr('Hapus kunci', 'matikan nonaktifkan hapus pin pola');
        pr('Kunci otomatis', 'kapan terkunci latar belakang menit dibuka ulang'); pr('Lupa PIN atau pola', 'reset password akun');
        const an = (title, key) => E.push({ tool: 'ana', title, sub: 'Analisa entry', key: key || '', act: () => go('ana') });
        an('Wajib analisa sebelum entry', 'aktifkan matikan checklist'); an('Teks pertanyaan analisa', 'ubah kalimat pertanyaan support resistance tren candle'); an('Akun dan sesi', 'berlaku untuk akun semua akun akun terpilih pilih akun sesi asia london new york centang'); an('Mode uji', 'coba demo tes di luar jam alarm'); an('Tanya sesi diambil', 'alarm susulan opsi kedua mati otomatis'); an('Tanya posisi sesi lalu', 'masih running analisa dibatalkan satu posisi');
        const sy = (title, key) => E.push({ tool: 'sync', title, sub: 'Pengaturan tersimpan', key: key || '', act: () => go('sync') });
        sy('Pengaturan tersimpan', 'online sinkron cloud backup simpan'); sy('Sinkronkan sekarang', 'sync kirim unggah'); sy('Hanya di HP ini', 'lokal pin nada dering');
        const words = needle.split(/\s+/).filter(Boolean);
        const sc = e => { const t = e.title.toLowerCase(), h = t + ' ' + e.sub.toLowerCase() + ' ' + e.key.toLowerCase(); if (!words.every(w => h.indexOf(w) >= 0)) return -1; return (e.top ? 0 : 10) + (t.indexOf(needle) === 0 ? 0 : t.indexOf(needle) > 0 ? 2 : 5) + (words.every(w => t.indexOf(w) >= 0) ? 0 : 3); };
        const hit = E.map(e => ({ e, s: sc(e) })).filter(x => x.s >= 0);
        results = ['risk', 'fx', 'alarm', 'metode', 'codes', 'ana', 'pin', 'look', 'sync'].map(k => ({ k, rows: hit.filter(x => x.e.tool === k).sort((a, b) => a.s - b.s).map(x => x.e) })).filter(g => g.rows.length);
    }
    const total = results ? results.reduce((n, g) => n + g.rows.length, 0) : 0;
    return React.createElement("section", { className: "tl" },
        React.createElement(PageHeading, { title: "Trading Tools", description: "Kalkulator risk, alarm, metode, kode, analisa entry, kunci PIN, dan tampilan aplikasi.", className: "relaxed" }),
        React.createElement("div", { className: "search-box tl-search" },
            React.createElement(Search, { size: 15 }),
            React.createElement("input", { value: q, onChange: e => { setQ(e.target.value); setMore({}); }, placeholder: "Cari tool atau pengaturan\u2026", "aria-label": "Cari tool atau pengaturan" }),
            q && React.createElement("button", { type: "button", className: "tl-clear", "aria-label": "Hapus pencarian", onClick: () => { setQ(''); setMore({}); } }, React.createElement(X, { size: 15 }))),
        needle ? (total ? React.createElement("div", { className: "tl-res" },
                React.createElement("div", { className: "tl-hint" }, total + " hasil untuk \u201C" + q.trim() + "\u201D"),
                results.map(g => { const T = TOOL[g.k], open = !!more[g.k], rows = open ? g.rows : g.rows.slice(0, 6);
                    return React.createElement("div", { key: g.k, className: "tl-gp" },
                        React.createElement("div", { className: "sec-label" }, T.name),
                        React.createElement("div", { className: "tl-grp" },
                            rows.map((r, n) => React.createElement("button", { type: "button", key: g.k + n, className: "tl-li", onClick: r.act },
                                React.createElement("span", { className: "tl-lt" }, React.createElement(Icon, { name: T.icon, size: 18 })),
                                React.createElement("span", { className: "tl-lx" }, React.createElement("b", null, r.title), React.createElement("small", null, r.sub)),
                                React.createElement(ChevronRight, { size: 16 }))),
                            g.rows.length > 6 && React.createElement("button", { type: "button", className: "tl-more", onClick: () => setMore({ ...more, [g.k]: !open }) }, open ? "Tampilkan lebih sedikit" : "Tampilkan " + (g.rows.length - 6) + " lainnya")));
                }))
            : React.createElement("div", { className: "tl-none" }, "Tidak ada hasil untuk \u201C" + q.trim() + "\u201D"))
        : React.createElement(React.Fragment, null,
            React.createElement("div", { className: "tl-hint" }, "Geser untuk melihat menu tools"),
            React.createElement("div", { className: "tl-car", ref: carRef, onScroll: onScroll }, [0, 1, 2].map(c => all.map(t => React.createElement(TlCard, { key: c + t.id, dup: c !== 1, tc: t.tc, icon: t.icon, nm: t.nm, sb: t.sb, onOpen: t.open })))),
            React.createElement("div", { className: "tl-dots", "aria-hidden": "true" }, all.map((t, n) => React.createElement("i", { key: t.id, className: n === dot ? "on" : "" }))),
            React.createElement("div", { className: "tl-rc" },
                React.createElement("div", { className: "tl-rt" }, "RINGKASAN TOOLS"),
                React.createElement("div", { className: "tl-rs" }, 'dipakai di akun ' + account.name),
                React.createElement("div", { className: "tl-dash" }),
                all.map(t => React.createElement(TlRow, { key: t.id, name: t.sum.name, value: t.sum.value, color: t.sum.color, desc: t.sum.desc })),
                React.createElement("div", { className: "tl-rf" }, 'Geser kartu untuk membuka tool.'))),
        alarmOpen && window.AlarmPage && React.createElement(window.AlarmPage, { onClose: () => setAlarmOpen(false) }));
}