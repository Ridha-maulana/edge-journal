/* Alarm (v5.17.2): penyimpanan lokal, jadwal, alarm susulan, nada dering, bunyi di dalam aplikasi, dan alarm native di APK.
   - Data hanya di HP ini (localStorage "ej-alarms-v1"), tidak ikut sinkron online.
   - Aplikasi terbuka (web/PWA): jam dicek tiap detik, layar alarm + nada + getar.
   - APK 1.4.0+ (plugin EjAlarm): jadwal dikirim ke AlarmManager Android, jadi alarm berbunyi walau aplikasi tertutup atau HP terkunci,
     dengan banner Tunda/Matikan, pemberitahuan "Alarm yang akan datang", dan layar alarm di atas layar kunci.
   - APK 1.3.0 (plugin LocalNotifications): jalur lama, hanya notifikasi biasa. */
"use strict";
(function () {
    const KEY = 'ej-alarms-v1', CH = 'ej-alarm-v1', BASE_ID = 1000000, LATE = 90000, MAXRING = 300000, HORIZON = 21 * 86400000, MAXITEMS = 300;
    const DN = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];
    const DS = ['Min', 'Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab'];
    const ORDER = [1, 2, 3, 4, 5, 6, 0];
    /* Nada dering. Daftar ini harus sama dengan TONES di android-app/patch-theme.js (file WAV untuk APK dibuat dari sana). */
    const TONES = {
        klasik: { name: 'Alarm klasik', period: 1.5, w: 'sq', ev: [[0, 880, 0.17], [0.25, 1046.5, 0.17], [0.5, 880, 0.17], [0.75, 1046.5, 0.17]] },
        bip: { name: 'Bip cepat', period: 1.2, w: 'sq', ev: [[0, 1318.5, 0.08], [0.14, 1318.5, 0.08], [0.28, 1318.5, 0.08], [0.42, 1318.5, 0.08]] },
        lonceng: { name: 'Lonceng', period: 3, w: 'bell', ev: [[0, 660, 1.4], [1, 880, 1.4], [2, 660, 1]] },
        digital: { name: 'Digital', period: 1.2, w: 'sq', ev: [[0, 784, 0.12], [0.15, 988, 0.12], [0.3, 1175, 0.12], [0.6, 784, 0.12], [0.75, 988, 0.12], [0.9, 1175, 0.12]] },
        pagi: { name: 'Pagi', period: 4, w: 'soft', ev: [[0, 523.3, 0.6], [0.5, 659.3, 0.6], [1, 784, 0.6], [1.5, 1046.5, 1.2]] }
    };
    const TONE_IDS = ['klasik', 'bip', 'lonceng', 'digital', 'pagi'];
    const pad = n => String(n).padStart(2, '0');
    const subs = [], ringSubs = [];
    let st = load(), ring = [], native = null, nativeReady = false, ej = null, ejReady = false, ejPending = false, tickTimer = null, syncChain = Promise.resolve();
    function load() {
        try {
            const s = JSON.parse(localStorage.getItem(KEY) || '{}');
            return { list: Array.isArray(s.list) ? s.list : [], cuts: (s.cuts && typeof s.cuts === 'object') ? s.cuts : {}, fired: (s.fired && typeof s.fired === 'object') ? s.fired : {}, snz: Array.isArray(s.snz) ? s.snz : [], seq: s.seq | 0 };
        }
        catch (e) { return { list: [], cuts: {}, fired: {}, snz: [], seq: 0 }; }
    }
    function persist(sync) {
        _sch = null;
        try { localStorage.setItem(KEY, JSON.stringify(st)); } catch (e) { }
        mirror();
        subs.slice().forEach(f => { try { f(); } catch (e) { } });
        if (sync !== false) syncNative();
    }
    /* Daftar alarm ikut disimpan di data jurnal (edge-journal-v3, field "alarms") sehingga ikut sinkron ke akun online.
       Yang ikut hanya definisi alarm; riwayat bunyi (fired) dan tunda tetap di HP ini. */
    const STORE = 'edge-journal-v3';
    function mirror() {
        try {
            const raw = localStorage.getItem(STORE); if (!raw) return;
            const o = JSON.parse(raw); if (!o || !Array.isArray(o.accounts)) return;
            const d = { v: 1, list: st.list, seq: st.seq };
            if (o.alarms ? JSON.stringify(o.alarms) === JSON.stringify(d) : !st.list.length) return;
            o.alarms = d; localStorage.setItem(STORE, JSON.stringify(o));
            if (typeof markLocalChanged === 'function') markLocalChanged();
        } catch (e) { }
    }
    /* Data baru datang dari akun online (atau login di HP baru): pakai daftar alarm dari sana */
    function reload() {
        try {
            const o = JSON.parse(localStorage.getItem(STORE) || 'null'), sa = o && o.alarms;
            if (!sa || !Array.isArray(sa.list)) { mirror(); return; }
            if (JSON.stringify(sa.list) === JSON.stringify(st.list)) return;
            _sch = null; st.list = sa.list; st.seq = Math.max(st.seq | 0, sa.seq | 0);
            try { localStorage.setItem(KEY, JSON.stringify(st)); } catch (e) { }
            subs.slice().forEach(f => { try { f(); } catch (e) { } });
            syncNative();
        } catch (e) { }
    }
    window.addEventListener('ej-state-applied', reload);
    const ymd = d => d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
    const hm = (h, m, s) => pad(h) + ':' + pad(m) + (s ? ':' + pad(s) : '');
    function toneName(id, a) { return id === 'sistem' ? 'Alarm bawaan HP' : id === 'hp' ? ((a && a.tt) || 'Nada pilihan dari HP') : (TONES[id] || TONES.klasik).name; }
    /* "1 hari 2 jam 5 menit"; detik ikut ditulis bila sec=true atau sisa waktu di bawah semenit */
    function fmtDur(ms, sec) {
        let tot = Math.max(1, Math.ceil(ms / 1000));
        const showSec = sec || tot < 60;
        if (!showSec) tot = Math.ceil(tot / 60) * 60;
        const d = Math.floor(tot / 86400), h = Math.floor((tot % 86400) / 3600), m = Math.floor((tot % 3600) / 60), s = tot % 60;
        const p = [];
        if (d) p.push(d + ' hari');
        if (h) p.push(h + ' jam');
        if (m) p.push(m + ' menit');
        if (showSec && s) p.push(s + ' detik');
        return p.join(' ') || '1 menit';
    }
    /* Waktu terdekat (ms) untuk jam:menit:detik tertentu, mulai dari sekarang */
    function nextAt(h, m, s, now) {
        now = now || Date.now();
        const d = new Date(now); d.setHours(h, m, s || 0, 0);
        if (d.getTime() <= now) d.setDate(d.getDate() + 1);
        return d.getTime();
    }
    function matchDay(a, d) {
        if (a.repeat === 'once') return ymd(d) === a.date;
        return (a.days || []).indexOf(d.getDay()) >= 0;
    }
    /* v5.18.5: libur pasar dunia (emas di MT5 tutup): alarm sesi yang berulang diam di tanggal itu, termasuk susulannya walau lewat tengah malam.
       Alarm "Sekali" dan alarm tanpa sesi tetap bunyi. */
    function holOf(a, d) { return window.LIBUR && a.repeat !== 'once' && sesIdx(a) >= 0 ? window.LIBUR.day(ymd(d)) : null; }
    /* libur terdekat (7 hari) yang membuat alarm ini diam, untuk tulisan di kartu alarm */
    function silenced(a) {
        const now = Date.now(), d = new Date(now), last = Math.max.apply(null, stepsOf(a).map(s => s.min)); d.setHours(0, 0, 0, 0);
        for (let i = 0; i < 7; i++, d.setDate(d.getDate() + 1)) {
            if (!matchDay(a, d) || baseOfDate(a, d) + last * 60000 < now) continue;
            const x = holOf(a, d); if (x) return { t: baseOfDate(a, d), name: x[0] };
        }
        return null;
    }
    function stepsOf(a) {
        return [{ min: 0, msg: '', s: 0 }].concat((a.follows || []).map((f, i) => ({ min: Math.max(1, +f.min || 1), msg: f.msg || '', s: i + 1 })));
    }
    const onceBase = a => new Date(a.date + 'T00:00:00').getTime() + ((a.h * 3600) + (a.m * 60) + (a.s || 0)) * 1000;
    const baseOfDate = (a, d) => new Date(d.getFullYear(), d.getMonth(), d.getDate(), a.h, a.m, a.s || 0, 0).getTime();
    /* Semua kejadian alarm (utama + susulan) pada rentang (from, to] */
    function occs(a, from, to) {
        const out = [], steps = stepsOf(a), maxMin = Math.max.apply(null, steps.map(s => s.min));
        const d = new Date(from - maxMin * 60000 - 86400000); d.setHours(0, 0, 0, 0);
        for (; d.getTime() <= to; d.setDate(d.getDate() + 1)) {
            if (!matchDay(a, d) || holOf(a, d)) continue;
            if (a.skip && a.skip === ymd(d)) continue; /* "matikan hari ini": kejadian pada tanggal ini dilewati */
            const base = baseOfDate(a, d), ct = (st.cuts && st.cuts[a.id]) || a.cut, cutMin = ct && ct.day === ymd(d) ? ct.min : -1;
            steps.forEach(s => {
                if (cutMin >= 0 && s.min > cutMin && (!ct.lt || s.min < ct.lt)) return; /* v5.16.9: sesi sudah diambil, sisa alarm susulan hari ini dilewati. v5.17.37: lt = batas (menit), alarm susulan mulai batas itu (Opsi kedua) tetap bunyi */
                const t = base + s.min * 60000;
                if (t > from && t <= to) out.push({ alarm: a, aid: a.id, t, step: s.s, msg: s.msg, key: a.id + '|' + base + '|' + s.s });
            });
        }
        return out.sort((x, y) => x.t - y.t);
    }
    const clock = (t, a) => { const d = new Date(t); return hm(d.getHours(), d.getMinutes(), a && a.s ? d.getSeconds() : 0); };
    function titleOf(a, step) { return step === 0 ? (a.label || 'Alarm') : (a.label ? a.label + ' (susulan)' : 'Alarm susulan'); }
    function bodyOf(a, step, msg) {
        if (step === 0) return a.label || 'Alarm';
        return msg || 'Alarm susulan';
    }
    /* lama bunyi (menit) kalau tidak dimatikan atau ditunda */
    const DURS = [1, 2, 3, 5, 10, 15, 20, 30], DUR_DEF = 5;
    const durOf = a => { const d = Math.round(+(a && a.dur)); return d >= 1 && d <= 60 ? d : DUR_DEF; };
    const durMs = d => (d >= 1 && d <= 60 ? d : DUR_DEF) * 60000;
    function ringOf(o) {
        const a = o.alarm;
        return { key: o.key, aid: a.id, step: o.step, t: o.t, vib: a.vibrate !== false, tone: toneOf(a).tone, tu: toneOf(a).tu, dur: durOf(a), title: titleOf(a, o.step), time: clock(o.t, a), sub: o.step === 0 ? 'Alarm' : 'Alarm susulan' + (a.label ? ' · ' + a.label + ' ' + hm(a.h, a.m, a.s) : ''), msg: o.step === 0 ? (a.label || '') : (o.msg || 'Alarm susulan') };
    }
    /* Alarm berikutnya di seluruh daftar (termasuk susulan dan tunda) */
    function next(now) {
        now = now || Date.now();
        let best = null;
        st.list.forEach(a => {
            if (!a.on) return;
            const o = occs(a, now, now + 8 * 86400000)[0];
            if (o && (!best || o.t < best.t)) best = o;
        });
        st.snz.forEach(z => { if (z.t > now && (!best || z.t < best.t)) best = { t: z.t, step: -1, msg: z.msg, label: z.label, alarm: null }; });
        return best;
    }
    function repeatLabel(a) {
        if (a.repeat === 'once') return 'Sekali';
        const ds = (a.days || []).slice().sort((x, y) => ORDER.indexOf(x) - ORDER.indexOf(y));
        if (ds.length === 7) return 'Harian';
        if (ds.length === 5 && [1, 2, 3, 4, 5].every(x => ds.indexOf(x) >= 0)) return 'Sen sampai Jum';
        if (ds.length === 2 && ds.indexOf(6) >= 0 && ds.indexOf(0) >= 0) return 'Sabtu dan Minggu';
        return ds.length ? ds.map(x => DS[x]).join(', ') : 'Sekali';
    }
    /* ===== Bunyi dan getar di dalam aplikasi ===== */
    let actx = null, beepTimer = null, vibTimer = null, stopAudioTimer = null, previewTimer = null;
    function ctx() { if (!actx) { const C = window.AudioContext || window.webkitAudioContext; if (C) { try { actx = new C(); } catch (e) { } } } return actx; }
    function unlock() { const c = ctx(); if (c && c.state === 'suspended') { try { c.resume(); } catch (e) { } } }
    ['pointerdown', 'touchstart', 'keydown', 'click'].forEach(ev => document.addEventListener(ev, unlock, { passive: true }));
    /* Satu putaran nada (sama dengan file WAV di APK, hanya didekati dengan osilator) */
    function toneBurst(id) {
        const sp = TONES[id] || TONES.klasik, c = ctx(); if (!c) return;
        if (c.state === 'suspended') { try { c.resume(); } catch (e) { } }
        const t0 = c.currentTime + 0.02;
        sp.ev.forEach(e => {
            const f = e[1], d = e[2], t = t0 + e[0], mk = (type, freq, peak, end) => {
                const o = c.createOscillator(), g = c.createGain();
                o.type = type; o.frequency.value = freq;
                g.gain.setValueAtTime(0.0001, t);
                if (sp.w === 'bell') { g.gain.exponentialRampToValueAtTime(peak, t + 0.006); g.gain.exponentialRampToValueAtTime(0.0001, t + end); }
                else if (sp.w === 'soft') { g.gain.exponentialRampToValueAtTime(peak, t + 0.08); g.gain.setValueAtTime(peak, t + Math.max(0.09, end - 0.15)); g.gain.exponentialRampToValueAtTime(0.0001, t + end); }
                else { g.gain.exponentialRampToValueAtTime(peak, t + 0.012); g.gain.setValueAtTime(peak, t + Math.max(0.013, end - 0.03)); g.gain.exponentialRampToValueAtTime(0.0001, t + end); }
                o.connect(g); g.connect(c.destination); o.start(t); o.stop(t + end + 0.02);
            };
            if (sp.w === 'bell') { mk('sine', f, 0.3, d); mk('sine', f * 2.76, 0.12, d * 0.4); }
            else if (sp.w === 'soft') mk('sine', f, 0.3, d);
            else mk('square', f, 0.16, d);
        });
    }
    function vibBurst() { try { if (typeof hapticFire === 'function') hapticFire([500, 250, 500]); else if (navigator.vibrate) navigator.vibrate([500, 250, 500]); } catch (e) { } }
    function startNoise(vib, tone, dur, tu) {
        stopNoise();
        const id = (tone && TONES[tone]) ? tone : 'klasik', hp = (tone === 'hp' || tone === 'sistem') && ejReady;
        const play = hp ? () => { try { const r = ej.previewTone({ tone, uri: tu || '' }); if (r && r.catch) r.catch(() => { }); } catch (e) { } } : () => toneBurst(id);
        play(); beepTimer = setInterval(play, hp ? 4700 : TONES[id].period * 1000);
        if (vib) { vibBurst(); vibTimer = setInterval(vibBurst, 2000); }
        stopAudioTimer = setTimeout(stopNoise, durMs(dur));
    }
    function stopNoise() {
        clearInterval(beepTimer); clearInterval(vibTimer); clearTimeout(stopAudioTimer); beepTimer = vibTimer = stopAudioTimer = null;
        try { navigator.vibrate && navigator.vibrate(0); } catch (e) { }
    }
    /* Dengar contoh nada (tombol pada daftar Nada dering); 'sistem' memakai nada klasik sebagai contoh */
    function preview(id, uri) {
        stopPreview();
        if ((id === 'hp' || id === 'sistem') && ejReady) { try { const r = ej.previewTone({ tone: id, uri: uri || '' }); if (r && r.catch) r.catch(() => { }); } catch (e) { } return; }
        const k = TONES[id] ? id : 'klasik';
        toneBurst(k);
        previewTimer = setInterval(() => toneBurst(k), TONES[k].period * 1000);
        setTimeout(stopPreview, Math.min(4200, TONES[k].period * 1000 * 3 - 50));
    }
    function stopPreview() { clearInterval(previewTimer); previewTimer = null; if (ejReady) { try { const r = ej.stopPreview(); if (r && r.catch) r.catch(() => { }); } catch (e) { } } }
    /* ===== Layar alarm ===== */
    function emitRing() { ringSubs.slice().forEach(f => { try { f(ring.slice()); } catch (e) { } }); }
    function fire(o, quiet) {
        const r = o.alarm ? ringOf(o) : o;
        if (ring.some(x => x.key === r.key)) return;
        ring.push(r);
        if (!quiet) startNoise(r.vib, r.tone, r.dur, r.tu);
        emitRing();
        /* Di APK lama (LocalNotifications), notifikasi yang ikut muncul saat aplikasi terbuka dibuang supaya bunyinya tidak dobel */
        if (native && nativeReady && !ejReady && document.visibilityState === 'visible' && !quiet) setTimeout(() => { try { native.removeAllDeliveredNotifications(); } catch (e) { } }, 1500);
    }
    function dismiss(key) {
        const r = ring.find(x => x.key === key);
        ring = ring.filter(x => x.key !== key);
        if (ejReady && ((r && r.native) || !ring.length)) { try { ej.stop(); } catch (e) { } }
        if (!ring.length) stopNoise();
        emitRing();
    }
    function snooze(key, min) {
        const r = ring.find(x => x.key === key); if (!r) return;
        min = min || 5;
        if (r.native && ejReady) {
            ring = ring.filter(x => x.key !== key);
            if (!ring.length) stopNoise();
            emitRing();
            try { ej.snooze({ min }); } catch (e) { }
            return Date.now() + min * 60000;
        }
        const t = Date.now() + min * 60000;
        st.snz.push({ id: 'z' + (++st.seq), t, label: r.title, msg: r.msg || r.title, vib: r.vib, tone: r.tone });
        dismiss(key); persist();
        return t;
    }
    /* ===== Pengecekan tiap detik ===== */
    function tick() {
        if (ejPending) return;   /* v5.14.3: tunggu plugin native siap supaya tidak ada bunyi ganda dari aplikasi */
        const now = Date.now();
        let dirty = false;
        st.list.forEach(a => {
            if (!a.on) return;
            occs(a, now - LATE, now).forEach(o => {
                if (st.fired[o.key]) return;
                st.fired[o.key] = now; dirty = true;
                if (ejReady) {
                    /* APK baru: alarm native yang berbunyi. Kejadian yang sudah lewat lebih dari 6 detik (aplikasi baru dibuka atau dihidupkan lagi) sudah ditangani native, jangan dibunyikan lagi. */
                    if (now - o.t > 6000) return;
                    setTimeout(() => { try { ej.getRinging().then(r => { if (!(r && r.ringing) && !ring.length) fire(o); }).catch(() => { if (!ring.length) fire(o); }); } catch (e) { fire(o); } }, 1800);
                }
                else fire(o);
            });
            if (a.repeat === 'once') {
                const steps = stepsOf(a), last = Math.max.apply(null, steps.map(s => s.min)), base = onceBase(a);
                if (now > base + last * 60000 + 120000) { dirty = true; if (a.del) st.list = st.list.filter(x => x.id !== a.id); else a.on = false; }
            }
        });
        const due = st.snz.filter(z => z.t <= now);
        if (due.length) {
            st.snz = st.snz.filter(z => z.t > now); dirty = true;
            due.forEach(z => { if (now - z.t < LATE * 2) fire({ key: z.id, aid: '', step: 0, t: z.t, vib: z.vib !== false, tone: z.tone || 'klasik', title: z.label, time: new Date(z.t).toTimeString().slice(0, 5), sub: 'Tunda', msg: z.msg || '' }); });
        }
        Object.keys(st.fired).forEach(k => { if (now - st.fired[k] > 3 * 86400000) { delete st.fired[k]; dirty = true; } });
        if (dirty) persist();
    }
    function start() {
        if (tickTimer) return;
        try {   /* HP baru: daftar kosong tetapi data jurnal sudah berisi alarm -> ambil; sebaliknya kirim alarm lama ke data jurnal */
            const o = JSON.parse(localStorage.getItem(STORE) || 'null');
            if (o && o.alarms && Array.isArray(o.alarms.list) && !st.list.length && o.alarms.list.length) reload(); else if (!(o && o.alarms)) mirror();
        } catch (e) { }
        tickTimer = setInterval(tick, 1000);
        document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') { tick(); syncNative(); pullRinging(); } });
        ejPending = !!plug('EjAlarm'); setTimeout(() => { ejPending = false; }, 5000);
        nativeInit().then(() => tick(), () => tick()); if (!ejPending) tick();
    }
    /* ===== Plugin native ===== */
    function plug(name) {
        try {
            const c = window.Capacitor;
            if (c && c.isNativePlatform && c.isNativePlatform()) return (c.Plugins && c.Plugins[name]) || (c.registerPlugin && c.registerPlugin(name)) || null;
        }
        catch (e) { }
        return null;
    }
    async function nativeInit() {
        try { await nativeInit0(); } finally { ejPending = false; }
    }
    async function nativeInit0() {
        /* 1) APK 1.4.0+: plugin EjAlarm */
        ej = plug('EjAlarm');
        if (ej) {
            try {
                await ej.status();
                try { ej.addListener('alarmRing', onNativeRing); ej.addListener('alarmStop', onNativeStop); } catch (e) { }
                ejReady = true;
                syncNative(); pullRinging();
                return;
            }
            catch (e) { ejReady = false; ej = null; }
        }
        /* 2) APK 1.3.0: plugin LocalNotifications */
        native = plug('LocalNotifications');
        if (!native) return;
        try {
            await native.checkPermissions();
            try { await native.createChannel({ id: CH, name: 'Alarm', description: 'Alarm Edge Journal', importance: 5, visibility: 1, sound: 'ej_alarm.wav', vibration: true, lights: true }); } catch (e) { }
            try { native.addListener('localNotificationActionPerformed', onTap); } catch (e) { }
            nativeReady = true;
            syncNative();
        }
        catch (e) { nativeReady = false; }
    }
    function nativeRingObj(x) {
        return { key: 'n|' + (x.id || 0) + '|' + (x.at || 0), native: true, aid: '', step: x.step | 0, t: x.at || Date.now(), vib: x.vib !== false, tone: x.tone || 'klasik', title: x.body || 'Alarm', time: x.time || '', sub: x.sub || 'Alarm', msg: x.body || '' };
    }
    function onNativeRing(x) {
        if (!x) return;
        const r = nativeRingObj(x);
        stopNoise();
        const nt = x.at || Date.now();
        const before = ring.length; ring = ring.filter(z => z.native || Math.abs(z.t - nt) > 180000);
        if (ring.length !== before) emitRing();
        fire(r, true);
        /* v5.17.37: tombol Mulai analisa di pemberitahuan: matikan bunyi lalu buka analisa */
        if (x.go) goAna(r);
    }
    function goAna(r) { setTimeout(() => { try { const g = window.ANA && window.ANA.ringGate ? window.ANA.ringGate(r) : null; dismiss(r.key); if (g) window.ANA.ringGo(g); } catch (e) { } }, 350); }
    /* aplikasi sudah terbuka saat tombol Mulai analisa di pemberitahuan ditekan: cek tiap detik selama ada bunyi native */
    setInterval(() => { if (!ejReady || !ring.some(x => x.native)) return; try { ej.getRinging().then(r => { if (r && r.ringing && r.go) goAna(nativeRingObj(r)); }).catch(() => { }); } catch (e) { } }, 1200);
    function onNativeStop() {
        const had = ring.some(x => x.native);
        ring = ring.filter(x => !x.native);
        if (had) emitRing();
    }
    function pullRinging() {
        if (!ejReady) return;
        try { ej.getRinging().then(r => { if (r && r.ringing) onNativeRing(r); else onNativeStop(); }).catch(() => { }); } catch (e) { }
    }
    /* Ketuk notifikasi (APK 1.3.0): buka layar alarm. Bunyi hanya bila waktunya baru lewat (di bawah 15 menit). */
    function onTap(ev) {
        try {
            const x = (ev && ev.notification && ev.notification.extra) || {};
            const now = Date.now();
            if (x.zid) { fire({ key: 'tap' + x.zid + now, aid: '', step: 0, t: now, vib: true, tone: 'klasik', title: x.title || 'Alarm', time: new Date(now).toTimeString().slice(0, 5), sub: 'Tunda', msg: x.msg || '' }, false); return; }
            const a = st.list.find(z => z.id === x.aid); if (!a) return;
            const step = x.step | 0;
            const oc = occs(a, now - 2 * 86400000, now).filter(o => o.step === step).pop();
            if (oc && st.fired[oc.key] && now - st.fired[oc.key] < 180000) return;
            if (oc) { st.fired[oc.key] = now; persist(false); fire(oc, now - oc.t > 15 * 60000); }
            else fire({ key: 'tap|' + a.id + '|' + step + '|' + now, alarm: a, aid: a.id, t: now, step, msg: (a.follows[step - 1] || {}).msg || '' }, true);
        }
        catch (e) { }
    }
    /* Daftar kejadian untuk plugin EjAlarm: 3 minggu ke depan, urut waktu, paling banyak MAXITEMS */
    function buildEj() {
        const now = Date.now(), all = [];
        st.list.forEach(a => { if (a.on) occs(a, now, now + HORIZON).forEach(o => all.push(o)); });
        all.sort((x, y) => x.t - y.t);
        const list = all.slice(0, MAXITEMS), gk = o => o.key.slice(0, o.key.lastIndexOf('|'));
        return list.map((o, i) => {
            const a = o.alarm;
            /* v5.17.2: susulan kedua dan seterusnya (mis. Opsi kedua setelah Tutup MT5) dapat pemberitahuan "akan datang" 30 menit sebelumnya (paling jauh sampai susulan sebelumnya), tombol Lewati hanya melewati kejadian itu */
            let preMs = 0;
            if (o.step >= 2) { const pv = all.find(x => x.alarm === a && x.step === o.step - 1 && gk(x) === gk(o)); const gap = pv ? o.t - pv.t : 30 * 60000; if (gap >= 5 * 60000) preMs = Math.min(30 * 60000, gap); }
            return { id: i + 101, at: o.t, grp: gk(o), pg: preMs ? o.key : '', step: o.step, time: clock(o.t, a), body: bodyOf(a, o.step, o.msg), sub: o.step === 0 ? 'Alarm' : 'Alarm susulan' + (a.label ? ' · ' + a.label + ' ' + hm(a.h, a.m, a.s) : ''), tone: toneOf(a).tone, tu: toneOf(a).tu, vib: a.vibrate !== false, snz: 5, dur: durOf(a), pre: o.step === 0 || preMs > 0, preMs, ana: !!(window.ANA && window.ANA.slotAlarm && window.ANA.slotAlarm(o.t)), pt: preMs ? (o.msg || 'Alarm susulan') + ' berbunyi ' + clock(o.t, a) : '' };
        });
    }
    function buildNative() {
        const now = Date.now(), out = [];
        st.list.forEach(a => {
            if (!a.on) return;
            const steps = stepsOf(a), nId = BASE_ID + (a.n | 0) * 100;
            steps.forEach(s => {
                const extra = { aid: a.id, step: s.s }, title = titleOf(a, s.s), body = bodyOf(a, s.s, s.msg);
                const mk = (id, schedule) => out.push({ id, title, body, schedule: Object.assign({ allowWhileIdle: true }, schedule), channelId: CH, extra, autoCancel: true });
                if (a.repeat === 'once') {
                    const t = onceBase(a) + s.min * 60000;
                    if (t > now) mk(nId + s.s * 10, { at: new Date(t) });
                    return;
                }
                const days = a.days || [];
                const tot = a.h * 60 + a.m + s.min, shift = Math.floor(tot / 1440), hh = Math.floor((tot % 1440) / 60), mm = tot % 60;
                if (days.length === 7) { mk(nId + s.s * 10, { on: { hour: hh, minute: mm, second: a.s || 0 } }); return; }
                days.forEach((d, i) => mk(nId + s.s * 10 + (i % 7), { on: { weekday: ((d + shift) % 7) + 1, hour: hh, minute: mm, second: a.s || 0 } }));
            });
        });
        st.snz.forEach((z, i) => { if (z.t > now) out.push({ id: BASE_ID + 90000 + i, title: z.label || 'Alarm', body: z.msg || 'Alarm', schedule: { at: new Date(z.t), allowWhileIdle: true }, channelId: CH, extra: { zid: z.id, title: z.label, msg: z.msg }, autoCancel: true }); });
        return out;
    }
    function syncNative() {
        if (ejReady) {
            syncChain = syncChain.then(async () => { try { await ej.schedule({ items: buildEj() }); } catch (e) { try { await new Promise(r => setTimeout(r, 3000)); await ej.schedule({ items: buildEj() }); } catch (e2) { } } });
            return;
        }
        if (!native || !nativeReady) return;
        syncChain = syncChain.then(async () => {
            try {
                const pend = await native.getPending();
                const mine = ((pend && pend.notifications) || []).filter(p => p.id >= BASE_ID);
                if (mine.length) await native.cancel({ notifications: mine.map(p => ({ id: p.id })) });
                const list = buildNative();
                if (list.length) await native.schedule({ notifications: list });
            }
            catch (e) { }
        });
    }
    /* Izin notifikasi dan layar alarm penuh: diminta saat alarm pertama dibuat */
    async function ensurePermission() {
        if (ejReady) {
            const res = { native: true, ok: true };
            try {
                let s = await ej.status();
                if (!s.notif) { await ej.requestNotif(); await new Promise(r => setTimeout(r, 900)); s = await ej.status(); }
                res.ok = !!s.notif;
                if (s.notif && s.full === false) res.full = false;
            }
            catch (e) { res.ok = false; }
            return res;
        }
        const N = native || plug('LocalNotifications');
        if (!N) return { native: false };
        const res = { native: true, ok: true };
        try {
            let p = await N.checkPermissions();
            if (p.display !== 'granted') p = await N.requestPermissions();
            res.ok = p.display === 'granted';
        }
        catch (e) { res.ok = false; }
        try {
            const e = await N.checkExactNotificationSetting();
            if (e && e.exact_alarm === 'denied') { res.exact = false; try { await N.changeExactNotificationSetting(); } catch (x) { } }
        }
        catch (e) { }
        if (!native) nativeInit();
        return res;
    }
    /* Buka daftar nada dering asli HP (APK 1.5.0+). Hasil: {uri,title}, null bila dibatalkan, {err:true} bila APK belum mendukung */
    async function pickRingtone(cur) {
        if (!ejReady) return { err: true };
        try { const r = await ej.pickRingtone({ uri: cur || '' }); return r && r.ok && r.uri ? { uri: r.uri, title: r.title || 'Nada pilihan dari HP' } : null; }
        catch (e) { return { err: true }; }
    }
    /* Perpustakaan nada dari HP: dipilih sekali, lalu tersedia di semua alarm (disimpan di perangkat ini) */
    const TL_KEY = 'ej-alarm-tones-v1';
    function readTones() { try { const l = JSON.parse(localStorage.getItem(TL_KEY) || '[]'); return Array.isArray(l) ? l.filter(x => x && x.u) : []; } catch (e) { return []; } }
    function writeTones(l) { try { localStorage.setItem(TL_KEY, JSON.stringify(l)); } catch (e) { } }
    function savedTones() {
        const l = readTones(); let ch = false;
        st.list.forEach(a => { if (a.tone === 'hp' && a.tu && !l.some(x => x.u === a.tu)) { l.push({ u: a.tu, t: a.tt || 'Nada pilihan dari HP' }); ch = true; } });
        if (ch) writeTones(l);
        return l;
    }
    function addTone(u, t) { const l = savedTones(); const i = l.findIndex(x => x.u === u); if (i >= 0) l[i].t = t || l[i].t; else l.push({ u, t: t || 'Nada pilihan dari HP' }); writeTones(l); return l; }
    /* v5.18.7: di APK hanya nada dari HP yang dipilih yang berbunyi, untuk semua alarm. Nada bawaan lama (klasik dll.) tidak dipakai lagi.
       Belum pernah memilih lewat versi ini: ambil nada HP yang paling banyak dipakai alarm. Tidak ada sama sekali: nada alarm bawaan HP. */
    const ND_KEY = 'ej-alarm-nada-v1';
    const isApk = () => !!plug('EjAlarm');
    function writeNada(n) { try { localStorage.setItem(ND_KEY, JSON.stringify(n)); } catch (e) { } }
    function nada() {
        try { const n = JSON.parse(localStorage.getItem(ND_KEY) || 'null'); if (n && typeof n.u === 'string') return n.u ? n : null; } catch (e) { }
        const hit = {}; let best = null;
        st.list.forEach(a => { if (a.tone === 'hp' && a.tu) { const c = hit[a.tu] || (hit[a.tu] = { u: a.tu, t: a.tt || 'Nada pilihan dari HP', n: 0 }); c.n++; if (!best || c.n > best.n) best = c; } });
        const pick = best || readTones().slice(-1)[0];
        if (!pick) return null;
        const out = { u: pick.u, t: pick.t }; writeNada(out); return out;
    }
    function toneOf(a) {
        if (!isApk()) return { tone: (a && a.tone) || 'klasik', tu: (a && a.tu) || '', tt: (a && a.tt) || '' };
        const n = nada(); return n ? { tone: 'hp', tu: n.u, tt: n.t } : { tone: 'sistem', tu: '', tt: '' };
    }
    function setNada(u, t) { writeNada({ u, t: t || 'Nada pilihan dari HP' }); persist(); }
    function removeTone(u) {
        const cur = nada(); if (cur && cur.u === u) writeNada({ u: '', t: '' });
        const l = readTones().filter(x => x.u !== u); writeTones(l);
        st.list.forEach(a => { if (a.tu === u) { a.tone = 'sistem'; a.tu = ''; a.tt = ''; } });   /* tanpa ini nada yang dihapus masih dipakai alarm lain dan muncul lagi di daftar */
        persist();
        return l;
    }
    /* v5.17.22: status dan buka izin HP. Field batt/rev hanya ada di APK 1.10.0+ (tidak ada = baris disembunyikan) */
    async function permStatus() {
        if (!ejReady) return null;
        try { const s = await ej.status(); return { notif: !!s.notif, exact: s.exact !== false, full: s.full !== false, batt: 'batt' in s ? !!s.batt : undefined, rev: 'rev' in s ? !!s.rev : undefined, sdk: s.sdk || 0 }; } catch (e) { return null; }
    }
    async function permOpen(k) {
        if (!ejReady) return;
        try { if (k === 'notif') { await ej.requestNotif(); } else { ej.openSettings({ kind: k }); } } catch (e) { }
    }
    function openSettings(kind) { if (ejReady) { try { ej.openSettings({ kind }); } catch (e) { } } }
    /* ===== v5.17.66: sesi pasar dan slot analisa dibaca dari alarm =====
       Alarm bertanda "Sesi pasar" (a.ses = Asia / London / New York) menentukan jam mulai sesi. Alarm utama = Analisa 1, tiap alarm susulan berjenis Analisa (f.kind = 'ana') = Analisa 2, 3, dan seterusnya.
       Tanda yang belum ada (alarm lama) dibaca dari label atau jam bawaan, jenis susulan dari pesannya. Tanpa alarm bertanda, jam bawaan lama dipakai (08:14 / 15:14 / 20:14, Analisa 1 dan 2 selang 1 jam). */
    const SES_DEF = [['Asia', 'asia', 8 * 60 + 14], ['London', 'london', 15 * 60 + 14], ['New York', 'ny', 20 * 60 + 14]];
    const SES_RE = [/asia/i, /london/i, /new\s*york|\bny\b/i];
    let _sch = null;
    function sesIdx(a) {
        if (!a) return -1;
        if (a.ses === '') return -1;
        if (typeof a.ses === 'string') { const i = SES_DEF.findIndex(x => x[0] === a.ses); if (i >= 0) return i; }
        const l = String(a.label || ''); for (let i = 0; i < SES_RE.length; i++) if (SES_RE[i].test(l)) return i;
        if (a.ses === undefined && a.m >= 10 && a.m <= 20) { const i = [8, 15, 20].indexOf(a.h); if (i >= 0) return i; }
        return -1;
    }
    function kindOf(f) {
        if (f.kind === 'ana' || f.kind === 'tutup') return f.kind;
        const m = String(f.msg || ''); if (/tutup|mt5/i.test(m)) return 'tutup';
        if (/opsi|kedua|ketiga|keempat|analisa/i.test(m)) return 'ana';
        return f.min >= 55 && f.min <= 65 ? 'ana' : 'tutup';
    }
    const anaFollows = a => (a.follows || []).map(f => ({ min: Math.max(1, +f.min || 1), msg: f.msg || '', kind: f.kind })).filter(f => kindOf(f) === 'ana').sort((x, y) => x.min - y.min);
    function sched() {
        if (_sch) return _sch;
        const out = SES_DEF.map(([name, id, def], i) => {
            const a = st.list.filter(x => sesIdx(x) === i).sort((p, q) => (p.n | 0) - (q.n | 0))[0];
            const start = a ? a.h * 60 + a.m : def;
            let offs = a ? [0].concat(anaFollows(a).map(f => f.min)) : [0, 60];
            offs = offs.filter((v, k) => offs.indexOf(v) === k);
            return { id, name, i, aid: a ? a.id : '', start, slots: offs.map((off, k) => ({ h: k + 1, off, min: (start + off) % 1440 })) };
        }).sort((x, y) => x.start - y.start);
        _sch = out;
        try { if (typeof setSesFix === 'function' && setSesFix(out.map(x => [x.name, x.start]))) window.dispatchEvent(new Event('ej-ses-changed')); } catch (e) { }
        return out;
    }
    /* ===== Operasi daftar ===== */
    function blank(h, m, label) {
        const now = new Date(), t = nextAt(h == null ? now.getHours() : h, m == null ? now.getMinutes() : m, 0);
        return { id: '', n: 0, h: new Date(t).getHours(), m: new Date(t).getMinutes(), s: 0, repeat: 'days', days: [1, 2, 3, 4, 5], date: '', label: label || '', vibrate: true, tone: 'klasik', dur: DUR_DEF, del: false, on: true, follows: [] };
    }
    function save(a) {
        const o = Object.assign({}, a, { dur: durOf(a), s: Math.max(0, Math.min(59, +a.s || 0)), tone: (a.tone === 'sistem' || (a.tone === 'hp' && a.tu) || TONES[a.tone]) ? a.tone : 'klasik', tu: String(a.tu || '').slice(0, 400), tt: String(a.tt || '').slice(0, 80), ses: SES_DEF.some(x => x[0] === a.ses) ? a.ses : a.ses === undefined ? undefined : '', follows: (a.follows || []).map(f => ({ min: Math.max(1, Math.min(720, +f.min || 5)), msg: String(f.msg || '').slice(0, 80), kind: kindOf(f) })).sort((x, y) => x.min - y.min), label: String(a.label || '').slice(0, 60) });
        if (o.repeat !== 'once' && !(o.days && o.days.length)) o.repeat = 'once';
        if (o.repeat === 'once') o.date = ymd(new Date(nextAt(o.h, o.m, o.s)));
        o.on = true; o.skip = '';
        if (!o.id) { o.id = 'al' + Date.now().toString(36) + (++st.seq); o.n = (st.list.reduce((m, x) => Math.max(m, x.n | 0), 0)) + 1; st.list.push(o); }
        else st.list = st.list.map(x => x.id === o.id ? Object.assign({}, x, o) : x);
        persist();
        return o;
    }
    /* v5.16.9: sesi diambil. Alarm sesi (jam 08, 15/16, 20 menit 10-20) yang sedang berjalan: alarm susulan setelah sekarang dilewati hari ini (tidak mengubah alarm aslinya). */
    function cutRest(now, keepNext) {
        let best = null;
        [0, -1].forEach(off => {
            const d = new Date(now + off * 86400000);
            st.list.forEach(a => {
                if (!a.on || !matchDay(a, d)) return;
                const tagged = sesIdx(a) >= 0;
                if (!tagged && ([8, 15, 16, 20].indexOf(a.h) < 0 || a.m < 10 || a.m > 20)) return;
                const base = baseOfDate(a, d), span = Math.max(6 * 3600000, Math.max.apply(null, stepsOf(a).map(x => x.min)) * 60000 + 1800000);
                if (base > now || now > base + span) return;
                if (!best || base > best.base) best = { a, base, d };
            });
        });
        if (!best) return null;
        const min = Math.max(0, Math.floor((now - best.base) / 60000)), day = ymd(best.d), id = best.a.id;
        /* v5.17.34: tanda "sesi diambil" disimpan di HP ini saja (st.cuts), terpisah dari daftar alarm yang ikut online, supaya tidak hilang oleh data online atau ubah alarm */
        const cuts = {}; Object.keys(st.cuts || {}).forEach(k => { if (st.cuts[k] && (st.cuts[k].day === ymd(new Date(now)) || st.cuts[k].day === ymd(new Date(now - 86400000)))) cuts[k] = st.cuts[k]; });
        /* v5.17.37: posisi sesi lalu masih running: hanya alarm susulan sebelum Analisa berikutnya yang dimatikan, alarm Analisa berikutnya tetap bunyi. v5.17.66: berlaku untuk Analisa 2, 3, dan seterusnya. Tidak ada Analisa berikutnya = semua sisa dimatikan. */
        let lt = 0;
        if (keepNext) { const nx = anaFollows(best.a).find(f => f.min > min); lt = nx ? nx.min : 0; }
        cuts[id] = lt ? { day, min, lt } : { day, min }; st.cuts = cuts;
        st.list = st.list.map(x => x.id === id && x.cut ? Object.assign({}, x, { cut: '' }) : x);
        persist();
        setTimeout(syncNative, 4000);
        return { id, time: hm(best.a.h, best.a.m, 0) };
    }
    /* v5.17.34: apakah alarm sesi yang sedang berjalan sudah ditandai sesi diambil hari ini (v5.17.66: juga sesi yang mulai kemarin malam) */
    function cutOf(now) { const d = ymd(new Date(now)), y = ymd(new Date(now - 86400000)); return st.list.some(a => { const c = (st.cuts && st.cuts[a.id]) || a.cut; return c && (c.day === d || (c.day === y && a.h >= 12)); }); }
    function toggle(id, on) {
        st.list = st.list.map(a => {
            if (a.id !== id) return a;
            const b = Object.assign({}, a, { on, skip: '', cut: '' }); if (st.cuts) { st.cuts = Object.assign({}, st.cuts); delete st.cuts[id]; }
            if (on && b.repeat === 'once') b.date = ymd(new Date(nextAt(b.h, b.m, b.s || 0)));
            return b;
        });
        persist();
    }
    /* Lewati kejadian berikutnya saja (hari ini atau yang terdekat); alarm tetap aktif dan berbunyi lagi sesudahnya */
    function skipNext(id) {
        const a = st.list.find(x => x.id === id); if (!a) return null;
        const o = occs(a, Date.now(), Date.now() + 8 * 86400000)[0]; if (!o) return null;
        const day = ymd(new Date(+o.key.split('|')[1]));
        st.list = st.list.map(x => x.id === id ? Object.assign({}, x, { skip: day }) : x);
        persist();
        const b = st.list.find(x => x.id === id);
        return { day, next: occs(b, Date.now(), Date.now() + 9 * 86400000)[0] || null };
    }
    /* kejadian terdekat dan apakah masih dilewati: dipakai untuk tulisan di kartu dan popup */
    function nextOcc(a) { return occs(a, Date.now(), Date.now() + 9 * 86400000)[0] || null; }
    function afterSkip(a) {
        const o = nextOcc(a); if (!o) return null;
        return occs(Object.assign({}, a, { skip: ymd(new Date(+o.key.split('|')[1])) }), Date.now(), Date.now() + 9 * 86400000)[0] || null;
    }
    function skipping(a) { return !!(a && a.on && a.skip && a.skip >= ymd(new Date())); }
    function dayLabel(t) {
        const d = new Date(t), n = new Date(), tm = new Date(n.getFullYear(), n.getMonth(), n.getDate() + 1);
        const same = (x, y) => x.getFullYear() === y.getFullYear() && x.getMonth() === y.getMonth() && x.getDate() === y.getDate();
        if (same(d, n)) return 'hari ini'; if (same(d, tm)) return 'besok';
        return DS[d.getDay()] + ', ' + d.getDate() + ' ' + ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'][d.getMonth()];
    }
    function remove(id) { st.list = st.list.filter(a => a.id !== id); persist(); }
    try { sched(); } catch (e) { }
    window.EJAlarm = {
        buildEj, nada, toneOf, setNada, DN, DS, ORDER, TONES, TONE_IDS, pad, hm, fmtDur, nextAt, repeatLabel, toneName, next, occs, blank, save, toggle, remove, skipNext, nextOcc, afterSkip, skipping, silenced, cutRest, cutOf, sched, sesIdx, kindOf, dayLabel, ensurePermission, openSettings, permStatus, permOpen, pickRingtone, DURS, durOf, savedTones, addTone, removeTone, reload, start, fire, dismiss, snooze, unlock, preview, stopPreview, clock,
        get list() { return st.list; },
        get ringing() { return ring.slice(); },
        get isNative() { return !!(ejReady || (native && nativeReady)); },
        get isEj() { return ejReady; },
        subscribe(f) { subs.push(f); return () => { const i = subs.indexOf(f); if (i >= 0) subs.splice(i, 1); }; },
        onRing(f) { ringSubs.push(f); return () => { const i = ringSubs.indexOf(f); if (i >= 0) ringSubs.splice(i, 1); }; },
        stepsOf
    };
})();
