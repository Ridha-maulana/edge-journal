/* Komponen utama App: state, menu bawah, popup */
"use strict";
/* v5.17.65: halaman yang digulir di dalam .app-shell (menu bawah transparan) ikut ter-reset oleh window.scrollTo */
(function () { try { const o = window.scrollTo.bind(window); window.scrollTo = function (a, b) { o.apply(window, arguments); try { const sh = document.querySelector('.desktop-layout'); if (sh && getComputedStyle(sh).overflowY === 'auto') { const top = (a && typeof a === 'object') ? (a.top || 0) : (b || 0); sh.scrollTo({ top, behavior: (a && typeof a === 'object' && a.behavior) || 'auto' }); } } catch (e) { } }; } catch (e) { } })();
function App() {
    const initial = useMemo(loadStore, []);
    const [tab, setTab] = useState('performance');
    const [accounts, setAccounts] = useState(normalizeAccounts(initial.accounts));
    const [activeAccountId, setActiveAccountId] = useState(initial.activeAccountId);
    const [trash, setTrash] = useState(() => cleanTrash(initial.trash));
    const [period, setPeriod] = useState('All time');
    const [customStart, setCustomStart] = useState('');
    const [customEnd, setCustomEnd] = useState('');
    const [showCalendar, setShowCalendar] = useState(false);
    const [navHidden, setNavHidden] = useState(false);
    const [headerV, setHeaderV] = useState(headerVariantGet);
    const [navV, setNavV] = useState(navVariantGet);
    const [homeT, setHomeT] = useState(homeGet);
    const [showAccount, setShowAccount] = useState(false);
    const [accountMode, setAccountMode] = useState('manage');
    const [showAdd, setShowAdd] = useState(false);
    const [closingTrade, setClosingTrade] = useState(null);
    const [editingTrade, setEditingTrade] = useState(null);
    const [prefill, setPrefill] = useState(null);
    const [scan, setScan] = useState(null);
    const [batch, setBatch] = useState(null);
    const [expanded, setExpanded] = useState(null);
    const [journalFilters, setJournalFilters] = useState({ search: '', status: 'all', side: 'all', date: '', ids: null, idsLabel: '', groupKind: null });
    window.__applyRemoteState = text => {
        try {
            const d = JSON.parse(text);
            if (!d || !Array.isArray(d.accounts) || !d.accounts.length || d.accounts.some(a => !a || typeof a.id !== 'string' || !Array.isArray(a.trades)))
                return false;
            const next = normalizeAccounts(d.accounts);
            const active = next.some(a => a.id === d.activeAccountId) ? d.activeAccountId : next[0].id;
            const saved = { activeAccountId: active, accounts: next }, al = (d.alarms && Array.isArray(d.alarms.list)) ? d.alarms : currentAlarmData();
            if (al) saved.alarms = al;
            const mt = (d.metode && typeof d.metode === 'object') ? d.metode : currentMetodeData();
            if (mt) saved.metode = mt;
            const cd = (d.codes && typeof d.codes === 'object') ? d.codes : currentCodesData();
            if (cd) saved.codes = cd;
            const pf = (d.prefs && typeof d.prefs === 'object') ? d.prefs : currentPrefsData();
            if (pf) saved.prefs = pf;
            const tr = cleanTrash(Array.isArray(d.trash) ? d.trash : currentTrashData());
            if (tr.length) saved.trash = tr;
            localStorage.setItem('edge-journal-v3', JSON.stringify(saved));
            setAccounts(next); setActiveAccountId(active); setTrash(tr);
            return true;
        } catch (e) { return false; }
    };
    /* v5.13.1: splash baru memudar setelah halaman utama siap: font termuat, tinggi bilah status diterima, ukuran sudah dihitung ulang (>= 400 ms), lalu dua frame */
    useEffect(() => {
        if (!window.__ejBoot) { if (window.__hideSplash) window.__hideSplash(); return; }
        const wait = ms => new Promise(r => setTimeout(r, ms));
        const fam = (() => { try { return getComputedStyle(document.body).fontFamily.split(',')[0].trim(); } catch (e) { return ''; } })();
        const fonts = Promise.race([
            Promise.all([document.fonts && document.fonts.ready, fam && document.fonts && document.fonts.load ? document.fonts.load('600 16px ' + fam).catch(() => 0) : 0]),
            wait(1000)]);
        const insets = new Promise(r => { const t0 = Date.now(), f = () => { if (window.__insetsDone || Date.now() - t0 > 1200) r(); else setTimeout(f, 40); }; f(); });
        Promise.all([fonts, insets, wait(400)]).then(() => new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)))).then(() => { if (window.__bootDone) window.__bootDone(); });
    }, []);
    useEffect(() => { const g = e => goTab(e.detail), a = () => { setAccountMode('manage'); setShowAccount(true); }; window.addEventListener('ej-goto', g); window.addEventListener('ej-account', a); return () => { window.removeEventListener('ej-goto', g); window.removeEventListener('ej-account', a); }; });
    useEffect(() => { setExpanded(null); }, [tab]);
    useEffect(() => { const lastY = new WeakMap(); let lastEl = null; const onScroll = e => { const t = e.target === document ? document.documentElement : e.target; if (!t || t.nodeType !== 1)
        return; if (t.closest && t.closest('.modal-backdrop:not(.fs),.dp-sheet,.tsel-sheet,[data-confirm]'))
        return; const y = t === document.documentElement ? (window.scrollY || t.scrollTop || 0) : t.scrollTop; const prev = lastY.get(t) || 0; lastY.set(t, y); if (y === prev)
        return; lastEl = t; if (t === document.documentElement || (t.classList && t.classList.contains('desktop-layout'))) {
        /* v5.17.65: halaman utama / My Journal / Tools / Profil: menu bawah hilang penuh begitu judul halaman menyentuh tepi atas, muncul lagi saat kembali ke atas */
        if (!document.body.classList.contains('sub-open')) {
            const m = document.querySelector('.main-content'), f = m && m.querySelector('.page-heading,.pf-top,.perf-screen,.tp');
            if (f) { const se = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--sat')) || 0; if (y <= 4) setNavHidden(false); else if (f.getBoundingClientRect().top <= se + 2) setNavHidden(true); return; }
        }
    } if (y <= 70)
        setNavHidden(false);
    else if (y > prev + 6)
        setNavHidden(true); }; const onClick = () => setTimeout(() => { if (lastEl && lastEl !== document.documentElement && !document.body.contains(lastEl)) { lastEl = null; setNavHidden(false); } }, 60); document.addEventListener('scroll', onScroll, { passive: true, capture: true }); document.addEventListener('click', onClick, true); return () => { document.removeEventListener('scroll', onScroll, true); document.removeEventListener('click', onClick, true); }; }, []);
    useEffect(() => { document.body.classList.toggle('nav-is-hidden', navHidden); }, [navHidden]);
    /* v5.15.10: menu bawah ikut muncul lagi saat kembali ke halaman utama dari Statistik / DNA (sebelumnya tetap tersembunyi karena status "tergulir ke bawah" ikut terbawa), dan saat aplikasi dibuka kembali dari latar belakang */
    useEffect(() => { const show = () => setNavHidden(false), vis = () => { if (!document.hidden) show(); }; window.addEventListener('ej-nav-show', show); document.addEventListener('visibilitychange', vis); window.addEventListener('pageshow', show); return () => { window.removeEventListener('ej-nav-show', show); document.removeEventListener('visibilitychange', vis); window.removeEventListener('pageshow', show); }; }, []);
    useEffect(() => { document.body.classList.toggle('add-open', !!(showAdd || editingTrade)); }, [showAdd, editingTrade]); /* v5.17.31: menu bawah tidak tampil di form tambah / ubah posisi */
    useEffect(() => { document.body.classList.toggle('popup-open', !!(showAdd || editingTrade || closingTrade || showAccount)); setNavHidden(false); }, [showAdd, editingTrade, closingTrade, showAccount]); /* v5.17.2: form tambah posisi di-scroll ke bawah = menu bawah hilang; buka/tutup form = muncul lagi */
    /* gestur kembali sistem: tiap popup / tab selain Beranda adalah satu lapisan (js/lib/back.js) */
    /* v5.17.26: menu Akun membuka Konversi / Standar akun di Tools */
    useEffect(() => { const f = e => { window.__toolsOpen = e.detail; setShowAccount(false); setTab('tools'); try { window.scrollTo(0, 0); } catch (x) { } setTimeout(() => window.dispatchEvent(new Event('tools-open')), 30); }; window.addEventListener('ej-goto-tool', f); return () => window.removeEventListener('ej-goto-tool', f); }, []);
    useBackLayer(tab !== 'performance', () => { setTab('performance'); try { window.scrollTo(0, 0); } catch (e) { } });
    useBackLayer(showAdd, () => { setShowAdd(false); setPrefill(null); });
    useBackLayer(!!batch, () => setBatch(null));
    useBackLayer(!!editingTrade, () => setEditingTrade(null));
    useBackLayer(!!closingTrade, () => setClosingTrade(null));
    /* v5.17.27: Account management tidak lagi popup: dibuka sebagai halaman (tab Profil), tombol kembali pulang ke halaman asal */
    React.useLayoutEffect(() => { if (!showAccount) return; window.__acctOpen = { mode: accountMode, from: tab }; setShowAccount(false); setAccountMode('manage'); setTab('account'); try { window.scrollTo(0, 0); } catch (x) { } setTimeout(() => window.dispatchEvent(new Event('acct-open')), 30); }, [showAccount]);
    useBackLayer(showAccount, () => { setShowAccount(false); setAccountMode('manage'); });
    useBackLayer(showCalendar, () => setShowCalendar(false));
    /* v5.18.6: membuka tanggal dari kalender mengingat asalnya, jadi "kembali" di My Journal pulang ke kalender itu (bulan yang sama) */
    const [calBack, setCalBack] = useState(null), [calMonth, setCalMonth] = useState(null);
    useBackLayer(!!calBack && tab === 'journal', returnToCalendar);
    useEffect(() => { if (calBack && tab !== 'journal') setCalBack(null); }, [tab]);
    useEffect(() => { document.body.setAttribute('data-tab', tab); if (window.syncStatusBar) window.syncStatusBar(); }, [tab]);
    useEffect(() => { document.body.setAttribute('data-nv', String(navV)); document.body.setAttribute('data-home', String(homeT === 7 ? 6 : homeT)); const f = () => { const n = document.querySelector('.bottom-nav'); if (n && n.offsetHeight) document.documentElement.style.setProperty('--nav-h', (n.offsetHeight + (parseFloat(getComputedStyle(n).bottom) || 0)) + 'px'); }; f(); const raf = requestAnimationFrame(f); window.addEventListener('resize', f); return () => { cancelAnimationFrame(raf); window.removeEventListener('resize', f); }; }, [navV, homeT]);
    const activeAccount = accounts.find(a => a.id === activeAccountId) || accounts[0];
    window.setMoneyCur(activeAccount && activeAccount.currency);
    window.setPnlMult(activeAccount && activeAccount.fxm);
    if (window.LOTSTD) window.LOTSTD.setAcc(activeAccount && activeAccount.id);
    const trades = (activeAccount === null || activeAccount === void 0 ? void 0 : activeAccount.trades) || [];
    function persist(nextAccounts = accounts, nextActive = activeAccountId, nextTrash = trash) { setAccounts(nextAccounts); setActiveAccountId(nextActive); setTrash(nextTrash); saveStore(nextActive, nextAccounts, nextTrash); }
    function persistTrades(nextTrades) { persist(accounts.map(a => a.id === activeAccountId ? { ...a, trades: nextTrades } : a)); }
    function selectAccount(id) { persist(accounts, id); setJournalFilters({ search: '', status: 'all', side: 'all', date: '' }); }
    function addAccount(data) { const account = { ...data, id: uid('account'), balance: Number(data.balance) || 0, trades: [] }; persist([...accounts, account], account.id); setShowAccount(false); }
    function deleteAccount(id) { if (accounts.length <= 1) {
        notify('Minimal harus ada satu akun.');
        return;
    } const gone = accounts.find(a => a.id === id); if (!gone) return; const remaining = accounts.filter(a => a.id !== id); const nextActive = id === activeAccountId ? remaining[0].id : activeAccountId; persist(remaining, nextActive, [{ id: uid('trash'), account: gone, deletedAt: new Date().toISOString() }, ...trash]); notify(`Akun ${gone.name} dipindah ke Sampah.`); }
    function trashRestore(tid) { const it = trash.find(x => x.id === tid); if (!it) return; let a = { ...it.account }; if (accounts.some(x => x.id === a.id)) a.id = uid('account'); let nm = a.name; if (accounts.some(x => String(x.name).toLowerCase() === String(nm).toLowerCase())) nm = a.name + ' (pulih)'; a.name = nm; persist([...accounts, a], activeAccountId, trash.filter(x => x.id !== tid)); notify(`Akun ${nm} dikembalikan.`); }
    function trashPurge(tid) { persist(accounts, activeAccountId, trash.filter(x => x.id !== tid)); notify('Akun dihapus permanen.'); }
    function trashEmpty() { persist(accounts, activeAccountId, []); notify('Sampah dikosongkan.'); }
    function recordCapital(data) { const amount = Number(data.amount) || 0; if (amount <= 0)
        return; const delta = data.type === 'withdraw' ? -amount : amount; const updated = accounts.map(a => a.id === activeAccountId ? { ...a, balance: Number(a.balance || 0) + delta, capitalHistory: [...(a.capitalHistory || []), { id: uid('capital'), type: data.type, amount, date: data.date, note: data.note || '' }] } : a); persist(updated); }
    function updateAccountById(id, patch) { persist(accounts.map(a => a.id === id ? { ...a, ...patch } : a)); }
    function updateAccount(patch) { persist(accounts.map(a => a.id === activeAccountId ? { ...a, ...patch } : a)); }
    function closePopups() { setBatch(null); setShowAdd(false); setPrefill(null); setEditingTrade(null); setClosingTrade(null); setShowAccount(false); setShowCalendar(false); setCalBack(null); setAccountMode('manage'); document.querySelectorAll('[data-confirm]').forEach(n => n.dispatchEvent(new Event('confirm-cancel'))); }
    function pickHome(n) { setHomeT(n); homeSet(n); if (n > 0) { const hv = n === 1 || n === 7 || n === 8 ? 15 : 10 + n; setHeaderV(hv); headerVariantSet(hv); const nv = n === 1 ? 0 : 4; setNavV(nv); navVariantSet(nv); } else { if (headerV >= 11) { setHeaderV(0); headerVariantSet(0); } if (navV >= 5 || (navV === 4 && homeT >= 2)) { setNavV(0); navVariantSet(0); } } setNavHidden(false); window.scrollTo(0, 0); }
    /* Ketuk menu bawah: tutup popup (termasuk kalender) dan kembali ke halaman awal menu itu; di menu yang sama, halaman dalam ikut ditutup */
    function goTab(t) { closePopups(); setNavHidden(false); if (t === tab) {
        if (t === 'performance') window.dispatchEvent(new Event('perf-home'));
        window.dispatchEvent(new CustomEvent('tab-home', { detail: t })); }
        setTab(t); try { window.scrollTo({ top: 0, behavior: t === tab ? 'smooth' : 'auto' }); } catch (e) { window.scrollTo(0, 0); } }
    function openCalcTrade(d) { setEditingTrade(null); setClosingTrade(null); setPrefill({ calc: true, ...d }); setShowAdd(true); }
    function openAdd() { setEditingTrade(null); setClosingTrade(null); setPrefill(null); setShowAdd(true); }
    useEffect(() => { const f = () => openAdd(); window.addEventListener('ej-open-add', f); return () => window.removeEventListener('ej-open-add', f); }, []); /* v5.16.9: tombol Tambah di banner analisa */
    /* v5.16.11: tombol Upload file di hasil analisa -> langsung buka pemilih screenshot MT5 (sama dengan menu tambah di My Journal) */
    const scanRef = useRef(null); scanRef.current = scanScreenshot;
    useEffect(() => { const f = () => { const i = document.createElement('input'); i.type = 'file'; i.accept = 'image/*'; i.multiple = true; i.style.display = 'none'; i.onchange = () => { const fl = i.files ? [...i.files] : []; i.remove(); if (fl.length) scanRef.current(fl); }; document.body.appendChild(i); i.click(); }; window.addEventListener('ej-open-upload', f); return () => window.removeEventListener('ej-open-upload', f); }, []);
    async function scanScreenshot(files) { files = [].concat(files || []).filter(Boolean); if (!files.length) return; setScan({ p: 0, t: 'Menyiapkan\u2026' }); try {
        const texts = await ocrImageFiles(files, (p, t) => setScan({ p, t }));
        // gabungkan semua gambar; posisi dengan tiket sama (screenshot tumpang tindih) hanya dihitung sekali
        const seen = new Set(), rows = [];
        texts.forEach((tx, ti) => parseMt5Text(tx).rows.forEach((r, ri) => { r.shot = ((texts.crops || [])[ti] || [])[ri] || ''; const key = r.ticket ? 't' + r.ticket : [r.side, r.lots, r.entry, r.exit, r.closeTime].join('|'); if (seen.has(key)) return; seen.add(key); rows.push(r); }));
        rows.sort((x, y) => String(y.closeTime).localeCompare(String(x.closeTime)));
        const pick = rows.find(r => r.detailed) || rows[0] || null;
        setScan(null);
        const charts = (texts.charts || []).filter(Boolean);
        if (!pick && charts.length) { // gambar grafik MT5 dengan garis BUY/SELL, TP, SL -> posisi open
            setEditingTrade(null); setClosingTrade(null);
            if (charts.length > 1) notify(charts.length + ' gambar grafik terbaca. Yang pertama dimasukkan dulu; ulangi untuk gambar lainnya.');
            setPrefill(buildChartPrefill(charts[0])); setShowAdd(true); return;
        }
        if (!pick) { notify('Data eksekusi tidak terbaca. Coba screenshot yang lebih jelas (Riwayat MT5 dengan posisi diketuk, atau grafik MT5 yang menampilkan garis BUY/SELL, TP, SL) atau isi manual.'); return; }
        setEditingTrade(null); setClosingTrade(null);
        const full = rows.filter(r => r.detailed);
        if (full.length >= 2) { setBatch(rows); return; }
        setPrefill(buildPrefill(pick, mt5GetTz())); setShowAdd(true);
    }
    catch (e) { setScan(null); notify(e && e.message === 'ocr-load' ? 'Mesin pembaca teks gagal dimuat. Pastikan internet aktif lalu coba lagi.' : 'Screenshot gagal dibaca. Coba lagi atau isi manual.'); } }
    function addTrade(data) { const trade = { ...data, id: uid('trade'), entry: Number(data.entry), exit: data.exit ? Number(data.exit) : null, lots: Number(data.lots) || 0, sl: data.sl ? Number(data.sl) : null, tp: data.tp ? Number(data.tp) : null, fees: Number(data.fees) || 0, status: data.exit ? 'closed' : 'open', pnl: data.exit ? (data.mt5Net != null ? data.mt5Net : pnlFor(data, data.exit)) : 0, review: data.review || '', screenshots: data.screenshots || [] }; delete trade.mt5Net; persistTrades([trade, ...trades]); setShowAdd(false); setPrefill(null); setTab('journal'); }
    function addTradeKeep(data) { const trade = { ...data, id: uid('trade'), entry: Number(data.entry), exit: data.exit ? Number(data.exit) : null, lots: Number(data.lots) || 0, sl: data.sl ? Number(data.sl) : null, tp: data.tp ? Number(data.tp) : null, fees: Number(data.fees) || 0, status: data.exit ? 'closed' : 'open', pnl: data.exit ? (data.mt5Net != null ? data.mt5Net : pnlFor(data, data.exit)) : 0, review: data.review || '', screenshots: data.screenshots || [] }; delete trade.mt5Net; persistTrades([trade, ...trades]); } /* v5.11.5: simpan satu posisi dari daftar screenshot tanpa menutup daftar */
    function addTrades(list) { const made = list.map(pf => { const t = { id: uid('trade'), symbol: pf.symbol, side: pf.side, date: pf.date, closeDate: pf.closeDate, entry: Number(pf.entry), exit: Number(pf.exit), lots: Number(pf.lots) || 0, sl: pf.sl == null ? null : Number(pf.sl), tp: pf.tp == null ? null : Number(pf.tp), fees: Number(pf.fees) || 0, status: 'closed', exitMethod: pf.exitMethod, setup: '', review: '', screenshots: pf.shot ? [pf.shot] : [], mt5Ticket: pf.ticket, source: 'screenshot' }; t.pnl = pf.net != null ? pf.net : pnlFor(t, t.exit); return t; }); if (!made.length) return; persistTrades([...made, ...trades]); setBatch(null); setTab('journal'); notify(made.length + ' trade dicatat dari screenshot.'); }
    function closeTrade(data) { const trade = trades.find(t => t.id === data.tradeId); if (!trade)
        return; const updated = { ...trade, exit: Number(data.exit), closeDate: data.closeDate, fees: Number(data.fees) || 0, exitMethod: data.exitMethod, status: 'closed', pnl: pnlFor({ ...trade, fees: Number(data.fees) || 0 }, Number(data.exit)), review: data.review || '', rv: data.rv || '' }; if (data.rvs && data.rvs.length) updated.rvs = data.rvs; else delete updated.rvs; persistTrades(trades.map(t => t.id === trade.id ? updated : t)); setClosingTrade(null); setExpanded(trade.id); }
    function updateTrade(data) { const old = trades.find(t => t.id === data.id); if (!old)
        return; const closed = !!data.exit; const fees = Number(data.fees) || 0; const trade = { ...old, o: undefined, ...data, entry: Number(data.entry), exit: closed ? Number(data.exit) : null, lots: Number(data.lots) || 0, sl: data.sl ? Number(data.sl) : null, tp: data.tp ? Number(data.tp) : null, fees, status: closed ? 'closed' : 'open', pnl: closed ? (data.mt5Net != null ? data.mt5Net : pnlFor({ ...data, fees }, data.exit)) : 0, closeDate: closed ? (data.closeDate || old.closeDate || data.date) : undefined, exitMethod: closed ? (data.exitMethod || old.exitMethod || 'Manual') : '', review: data.review || '', rv: closed ? (data.rv || '') : '', screenshots: data.screenshots || [] }; if (!closed || !data.rvs || !data.rvs.length) delete trade.rvs; delete trade.mt5Net; persistTrades(trades.map(t => t.id === data.id ? trade : t)); setEditingTrade(null); notify('Eksekusi diperbarui.'); }
    function deleteTrade(id) { const t = trades.find(x => x.id === id); askConfirm(`Apakah Anda yakin ingin menghapus eksekusi ${t ? `${t.symbol} ${t.side} (${fmtLong(dateOnly(t.date))})` : 'ini'}? Data eksekusi ini tidak bisa dikembalikan.`).then(ok => { if (!ok)
        return; persistTrades(trades.filter(x => x.id !== id)); setExpanded(null); notify('Eksekusi dihapus.'); }); }
    function exportCsv() { const header = 'Tanggal Entry,Tanggal Close,Symbol,Arah,Status,Entry,Exit,Lots,SL,TP,Exit Method,PnL,Fees,Zona,Kode Entry,Setup,Review,Kode Review\n'; const body = trades.map(t => { var _a, _b, _c; return [t.date, t.closeDate || '', t.symbol, t.side, t.status, t.entry, (_a = t.exit) !== null && _a !== void 0 ? _a : '', t.lots, (_b = t.sl) !== null && _b !== void 0 ? _b : '', (_c = t.tp) !== null && _c !== void 0 ? _c : '', exitMethodOf(t) || '', t.pnl, t.fees || 0, `"${String(t.zone && window.METODE ? window.METODE.zoneText(t.zone) : '').replaceAll('"', '""')}"`, `"${String(window.ENC.csvText(t)).replaceAll('"', '""')}"`, `"${String(t.setup || '').replaceAll('"', '""')}"`, `"${String(t.review || '').replaceAll('"', '""')}"`, `"${String(window.RVC.csvText(t)).replaceAll('"', '""')}"`].join(','); }).join('\n'); saveFile(`edge-journal-${activeAccount.name.toLowerCase().replaceAll(' ', '-')}.csv`, header + body, 'text/csv'); }
    function backupJson() { const stamp = isoNow().slice(0, 10); saveFile(`edge-journal-backup-${stamp}.json`, JSON.stringify({ version: 3, appVersion: APP_VERSION, exportedAt: new Date().toISOString(), activeAccountId, accounts, ...(window.CODES && window.CODES.exportData() ? { codes: window.CODES.exportData() } : {}) }, null, 2), 'application/json'); }
    function restoreJson(file) { if (!file)
        return; const reader = new FileReader(); reader.onload = () => { try {
        const restored = validateBackup(JSON.parse(reader.result));
        if (restored) {
            persist(restored.accounts, restored.activeAccountId);
            try { const raw = JSON.parse(reader.result); if (raw && raw.codes && window.CODES) window.CODES.load(raw.codes); } catch (e) { }
            notify('Backup berhasil dipulihkan.');
        }
        else
            notify('File backup tidak dikenali atau formatnya tidak lengkap.');
    }
    catch {
        notify('File backup tidak valid.');
    } }; reader.readAsText(file); }
    function openCandle(c, tf) { const stop = e => { e.stopPropagation(); e.preventDefault(); }; document.addEventListener('click', stop, true); setTimeout(() => document.removeEventListener('click', stop, true), 600); setJournalFilters({ search: '', status: 'all', side: 'all', date: '', ids: c.ids, idsLabel: c.label, groupKind: (tf === 'M1' || tf === 'Y1') ? tf : null }); setExpanded(null); setTab('journal'); window.scrollTo(0, 0); }
    function chooseCalendarDate(date) { const src = showCalendar ? 'modal' : 'stats'; setCalBack(c => ({ src, date, tab: c ? c.tab : tab, filters: c ? c.filters : journalFilters })); setJournalFilters({ ...journalFilters, date, ids: null, idsLabel: '', groupKind: null }); setTab('journal'); setShowCalendar(false); try { window.scrollTo(0, 0); } catch (e) { } }
    function returnToCalendar() { const c = calBack; if (!c) return; setCalBack(null); setJournalFilters(c.filters); setExpanded(null); if (c.src === 'modal') { setCalMonth(c.date.slice(0, 7)); setTab(c.tab); setShowCalendar(true); } else { window.__perfCal = c.date.slice(0, 7); setTab('performance'); } try { window.scrollTo(0, 0); } catch (e) { } }
    return React.createElement("div", { className: "app-shell" },
        React.createElement(SavedHost, null),
        React.createElement(AppHeader, { variant: headerV, account: activeAccount, onCalendar: () => { setCalMonth(null); setShowCalendar(true); }, onAccount: () => { setAccountMode('manage'); setShowAccount(true); } }),
        React.createElement("div", { className: "desktop-layout" },
            React.createElement("aside", { className: "side-nav" },
                React.createElement("div", { className: "side-nav-title" }, "WORKSPACE"),
                React.createElement(NavItem, { active: tab === 'performance' && !showAdd, onClick: () => goTab('performance'), icon: React.createElement(BarChart3, null), label: "Performance" }),
                React.createElement(NavItem, { active: tab === 'journal' && !showAdd, onClick: () => goTab('journal'), icon: React.createElement(BookOpen, null), label: "My Journal" }),
                React.createElement(NavItem, { active: tab === 'tools' && !showAdd, onClick: () => goTab('tools'), icon: React.createElement(SlidersHorizontal, null), label: "Tools" }),
                React.createElement(NavItem, { active: tab === 'account' && !showAdd, onClick: () => goTab('account'), icon: React.createElement(UserRound, null), label: "Profil" }),
                React.createElement("div", { className: "side-nav-foot" },
                    React.createElement("span", null, "ACTIVE ACCOUNT"),
                    React.createElement("strong", null, activeAccount.name),
                    React.createElement("small", null, money(acctNowBal(activeAccount), activeAccount.currency)))),
            React.createElement("main", { className: "main-content" },
                tab === 'performance' && React.createElement(Performance, { homeT: homeT, onOpenCandle: openCandle, onSelectDate: chooseCalendarDate, onWallet: () => { setAccountMode('capital'); setShowAccount(true); }, account: activeAccount, trades: trades, period: period, setPeriod: setPeriod, customStart: customStart, customEnd: customEnd, setCustomStart: setCustomStart, setCustomEnd: setCustomEnd }),
                tab === 'journal' && React.createElement(Journal, { account: activeAccount, trades: trades, filters: journalFilters, setFilters: setJournalFilters, expanded: expanded, setExpanded: setExpanded, onAdd: openAdd, onScan: scanScreenshot, onDelete: deleteTrade, onClose: setClosingTrade, onEdit: setEditingTrade }),
                tab === 'account' && React.createElement(AccountPage, { accounts: accounts, activeAccount: activeAccount, onSelect: selectAccount, onCreate: addAccount, onDelete: deleteAccount, onUpdate: updateAccount, onCapital: recordCapital, onExport: exportCsv, onBackup: backupJson, onRestore: restoreJson, trash: trash, onTrashRestore: trashRestore, onTrashPurge: trashPurge, onTrashEmpty: trashEmpty }),
                tab === 'tools' && React.createElement(Tools, { homeT: homeT, onHome: pickHome, onCalcTrade: openCalcTrade, headerVariant: headerV, onHeaderVariant: v => { setHeaderV(v); headerVariantSet(v); }, /* v5.17.55: tanpa scroll ke atas paksa, halaman tidak melonjak saat memilih header */ navVariant: navV, onNavVariant: v => { setNavV(v); navVariantSet(v); setNavHidden(false); }, account: activeAccount, trades: trades, onAdd: openAdd, onExport: exportCsv, onBackup: backupJson, onRestore: restoreJson, onNewAccount: () => setShowAccount(true), accounts: accounts, onUpdateAcc: updateAccountById }))),
        navV >= 5 && navV <= 10 ? React.createElement(TplNav, { n: navV - 4, tab, showAdd, navHidden, goTab, openAdd }) : React.createElement("nav", { className: "bottom-nav" + (navHidden ? " nav-hidden" : "") + (navV ? " nv-" + navV : "") },
            React.createElement(NavItem, { active: tab === 'performance' && !showAdd, onClick: () => goTab('performance'), icon: React.createElement(BarChart3, null), label: "Performance" }),
            React.createElement(NavItem, { active: tab === 'journal' && !showAdd, onClick: () => goTab('journal'), icon: React.createElement(BookOpen, null), label: "My Journal" }),
            React.createElement("button", { type: "button", className: showAdd ? "nav-item nav-add active" : "nav-item nav-add", "aria-label": "Tambah posisi", onClick: openAdd }, React.createElement(CandlePlus, null), React.createElement("span", null, "Add eksekusi")),
            React.createElement(NavItem, { active: tab === 'tools' && !showAdd, onClick: () => goTab('tools'), icon: React.createElement(SlidersHorizontal, null), label: "Tools" }),
            React.createElement(NavItem, { active: tab === 'account' && !showAdd, onClick: () => goTab('account'), icon: React.createElement(UserRound, null), label: "Profil" })),
        showAdd && React.createElement(AddTradeModal, { key: prefill ? 'pf' + prefill.entry : 'manual', account: activeAccount, prefill: prefill, onClose: () => { setShowAdd(false); setPrefill(null); }, onSave: addTrade }),
        batch && React.createElement(ImportListModal, { account: activeAccount, rows: batch, onClose: () => setBatch(null), onAdd: addTradeKeep, onDone: n => { setBatch(null); setTab('journal'); notify(n + ' eksekusi dicatat dari screenshot.'); } }),
        scan && React.createElement(ScanOverlay, { progress: scan.p, text: scan.t }),
        editingTrade && React.createElement(AddTradeModal, { initial: editingTrade, account: activeAccount, onClose: () => setEditingTrade(null), onSave: updateTrade }),
        closingTrade && React.createElement(CloseTradeModal, { trade: closingTrade, onClose: () => setClosingTrade(null), onSave: closeTrade }),
        showCalendar && React.createElement(CalendarModal, { month: calMonth, trades: trades, account: activeAccount, onClose: () => setShowCalendar(false), onSelectDate: chooseCalendarDate }));
}
