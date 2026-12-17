const C='ej3-5.17.41';   /* naikkan angka ini setiap rilis agar HP memuat versi baru */
const SHELL=[
  './',
  './index.html',
  './manifest.webmanifest',
  './assets/icon-192.png',
  './assets/ana/cnd-01a.svg', './assets/ana/cnd-01b.svg', './assets/ana/cnd-01c.svg', './assets/ana/cnd-02a.svg', './assets/ana/cnd-02b.svg', './assets/ana/cnd-02c.svg', './assets/ana/cnd-03a.svg', './assets/ana/cnd-03b.svg', './assets/ana/cnd-03c.svg', './assets/ana/sdw-01a.svg', './assets/ana/sdw-01b.svg', './assets/ana/sdw-01c.svg', './assets/ana/sdw-02a.svg', './assets/ana/sdw-02b.svg', './assets/ana/sdw-02c.svg', './assets/ana/sdw-03a.svg', './assets/ana/sdw-03b.svg', './assets/ana/sdw-03c.svg', './assets/ana/sr-01a.svg', './assets/ana/sr-01b.svg', './assets/ana/sr-01c.svg', './assets/ana/sr-02a.svg', './assets/ana/sr-02b.svg', './assets/ana/sr-02c.svg', './assets/ana/sr-03a.svg', './assets/ana/sr-03b.svg', './assets/ana/sr-03c.svg', './assets/ana/trn-01a.svg', './assets/ana/trn-01b.svg', './assets/ana/trn-01c.svg', './assets/ana/trn-02a.svg', './assets/ana/trn-02b.svg', './assets/ana/trn-02c.svg', './assets/ana/trn-03a.svg', './assets/ana/trn-03b.svg', './assets/ana/trn-03c.svg', './assets/ana/zona.svg',
  './assets/icon-512.png',
  './assets/icon-maskable-v6-512.png',
  './assets/login-art.webp',
  './assets/sop-master-satu-warna.pdf', './assets/sop-master-1.jpg', './assets/sop-master-2.jpg', './assets/sop-master-3.jpg', './assets/sop-master-4.jpg', './assets/sop-master-5.jpg',
  './css/00-colors.css', './js/lib/color-table.js', './js/lib/appearance.js',
  './css/01-base.css',
  './css/02-splash.css',
  './css/15-header-variants.css', './css/16-design-system.css', './css/17-nav-variants.css', './css/18-flat-pages.css', './css/19-appearance.css', './css/20-effects.css', './css/21-home-templates.css', './css/22-edge.css', './css/23-surfaces.css', './css/24-alarm.css', './css/25-pages.css', './css/26-pin.css',
  './css/03-nav-legacy.css',
  './css/04-drilldown.css',
  './css/05-nav-simple-fullscreen.css',
  './css/06-icon-tabs.css',
  './css/07-nav-final.css',
  './css/08-profitability-carousel.css',
  './css/09-nav-autohide.css',
  './css/10-profile-add-trade.css',
  './css/11-nav-center.css',
  './css/12-no-zoom.css',
  './css/13-chart-tools.css',
  './css/14-hero-designs.css',
  './js/app.js',
  './js/boot.js',
  './js/pwa.js',
  './js/splash.js',
  './js/components/app-header.js',
  './js/components/home-parts.js',
  './js/components/home-templates.js',
  './js/components/nav-variants.js', './js/components/risk-calc.js', './js/lib/lotstd.js', './js/components/lotstd-ui.js', './js/components/fx-ui.js', './js/lib/fx.js', './js/components/perm-ui.js', './js/components/alarm-ui.js', './js/lib/alarms.js', './js/lib/metode.js', './js/lib/review-codes.js', './js/lib/entry-codes.js', './js/lib/code-store.js', './js/lib/dna.js', './js/components/metode-ui.js', './js/components/subpage.js', './js/components/appearance-ui.js',
  './js/watchdog.js',
  './js/lib/concentric.js',
  './js/components/account-modal.js',
  './js/components/calendar-modal.js',
  './js/components/screenshot-entry.js',
  './js/components/charts.js',
  './js/components/candle-chart.js',
  './js/components/error-boundary.js',
  './js/components/form-controls.js',
  './js/components/codes-ui.js',
  './js/components/layout.js',
  './js/components/trade-modals.js',
  './js/firebase/cloud-sync.js',
  './js/firebase/cloud-ui.js',
  './js/components/pin-lock.js', './js/components/ana-ui.js', './js/components/prefs-ui.js', './js/lib/prefs-sync.js', './js/lib/analisa.js',
  './js/firebase/firebase-config.js',
  './js/vendor/react-19.2.8.min.js',
  './js/lib/errors.js',
  './js/lib/feedback.js',
  './js/lib/files.js',
  './js/lib/format.js',
  './js/lib/home-tpl.js',
  './js/lib/haptics.js',
  './js/lib/icons.js',
  './js/lib/react-hooks.js',
  './js/lib/back.js',
  './js/lib/share-image.js',
  './js/lib/mt5-parse.js',
  './js/lib/mt5-chart.js',
  './js/lib/ocr.js',
  './js/lib/store.js', './js/lib/wallpapers.js', './js/lib/wallpaper.js',
  './js/lib/trading.js',
  './js/pages/journal.js',
  './js/pages/performance.js',
  './js/pages/profile.js',
  './js/pages/tools.js',
  './js/stats/advanced-stats.js',
  './js/stats/drilldown.js',
  './js/stats/entry-perf.js',
  './js/stats/close-perf.js',
  './js/stats/perf-extra.js'
];
const CDN=[]; /* React kini lokal (js/vendor), tidak ada lagi berkas CDN wajib */
self.addEventListener('install',e=>{self.skipWaiting();e.waitUntil(caches.open(C).then(c=>Promise.all([
  ...SHELL.map(u=>fetch(new Request(u,{cache:'reload'})).then(r=>{if(r&&r.ok)return c.put(u,r)}).catch(()=>{})),
  ...CDN.map(u=>fetch(new Request(u,{mode:'no-cors'})).then(r=>c.put(u,r)).catch(()=>{}))])));});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k.startsWith('ej3-')&&k!==C).map(k=>caches.delete(k)))).then(()=>self.clients.claim()));});
/* Cache dulu (cepat), lalu perbarui di belakang layar. Untuk berkas milik sendiri, pembaruan selalu memeriksa server
   (cache:'no-cache') agar tidak tertahan cache HTTP GitHub Pages (±10 menit) atau cache browser. */
self.addEventListener('fetch',e=>{
  const req=e.request;
  if(req.method!=='GET')return;
  const u=new URL(req.url);
  if(u.protocol!=='http:'&&u.protocol!=='https:')return;
  if(/open\.er-api\.com/i.test(req.url))return; /* kurs mata uang: selalu langsung dari internet, jangan dari cache */
  if(/tesseract|projectnaptha/i.test(req.url))return; /* mesin OCR berukuran besar: biarkan browser/Tesseract menyimpannya sendiri */
  const same=u.origin===self.location.origin;
  e.respondWith(caches.open(C).then(async cache=>{
    const cached=await cache.match(req,{ignoreSearch:req.mode==='navigate'});
    const net=(same?fetch(req.url,{cache:'no-cache'}):fetch(req)).then(r=>{if(r&&(r.ok||r.type==='opaque'))cache.put(req,r.clone()).catch(()=>{});return r;}).catch(()=>null);
    if(cached){e.waitUntil(net);return cached;}
    return (await net)||(req.mode==='navigate'?await cache.match('./index.html'):null)||Response.error();
  }));
});
