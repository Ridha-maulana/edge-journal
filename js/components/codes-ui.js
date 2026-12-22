/* Halaman Tools > Kode & Alasan (v5.15.0): tambah, ubah, sembunyikan kode Entry, TP, SL dan ERR langsung dari aplikasi.
   Data disimpan oleh window.CODES (ikut sinkron ke akun online). Halaman Metode Satu Warna membaca daftar yang sama. */
"use strict";
const CD_DNA = {
    Z: ['Zona terlarang', 'Dihitung sebagai entry di zona terlarang (dimensi Ketahanan Zona, bobot 1.0).'],
    C: ['Warna bodi', 'Dihitung sebagai warna bodi tidak searah (dimensi Disiplin, bobot 0.6).'],
    M: ['Target mepet', 'Dihitung sebagai jarak target mepet (dimensi Risiko, bobot 0.6).'],
    O: ['Overtrade', 'Dihitung sebagai overtrade (dimensi Risiko, bobot 1.0).'],
    V: ['Aturan', 'Dihitung sebagai pelanggaran aturan (dimensi Disiplin, bobot 0.6).']
};
/* jenis pelanggaran Rapor DNA untuk kode yang sedang diedit: kode bawaan yang masih di kelompok aslinya ikut aturan aslinya, selain itu ikut kelompok */
function cdPreviewDna(type, item, gid) {
    if (type === 'en') { const z = window.ENC.ZONES.find(x => x.id === gid); return z && z.tone === 'r' ? 'Z' : ''; }
    const G = window.RVC.GDEF[type], g = G.find(x => x[0] === gid);
    if (item && !item.custom) { const b = window.RVC.BASE[type].find(x => x.id === item.id); if (b && b.gid === gid) return b.dna; }
    return g ? g[3] : '';
}
function CodeSheet({ type, item, gid0, onClose }) {
    const h = React.createElement, C = window.CODES, isNew = !item, custom = isNew || !!item.custom;
    const hasName = type !== 'en', hasEval = type === 'sl', hasH = (type === 'en' || type === 'tp') && custom;
    const groups = type === 'en' ? window.ENC.ZONES.map(z => ({ id: z.id, name: z.name + ' · ' + z.range, col: '#9aa4ad' })) : window.RVC.manage(type).map(g => ({ id: g.id, name: g.name, col: g.col }));
    const canGrp = custom || type === 'sl' || type === 'er';
    const [code, setCode] = useState(isNew ? C.PREFIX[type] : item.code);
    const [name, setName] = useState(isNew ? '' : (item.name || ''));
    const [desc, setDesc] = useState(isNew ? '' : (type === 'en' ? item.req : item.desc) || '');
    const [ev, setEv] = useState(isNew ? '' : item.eval || '');
    const [gid, setGid] = useState(isNew ? (gid0 || groups[0].id) : (type === 'en' ? item.zone : item.gid));
    const [hr, setHr] = useState(isNew ? (type === 'tp' ? 0 : 1) : (item.h | 0));
    const [touched, setTouched] = useState(false);
    const self = isNew ? '' : item.code;
    const err = C.checkCode(type, code, self);
    const bad = !!err || (hasName && !name.trim());
    const dna = cdPreviewDna(type, item, gid);
    const fix = v => window.RVC.cleanCode(v);
    const save = () => {
        setTouched(true); if (bad) return;
        if (isNew) C.add(type, { code: fix(code), name: name.trim(), desc: desc.trim(), eval: ev.trim(), gid: gid, h: hr });
        else {
            const p = { code: fix(code), desc: desc.trim() };
            if (hasName) p.name = name.trim(); if (hasEval) p.eval = ev.trim(); if (canGrp) p.gid = gid; if (hasH) p.h = hr;
            C.update(item, p);
        }
        onClose();
    };
    const toggleHide = () => { C.update(item, { hidden: !item.hidden }); onClose(); };
    const chip = (on, onClick, label, col, k) => h("button", { type: "button", key: k, className: "cd-chip" + (on ? " on" : ""), "aria-pressed": on, onClick: onClick }, col ? h("i", { style: { background: col } }) : null, label);
    const body = h(React.Fragment, null,
        h("label", { className: "cd-fl first" }, "Kode"),
        h("input", { className: "cd-in mono" + (touched && err ? " bad" : ""), value: code, autoCapitalize: "characters", autoCorrect: "off", spellCheck: false, maxLength: 32, "aria-label": "Kode", "aria-invalid": !!(touched && err),
            onChange: e => setCode(fix(e.target.value)) }),
        touched && err ? h("p", { className: "cd-hint err", role: "alert" }, err)
            : h("p", { className: "cd-hint" }, isNew ? "Tulis kode sendiri, diawali " + C.PREFIX[type] + " dan tanpa spasi. Tidak boleh sama dengan kode lain."
                : "Kode boleh diganti. Posisi lama yang memakai kode ini tetap terbaca dan ikut memakai kode barunya."),
        h("label", { className: "cd-fl" }, type === 'en' ? "Zona" : "Kelompok"),
        canGrp ? h("div", { className: "cd-chips", role: "group", "aria-label": "Kelompok" }, groups.map(g => chip(gid === g.id, () => setGid(g.id), g.name, g.col, g.id)))
            : h("p", { className: "cd-static" }, (groups.find(g => g.id === gid) || {}).name),
        hasH && h(React.Fragment, null, h("label", { className: "cd-fl" }, "Jam"),
            h("div", { className: "cd-chips", role: "group", "aria-label": "Jam" }, (type === 'tp' ? [[0, 'Tidak ditentukan'], [1, 'Jam 1'], [2, '+1 Jam'], [3, '+2 Jam'], [4, '+3 Jam']] : [[1, 'Jam 1 (alarm utama)'], [2, '+1 Jam (opsi)'], [3, '+2 Jam (opsi ke-3)'], [4, '+3 Jam (opsi ke-4)']]).map(x => chip(hr === x[0], () => setHr(x[0]), x[1], null, 'h' + x[0])))),
        hasName && h(React.Fragment, null, h("label", { className: "cd-fl" }, type === 'sl' ? "Nama alasan" : "Nama"),
            h("input", { className: "cd-in" + (touched && !name.trim() ? " bad" : ""), value: name, maxLength: 80, "aria-label": "Nama", placeholder: type === 'sl' ? "Contoh: Entry saat spread melebar" : "Nama kode", onChange: e => setName(e.target.value) })),
        h("label", { className: "cd-fl" }, type === 'en' ? "Syarat konfirmasi" : "Deskripsi"),
        h("textarea", { className: "cd-in", rows: 3, value: desc, maxLength: 600, "aria-label": "Deskripsi", placeholder: "Apa yang terjadi", onChange: e => setDesc(e.target.value) }),
        hasEval && h(React.Fragment, null, h("label", { className: "cd-fl" }, "Evaluasi (pelajaran)"),
            h("textarea", { className: "cd-in", rows: 3, value: ev, maxLength: 600, "aria-label": "Evaluasi", placeholder: "Apa yang diubah lain kali", onChange: e => setEv(e.target.value) })),
        h("label", { className: "cd-fl" }, "Pengaruh ke Rapor DNA"),
        h("div", { className: "cd-dna " + (dna ? "yes" : "no") }, h("b", null, dna ? "Ikut Rapor DNA · otomatis" : "Tidak ikut Rapor DNA"),
            h("span", null, dna ? CD_DNA[dna][1] : (type === 'en' ? "Zona ini bukan zona terlarang, skor DNA tidak berubah." : "Kelompok ini dicatat sebagai pelajaran saja. Skor DNA tidak berubah."))),
        !isNew && h("p", { className: "cd-hint" }, "Menyembunyikan hanya menghapus kode dari pilihan. Posisi lama yang memakainya tetap terbaca di jurnal, Performa, dan DNA."));
    const bar = h(React.Fragment, null,
        h("button", { type: "button", className: "cd-save", onClick: save, disabled: touched && bad }, isNew ? "Simpan kode" : "Simpan"),
        !isNew && h("button", { type: "button", className: "cd-hide", onClick: toggleHide }, item.hidden ? "Tampilkan kembali di pilihan" : "Sembunyikan kode ini"));
    const ttl = (isNew ? "Tambah kode " : "Ubah kode ") + C.TYPE_NAME[type];
    return h(PickSheet, { title: ttl, sub: isNew ? "Kode Anda tulis sendiri" : self, body: body, bar: bar, full: true, onClose: onClose });
}
const CD_TABS = [['en', 'Entry', 'kode'], ['tp', 'TP', 'kode'], ['sl', 'SL', 'alasan'], ['er', 'ERR', 'kode']];
function CodesPage({ onBack, tab: tab0 }) {
    const h = React.createElement, C = window.CODES, v = C.useCodes();
    const [tab, setTab] = useState(tab0 || 'sl'), [sheet, setSheet] = useState(null), [ask, setAsk] = useState(false);
    const groups = useMemo(() => C.manage(tab), [tab, v]);
    const cnt = useMemo(() => C.counts(tab), [tab, v]);
    const nums = useMemo(() => { const o = {}; CD_TABS.forEach(t => { o[t[0]] = C.manage(t[0]).reduce((n, g) => n + g.items.filter(i => !i.hidden).length, 0); }); return o; }, [v]);
    const t0 = C.state().t, when = t0 ? new Date(t0).toLocaleString('id-ID', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' }).replace(/\./g, ':') : '';
    useEffect(() => { setAsk(false); }, [tab]);
    const row = it => {
        const n = cnt[it.code] || 0, used = n ? 'dipakai ' + n + '×' : 'belum dipakai';
        const title = tab === 'sl' ? it.name : it.code;
        let sub = tab === 'sl' ? it.code : tab === 'en' ? it.sub : it.name;
        sub += ' · ' + (it.hidden ? 'disembunyikan' : (it.custom ? 'buatan Anda · ' : '') + used);
        const col = tab === 'en' ? it.col : it.col;
        return h("button", { type: "button", key: it.id, className: "cd-r" + (it.hidden ? " off" : ""), onClick: () => setSheet({ item: it }) },
            h("i", { className: "dt", style: { background: col } }),
            h("span", { className: "t" }, h("b", null, title), h("small", null, sub)),
            it.dna ? h("span", { className: "cd-bd" }, "DNA · " + CD_DNA[it.dna][0]) : null,
            h(ChevronRight, { size: 16 }));
    };
    return h("section", null,
        h(SubHead, { title: "Kode & Alasan", tool: true, onBack: onBack }),
        h("div", { className: "acc-panel sp-panel cd-pn" },
            h("div", { className: "cd-sync" }, h("i", null), "Tersimpan otomatis dan ikut sinkron saat login online", h("span", null, when ? "diubah " + when : "bawaan")),
            h("div", { className: "cd-tabs", role: "tablist" }, CD_TABS.map(t => h("button", { type: "button", key: t[0], role: "tab", "aria-selected": tab === t[0], className: tab === t[0] ? "on" : "", onClick: () => setTab(t[0]) }, t[1], h("small", null, nums[t[0]] + " " + t[2])))),
            groups.map(g => h(React.Fragment, { key: g.id },
                h("div", { className: "cd-g" }, h("i", { style: { background: g.col } }), h("span", { className: "gn" }, g.name), g.note ? h("small", null, g.note) : null,
                    h("button", { type: "button", className: "cd-add", "aria-label": "Tambah kode di " + g.name, onClick: () => setSheet({ gid: g.id }) }, "+")),
                g.items.length ? g.items.map(row) : h("p", { className: "cd-empty" }, "Belum ada kode di sini"))),
            h("p", { className: "cd-foot" }, "Kode yang disembunyikan hanya hilang dari pilihan. Posisi lama yang memakainya tetap terbaca di jurnal dan Performa."),
            ask ? h("div", { className: "cd-ask", role: "alertdialog" }, h("p", null, "Semua ubahan kode " + C.TYPE_NAME[tab] + " kembali ke bawaan. Kode buatan Anda disembunyikan, tidak dihapus. Lanjutkan?"),
                h("div", null, h("button", { type: "button", onClick: () => setAsk(false) }, "Batal"), h("button", { type: "button", className: "go", onClick: () => { C.reset(tab); setAsk(false); } }, "Kembalikan")))
                : h("button", { type: "button", className: "cd-reset", onClick: () => setAsk(true) }, "Kembalikan ke bawaan")),
        sheet && h(CodeSheet, { key: sheet.item ? sheet.item.id : 'new' + sheet.gid, type: tab, item: sheet.item || null, gid0: sheet.gid, onClose: () => setSheet(null) }));
}
window.CodesPage = CodesPage;
