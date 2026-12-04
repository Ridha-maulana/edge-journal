/* Memasang aplikasi ke halaman */
"use strict";
(function mountApp() {
    const now = () => (window.performance && performance.now) ? performance.now() : 0;
    function tick() {
        // hitung dari saat animasi splash benar-benar mulai tampil (animationstart), bukan dari awal pemuatan
        const t0 = (window.__splashAnimStart != null) ? window.__splashAnimStart : (window.__splashStart || 0);
        const left = t0 + (window.__splashMin || 0) - now();
        if (left > 16) setTimeout(tick, Math.min(left, 100)); else go();
    }
    /* v5.13.1: selama aplikasi dipasang di balik splash, animasi masuk dilewati dan splash baru memudar setelah halaman utama siap (js/app.js), jadi tidak ada gerakan penyesuaian yang terlihat */
    function finishAnims() {   // animasi masuk yang masih berjalan di balik splash dilompatkan ke keadaan akhir; yang tak berhingga (denyut) dibiarkan
        try {
            document.getAnimations().forEach(function (a) {
                var t = a.effect && a.effect.target; if (!t || !t.closest || !t.closest('#root')) return;
                var ct = a.effect.getComputedTiming(); if (ct.iterations === Infinity || ct.endTime === Infinity) return;
                try { a.finish(); } catch (e) { }
            });
        } catch (e) { }
    }
    window.__bootDone = function () {
        if (!window.__ejBoot) return;
        finishAnims();
        window.__ejBoot = false;
        requestAnimationFrame(function () { finishAnims(); if (window.__hideSplash) window.__hideSplash(); });
    };
    function go() {
        window.__appMounted = true;
        window.__ejBoot = true;
        ReactDOM.createRoot(document.getElementById('root')).render(React.createElement(ErrorBoundary, null,
            React.createElement(React.Fragment, null,
                React.createElement(AuthGate, null, React.createElement(App, null)),
                window.PinLock ? React.createElement(PinLock, null) : null)));
        setTimeout(function () { window.__bootDone(); if (window.__hideSplash) window.__hideSplash(); }, 2000);   // jaring pengaman
    }
    tick();
})();
