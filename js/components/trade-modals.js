/* Popup tambah/edit trade, tutup posisi, hitung risiko */
"use strict";
/* jenis review (tp/sl/er) awal: dari kode yang sudah ada, kalau belum ada dari Cara keluar TP / SL */
const rvTypeInit = (code, method) => window.RVC.typeOf(code) || (method === 'TP' ? 'tp' : method === 'SL' ? 'sl' : '');
function AddTradeForm({ account, onClose, onSave, initial, prefill, step, saveLabel }) {
    const h = React.createElement;
    const pf = prefill && !prefill.calc ? prefill : null;
    const cf = prefill && prefill.calc ? prefill : null;
    const str = v => v == null ? '' : String(v);
    const [tzMode, setTzMode] = useState(mt5GetTz());
    const anaEn = !initial && window.ANA ? window.ANA.prefillEn(pf ? pf.date : '', !!pf) : ''; /* v5.16.9: kode dari analisa sebelum entry */
    const [form, setForm] = useState(pf ? { symbol: pf.symbol, side: pf.side, date: pf.date, closeDate: pf.closeDate || '', entry: str(pf.entry), exit: str(pf.exit), lots: String(pf.lots), sl: str(pf.sl), tp: str(pf.tp), fees: String(pf.fees || 0), exitMethod: pf.exitMethod || '', setup: '', zone: '', en: anaEn, review: '', rv: '', rvT: rvTypeInit('', pf.exitMethod), brokerPnl: pf.net != null ? String(pf.net) : '', screenshots: pf.shot ? [pf.shot] : [] }
        : cf ? { symbol: cf.symbol, side: cf.side, date: isoNow(), closeDate: '', entry: str(cf.entry), exit: '', lots: String(cf.lots), sl: str(cf.sl), tp: str(cf.tp), fees: '0', exitMethod: '', setup: '', zone: '', en: anaEn, review: '', rv: '', rvT: '', brokerPnl: '', screenshots: [] }
            : initial ? { ...initial, entry: str(initial.entry), exit: str(initial.exit), lots: str(initial.lots), sl: str(initial.sl), tp: str(initial.tp), fees: str(initial.fees || 0), closeDate: initial.closeDate || '', exitMethod: initial.exitMethod || '', setup: initial.setup || '', zone: initial.zone || '', en: window.ENC.canon(initial.en), review: initial.review || '', rv: window.RVC.canon(initial.rv) || '', rvs: window.RVC.get(initial.rv) && Array.isArray(initial.rvs) ? window.RVC.codesOf(initial) : [], rvT: rvTypeInit(initial.rv, initial.exitMethod), brokerPnl: '', screenshots: initial.screenshots || [] }
                : { symbol: 'XAUUSD', side: 'Long', date: isoNow(), closeDate: '', entry: '', exit: '', lots: '0.01', sl: '', tp: '', fees: '0', exitMethod: '', setup: '', zone: '', en: anaEn, review: '', rv: '', rvT: '', brokerPnl: '', screenshots: [] });
    const [closed, setClosed] = useState(!!(pf ? (!pf.chart && pf.exit != null) : initial ? initial.status === 'closed' : false));
    const symOpts = React.useMemo(() => symbolOptions(pf && pf.symbol), []);
    const [adjOpen, setAdjOpen] = useState(false);
    const [adjPct, setAdjPct] = useState('1');
    const fileRef = useRef(null);
    const set = (key, value) => setForm(f => ({ ...f, [key]: value }));
    const risk = riskFor(form.entry, form.sl, form.lots, form.symbol);
    const reward = rewardFor(form.entry, form.tp, form.lots, form.symbol);
    const baseBal = acctEquityAt(account, form.date || isoNow(), initial && initial.id); /* equity saat posisi dibuka (modal + P&L yang sudah tertutup) */
    const riskPct = risk ? risk / baseBal * 100 : 0;
    const dist = Number(form.entry) && Number(form.sl) ? Math.abs(Number(form.entry) - Number(form.sl)) : 0;
    const adjRisk = baseBal * (Number(adjPct) || 0) / 100;
    const adjLots = dist ? Math.max(0.01, Math.floor(adjRisk / (dist * contractSize(form.symbol)) * 100) / 100) : 0;
    if (window.ANA && window.ANA.useAna) window.ANA.useAna(); /* v5.16.11: kartu info ikut berubah saat analisa berganti */
    const anaI = !initial && window.ANA && window.ANA.info ? window.ANA.info(form.date, !!pf) : null; /* kartu info analisa: ok / bad / pd (menunggu upload) / none */
    const anaHm = t => { const d = new Date(t); return String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0'); };
    const zlab = z => (window.ANA.ZN[z] || [''])[0] + ' ' + ((window.ANA.ZN[z] || [, ''])[1] || '');
    /* v5.17.14: satu analisa berlaku untuk semua akun yang mencentang sesi itu */
    const scopeEl = anaI && anaI.scope ? h("p", { className: "sc" }, "Berlaku untuk " + (anaI.scope.used.length + anaI.scope.left.length) + " akun. " + (anaI.scope.used.length ? "Sudah dipakai: " + anaI.scope.used.join(', ') + ". " : "") + (anaI.scope.left.length ? "Belum: " + anaI.scope.left.join(', ') + "." : "")) : null;
    const anaCard = !anaI ? null : anaI.k === 'ok' ? h("div", { className: "an-wn ok", role: "status" }, h("b", null, h(Icon, { name: "Check", size: 18, strokeWidth: 3 }), "Analisa terakhir \u00b7 " + anaHm(anaI.c.t) + (anaI.c.test ? " \u00b7 MODE UJI" : "")), anaI.c.code ? h("span", { className: "cd" }, anaI.c.code) : null,
            h("p", null, "Semua jawaban sesuai aturan, area " + zlab(anaI.c.zone) + ". Kode terisi otomatis di form."), scopeEl, anaI.pend && h("span", { className: "pdl" }, "Menunggu upload screenshot MT5"))
        : anaI.k === 'bad' ? h("div", { className: "an-wn", role: "alert" }, h("b", null, h(Icon, { name: "AlertCircle", size: 18 }), anaI.c.side ? "Market sedang sideways" : anaI.c.forb ? "Analisa: area terlarang" : "Analisa belum memenuhi aturan"),
            anaI.c.forb && anaI.c.code ? h("span", { className: "cd" }, anaI.c.code) : null,
            h("p", null, anaI.c.side ? "Analisa " + anaHm(anaI.c.t) + ": market sedang sideways, jadi pertanyaan 3 dan 4 dilewati. Tidak ada kode entry. Kalau disimpan, posisi ini tercatat Tidak sesuai analisa." : anaI.c.forb ? "Analisa " + anaHm(anaI.c.t) + " menunjukkan harga di " + zlab(anaI.c.zone) + ". Menurut SOP jangan entry. Kalau disimpan, posisi ini tercatat pelanggaran." : "Analisa " + anaHm(anaI.c.t) + ": butir ini belum terpenuhi. Kalau disimpan, posisi ini tercatat Tidak sesuai analisa."), anaI.c.no.length ? h("ul", { className: "nl" }, anaI.c.no.map((x, i) => h("li", { key: i }, x))) : null, scopeEl, anaI.pend && h("span", { className: "pdl" }, "Menunggu upload screenshot MT5"))
        : anaI.k === 'pd' ? h("div", { className: "an-wn pd", role: "status" }, h("b", null, h(Icon, { name: "Clock", size: 18 }), "Analisa menunggu upload \u00b7 " + anaHm(anaI.c.t)), anaI.c.code ? h("span", { className: "cd" }, anaI.c.code) : null,
            h("p", null, "Status ini hilang setelah kamu upload screenshot MT5 dan posisinya disimpan."))
        : h("div", { className: "an-wn am", role: "alert" }, h("b", null, h(Icon, { name: "AlertCircle", size: 18 }), "Belum ada analisa sesi ini"),
            h("p", null, "Posisi tanpa analisa setelah alarm dicatat pelanggaran. Buat analisa dulu sebelum menyimpan."),
            h("button", { type: "button", className: "go", onClick: () => { onClose(); window.ANA.start(); } }, "Buat analisa"));
    const MAXSHOT = 3;
    /* v5.17.14: Tambah screenshot membaca data posisi seperti di My Journal, memotong bagian hasilnya, dan menawarkan mengganti isi form yang diisi manual */
    const [rd, setRd] = useState(null), [shotTk, setShotTk] = useState('');
    const cmp = (a, b) => String(a == null ? '' : a).trim() === String(b == null ? '' : b).trim();
    async function readShots(files) {
        files = [...files]; if (!files.length) return;
        if (typeof ocrImageFiles !== 'function' || typeof parseMt5Text !== 'function') { addShots(files); return; }
        setRd({ busy: true, p: 0, t: 'Menyiapkan\u2026' });
        try {
            const texts = await ocrImageFiles(files, (p, t) => setRd({ busy: true, p, t }));
            const rows = []; texts.forEach((tx, ti) => parseMt5Text(tx).rows.forEach((r, ri) => { r.shot = ((texts.crops || [])[ti] || [])[ri] || ''; rows.push(r); }));
            rows.sort((x, y) => String(y.closeTime).localeCompare(String(x.closeTime)));
            const row = rows.find(r => r.detailed) || null, ch = (texts.charts || []).filter(Boolean)[0] || null;
            const got = row ? buildPrefill(row, mt5GetTz()) : ch ? buildChartPrefill(ch) : null;
            const urls = got && got.shot ? [got.shot] : (await Promise.all(files.map(fileToDataUrl))).filter(Boolean);
            setForm(f => ({ ...f, screenshots: [...f.screenshots, ...urls].slice(0, MAXSHOT) }));
            setRd(got ? { got } : { none: true });
        } catch (e) { addShots(files); setRd({ none: true }); }
    }
    const shotDiff = got => {
        const MN = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'], fd = d => d ? (+d.slice(8, 10)) + ' ' + MN[+d.slice(5, 7) - 1] + ' ' + d.slice(11, 16) : '\u2014', fm = v => v == null || v === '' ? '\u2014' : (Number(v) >= 0 ? '+' : '-') + money(Math.abs(Number(v)), undefined, true), L = [];
        const add = (k, a, b, show) => { if (b != null && b !== '' && !cmp(a, b)) L.push([k, show ? show(a) : (a === '' || a == null ? '\u2014' : String(a)), show ? show(b) : String(b)]); };
        add('Arah', form.side, got.side); add('Entry', form.entry, got.entry); add('Lots', form.lots, got.lots); add('Stop loss', form.sl, got.sl); add('Take profit', form.tp, got.tp);
        if (got.exit != null && !got.chart) { add('Exit', form.exit, got.exit); add('Net', form.brokerPnl, got.net, fm); }
        if (!got.chart) { add('Buka', form.date, got.date, fd); add('Tutup', form.closeDate, got.closeDate, fd); }
        return L;
    };
    function applyRead() {
        const g = rd && rd.got; if (!g) return;
        setRd({ undo: { form, closed }, n: shotDiff(g).length });
        setForm(f => ({ ...f, symbol: g.symbol || f.symbol, side: g.side || f.side, entry: str(g.entry), lots: String(g.lots), sl: str(g.sl), tp: str(g.tp), ...(g.chart ? {} : { date: g.date || f.date, closeDate: g.closeDate || '', exit: str(g.exit), fees: String(g.fees || 0), exitMethod: g.exitMethod || '', brokerPnl: g.net != null ? String(g.net) : '' }) }));
        if (!g.chart) setClosed(g.exit != null); if (g.ticket) setShotTk(g.ticket);
    }
    function undoRead() { const u = rd && rd.undo; if (!u) return; setForm(u.form); setClosed(u.closed); setShotTk(''); setRd(null); }
    const rdCard = !rd ? null : rd.busy ? h("div", { className: "at-rd", role: "status" }, h("b", null, "Membaca screenshot\u2026 " + Math.round((rd.p || 0) * 100) + "%"), h("small", null, rd.t || ''))
        : rd.none ? h("div", { className: "at-rd", role: "status" }, h("b", null, "Data posisi tidak terbaca"), h("small", null, "Screenshot tetap dilampirkan. Isi manual saja."))
        : rd.undo ? h("div", { className: "at-rd ok", role: "status" }, h("b", null, h(Icon, { name: "Check", size: 16, strokeWidth: 3 }), "Isi form diganti dari screenshot \u00b7 " + rd.n + " kolom"), h("button", { type: "button", className: "lk", onClick: undoRead }, "Batalkan"))
        : (() => { const g = rd.got, L = shotDiff(g); return h("div", { className: "at-rd" },
            h("b", null, "Terbaca dari screenshot"),
            h("small", null, [g.symbol, g.side, g.lots + " lot", g.ticket ? "#" + g.ticket : ''].filter(Boolean).join(' \u00b7 ')),
            L.length ? h("div", { className: "df" }, h("div", { className: "dh" }, h("span", null, "Kolom"), h("span", null, "Isi form"), h("span", null, "Screenshot")), L.map(r => h("div", { key: r[0] }, h("span", null, r[0]), h("em", null, r[1]), h("strong", null, r[2])))) : h("small", null, "Sama dengan isi form sekarang."),
            h("div", { className: "bt" }, h("button", { type: "button", className: "secondary-btn", onClick: () => setRd(null) }, "Abaikan"), L.length ? h("button", { type: "button", className: "primary-btn", onClick: applyRead }, "Ganti isi form") : null)); })();
    async function addShots(files) { const urls = await Promise.all([...files].map(fileToDataUrl)); setForm(f => ({ ...f, screenshots: [...f.screenshots, ...urls.filter(Boolean)].slice(0, MAXSHOT) })); }
    function handlePaste(e) { const items = [...((e.clipboardData && e.clipboardData.items) || [])].filter(x => x.type.startsWith('image/')); if (items.length) { e.preventDefault(); addShots(items.map(x => x.getAsFile()).filter(Boolean)); } }
    const dupTicket = !!(pf && pf.ticket && (account.trades || []).some(t => t.mt5Ticket === pf.ticket));
    function changeTz(v) { mt5SetTz(v); setTzMode(v); setForm(f => ({ ...f, date: mt5ToWib(pf.rawOpen, v), closeDate: mt5ToWib(pf.rawClose, v) })); }
    function pickMethod(m) { const px = m === 'TP' ? form.tp : m === 'SL' ? form.sl : m === 'BE' ? form.entry : form.exit; setForm(f => ({ ...f, exitMethod: m, exit: px !== '' && px != null ? String(px) : f.exit, rvT: !f.rv && (m === 'TP' || m === 'SL') ? (m === 'TP' ? 'tp' : 'sl') : f.rvT })); }
    function pickRvType(t) { setForm(f => { const same = window.RVC.typeOf(f.rv) === t; return { ...f, rvT: t, rv: same ? f.rv : '', rvs: same ? f.rvs : [] }; }); }
    const rvMissing = closed && !(initial && initial.status === 'closed') && !window.RVC.complete(form); /* v5.17.14: posisi open yang diubah jadi closed (mis. dari hasil screenshot) juga wajib kode review */ /* tutup posisi baru wajib pilih kode review; trade lama boleh diedit tanpa dipaksa */
    const preview = closed && form.exit !== '' && Number(form.entry) ? (form.brokerPnl !== '' && !isNaN(Number(form.brokerPnl)) ? Number(form.brokerPnl) : pnlFor({ ...form, entry: Number(form.entry), lots: Number(form.lots) || 0, fees: Number(form.fees) || 0 }, form.exit)) : null;
    const zoneMissing = !initial && !window.ENC.get(form.en); /* trade baru wajib memilih kode entry; trade lama (tanpa kode) boleh diedit tanpa dipaksa */
    const blocked = zoneMissing || rvMissing;
    const eInfo = window.ENC.get(form.en), zOld = !eInfo && form.zone && window.METODE ? window.METODE.zoneOf(form.zone) : null;
    function submit(e) {
        e.preventDefault();
        if (blocked) return;
        const extra = pf ? { mt5Ticket: pf.ticket || undefined, source: 'screenshot' } : shotTk ? { mt5Ticket: shotTk, source: 'screenshot' } : {};
        const hasBroker = closed && form.brokerPnl !== '' && !isNaN(Number(form.brokerPnl));
        const data = { ...form, ...extra, exit: closed ? form.exit : '', closeDate: closed ? (form.closeDate || isoNow()) : '', exitMethod: closed ? (form.exitMethod || 'Manual') : '', review: form.review || '', rv: closed ? (form.rv || '') : '', rvs: closed && window.RVC.typeOf(form.rv) === 'sl' ? (form.rvs || []) : [], mt5Net: hasBroker ? Number(form.brokerPnl) : null };
        delete data.brokerPnl; delete data.rvT;
        if (!data.rv) delete data.rv;
        if (!data.rvs || !data.rvs.length) delete data.rvs;
        if (window.ENC.get(data.en)) data.zone = window.ENC.zoneOf(data.en); else delete data.en;
        if (!data.zone) delete data.zone;
        data.pnl = closed && data.exit !== '' ? (hasBroker ? Number(form.brokerPnl) : pnlFor(data, data.exit)) : 0;
        if (!initial && window.ANA) { const an = window.ANA.tag(data, !!pf); if (an !== undefined) data.an = an; } /* v5.16.9: cap analisa sebelum entry (objek = ada analisa, 0 = tanpa analisa) */
        onSave(data);
        if (!initial && window.ANA) window.ANA.saved(data, !!pf);
    }
    const cn = (pf && pf.notes) || [];
    const scanBox = pf && (pf.chart ? h("div", { className: "scan-result" },
        h("strong", null, "Hasil baca screenshot (Pro)"),
        h("small", null, "Grafik MT5 terbaca sebagai posisi open. Periksa tiap kolom sebelum disimpan."),
        h("small", { className: "warn" }, "Waktu buka tidak ada di gambar grafik, jadi diisi waktu sekarang. Sesuaikan di kolom Tanggal & waktu jika posisi dibuka lebih awal."),
        cn.includes('lots') && h("small", { className: "warn" }, "Ukuran lot tidak terbaca jelas, diisi 0.01. Periksa kolom Lots."),
        cn.includes('side') && h("small", { className: "warn" }, "Arah (Buy/Sell) tidak terbaca, dipilih Long. Periksa."),
        !pf.symbolKnown && h("small", { className: "warn" }, "Simbol tidak terbaca, dipilih XAUUSD. Silakan ganti jika salah."),
        cn.includes('nosl') && h("small", { className: "warn" }, "Garis SL tidak terbaca, kolom Stop loss dikosongkan."),
        cn.includes('notp') && h("small", { className: "warn" }, "Garis TP tidak terbaca, kolom Take profit dikosongkan.")) : h("div", { className: "scan-result" },
        h("strong", null, "Hasil baca screenshot (Pro)"),
        h("small", null, "Periksa tiap kolom sebelum disimpan — pembacaan teks bisa keliru."),
        pf.ticket && h("small", null, "Tiket MT5: #", pf.ticket),
        !pf.symbolKnown && h("small", { className: "warn" }, "Simbol \"", pf.symbolRaw, "\" tidak terbaca jelas, dipilih XAUUSD. Silakan ganti jika salah."),
        pf.symbolKnown && pf.symbolRaw && String(pf.symbolRaw).toUpperCase() !== pf.symbol && h("small", null, "Simbol broker \"", pf.symbolRaw, "\" dibaca sebagai ", pf.symbol, ". Ganti jika salah."),
        !pf.hasOpen && h("small", { className: "warn" }, "Waktu buka tidak terbaca (baris detail posisi tidak ikut di screenshot). Tanggal di bawah memakai waktu tutup — sesuaikan. SL/TP juga perlu diisi manual."),
        dupTicket && h("small", { className: "warn" }, "Peringatan: tiket ini sudah pernah dicatat di akun ini."),
        h("label", null, "Zona waktu server MT5",
            h("select", { value: tzMode, onChange: e => changeTz(e.target.value) }, MT5_TZ_OPTIONS.map(o => h("option", { key: o.v, value: o.v }, o.l)))),
        h("small", null, "Waktu ditampilkan dalam WIB (UTC+7).")));
    const closeBox = closed && h("div", { className: "at-close" },
        h("label", null, "Harga exit", h("input", { inputMode: "decimal", value: form.exit, required: true, placeholder: "2735.80", onChange: e => set('exit', e.target.value) })),
        h("div", { className: "at-lbl" }, "Cara keluar"),
        h("div", { className: "at-chips", role: "group", "aria-label": "Cara keluar" }, ['TP', 'SL', 'BE', 'Manual'].map(m => h("button", { type: "button", key: m, className: (form.exitMethod === m ? 'on ' : '') + 'm-' + m.toLowerCase(), "aria-pressed": form.exitMethod === m, onClick: () => pickMethod(m) }, m))),
        h("label", null, "Waktu close (WIB)", h(DateField, { withTime: true, value: form.closeDate || isoNow(), onChange: v => set('closeDate', v) })),
        h("label", null, h("span", null, "P&L dari broker ", h("em", { className: "optional" }, "(opsional)")), h("input", { inputMode: "decimal", value: form.brokerPnl, placeholder: "Kosong = dihitung otomatis", onChange: e => set('brokerPnl', e.target.value) })),
        h(ReviewBlock, { type: form.rvT, value: form.rv, values: form.rvs, entry: form.en, required: !initial, error: false, onType: pickRvType, onCode: v => setForm(f => ({ ...f, rv: v, rvs: [] })), onReasons: l => setForm(f => ({ ...f, rvs: l, rv: l[0] || '' })) }),
        initial && !window.RVC.get(initial.rv) && form.review && h("div", { className: "zs-old" }, h("small", null, "Catatan review lama"), h("p", null, form.review)),
        preview != null && h("div", { className: "close-preview" }, h("span", null, "Net P&L"), h("strong", { className: preview >= 0 ? 'positive' : 'negative' }, preview >= 0 ? '+' : '', money(preview))));
    /* v5.15.2: peringatan Riven (satu posisi saja) sebelum posisi disimpan. Hanya peringatan, tidak memblokir. */
    const allSorted = React.useMemo(() => window.DNA.sortedAll(account.trades), [account.trades]);
    const rvw = !initial && String(form.date || '').length > 10 ? window.DNA.rivenAt(allSorted, +new Date(form.date)) : null;
    const hm = d => String(d || '').slice(11, 16);
    const rvwText = !rvw ? '' : rvw.k === 'dobel' ? 'Posisi ' + (rvw.a.symbol || '') + ' sejak ' + hm(rvw.a.date) + ' belum tertutup pada waktu entry ini. Tutup dulu sebelum entry lagi.' + (rvw.off ? ' Entry juga di luar jam jadwal.' : '')
        : rvw.k === 'jam' ? 'Posisi ' + (rvw.a.symbol || '') + ' ditutup rugi ' + rvw.gap + ' menit sebelum waktu entry ini dan entry ini di luar jam jadwal. Dihitung Riven · 1 jam.'
        : 'Posisi ' + (rvw.a.symbol || '') + ' ditutup rugi pukul ' + hm(rvw.a.closeDate) + ' di sesi ' + rvw.ses + ' yang sama dan entry ini di luar jam jadwal. Dihitung Riven · sesi.';
    const formEl = h("form", { onSubmit: submit, onPaste: handlePaste, className: "add-trade" },
        rvw && h("div", { className: "rv-warn" + (rvw.k === 'dobel' ? '' : ' o'), role: "alert" },
            h("svg", { width: 20, height: 20, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 2, strokeLinecap: "round", strokeLinejoin: "round", "aria-hidden": "true" }, h("path", { d: "M10.3 3.9L1.8 18a2 2 0 001.7 3h17a2 2 0 001.7-3L13.7 3.9a2 2 0 00-3.4 0z" }), h("path", { d: "M12 9v4M12 17h.01" })),
            h("div", null, h("b", null, window.DNA.RIV[rvw.k]), h("span", null, rvwText))),
        scanBox,
        h("div", { className: "form-grid at-one" },
            h("label", null, "Symbol", h(TSelect, { title: "Symbol", value: form.symbol, options: symOpts, onChange: v => set('symbol', v) })),
            h("label", null, "Tanggal & waktu", h(DateField, { withTime: true, value: form.date, onChange: v => set('date', v) }))),
        h("label", { className: "zs-lab" }, h("span", null, "Alasan entry \u00B7 kode SOP", !initial && h("em", { className: "zs-req" }, "WAJIB")), h(EntrySelect, { value: form.en, error: zoneMissing, onChange: v => set('en', v) })),
        zoneMissing && h("div", { className: "zs-em", role: "alert" }, "Pilih kode entry sebelum menyimpan eksekusi"),
        eInfo && h("div", { className: "en-req" }, h("div", { className: "h" }, h("i", { style: { background: eInfo.col } }), "Syarat konfirmasi wajib"), h("p", null, eInfo.req), eInfo.alarm && h("div", { className: "tm" }, eInfo.alarm)),
        initial && !eInfo && zOld && h("div", { className: "zs-old" }, h("small", null, "Zona entry lama"), h("p", null, window.METODE.zoneText(form.zone))),
        initial && form.setup && h("div", { className: "zs-old" }, h("small", null, "Catatan setup lama"), h("p", null, form.setup)),
        h("div", { className: "direction" },
            h("button", { type: "button", className: form.side === 'Long' ? 'selected long' : '', "aria-pressed": form.side === 'Long', onClick: () => set('side', 'Long') }, "Long / Buy"),
            h("button", { type: "button", className: form.side === 'Short' ? 'selected short' : '', "aria-pressed": form.side === 'Short', onClick: () => set('side', 'Short') }, "Short / Sell")),
        h("div", { className: "form-grid" },
            h("label", null, "Entry level", h("input", { inputMode: "decimal", value: form.entry, onChange: e => set('entry', e.target.value), placeholder: "2728.40", required: true })),
            h("label", null, "Lots", h("input", { type: "number", step: "0.01", min: "0", value: form.lots, onChange: e => set('lots', e.target.value) })),
            h("label", null, "Stop loss", h("input", { inputMode: "decimal", value: form.sl, onChange: e => set('sl', e.target.value), placeholder: "2720.00" })),
            h("label", null, "Take profit", h("input", { inputMode: "decimal", value: form.tp, onChange: e => set('tp', e.target.value), placeholder: "2745.00" }))),
        h("div", { className: "calc-result" },
            h("div", null, h("span", null, "Risk " + curSym()), h("strong", { className: "negative" }, money(risk))),
            h("div", null, h("span", null, "Risk %"), h("strong", { className: "negative" }, riskPct.toFixed(2), "%")),
            h("div", null, h("span", null, "Reward"), h("strong", { className: "positive" }, money(reward))),
            h("div", null, h("span", null, "R:R"), h("strong", null, risk ? (reward / risk).toFixed(2) : '—'))),
        h("label", null, "Biaya (fees)", h("input", { type: "number", step: "0.01", value: form.fees, onChange: e => set('fees', e.target.value) })),
        h("div", { className: "at-seg", role: "group", "aria-label": "Status posisi" },
            h("button", { type: "button", className: closed ? '' : 'on', "aria-pressed": !closed, onClick: () => setClosed(false) }, "Terbuka"),
            h("button", { type: "button", className: closed ? 'on' : '', "aria-pressed": closed, onClick: () => setClosed(true) }, "Sudah ditutup")),
        closeBox,
        h("div", { className: "at-lbl" }, "Screenshot"),
        form.screenshots.length > 0 && h("div", { className: "at-shots" }, form.screenshots.map((src, i) => h("div", { key: i }, h("img", { src: src, alt: "Screenshot " + (i + 1) }), h("button", { type: "button", "aria-label": "Hapus screenshot " + (i + 1), onClick: () => setForm(f => ({ ...f, screenshots: f.screenshots.filter((_, j) => j !== i) })) }, h(X, { size: 13 }))))),
        h("input", { ref: fileRef, type: "file", accept: "image/*", multiple: true, hidden: true, onChange: e => { readShots(e.target.files || []); e.target.value = ''; } }),
        h("button", { type: "button", className: "at-add", disabled: form.screenshots.length >= MAXSHOT, onClick: () => fileRef.current && fileRef.current.click() }, h(Icon, { name: "Image", size: 18 }), form.screenshots.length >= MAXSHOT ? "Maksimal " + MAXSHOT + " screenshot" : "Tambah screenshot"),
        rdCard,
        adjOpen && h("div", { className: "at-adj" },
            h("label", null, "Risiko per eksekusi (%)", h("input", { type: "number", step: "0.1", min: "0", value: adjPct, onChange: e => setAdjPct(e.target.value) })),
            dist ? h(React.Fragment, null,
                h("div", { className: "at-adjr" }, h("div", null, h("span", null, "Risiko"), h("strong", { className: "negative" }, money(adjRisk))), h("div", null, h("span", null, "Lot disarankan"), h("strong", null, adjLots.toFixed(2)))),
                h("small", null, "Dari equity saat entry ", money(baseBal), " dan jarak SL ", dist.toFixed(5).replace(/\.?0+$/, ''), "."),
                h("button", { type: "button", className: "secondary-btn", onClick: () => { set('lots', adjLots.toFixed(2)); setAdjOpen(false); } }, "Pakai ", adjLots.toFixed(2), " lot")) : h("small", { className: "warn" }, "Isi Entry level dan Stop loss dulu untuk menghitung lot.")),
        h("div", { className: "fs-actions" },
            h("button", { type: "button", className: "secondary-btn", "aria-expanded": adjOpen, onClick: () => setAdjOpen(o => !o) }, h(Target, { size: 15 }), " Hitung lot"),
            h("button", { className: "primary-btn" + (blocked ? " zs-off" : ""), type: "submit", disabled: blocked }, h(Plus, { size: 17 }), saveLabel ? " " + saveLabel : closed ? " Simpan eksekusi" : " Simpan posisi")),
        blocked && h("div", { className: "zs-hint" }, zoneMissing && rvMissing ? "Tombol aktif setelah kode entry dan kode review dipilih" : rvMissing ? "Tombol aktif setelah jenis dan kode review dipilih" : "Tombol aktif setelah kode entry dipilih"));
    return h("div", { className: "modal-backdrop fs" },
        h("div", { className: "modal wide-modal fs" },
            h("div", { className: "modal-head" },
                h("div", null,
                    h("p", { className: "eyebrow" }, initial ? 'Edit eksekusi' : step ? step : pf ? 'Eksekusi baru · dari screenshot' : 'Eksekusi baru · input manual'),
                    h("h2", null, initial ? 'Ubah eksekusi' : 'Tambah eksekusi')),
                h("button", { className: "icon-btn", type: "button", "aria-label": "Tutup", onClick: onClose }, h(X, { size: 19 }))),
            anaCard,
            formEl));
}
function AddTradeModal(props) { return React.createElement(AddTradeForm, props); }
function CloseTradeModal({ trade, onClose, onSave }) { var _a; const [form, setForm] = useState({ tradeId: trade.id, exit: (trade.tp !== null && trade.tp !== undefined && trade.tp !== '') ? trade.tp : ((_a = trade.exit) !== null && _a !== void 0 ? _a : trade.entry), closeDate: isoNow(), exitMethod: (trade.tp !== null && trade.tp !== undefined && trade.tp !== '') ? 'TP' : 'Manual', fees: '0', review: '', rv: '', rvs: [], rvT: (trade.tp !== null && trade.tp !== undefined && trade.tp !== '') ? 'tp' : '' }); const set = (k, v) => setForm({ ...form, [k]: v }); function method(m) { const exit = m === 'TP' ? trade.tp : m === 'SL' ? trade.sl : m === 'BE' ? trade.entry : form.exit; setForm({ ...form, exit: exit !== null && exit !== void 0 ? exit : '', exitMethod: m, rvT: !form.rv && (m === 'TP' || m === 'SL') ? (m === 'TP' ? 'tp' : 'sl') : form.rvT }); }
    const pickRvType = t => setForm(f => { const same = window.RVC.typeOf(f.rv) === t; return { ...f, rvT: t, rv: same ? f.rv : '', rvs: same ? f.rvs : [] }; }); const rvMissing = !window.RVC.complete(form);  return React.createElement("div", { className: "modal-backdrop fs" },
    React.createElement("div", { className: "modal compact-modal fs" },
        React.createElement("div", { className: "modal-head" },
            React.createElement("div", null,
                React.createElement("p", { className: "eyebrow" },
                    "CLOSE POSITION / ",
                    trade.symbol),
                React.createElement("h2", null, "Close eksekusi")),
            React.createElement("button", { className: "icon-btn", onClick: onClose },
                React.createElement(X, { size: 19 }))),
        React.createElement("div", { className: "close-methods" },
            React.createElement("button", { className: form.exitMethod === 'TP' ? 'selected tp' : '', onClick: () => method('TP') }, "TP"),
            React.createElement("button", { className: form.exitMethod === 'SL' ? 'selected sl' : '', onClick: () => method('SL') }, "SL"),
            React.createElement("button", { className: form.exitMethod === 'BE' ? 'selected be' : '', onClick: () => method('BE') }, "BE"),
            React.createElement("button", { className: form.exitMethod === 'Manual' ? 'selected manual' : '', onClick: () => method('Manual') }, "Manual")),
        React.createElement("label", null,
            "Harga close",
            React.createElement("input", { inputMode: "decimal", value: form.exit, onChange: e => set('exit', e.target.value) })),
        React.createElement("label", null,
            "Tanggal close",
            React.createElement(DateField, { withTime: true, value: form.closeDate, onChange: v => set('closeDate', v) })),
        React.createElement("label", null,
            "Fees / commission",
            React.createElement("input", { type: "number", step: "0.01", value: form.fees, onChange: e => set('fees', e.target.value) })),
        React.createElement(ReviewBlock, { type: form.rvT, value: form.rv, values: form.rvs, entry: trade.en, required: true, error: false, onType: pickRvType, onCode: v => setForm(f => ({ ...f, rv: v, rvs: [] })), onReasons: l => setForm(f => ({ ...f, rvs: l, rv: l[0] || '' })) }),
        React.createElement("div", { className: "close-preview" },
            React.createElement("span", null, "Net P&L preview"),
            React.createElement("strong", { className: pnlFor({ ...trade, fees: Number(form.fees) }, Number(form.exit)) >= 0 ? 'positive' : 'negative' },
                pnlFor({ ...trade, fees: Number(form.fees) }, Number(form.exit)) >= 0 ? '+' : '',
                money(pnlFor({ ...trade, fees: Number(form.fees) }, Number(form.exit))))),
        React.createElement("div", { className: "fs-actions" },
            React.createElement("button", { type: "button", className: "secondary-btn", onClick: onClose }, "Batal"),
            React.createElement("button", { className: "primary-btn" + (rvMissing ? " zs-off" : ""), disabled: rvMissing, onClick: () => { if (!rvMissing) onSave(form); } },
                React.createElement(CheckIcon, null),
                " Save close & review")),
        rvMissing && React.createElement("div", { className: "zs-hint" }, "Tombol aktif setelah jenis dan kode review dipilih"))); }
function CheckIcon() { return React.createElement("span", { className: "check-icon" }, "\u2713"); }
function AdjustRiskModal({ calc, suggestedLots, onClose, onApply }) { const [riskPct, setRiskPct] = useState(calc.riskPct || '1'); const riskAmount = Number(calc.balance || 0) * Number(riskPct || 0) / 100; const lots = Number(calc.entry) && Number(calc.sl) ? riskAmount / (Math.abs(Number(calc.entry) - Number(calc.sl)) * contractSize(calc.symbol)) : suggestedLots; return React.createElement("div", { className: "modal-backdrop" },
    React.createElement("div", { className: "modal compact-modal" },
        React.createElement("div", { className: "modal-head" },
            React.createElement("div", null,
                React.createElement("p", { className: "eyebrow" }, "RISK MANAGEMENT"),
                React.createElement("h2", null, "Adjust risk")),
            React.createElement("button", { className: "icon-btn", onClick: onClose },
                React.createElement(X, { size: 19 }))),
        React.createElement("p", { className: "muted" },
            "Posisi disesuaikan berdasarkan balance ",
            money(calc.balance),
            " dan jarak SL."),
        React.createElement("label", null,
            "Risk percentage",
            React.createElement("input", { type: "number", step: "0.1", value: riskPct, onChange: e => setRiskPct(e.target.value) })),
        React.createElement("div", { className: "calc-result" },
            React.createElement("div", null,
                React.createElement("span", null, "Risk amount"),
                React.createElement("strong", { className: "negative" }, money(riskAmount))),
            React.createElement("div", null,
                React.createElement("span", null, "Suggested lots"),
                React.createElement("strong", null, lots ? lots.toFixed(2) : '—')),
            React.createElement("div", null,
                React.createElement("span", null, "Contract"),
                React.createElement("strong", null, contractSize0(calc.symbol).toLocaleString()))),
        React.createElement("button", { className: "primary-btn", onClick: () => onApply(lots ? lots.toFixed(2) : calc.lots) }, "Apply lot size"))); }
