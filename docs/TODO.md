# TODO — Jurnale Trading Journal

## PWA jurnal trading mobile-first
- [x] Aplikasi harus dapat dijalankan di browser Chrome, terutama pada layar HP, dengan antarmuka PWA responsif dan nyaman digunakan.
- [x] Pertahankan jurnal trading untuk mencatat, melihat, mengubah, dan menghapus detail setiap transaksi.
- [x] Pertahankan dashboard performa yang merangkum hasil trading melalui metrik utama dan visualisasi perkembangan.
- [x] Pertahankan kalkulator risiko untuk membantu menghitung ukuran posisi dan batas risiko berdasarkan akun atau modal.
- [x] Pertahankan pengelolaan beberapa akun trading beserta modal dan perubahan saldonya.
- [x] Pertahankan kalender trading untuk meninjau aktivitas dan hasil transaksi berdasarkan tanggal.
- [x] Pertahankan ekspor dan pencadangan data lokal ke berkas yang dapat disimpan pengguna.
- [x] Pertahankan pemulihan data jurnal dari berkas cadangan dengan validasi sebelum impor.
- [x] Pertahankan kemampuan unggah dan melampirkan screenshot pada catatan trade.
- [x] Data jurnal harus disimpan persisten sepenuhnya di penyimpanan browser perangkat tanpa backend cloud untuk data jurnal.
- [x] Sediakan route manifest `/manus-routes.json` yang mendeklarasikan halaman aplikasi.
- [x] Sediakan server preview self-contained pada port 3000 dan konfigurasi PWA yang valid.

## Performance v2
- [x] Halaman Performance dibagi menjadi tiga bagian: ringkasan informasi umum, Advanced Statistics, dan Trader DNA.
- [x] Bagian ringkasan menampilkan kartu informasi umum bergaya referensi, grafik, metrik utama, dan tombol Bagikan ke story.
- [x] Tombol Advanced Statistics dan Trader DNA ditempatkan bersama tombol Bagikan ke story dan membuka halaman detail penuh dengan tombol kembali seperti alur Kalender.
- [x] Advanced Statistics dimulai dari pengaturan Periode dan berlanjut hingga Pair terpopuler.
- [x] Layout Performance menyesuaikan HP, tablet, dan laptop.
- [x] Versi aplikasi dinaikkan menjadi 2.0.0.

## Performance v2.0.1
- [x] Panel `Profitability · ...% menang` dipindahkan ke bawah bagian `Distribusi win / loss`.
- [x] Jarak judul, panel, dan baris tabel Advanced Statistics dirapikan agar teks dan nilai tidak terpotong pada layar kecil.
- [x] Navigasi bawah Performance, My Journal, dan Tools diberi transisi, highlight, glow, dan animasi ikon saat berpindah tab.
- [x] Versi aplikasi dinaikkan menjadi 2.0.1.

## Performance v2.0.2
- [x] Seluruh blok Advanced Statistics dipindahkan setelah Distribusi win / loss, termasuk Profitability, baris Total Trades sampai Withdrawals, dan catatan perhitungan Pips.
- [x] Jarak vertikal antara metrik Performance, Bagikan ke story, dan tombol detail disamakan tanpa ruang flex kosong.
- [x] Animasi navigasi bawah disederhanakan menjadi transisi standar yang halus.
- [x] Halaman Performance memiliki animasi masuk ringan saat pertama dibuka atau saat tab Performance dipilih.
- [x] Versi aplikasi dinaikkan menjadi 2.0.2.

## Performance v2.0.3
- [x] Judul `Advanced Statistics` dan subjudul `Statistik lengkap akun · ... trade` tetap berada di posisi atas.
- [x] Hanya kartu tabel Advanced Statistics beserta isinya yang dipindahkan ke bawah Distribusi win / loss.
- [x] Margin tambahan antara metrik Perolehan Pips dan tombol Bagikan ke story dihapus agar jarak antar bagian konsisten.
- [x] Versi aplikasi dinaikkan menjadi 2.0.3.

## Performance v2.0.4
- [x] Heading `OVERVIEW / ACCOUNT`, `Performance`, dan deskripsi analisis di halaman utama dihapus.
- [x] Ikon dompet dipindahkan ke bawah nama Active Account.
- [x] Judul dan subjudul Advanced Statistics ditempatkan setelah bagian Periode.
- [x] Animasi muncul ringan ditambahkan untuk tabel/matriks Performance dan judul Advanced Statistics.
- [x] Versi aplikasi dinaikkan menjadi 2.0.4.

## Performance v2.0.5
- [x] Animasi khusus kartu Performance dibuat lebih hidup namun tetap halus.
- [x] Saldo utama mendapat efek muncul ringan.
- [x] Garis grafik digambar bertahap dan area grafik muncul dengan fade-in.
- [x] Kartu data, legenda, dan tombol aksi muncul berurutan dengan jeda singkat.
- [x] Animasi tidak diterapkan ke halaman lain.
- [x] Versi aplikasi dinaikkan menjadi 2.0.5.

## Performance v2.0.6
- [x] Sweep cahaya halus ditambahkan pada permukaan kartu Performance.
- [x] Animasi saldo dibuat lebih terlihat dengan bounce ringan.
- [x] Grafik menggambar garis lebih lama, area grafik fade-in, dan titik akhir grafik membesar singkat.
- [x] Data, legenda, dan tombol aksi muncul bertahap dengan timing yang lebih terasa.
- [x] Versi aplikasi dinaikkan menjadi 2.0.6.

## UI Animation v2.1.0
- [x] Staggered entrance diterapkan pada kartu, statistik, teks, legenda, dan tombol dengan jeda bertahap 50–100 ms.
- [x] Easing modern `cubic-bezier(0.16, 1, 0.3, 1)` digunakan pada entrance dan transisi utama dengan durasi 400–600 ms.
- [x] Hover dan tap micro-interaction ditambahkan pada tombol, kartu statistik, selector, dan tab.
- [x] Grafik Performance tumbuh dari kiri ke kanan melalui path drawing dan area fade-in.
- [x] Angka utama Performance kembali menggunakan counting-up dari 0 saat pertama kali dimuat.
- [x] Reduced-motion fallback tetap tersedia untuk pengguna yang menonaktifkan animasi.
- [x] Versi aplikasi dinaikkan menjadi 2.1.0.

## Performance v2.1.1
- [x] Kartu utama Performance diposisikan di tengah area layar atas–bawah.
- [x] Overview Performance tidak dapat ditarik atau discroll vertikal; gerakan yang tersisa hanya animasi internal kartu.
- [x] Halaman detail Advanced Statistics dan Trader DNA tetap memiliki scroll untuk konten panjang.
- [x] Versi aplikasi dinaikkan menjadi 2.1.1.

## Layout v2.1.2
- [x] Perilaku scroll overview Performance dikembalikan seperti sebelumnya.
- [x] Kartu Performance tidak lagi terkunci di tengah atau mengunci overflow layar.
- [x] Posisi awal konten dibuat lebih dekat ke header.
- [x] Penyesuaian jarak atas berlaku konsisten pada Performance, My Journal, dan Tools.
- [x] Versi aplikasi dinaikkan menjadi 2.1.2.

## Layout v2.1.3
- [x] Posisi awal konten dinaikkan lagi sekitar seperempat jarak agar lebih dekat ke bagian atas.
- [x] Penyesuaian berlaku untuk Performance, My Journal, dan Tools.
- [x] Ikon dompet disamakan dengan bentuk tombol ikon kalender di header.
- [x] Indikator titik merah pada detail Advanced Statistics disembunyikan.
- [x] Versi aplikasi dinaikkan menjadi 2.1.3.

## Advanced Statistics v2.1.4
- [x] Titik hijau/merah yang melayang di pojok halaman dihapus dari DOM tampilan Advanced Statistics.
- [x] Penyebabnya diperbaiki pada selector `.performance-detail-page .dot`, bukan pada overlay Chrome.
- [x] Versi aplikasi dinaikkan menjadi 2.1.4.

## Button interaction v2.1.5
- [x] Menghapus kotak focus dan tap highlight sementara pada semua tombol.
- [x] Menghapus animasi transisi kotak sementara pada Performance, My Journal, dan Tools.
- [x] Tombol kalender, dompet, Advanced Statistics, Trader DNA, Bagikan ke story, backup, restore, CSV, akun, dan Add Trade langsung menampilkan bentuk finalnya.
- [x] Animasi hover/active yang halus tetap dipertahankan tanpa outline kotak.
- [x] Versi aplikasi dinaikkan menjadi 2.1.5.

## Haptic feedback v2.1.6
- [x] Menambahkan getar singkat sekitar 12 ms saat tombol disentuh pada HP/perangkat touch.
- [x] Berlaku untuk tombol kalender, dompet, navigasi, Performance, My Journal, Tools, backup, restore, CSV, akun, Add Trade, dan tombol lainnya.
- [x] Tidak berjalan pada desktop, browser/perangkat yang tidak mendukung `navigator.vibrate()`, atau mode reduced motion.
- [x] Versi aplikasi dinaikkan menjadi 2.1.6.

## Selective haptic v2.1.7
- [x] Getar tombol diperlunak menjadi 8 ms agar lebih halus.
- [x] Tombol kalender header tetap dapat memberi getar saat ikon kalender disentuh.
- [x] Isi kalender/modal kalender tidak memberi getar.
- [x] Semua tombol, diagram, tab, dan kontrol pada Advanced Statistics serta Trader DNA tidak memberi getar.
- [x] Versi aplikasi dinaikkan menjadi 2.1.7.

## Haptic UX tiers v2.2.0
- [x] Aksi utama seperti FAB/Add Trade menggunakan getar tegas 18 ms.
- [x] Navigasi bawah dan filter/dropdown/kalender menggunakan tick ringan 10 ms.
- [x] Tombol simpan, deposit, tambah akun, dan backup menggunakan pola sukses `[15, 30, 20]`.
- [x] Tombol hapus akun/log menggunakan pola peringatan `[40, 40, 40]`.
- [x] Advanced Statistics dan Trader DNA tetap tidak memberi getar pada tombol maupun diagram.
- [x] Versi aplikasi dinaikkan menjadi 2.2.0.

## Splash, haptic, dan menu bawah v2.3.0
- [x] Layar pembuka kini menampilkan logo + tulisan `EDGE JOURNAL / TRADING LOGBOOK` tepat di tengah layar, dengan animasi halus (logo muncul, bolt tergambar, tulisan menyusul) lalu memudar ke aplikasi. Teks "Memuat Edge Journal…" di bagian atas yang membuat logo terlihat naik dihapus.
- [x] Font Google tidak lagi memblokir tampilan pertama sehingga splash muncul langsung.
- [x] Ikon aplikasi (`icon-192.png`, `icon-512.png`, `icon-maskable-512.png`) diganti ke logo bolt outline bergradien biru sesuai referensi.
- [x] Getar sentuhan pertama diperbaiki: Chrome memblokir `navigator.vibrate()` sebelum ada user activation (untuk sentuhan baru terjadi saat jari diangkat). Jika belum ada aktivasi, getar ditunda ke `pointerup`; setelah itu getar langsung di `pointerdown`.
- [x] Getar menu bawah dipicu bersamaan dengan pindah tab (event click) sehingga selalu sinkron, termasuk di sentuhan pertama.
- [x] Menu bawah dipercantik: efek tekan (scale) instan, ikon naik sedikit saat ditekan, indikator garis di atas tab aktif, label tab aktif lebih tebal, bayangan atas, dan `touch-action: manipulation` agar tanpa jeda ketuk.
- [x] Cache service worker dinaikkan ke `edge-journal-v2`; versi aplikasi menjadi 2.3.0.

## Splash tanpa pergantian logo v2.3.1
- [x] Ikon maskable (dipakai Android untuk splash dan ikon layar utama) diganti: latar gelap `#090d18` + logo bolt di tengah, tanpa kotak biru besar.
- [x] Animasi splash dimulai dari posisi dan ukuran yang sama persis dengan splash Android (selisih ±1 px), lalu logo menyusut ke kiri dan tulisan `EDGE JOURNAL / TRADING LOGBOOK` muncul. Tidak ada logo yang berganti.
- [x] Animasi splash dikecualikan dari aturan lama `*{animation:none!important}` (baris "Animasi dasar tetap ringan") yang mematikan semua animasi. Bagian aplikasi lain tidak berubah.
- [x] Service worker v3: cache lebih dulu lalu perbarui di belakang layar, sehingga aplikasi terbuka cepat dan splash Android lebih singkat. Bisa dibuka offline.

## Serah-terima splash tanpa lompatan v2.3.2
- [x] Titik awal animasi disesuaikan dengan logo splash Android hasil ukur video HP: lebar ±33,45% lebar layar, tepat di tengah layar penuh. Sebelumnya logo melompat naik ±36 px dan mengecil ±12% saat halaman mengambil alih.
- [x] Jeda awal animasi dipersingkat (0,2 s menjadi 0,08 s) sehingga logo langsung bergerak.
- [x] Lama splash dihitung dari saat animasi benar-benar tampil (`animationstart`), bukan dari awal pemuatan, sehingga animasi selalu terlihat penuh walau halaman lambat dimuat.
- [x] Menambahkan `preconnect` ke CDN React agar pemuatan lebih cepat.

## Splash Android tanpa tulisan v2.3.3
- [x] Tulisan "Edge Journal — Jurnal Trading Forex" di bagian bawah splash Android berasal dari `name` di `manifest.webmanifest`. `name` diganti karakter tak terlihat (U+2060) agar tulisan tidak tampil; nama di layar utama tetap memakai `short_name` ("Edge Journal").
- [x] Cache service worker dinaikkan ke `edge-journal-v4`.
- Catatan: nama splash tersimpan di aplikasi terpasang, jadi perubahan baru terlihat setelah Chrome memperbarui aplikasi atau setelah install ulang.

## Splash Android kosong, animasi langsung v2.3.4
- [x] Penyebab "logo naik": di dalam splash Android sendiri, ikon mula-mula di y≈1004 lalu digeser sistem naik ke y=960 (42 px), kemudian animasi halaman menurunkannya lagi. Ini tidak bisa dikontrol dari kode web.
- [x] `icon-maskable-512.png` (gambar yang dipakai Android untuk splash) diganti warna latar polos `#090d18`. Splash Android tampil layar gelap tanpa logo.
- [x] Animasi halaman langsung muncul dari tengah layar: logo besar fade-in lalu menyusut ke kiri sambil tulisan muncul, tanpa pergeseran vertikal.
- [x] Cache service worker dinaikkan ke `edge-journal-v5`; versi aplikasi 2.3.4.
- Catatan: gambar splash tersimpan di aplikasi terpasang, jadi perlu install ulang agar berlaku. Jika ikon layar utama tampak kosong gelap di peluncur lain, kembalikan `icon-maskable-512.png` ke versi sebelumnya.

## Ikon splash baru agar tidak tertahan cache v2.3.5
- [x] Hasil ukur video: saat dibuka dari layar utama, splash Android masih menampilkan logo lama (turun-naik di y 1067 > 1008 > 960, lalu animasi halaman mulai di y 1003). Ini terjadi karena aplikasi terpasang masih memakai gambar splash lama. Saat refresh tidak ada splash Android, sehingga animasi terlihat mulus.
- [x] `icon-maskable-512.png` diganti nama menjadi `icon-maskable-v3-512.png` (isinya warna polos `#090d18`) supaya tidak tertahan cache GitHub Pages / Chrome dan lebih mudah memicu pembaruan aplikasi. `manifest.webmanifest`, `sw.js` diperbarui. `apple-touch-icon` memakai `icon-512.png`.
- Hapus file lama `icon-maskable-512.png` dari GitHub (tidak dipakai lagi).

## Sinkron online (Firebase) v2.4.0
- [x] Modul baru `cloud-sync.js` (Firebase Auth email/password + Cloud Firestore, SDK 10.11.1 dari CDN gstatic). Data tetap lokal; saat login perubahan dikirim ke `users/{uid}` (dipecah per 200.000 karakter) dan perubahan dari perangkat lain diterima otomatis.
- [x] Penyelesaian bentrok: transaksi Firestore menolak tulis dengan basis usang; jika dua perangkat sama-sama berubah, pengguna diberi pilihan data cloud / data perangkat. Versi lokal disimpan di `edge-journal-pre-sync-backup` sebelum ditimpa.
- [x] Kartu "Sinkron online" di Tools (login, daftar, lupa password, status, sinkron sekarang, keluar).
- [x] `firebase-config.js` (diisi pengguna) dan `PANDUAN_FIREBASE.md`. Selama konfigurasi kosong aplikasi berjalan seperti sebelumnya.
- [x] Diuji: 12 skenario mesin sinkron (2 perangkat, offline, bentrok, data besar + emoji) dan alur UI dua perangkat. Belum diuji dengan proyek Firebase sungguhan.

## Halaman masuk di awal aplikasi v2.4.1
- [x] `AuthGate`: jika Firebase sudah dikonfigurasi, aplikasi menampilkan halaman Masuk lebih dulu (email, password, Daftar baru, Lupa password).
- [x] Sudah masuk -> langsung ke aplikasi tanpa menunggu (penanda `edge-auth-hint`), juga saat offline. Halaman masuk muncul lagi hanya setelah "Keluar" manual di kartu Sinkron online (atau sesi login habis).
- [x] Login baru di perangkat lain: halaman "Menyinkronkan data…" tampil dulu agar data cloud sudah dimuat sebelum aplikasi terbuka (tanpa kedip data awal). Jika terjadi konflik data, pilihan "Pakai data cloud / perangkat ini" ditampilkan langsung.
- [x] Tombol "Lanjut tanpa masuk" (hanya untuk sesi itu) agar tidak terkunci saat lupa password / tidak ada internet. Dapat dihapus jika tidak diinginkan.
- [x] Jika `firebase-config.js` masih kosong, tidak ada halaman masuk (aplikasi berjalan seperti sebelumnya).
- [x] Diuji: 7 skenario di aplikasi sungguhan (pertama kali, password salah, login, buka ulang, keluar manual, lewati, perangkat kedua). Belum diuji dengan proyek Firebase sungguhan di HP.

## Diagnosis sinkron + SW lebih kuat v2.4.2
- [x] Kartu Sinkron online saat belum aktif menampilkan diagnosis: alamat halaman, apakah `firebase-config.js` terbaca, apiKey/projectId terisi, versi aplikasi. Tombol "Muat ulang bersih" menghapus cache aplikasi + service worker tanpa menghapus data jurnal.
- [x] Alamat aplikasi ditampilkan di kartu saat sudah masuk (untuk membandingkan antar browser).
- [x] Service worker v9: pasang ulang berkas dengan `cache:'reload'`, pembaruan di belakang layar memakai `cache:'no-cache'`, dan fallback ke `index.html` hanya untuk navigasi (sebelumnya berkas lain yang gagal ikut dibalas HTML).
- Catatan: penyebab pasti Brave belum aktif belum diketahui; diagnosis ini untuk membedakan antara berkas diblokir, cache lama, atau repo/alamat yang berbeda.

## Rentang tanggal, urutan kartu, label %, login bergambar v2.5.0
- [x] Penyebab kotak "Custom Date Range" muncul di halaman utama Performance: kotak memakai lapisan `z-index 30` sedangkan halaman Advanced Statistics / Trader DNA memakai `40`, sehingga kotak tertutup di belakang halaman detail. Saat pengguna menekan kembali, kotak baru terlihat di atas halaman utama. Sekarang kotak memakai lapisan `top` (z-index 80) sehingga langsung tampil di atas Advanced Statistics / Trader DNA.
- [x] Kotak hanya ditampilkan di halaman Advanced Statistics / Trader DNA, dan otomatis ditutup (dianggap Cancel) bila meninggalkan halaman itu.
- [x] Urutan kartu Advanced Statistics: judul "Statistik lengkap akun" → Kalender → Monthly gain → kartu lain seperti urutan sebelumnya (grafik Growth, performa per minggu/hari/sesi, dst.).
- [x] Monthly gain: setiap bulan yang punya trade menampilkan persen di atas batang. Profit hijau (+), rugi merah (-), tampilan sama.
- [x] Halaman login memakai gambar `login-art.webp` (bidang kuas putih sebagai latar logo EDGE JOURNAL). Berkas baru, ±71 KB, dimasukkan ke cache offline.
- [x] Diuji: alur rentang tanggal 8 langkah, urutan kartu, label % (bulan profit dan rugi), tampilan login di 2 ukuran layar, regresi login/sinkron.

## Pembagian sesi baru v2.5.1
- [x] Performa per sesi (WIB, jam entry) memakai pembagian baru: Asia 06.00–12.00, London 12.00–20.00, New York 20.00–04.00 (melewati tengah malam), Overlap 04.00–06.00. Menggantikan pembagian lama (London–New York dan "Sepi" dihapus).
- [x] Catatan di bawah kartu ikut diperbarui. Diuji: trade pada jam 0, 3, 4, 5, 6, 11, 12, 19, 20, 23 masuk ke sesi yang benar, total 10 dari 10 posisi.

## Menu bawah 5 slot + halaman Akun v2.6.0
- [x] Urutan menu bawah (kiri ke kanan): Performance, My Journal, tombol Tambah posisi (tengah), Tools, Akun. Menu samping (desktop) juga mendapat item Akun.
- [x] Tombol tengah "Tambah posisi": ikon candlestick + plus (baru), tanpa tulisan, membuka form Tambah trade dari halaman mana pun. Getar sedikit lebih kuat dari menu biasa.
- [x] Menu Akun (ikon orang, ada tulisan): halaman baru berisi kartu Sinkron online (masuk/keluar, status), kartu Akun trading (nama, saldo, jumlah trade; tombol Kelola/ganti akun, Deposit/WD, Tambah akun, Backup), dan versi aplikasi. Kartu di Tools tetap ada.
- [x] Ikon lama (Performance, My Journal, Tools) tidak diubah. Lebar menu menyesuaikan 5 slot; layar ≤380px memakai tulisan lebih kecil.
- [x] Diuji di layar 390 dan 360: urutan, tombol + tepat di tengah, tidak ada tulisan terpotong, semua menu membuka halaman yang benar, regresi login/sinkron/Advanced Statistics lolos.

## Menu bawah gaya Material + Tools lebih ringkas v2.7.0
- [x] Animasi menu bawah mengikuti referensi video (Google Play): penanda aktif berupa pil hanya di belakang ikon (58×30 px), ada jarak 4 px ke tulisan, pil melebar dari tengah saat dipilih dan mengecil saat ditinggalkan (±0,24 detik), ikon sedikit memantul. Kotak penanda lama yang membungkus ikon + tulisan dan garis di atas tab dihapus.
- [x] Tombol tekan (belum aktif) menampilkan pil abu-abu sempit seperti efek tekan Material.
- [x] Tools tidak lagi menampilkan kartu Sinkron online dan Account management karena sudah ada di halaman Akun. Tools kini: Risk calculator, Cloud backup, Export & share.
- [x] Diuji: pil sejajar dengan ikon (selisih 0 px), urutan frame animasi, navigasi 5 menu di layar 390 dan 360, isi Tools dan Akun.

## Drill-down performa: Bulan > Minggu > Hari > Sesi > Win/Loss v2.8.0
- [x] Di Advanced Statistics, 4 kartu terpisah (Performa per minggu, Performa per hari, Performa per sesi, Distribusi win / loss) diganti satu kartu drill-down dengan 5 level: Bulan -> Minggu -> Hari -> Sesi -> Win/Loss. Level **Bulan** (performa per bulan) ditambahkan.
- [x] Data memakai semua trade closed pada akun aktif (nyata, bukan data contoh). Minggu mengikuti baris Kalender (Senin-Minggu), hari dari tanggal entry, sesi dari jam entry WIB (Asia 06-12, London 12-20, New York 20-04, Overlap 04-06).
- [x] Breadcrumb 5 tombol (hanya level yang sudah dikunjungi yang bisa diklik), kartu dengan dot warna, subtitle, tag, posisi/WR/profit, progress bar, dan kotak sorotan "terbaik".
- [x] Tombol **Kunci**: semua level bisa dibuka langsung dengan data agregat dari semua bulan/minggu/hari, lengkap dengan tag hari/minggu/bulan. Level Win/Loss terkunci menampilkan 4 kartu sesi + Ringkasan Total.
- [x] Level Win/Loss (normal) menampilkan donut chart + statistik (menang, kalah, win rate, rata-rata win/loss, trade terbaik/terburuk).
- [x] Tombol Kembali dan Selanjutnya di bawah setiap level. Selanjutnya otomatis memilih data pertama yang ada.
- [x] Kode perhitungan lama untuk 4 kartu dihapus dari PerfExtra. Kartu Kalender, Monthly gain, Growth, tabel Advanced Statistics, P&L per pair, dan Trader DNA tidak berubah.
- [x] Cache service worker dinaikkan ke `edge-journal-v11`; versi aplikasi 2.8.0.


## v2.8.1 — Penyempurnaan kartu Performa (drill-down)
- Warna & efek kartu Performa disamakan dengan tab Growth/Balance/Profit/Daily P&L/Drawdown: tombol aktif biru, efek hover naik + tekan mengecil, palet app (#34d399 / #ff6b81).
- Kotak info kecil di semua level: hari (abu), minggu (ungu), bulan (biru), sesi (titik warna).
  - Bulan: N minggu, N hari, N sesi, lalu posisi, WR, %, profit.
  - Minggu: bulan, hari, sesi, lalu posisi, WR, %, profit.
  - Hari: bulan, minggu, sesi, lalu posisi, WR, %, profit.
  - Sesi: hari, minggu, bulan, lalu posisi, WR, %, profit.
  - Win/Loss: Win / Loss, Win Rate, Avg. Win / Loss, Perolehan Pips (donut tetap ada di mode normal).
- Persen (%) dihitung dari modal awal (sama seperti Gain / Monthly gain).
- File berubah: index.html, sw.js (cache edge-journal-v12), TODO.md, UPLOAD_ONLY_CHANGED_FILES.txt

## v2.8.2 — Menu bawah & halaman Tambah trade
- Tombol Tambah posisi di menu bawah: hanya ikon, tanpa warna latar/bayangan (ikut gaya tab lain; saat aktif ikon jadi putih).
- Tambah trade bukan pop up lagi, tapi halaman biasa seperti Trading Tools (tombol X di kanan atas untuk kembali ke halaman sebelumnya). Edit trade tetap berupa pop up.
- Trading Tools sekarang hanya berisi Risk calculator.
- Halaman Akun, urutan: Akun trading, Sinkron online, Cloud backup, Export & share.
- File berubah: index.html, sw.js (cache edge-journal-v13), TODO.md, UPLOAD_ONLY_CHANGED_FILES.txt

## v2.8.3 — Penyempurnaan tombol Tambah posisi
- Ikon Tambah posisi di menu bawah diperbesar (31px) dan berada tepat di tengah bar (vertikal & horizontal).
- Saat diklik/aktif, ada animasi yang sama dengan 4 ikon lain (pil biru melebar + ikon membal).
- Halaman Tambah trade: fitur Screenshots / chart dihilangkan. Pop up Edit trade tetap menampilkan screenshot lama bila ada.
- File berubah: index.html, sw.js (cache edge-journal-v14), TODO.md, UPLOAD_ONLY_CHANGED_FILES.txt

## v2.8.4 — Menu bawah: kotak sudut tumpul
- Kelima menu (Performance, My Journal, Tambah posisi, Tools, Akun) sekarang sama besar (70×54 px di layar 390).
- Penanda aktif berupa kotak sudut tumpul biru seperti tab Growth/Balance/Profit; hanya kotaknya yang beranimasi (naik saat hover, mengecil saat ditekan). Ikon dan tulisan tidak lagi membal/bergerak.
- Ikon Tambah posisi sama ukurannya dengan ikon lain (24px) dan berada di tengah kotak.
- File berubah: index.html, sw.js (cache edge-journal-v15), TODO.md, UPLOAD_ONLY_CHANGED_FILES.txt

## v2.8.5 — Performa per bulan satu data dengan Monthly gain
- Kartu Performa per bulan/minggu/hari/sesi sekarang memakai tahun dan bulan yang sama dengan Monthly gain dan Kalender (satu sumber: trade closed). Ganti tahun di Monthly gain → kartu ikut; pilih bulan di salah satunya → yang lain ikut.
- Hanya bulan yang ada datanya yang ditampilkan (dinamis). Jika tahun terpilih tidak punya data (mis. 2028) kartu disembunyikan, muncul lagi otomatis saat ada data.
- Tombol tahun ‹ 2026 › di kartu ini melompat ke tahun berikutnya/sebelumnya yang ada datanya.
- Mode Kunci menggabungkan data hanya pada tahun terpilih.
- Bulan, hari, dan sesi dihitung dengan zona waktu WIB yang sama seperti Monthly gain.
- File berubah: index.html, sw.js (cache edge-journal-v16), TODO.md, UPLOAD_ONLY_CHANGED_FILES.txt

## v2.8.6 — Hierarki penyaringan: Periode → Monthly gain → kartu Performa per bulan
- Kartu Performa per bulan/minggu/hari/sesi memakai data yang sudah lolos Periode, termasuk bulan/tahun yang dipilih di Monthly gain (satu data dengan kartu lain).
- Klik grafik bulan di Monthly gain (tahun berapa pun) → kartu hanya menampilkan bulan itu. Pindah tahun di Monthly gain → kartu ikut pindah.
- Kartu tidak lagi hilang: bila tidak ada data pada periode terpilih, kartu tetap tampil dengan pesan kosong. Klik "Semua waktu" untuk kembali normal (semua bulan).
- Tombol tahun di dalam kartu (v2.8.5) dihapus karena tahun diatur dari Monthly gain.
- File berubah: index.html, sw.js (cache edge-journal-v17), TODO.md, UPLOAD_ONLY_CHANGED_FILES.txt

## v2.8.7 — Menu bawah simpel, pop up layar penuh, format jam
- Menu bawah mengikuti contoh video: ikon + tulisan, tanpa kotak/pil, kelima menu sama ukuran (76×74 di layar 390). Menu aktif berwarna putih. Tombol tengah sekarang punya tulisan "Add trade".
- Tambah trade kembali berupa pop up, tetapi layar penuh tanpa jarak di atas. Berlaku juga untuk Edit trade, Close trade, dan konfirmasi hapus.
- Bagian "Screenshots / chart" dihapus dari form tambah/edit (paste gambar juga dinonaktifkan).
- Dua tombol di bawah (Calculate / Adjust risk & Save open trade; Batal & Save close; Batal & Ya hapus) sama besar dan simetris.
- Jam memakai titik dua (21:15, bukan 21.15) di form, jurnal, "Closed at", info sinkron, dan jam sesi (06:00–12:00).
- File berubah: index.html, sw.js (cache edge-journal-v18), TODO.md, UPLOAD_ONLY_CHANGED_FILES.txt

## v2.8.8 — Ikon di Advanced Statistics, menu bawah saat ditekan, Akun → Profil
- Advanced Statistics: tulisan di tombol diganti ikon dan disusun satu baris seperti menu bawah.
  - Performa: Bulan (kalender), Minggu (kalender rentang), Hari (kalender harian), Sesi (jam), Win/Loss (piala), Kunci (gembok terbuka/tertutup).
  - Grafik: Growth (grafik naik), Balance (timbangan), Profit (koin), Daily P&L (grafik pie), Drawdown (grafik turun).
  - Tombol tetap punya aria-label/title untuk aksesibilitas.
- Menu bawah: kotak biru bersudut tumpul hanya muncul selama ditekan dan langsung hilang saat jari dilepas (tanpa animasi lanjutan). Menu halaman aktif tetap ditandai warna putih.
- Menu dan halaman "Akun" diganti menjadi "Profil" (isi halaman tetap sama).
- File berubah: index.html, sw.js (cache edge-journal-v19), TODO.md, UPLOAD_ONLY_CHANGED_FILES.txt

## v2.8.9 — Account management di Profil, menu bawah tanpa animasi, menu tetap tampil di popup
- Halaman Profil: kartu "Akun trading" (4 tombol) diganti kartu Account management lengkap (tab Accounts / Deposit / WD / Add account / Backup, daftar akun dengan pilih & hapus, kartu Active account + Edit nama). Urutan: Account management → Sinkron online → Cloud backup → Export & share.
- Menu bawah: animasi kotak saat ditekan dihapus; hanya ikon + tulisan (halaman aktif tetap putih).
- Menu bawah tetap tampil di bawah popup Tambah trade, Edit, Tutup posisi, dan konfirmasi Hapus (popup tetap layar penuh di atas menu).
  - Saat popup terbuka, menekan menu lain menutup popup lalu pindah halaman; "Add trade" ditandai putih selama popup tambah terbuka.
- File berubah: index.html, sw.js (cache edge-journal-v20), TODO.md, UPLOAD_ONLY_CHANGED_FILES.txt

## v2.8.10 — Perbaikan Symbol & Tanggal di Tambah trade, simbol GOLD, form Add account di Profil
- Perbaikan: pilihan Symbol dan Tanggal & waktu di popup Tambah trade / Edit tidak muncul karena tertutup popup layar penuh. Sekarang daftar pilihan dan kalender tampil di atas popup (juga untuk Currency / First deposit di Add account).
- Symbol baru GOLD (untuk broker yang tidak memakai XAUUSD): ukuran kontrak 100, 1 pip = 0.10, hitungan P&L, pips, dan statistik sama dengan XAUUSD.
- Profil → Account management → Add account: label di atas kolom, kolom isi, tanggal, mata uang, dan tombol "Create account" bergaya sama seperti popup (lebih rapi).
- File berubah: index.html, sw.js (cache edge-journal-v21), TODO.md, UPLOAD_ONLY_CHANGED_FILES.txt

## v2.8.11 — Kartu Profitability bisa digeser, menu bawah hilang saat scroll
- Advanced Statistics → kartu Profitability: daftar statistik sekarang berupa slide yang digeser ke samping (maksimal 10 data per slide, dibagi rata: 8/8/8/7). Garis penanda slide di atas (kuning), nomor slide dan tombol "GESER ›" di bawah; garis penanda juga bisa diketuk.
- Menu bawah: otomatis tersembunyi saat halaman di-scroll ke bawah dan muncul lagi hanya setelah kembali ke kepala halaman. Tetap tampil saat popup Tambah/Edit/Hapus terbuka dan saat pindah halaman.
- File berubah: index.html, sw.js (cache edge-journal-v22), TODO.md, UPLOAD_ONLY_CHANGED_FILES.txt

## v2.8.12 — Active account di atas, menu Performance = kembali ke halaman utama
- Profil → Account management → tab Accounts: kartu ACTIVE ACCOUNT sekarang di paling atas, daftar akun di bawahnya (berlaku juga di popup Account management).
- Performance: saat sedang di Advanced Statistics (atau Trader DNA), cukup tekan menu "Performance" di bar bawah sekali untuk kembali ke halaman utama Performance (tanpa tombol kembali di atas).
- File berubah: index.html, sw.js (cache edge-journal-v23), TODO.md, UPLOAD_ONLY_CHANGED_FILES.txt

## v3.0.0 — Struktur folder baru (repositori baru edge-journal-v3.0.0)
- Kode dipecah dari satu index.html besar menjadi folder: css/ (10 file berurutan), js/lib, js/components, js/stats, js/pages, js/firebase, assets/, docs/.
- Perilaku aplikasi sama persis dengan v2.8.12 (CSS identik baris per baris; semua tes regresi lolos).
- File sisa proyek lama dihapus: server.js, package.json, app.config.ts, manus-routes.json, UPDATE_v2.4.2.md, GITHUB_UPLOAD.md, icon-maskable-512.png.
- Service worker memakai nama cache baru ("ej3-...") dan hanya membersihkan cache miliknya sendiri; daftar file precache mengikuti struktur baru.
- Rencana berikutnya: import riwayat trade MT5 (CSV/Excel dari portal broker) bila sudah ada contoh berkasnya.

## v3.1.0 — Screenshot Trade Entry (Beta)
- Tombol + di My Journal sekarang membuka menu kecil: "Manual Trade Entry" dan "Screenshot Trade Entry (Beta)". Tombol "Add trade" di header dan bar bawah tetap langsung ke form manual.
- Screenshot Trade Entry: pilih gambar dari galeri -> layar "Membaca data trade dari screenshot..." -> form Tambah trade terisi (symbol, arah, tanggal & waktu, entry, exit, lots, SL, TP, biaya) untuk diperiksa lalu disimpan.
- Pembaca teks (OCR) memakai Tesseract.js dari jsDelivr, dimuat hanya saat fitur dipakai dan berjalan di HP (gambar tidak dikirim ke server). Pemakaian pertama perlu internet (unduhan beberapa MB), berikutnya biasanya lebih cepat karena disimpan browser.
- Format yang dikenali: Riwayat posisi MT5 (Android/iOS), tampilan "GOLD, buy 0.04 ..." beserta baris harga. Jika posisi diketuk sehingga detail terbuka (tiket, waktu Buka, S/L, T/P, Swap, Komisi), semua kolom terisi lengkap; tanpa detail, waktu buka/SL/TP harus diisi manual.
- Jam server MT5 diubah ke WIB. Pilihan zona waktu ada di form (default GMT+2/GMT+3 otomatis mengikuti jam musim panas AS) dan diingat di perangkat.
- Profit memakai angka bersih dari MT5 (profit + swap + komisi). Nomor tiket disimpan (mt5Ticket) untuk peringatan jika tiket yang sama dicatat dua kali.
- v3.1.1: satu screenshot berisi beberapa posisi dibaca sekaligus. Muncul daftar posisi berinformasi lengkap (centang, bisa dimatikan) lalu "Simpan N trade" mencatat semuanya. Kartu yang belum diketuk (tanpa tiket/SL/TP) dilewati dan diberi tahu jumlahnya. Tiket yang sudah tercatat otomatis tidak dicentang.
- v3.2.0: React dinaikkan dari 18.3.1 ke 19.2.8. React 19 tidak lagi menyediakan berkas CDN biasa (UMD), jadi React + ReactDOM dibundel menjadi satu berkas lokal js/vendor/react-19.2.8.min.js (dari paket resmi npm). Manfaat: tidak bergantung CDN, bisa dibuka offline sejak pemasangan pertama. Untuk memperbarui React di masa depan: bundel ulang berkas itu dari paket npm react & react-dom versi baru, ganti namanya di index.html dan sw.js.
- v3.2.1: Screenshot Trade Entry bisa memilih banyak gambar sekaligus (tanpa batas tetap; dibaca satu per satu, ada penunjuk "Gambar 2 dari 5"). Posisi dari semua gambar digabung; tiket yang sama di dua screenshot dihitung sekali; hasil diurutkan terbaru dulu.
- v3.2.2: Splash Android menampilkan logo lagi. Ikon splash baru `assets/icon-maskable-v4-512.png` (latar gelap + logo biru-bolt 62,7% kanvas, meniru logo splash halaman) menggantikan ikon polos v3. Animasi splash halaman kini mulai langsung terlihat penuh (tanpa fade-in) dari titik yang sama sehingga tidak ada layar kosong di antara splash Android dan splash halaman. Catatan: Android menggeser logo splash-nya sendiri (±40 px naik) sekali di awal, tidak bisa dikontrol dari kode web. Gambar splash tersimpan di aplikasi terpasang: pasang ulang aplikasi dari Chrome agar berlaku. Footer Profil kini menampilkan versi React yang dipakai.
- v3.2.3: ikon aplikasi baru `icon-maskable-v5-512.png`: lingkaran biru bergradien + bolt putih di tengah kanvas gelap (ikon layar utama jadi berlogo seperti MT5, bukan lingkaran gelap polos). Menggantikan v4. Animasi splash: di tab browser kembali seperti sebelumnya (logo memudar masuk); hanya saat dibuka sebagai aplikasi terpasang (display-mode standalone) logo langsung tampil karena sudah terlihat di splash Android. Logo awal berbentuk bulat dan berubah menjadi kotak membulat saat menyusut.
- v3.2.4: export CSV/backup juga jalan di aplikasi Android (Capacitor) lewat Filesystem + Share; di browser tetap unduhan biasa.
- v3.2.5: getar tombol/menu di aplikasi Android (Capacitor) memakai plugin Haptics; plugin Filesystem/Share dipanggil lewat registerPlugin (mode alamat jarak jauh). Di browser tetap navigator.vibrate.
- v3.2.6: tombol "Tes getar" di Profil (melaporkan jalur getar yang dipakai dan pesan error plugin). Getar di aplikasi Android: jika plugin gagal otomatis kembali ke navigator.vibrate; durasi minimum 20 ms untuk motor getar linear.
- v3.2.7: getar di aplikasi Android memakai durasi yang sama dengan versi web (tanpa minimum 20 ms) agar selembut di web.
- v3.3.0: logo splash bersudut tumpul (radius ±21%, mengikuti gambar ikon dari pengguna). Ukuran awal animasi halaman = ukuran logo splash Android hasil ukur video: 47,11% lebar layar, tepat di tengah (bentuk bulat sebelumnya dihapus). Bagikan ke story: di aplikasi Android gambar disimpan ke cache lalu menu bagikan Android dibuka (Simpan dan Bagikan sama-sama memakai menu itu); pembuatan gambar tidak lagi menunggu font lebih dari 0,8 detik (sebelumnya "Menyiapkan gambar…" bisa beberapa detik).
- File baru: js/lib/mt5-parse.js, js/lib/ocr.js, js/components/screenshot-entry.js. File berubah: index.html, sw.js (cache ej3-3.1.0), js/app.js, js/pages/journal.js, js/components/trade-modals.js, js/lib/format.js, css/10-profile-add-trade.css.
- v3.3.1: logo splash kembali bulat penuh (sesuai permintaan, dari awal sampai akhir animasi, tanpa berubah jadi kotak tumpul). Ukuran awal animasi = lingkaran splash Android hasil ukur video terbaru: 48,8% lebar layar, tepat di tengah. Ikon splash Android digambar sebagai vektor lingkaran (splash-res di repo Android) agar tidak bergantung pada gambar dari alat pembuat ikon.
- v3.3.2: perbaikan transisi splash Android → web berdasarkan video: (1) di repo Android, latar ikon splash kini memuat kotak gelap #090D18 sehingga HyperOS tidak lagi mengisi sudut dengan hitam (kotak hitam di belakang lingkaran hilang); (2) lingkaran web mulai dengan ukuran sama dengan lingkaran Android (47,2% lebar layar, bukan 48,8%) dan dipusatkan ke tengah layar penuh (bilah status menggeser halaman web ±43 px ke bawah, dikoreksi lewat --sy); mode "tanpa fade-in" kini juga aktif di aplikasi Capacitor (sebelumnya hanya display-mode standalone).
- v3.3.3: ikon aplikasi bulat penuh tanpa cincin gelap. Ikon "maskable" baru (icon-maskable-v6-512.png) berupa gradasi biru memenuhi seluruh kanvas (bukan lingkaran kecil di atas latar gelap), sehingga pemotongan bulat oleh launcher menghasilkan lingkaran biru bersih. Ikon biasa icon-192/512 kini lingkaran penuh; apple-touch-icon memakai ikon penuh v6. Di repo Android: icon-background.png dan icon-only.png diganti gradasi penuh tanpa transparansi (sebelumnya kotak tumpul di atas transparan, yang diisi hitam oleh HyperOS). Ikon di layar utama yang sudah terpasang sebagai PWA mungkin perlu dihapus lalu dipasang ulang agar gambarnya diperbarui.
- v3.4.0: tampilan dan desain TIDAK berubah (tetap seperti v3.3.3; percobaan tema v4 "Liquid Glass"/"Telegram Glass" dibatalkan). Perubahan hanya pada pengelolaan berkas: web dan pembungkus Android (folder android-app/) digabung dalam satu repositori dengan satu release.zip dan satu workflow (.github/workflows/build-apk.yml). APK dibangun hanya bila zip berisi android-app/ atau tombol Run workflow ditekan; alamat web untuk APK diisi otomatis dari nama repositori.
- v3.4.1: bilah status Android (area paling atas, sebelumnya hitam) kini berwarna #0b1020 mengikuti warna dasar aplikasi, sama seperti di Chrome. Memakai plugin @capacitor/status-bar (ditambah di android-app/package.json dan capacitor.config.json) plus pemanggilan cadangan di js/pwa.js. Perlu APK baru (release.zip berisi android-app/).
- v3.4.2: (1) susunan logo splash disamakan dengan logo header halaman utama: perbandingan ukuran logo : judul : subjudul : jarak persis seperti header (30 : 13 : 8 : 10), blok tulisan setinggi logo sehingga rata atas-bawah dan sejajar tengah; ukuran menyesuaikan lebar layar. (2) Area hitam di atas saat splash Android: tema peluncuran diberi statusBarColor #090d18 dan tema aplikasi #0b1020 lewat android-app/patch-theme.js, dijalankan otomatis oleh hook capacitor:sync:after di package.json (tanpa mengubah workflow).
- v3.5.0: menu bawah baru (pilihan nomor 2): tombol Add trade di tengah berbentuk lingkaran biru menonjol ke atas dengan lengkung pada alas menu; tab lain tetap ikon + label. Seluruhnya di css/11-nav-center.css (hanya layar ≤760 px). Menu yang disembunyikan saat gulir kini turun sepenuhnya termasuk tombol menonjol.
- v3.5.1: menu bawah dikecilkan: ikon 21 px, tulisan 10 px, tombol tengah 50 px, tinggi menu 60 px (sebelumnya 72 px) sehingga garis batas atas menu lebih rendah.
- v3.5.2: ukuran tampilan dibuat tetap: aplikasi tidak bisa diperbesar dengan cubit dua jari dan ketuk dua kali tidak memperbesar (viewport maximum-scale=1 + user-scalable=no, css/12-no-zoom.css dengan touch-action: pan-x pan-y, dan penahan gesturestart untuk iOS). Gulir normal tetap bisa.
- v3.5.3: menu bawah: garis batas atas kini naik melengkung membungkus tombol tengah (bukit, bukan lekukan ke dalam); ikon dan tulisan 4 tab lain diletakkan tepat di tengah tinggi menu.
- v3.5.4: menu bawah: tombol tengah kini berada penuh di dalam menu (garis atas rata setinggi puncak lingkaran, tanpa bukit/lekukan). Kelima tab berukuran sama (ikon 21 px, tulisan 10 px, sejajar satu baris); hanya ikon Add trade yang berlatar lingkaran biru. Tinggi menu 68 px.
- v3.6.0: menu bawah dibuat persis seperti contoh nomor 3 (pilihan pengguna): menu rata tinggi 74 px, tab aktif berikon tebal, tombol Add trade kotak biru bersudut sedang yang sedikit menonjol. Hasil tangkapan layar identik piksel demi piksel dengan gambar contoh nomor 3.
- v3.6.1: menu bawah: tulisan "Add trade" dihilangkan (tetap ada untuk pembaca layar) dan tombol kotak biru tidak lagi menonjol ke atas; tombol sejajar tepat di tengah tinggi menu bersama ikon dan tulisan tab lain.
- v3.7.0: kartu utama Performance memakai desain D "Ringkas" (baris rincian minggu · hari · sesi · posisi memakai logika kartu Performa per bulan; Bulan terbaik & Drawdown terdalam tetap sejajar satu baris; file css/14-hero-designs.css). Skala kandel ditambah Minggu (gabungan D1 Senin–Jumat) dan Bulan (gabungan minggu). Grafik Performance bisa diganti Kandel / Garis (tombol di bawah grafik). Kandel dibentuk dari trade (P&L kumulatif): H1 = per jam masuk, Sesi = gabungan H1 per sesi (Asia/London/New York), D1 = gabungan sesi per hari trading (mulai 06:00 WIB). Geser grafik untuk melihat riwayat, ketuk kandel untuk melihat O/H/L/C. Pilihan jenis dan skala diingat di perangkat. File baru: js/components/candle-chart.js, css/13-chart-tools.css.
- v3.7.1: tombol ganti grafik disatukan jadi satu sakelar (kandel/garis) dengan thumb yang bergeser dan animasi tumbuh/fade seperti contoh; skala kandel disingkat 1H · 1S · 1D · 1W · 1M dan ditambah 1Y (kandel tahunan dari gabungan kandel bulanan); versi aplikasi Android 1.0.9 (android-app/package.json "version" dibaca oleh patch-theme.js dan menimpa versionName).
- v3.7.2: mode Garis memakai bingkai yang sama dengan Kandel: informasi di kiri atas (tanggal/sesi · jumlah trade, P&L), sumbu harga di kanan, label waktu di bawah, skala 1H–1Y, geser dan ketuk titik; animasi garis tergambar saat berganti.
- v3.7.3: rincian periode di kartu utama jadi 6 data: tahun · bulan · minggu · hari · sesi · posisi (dua kolom baru: tahun dan bulan); ikon dompet di bawah ACTIVE ACCOUNT ditampilkan kembali.
- v3.7.4: rincian periode di kartu utama: kolom "posisi" dihapus (sudah ada di dasbor bawah); tinggal tahun · bulan · minggu · hari · sesi.
- v3.7.5: rincian periode (tahun · bulan · minggu · hari · sesi) kembali satu baris sejajar dengan pemisah tegak, bukan bertingkat.
- v3.7.6: baris rincian periode dibuat tepat di tengah antara dua garis (jarak atas = jarak bawah).
- v4.0.0: kartu utama Performance diringkas lagi: enam metrik (Win rate, Profit Factor, Total Trades, Avg. R:R, Perolehan Pips, Best Day) menjadi satu strip bergaris tegak tanpa kotak; tombol aksi menjadi tiga dalam satu baris dengan nama pendek Share / Stats / DNA (nama lengkap tetap untuk pembaca layar). PRD belum diperbarui (rencana: diperbarui setelah perbaikan selesai, sekitar sebulan lagi).
- v4.1.0: grafik utama 2× lebih tinggi; default 120 kandel di semua skala (1H/1S/1D/1W/1M/1Y); cubit dua jari untuk zoom (titik di antara jari tetap di tempat), geser satu jari, ketuk tombol skala (termasuk yang aktif) mengembalikan tampilan awal; strip metrik dan tombol Share/Stats/DNA dikecilkan sesuai gambar acuan.
- v4.2.0: grafik utama bergaya MT5: geser bebas ke segala arah (termasuk ruang kosong di kanan), cubit dua jari mendatar = zoom waktu dan menegak = zoom harga, titik di antara jari tidak bergerak (tidak lagi terkunci ke kandel terbaru), tekan tombol skala (1H/1S/1D/1W/1M/1Y) mengembalikan ke posisi awal.
- v4.3.0: tampilan awal grafik di semua skala: jika kandel kurang dari 120 maka yang ada saja memenuhi lebar (mulai dari kiri), makin banyak kandel makin mengecil dan maju sampai 120; kurang dari 8 kandel tetap mulai dari kiri; setelah 120, kandel terbaru di kanan.
- v4.4.0: info grafik menambah baris Naik/Turun (P&L, %, pips) murni dari posisi dalam kandel yang dipilih (1 posisi = info 1 posisi; kandel 1S London berisi 2 posisi = jumlah 2 posisi); My Journal menampilkan % dan pips di kartu trade, header hari, dan header minggu (% dihitung dari modal awal akun, sama dengan Pertumbuhan).
- v4.5.0: baris posisi · $ · % · pips di header hari dan minggu My Journal dibuat satu baris empat kolom sejajar; login: ikon mata untuk melihat password, email diingat, kolom dikenali pengelola sandi; info grafik: tulisan Naik/Turun diganti ikon segitiga, ukuran dan jarak huruf disamakan dengan baris O/H/L/C.
- v4.6.0: info kandel di grafik disusun ulang (bentuk E): segitiga + angka perubahan besar + %, lalu pips | O H L C (mode garis: pips | P&L); tinggi area info disesuaikan.
- v4.7.0: ketuk dua kali pada kandel di grafik membuka My Journal berisi hanya posisi dalam kandel itu (1H/1S/1D/1W/1M/1Y sesuai batas waktunya), dengan kartu ringkasan jumlah posisi · $ · % · pips dan chip filter yang bisa dihapus.
- v4.7.1: My Journal dari ketuk-2x kandel ditampilkan ringkas tanpa informasi ganda: hanya kartu 'Hasil kandel' (dengan tombol X) dan daftar posisi (tanggal + jam di tiap kartu); header minggu/hari, filter dan penghitung disembunyikan.
- v4.7.2: ketuk-2x kandel membuka My Journal dengan tampilan lengkap seperti biasa (pencarian, filter, penghitung, header minggu/hari, kartu posisi) tetapi hanya berisi posisi dalam kandel itu; chip di samping Long & Short menampilkan nama kandel (mis. 29 Sep · Asia); ketukan kedua tidak lagi ikut menekan header minggu.
- v4.8.0: ketuk-2x kandel 1M (bulan) membuka My Journal dengan kartu utama bulan lalu satu kartu per minggu; ketuk-2x kandel 1Y (tahun) menampilkan kartu utama tahun lalu satu kartu per bulan. Membuka kartu minggu menampilkan grafik kandel 1H·1S·1D, info per hari, lalu posisi; membuka kartu bulan menampilkan grafik 1H·1S·1D·1W lalu kartu minggu. Header lengkap (cari, status, Long&Short, chip, All/Open/Closed) tetap ada.
- v4.8.1: kartu bertingkat bulan/tahun disederhanakan: kartu minggu (dari kandel bulan) dan kartu bulan (dari kandel tahun) kini hanya menampilkan grafik, tanpa info per hari / kartu turunan di bawahnya; grafik di dalam kartu tidak bisa dicubit, di-zoom atau digeser (semua kandel periode tampil, pilihan timeframe tetap ada).
- v4.9.0: halaman utama My Journal kini bertingkat Tahun → Bulan (grafik 1H·1S·1D·1W) → Minggu (tanpa grafik). Posisi hanya tampil untuk kandel yang diketuk: 1D/1S/1H = posisi kandel itu; 1W = kartu semua minggu dalam bulan (kartu kandel ditandai). Tanpa ketukan tidak ada daftar posisi. Posisi yang masih open tampil di atas. Pencarian/filter status/arah tetap bekerja; memilih tanggal kalender atau ketuk-2x kandel memakai tampilan lama.
- v4.9.1: posisi open tidak lagi tampil di All/Closed (hanya posisi closed di tampilan Tahun→Bulan→Minggu); filter Open hanya menampilkan daftar posisi open, tanpa kartu tahun/bulan di bawahnya.
- v4.9.2: tombol + (tambah trade) ikut bersembunyi bersama menu bawah saat scroll ke bawah, dan muncul lagi saat scroll ke atas / di kepala halaman.
- v4.9.3: menu bawah dan tombol + tidak lagi muncul kembali saat layar diketuk; keduanya tetap tersembunyi sampai halaman kembali ke atas (perbaikan: ketukan dulu dianggap 'konten scroll hilang').
- v4.9.4: saldo di Account management (Saldo saat ini, daftar akun, tab Deposit/WD) dan di menu akun kini sama dengan 'Sekarang' di Performance (modal setelah deposit/WD + total P&L trade closed); sebelumnya hanya menampilkan modal tanpa profit sehingga turun setelah WD profit.
- v4.9.5: ketuk-2x kandel 1M/1Y dari Performance kini memakai logika yang sama dengan halaman utama My Journal: kartu bulan dengan grafik yang kandelnya bisa diketuk (1D/1S/1H = posisi kandel itu, 1W = kartu semua minggu); 1Y menampilkan kartu tahun lalu kartu bulan, 1M langsung kartu bulan. Tampilan lama dengan kartu minggu yang membuka grafik dihapus.
- v4.10.0: layar pembuka baru (desain 8A): latar navy aplikasi dengan kilau biru lembut, logo besar di tengah, nama dan subjudul di bawahnya, bilah pemuat biru–hijau di dasar; animasi logo mengecil dari lingkaran splash Android ke posisi atas lalu teks naik muncul.
- v4.10.1: semua logo di dalam aplikasi diseragamkan berbentuk lingkaran seperti layar pembuka 8A: logo header, logo halaman login (atas dan di dalam gambar), ditambah kilau biru; ikon PWA/Android sudah lingkaran.
- v5.0.0: 10 desain header baru + header lama, bisa dicoba langsung: Profil → "Tampilan header" (11 pilihan, tersimpan di perangkat, bawaan tetap header lama). File baru: js/components/app-header.js, css/15-header-variants.css.
- v5.1.0: design system. Satu font (Manrope, DM Mono dihapus) dengan angka sama lebar; file baru css/16-design-system.css berisi token sudut (6/10/14/20px), skala font (10/12/14/16/20/28), tinggi kontrol (32/40/48), jarak kelipatan 4. Semua CSS lama dipetakan ke token (27 ukuran sudut jadi 4, 46 ukuran font jadi 6). Header nomor 4 (Simetris tengah) dan 8 (Judul besar halaman) dihapus; sisa 8 gaya + standar.
- v5.1.1: tab Account management satu baris; jarak tepi halaman (atas dan samping) dipersempit jadi 8px; semua gaya header setinggi standar (72px); pemilih "Tampilan header" dipindah dari Profil ke halaman Tools.
- v5.1.2: halaman Advanced Statistics dan Trader DNA ikut jarak samping 8px; tinggi grafik di Performance menyesuaikan tinggi layar otomatis sehingga kartu utama dan tombol Share/Stats/DNA muat penuh di atas menu bawah (jarak 8px).
- v5.1.3: kartu utama Performance langsung pas sejak tampilan pertama (tidak ada animasi menyesuaikan/menarik ke bawah): tinggi grafik dihitung sebelum layar digambar dan diingat per ukuran layar.
- v5.1.4: tombol aksi di judul halaman (ikon di Tools, Add trade di My Journal) sejajar dengan judul; kotak tanggal kalender hampir persegi dengan "5 posisi" satu baris; kartu Restore Last Backup dirapikan (input file tidak tampil, tombol seragam).
- v5.1.5: halaman Kalender dari header disamakan dengan kalender Advanced Statistics (bahasa Indonesia, kotak hampir persegi, jarak tepi 8px); penanda hari/minggu/bulan di Performa per bulan dikecilkan; di My Journal, ketuk kandel 1W menampilkan semua posisi minggu itu per hari (selain kartu minggu dalam bulan).
- v5.1.6: kartu Tahun/Bulan di My Journal dan kandel 1M/1Y mengikuti tanggal kalender (sama dengan Advanced Statistics): posisi 1 Januari 2027 dini hari kini masuk Tahun 2027, bukan Desember 2026.
- v5.1.7: kartu Tahun di My Journal berwarna ungu (seperti tombol DNA) dan kartu Bulan berwarna biru (seperti tombol Stats) supaya mudah dibedakan; kartu Minggu tidak berubah.
- v5.1.8: warna My Journal: hanya kartu Tahun berwarna biru, Bulan dan Minggu polos (sorotan minggu dihapus); ukuran kartu Tahun/Bulan/Minggu/Posisi dikembalikan ke ukuran lama; sudut kartu lebih bulat seperti dulu (kartu 16px, tombol 10px, panel/sheet 22px).
- v5.1.9: Risk % di form Tambah/Edit trade (manual & screenshot) kini = Risk USD / saldo awal akun x 100, jadi ikut berubah saat lot diubah dan sama dengan persen P&L di kartu posisi; saran lot 1% risiko memakai dasar yang sama.
- v5.1.10: tulisan "Kandel 1W · Minggu … · N posisi" (dan versi untuk kandel lain) di My Journal dihapus karena infonya sudah ada di kartu di atasnya.
- v5.1.11: My Journal saat pertama dibuka semua kartu tertutup (hanya kartu Tahun yang tampil); kartu Tahun, Bulan terbuka manual dengan diketuk. Pengecualian: saat dibuka dari Performance (ketuk kandel/kartu), kartu terkait tetap terbuka otomatis.
- v5.2.0: Screenshot Trade Entry kini bisa membaca gambar GRAFIK MT5 yang menampilkan posisi open (garis BUY/SELL, TP, SL): entry, SL, TP, arah, lot, dan simbol terisi otomatis dan disimpan sebagai posisi OPEN (waktu buka diisi waktu sekarang karena tidak ada di gambar). Label "Beta" diganti "Pro".
- v5.2.1: pilihan gaya menu bar bawah di Tools (di bawah Tampilan header): Standar (lama), Kapsul gelap, Datar + titik, Mengambang + chip. Pilihan tersimpan di perangkat.
- v5.2.2: menu bawah gaya Kapsul gelap & Mengambang + chip tidak lagi menabrak kartu paling bawah: ruang bawah halaman kini otomatis mengikuti tinggi menu bawah (termasuk jaraknya dari tepi layar).
- v5.2.3: kartu utama Performance saat belum ada data (akun kosong / periode tanpa trade) kini juga menyesuaikan tinggi layar seperti saat ada data, tidak lagi menembus menu bawah.
- v5.2.3 (tambahan): tinggi kartu utama juga memperhitungkan jarak menu bawah mengambang (gaya Kapsul/Chip), dan nilainya diingat per gaya menu.
- v5.2.4: menu bawah gaya Kapsul/Chip kini berjarak 8px dari tepi kiri, kanan, dan bawah (sama dengan jarak kartu); header Kartu mengambang jarak sisinya 8px dan tanpa spasi tambahan di bawahnya (jarak ke kartu utama 8px).
- v5.2.5: jarak tepi kiri-kanan disamakan 8px di SEMUA varian header (standar, 1, 2, 3, 5, 6, 7, 9, 10) dan semua halaman (sebelumnya 0–16px); header detail Performance tidak lagi menjorok 1px.
- v5.2.6: gaya menu bawah ke-4 'Datar + pil' (bar penuh, garis tipis di atas, hanya ikon, pil lebar di menu aktif seperti contoh).
- v5.2.7: header atas hanya tampil di halaman utama (Performance); My Journal, Tools, Profil tanpa header (langsung judul halaman). Warna bilah status atas kini otomatis sama dengan warna layar di bawahnya di semua halaman dan modal (satu warna, tanpa pita beda warna).
- v5.2.8: My Journal, Tools, Profil didesain ulang (opsi A): tulisan kecil di atas judul dihapus, bagian datar tanpa kartu besar, ukuran lebih kecil; pilihan gaya header & menu bawah jadi baris yang membuka lembar pilihan. File baru css/18-flat-pages.css.
- v5.2.9: Account management & Risk calculator jadi kartu; tombol Edit sejajar nama akun; ikon di judul Tools dan tombol '+ Add trade' di My Journal dihapus; jarak tepi kiri-kanan Tools, Profil, My Journal 20px (halaman utama tetap 8px).
- v5.3.0: Account management & Risk calculator jadi baris ringkas yang dibuka dengan sentuhan; Risk calculator baru (Long/Short, lot atau risk %, saldo akun, risk/reward nominal dan %, saran lot, buat posisi); Profil punya sapaan dengan lingkaran inisial; judul Tools & Profil lebih lega. File baru js/components/risk-calc.js.
- v5.3.1: di Profil, Sinkron online, Cloud backup, dan Export & share juga jadi baris ringkas yang dibuka dengan sentuhan (sebelumnya masih terbuka).
- v5.3.2: jarak antar baris di Profil dan Tools dilonggarkan (padding atas-bawah 16px, tinggi baris 68px).
- v5.4.0: Tools > Tampilan aplikasi: mode terang/gelap/otomatis, 5 tema warna (Midnight Blue, Pure Black, Emerald, Amber, Ocean Cyan), pilihan font (Manrope, Inter, Poppins, Nunito, Plus Jakarta Sans, Sistem). Semua warna CSS/grafik jadi variabel (css/00-colors.css + js/lib/color-table.js + js/lib/appearance.js).
- v5.5.0: 5 tema hitam-putih baru (Putih·Hitam, Abu-abu·Hitam, Midnight·Hitam, Midnight·Putih, Pure Black·Putih), 6 font baru (Roboto, Montserrat, DM Sans, Lexend, IBM Plex Sans, JetBrains Mono), 'Lihat selengkapnya' di dialog tema & font; --onacc untuk teks di atas aksen. APK 1.1.0: splash awal Android 12+ ikut mode terang/gelap HP (workflow build-apk.yml perlu diganti manual).
- v5.6.0: Tema warna & font jadi daftar geser ke samping (5 per halaman, 23 tema, 25 font); 8 palet pilihan ditambahkan ke tema utama; "Warna sendiri" dengan input kode hex + pemilih warna.
- v5.6.1: Daftar tema/font pas 5 baris tanpa intipan halaman berikutnya; logo Zap di header selalu terbaca di semua tema (warna ikon mengikuti --onacc).
- v5.7.0: 28 tema aplikasi (terang & gelap) dari gambar rujukan menggantikan tema warna lama; nama, Canvas/Surface/Ink/Primary/Soft, gradient, radius 18px, shadow & aturan tema diterapkan; baris "Bandingkan rasa kartu" (Ber-efek / Tanpa efek) di Tools > Tampilan aplikasi; aturan umum (padding kartu 20px, jarak 16px, judul 600-700).
- v5.8.0: Halaman utama bertemplate: 6 template baru (Dasbor biru, Organik hijau, Serif emas, Tegas biru, Hijau bersih, Kaca lembut) + Standar = 7 pilihan; tiap template membawa header, isi, dan menu bawah sendiri yang juga bisa dipilih terpisah di Tampilan header/menu bawah; urutan Tools > Tampilan aplikasi: Halaman utama, Mode, Tema, Font, Bandingkan rasa kartu, Tampilan header, Tampilan menu bawah.
- v5.8.1: Template halaman utama dirapikan: header template hanya di halaman utama (My Journal, Tools, Profil tanpa header); huruf minimal 11px; kartu dan metrik tersusun 2–3 kolom sesuai lebar layar (diuji 360 dan 412 px, termasuk font lebar); label sumbu grafik diperbesar; caption dekoratif menu bawah dihilangkan; tidak ada lagi teks terpotong atau bertumpuk.
- v5.8.2: Template Serif emas & Tegas biru dihapus (sisa 4 template, dinomori ulang: Dasbor biru, Organik hijau, Hijau bersih, Kaca lembut; pilihan lama otomatis kembali ke Standar); Template 2 tanpa header (langsung "Halo, Trader!"), chip grafik 1H·1S·1D·1W·1M·1Y seperti standar; Insight Minggu Ini + Catatan Jurnal sejajar & Statistik Trading 6 kolom satu baris seperti semula; menu bawah semua template berukuran sama dengan menu standar (ikon 25px, tulisan 12px, tepi 6px); tepi kiri-kanan kartu 8px dan jarak antar kartu 8px sama dengan halaman standar.
- v5.8.3: Bilah status/batas atas halaman template satu warna penuh (kilau latar memudar dari bawah tepi atas); kotak bayangan di ikon Trading pada gaya menu bawah 1-4 saat efek aktif dihilangkan; menu bawah Organik hijau/Hijau bersih/Kaca lembut solid (kartu tidak tembus di belakang menu, T2 datar seperti standar); Statistik Trading T2 label disingkat (PF, Trade, Avg R:R, Pips, Terbaik) di layar sempit; grafik Hijau bersih kini berfungsi dengan timeframe standar 1H·1S·1D·1W·1M·1Y (ketuk batang untuk memilih); grafik Kaca lembut menyesuaikan lebar (kandel lebih sedikit tidak lagi menumpuk di kiri).
- v5.8.4: Organik hijau, Hijau bersih, Kaca lembut memakai menu bawah "Datar + pil" (menu bawah template lama 2/3/4 dihapus dari daftar, pilihan lama otomatis jadi Datar + pil; kembali ke Standar ikut mengembalikan menu); header Organik hijau & Hijau bersih satu baris (logo, judul, kalender, akun; menyempit otomatis di layar kecil); Statistik Trading Organik hijau 6 kolom satu baris dengan lebar menyesuaikan isi seperti kartu standar; jarak kartu terakhir ke menu bawah disamakan dengan halaman standar.
- v5.8.5: Organik hijau, Hijau bersih, Kaca lembut pas satu layar (grafik memanjang/memendek mengikuti tinggi layar HP, tanpa celah kosong di atas menu bawah dan tanpa scroll bila muat; Dasbor biru tidak diubah); header Organik hijau dihapus lagi (mulai dari Halo, Trader!).
- v5.8.6: Layar pembuka ikut mode dan tema di dalam aplikasi (bukan mode HP): layar web ikut template halaman utama (latar Organik hijau/Kaca lembut/Dasbor biru/Hijau bersih); splash bawaan Android (Android 13+) memakai gaya per tema x mode lewat plugin EjTheme (android-app/gen-splash.js + native/*.java), berlaku pada peluncuran berikutnya dan butuh APK baru; bila langkah ini gagal di build, APK dibangun dengan splash lama.
- v5.8.7: Jarak antar kartu seragam 12px di My Journal (tahun, bulan, grafik, tanggal, kartu posisi) dan Advanced Statistics (sebelumnya 16/24/32px campur); atur lewat --gap-j di css/20-effects.css.
- v5.8.7 (APK 1.2.1): perbaikan build APK — plugin splash memakai Activity.getSplashScreen().setSplashScreenTheme (sebelumnya salah memanggil Context.setSplashScreenTheme sehingga kompilasi Java gagal).
- v5.8.8 (APK 1.2.2): logo splash Android vektor biasa (tanpa garis kotak); jendela aplikasi + WebView ikut warna tema sejak peluncuran (tanpa jeda hitam, EjTheme.setSplash menyimpan bg); layar masuk memakai warna tema (tanpa gambar grafiti); tepi atas: header tanpa blur (transparan di atas, solid saat digulir), baris teratas rata = warna bilah status (css/22-edge.css); ikon peluncur putih dengan petir biru (android-app/assets).
- v5.8.9 (APK 1.2.3): tampilan satu halaman penuh (edge-to-edge) — bilah status transparan, latar/ornamen halaman menerus sampai atas layar di login, halaman utama, semua halaman & modal. Native: MainActivity setDecorFitsSystemWindows(false) + listener inset (nav bar/keyboard), plugin EjTheme.getInsets → CSS --sat + html[data-edge]; saat scroll html[data-sc] menampilkan strip warna solid di area status. Jika plugin/edge gagal otomatis kembali ke perilaku lama.
- v5.9.0 (APK 1.2.4): Template 2 Organik hijau tata letak baru (4 kartu ringkasan sebaris ikon di atas, Insight + pil Performa Solid sebaris judul, Catatan Jurnal kartu hijau); +20 tema warna (29-48, seri Soft & Muted: Soft Blue CRM … Pale Coral Community, terang+gelap, 100% data sheet) → total 48 tema; +40 font (7 gaya Apple: SF Pro, SF Rounded, Helvetica Neue, Avenir Next, Futura, New York, SF Mono — di Android memakai font pengganti Google yang mirip; 33 font Google) → total 65 font; pemuat font mencoba ulang dengan bobot lebih sedikit bila ditolak; splash Android ikut 49 tema (98 gaya).
- v5.9.1 (APK 1.2.5): kartu Template 2 (4 kartu ringkasan, Insight, Catatan Jurnal) dibuat ulang dengan ukuran, jarak, dan tata letak mengikuti gambar rujukan secara proporsional (satuan M(N) = piksel gambar rujukan, skala otomatis mengikuti lebar layar); kartu Catatan memakai grid ikon+judul+deskripsi, tombol pil penuh; batas bawah huruf 9,5-12px agar tetap terbaca.
- v5.9.2 (APK 1.2.6): Template 1 Dasbor biru disusun persis gambar rujukan (header satu baris; Total P&L + sparkline; 4 kartu & 6 statistik sebaris dengan ikon kotak; Equity Curve di samping P&L Breakdown + Instruments; Recent Trades tanggal lengkap; Daily P&L + Risk Metrics sebelahan) dan kini muat satu layar HP seperti template lain (grafik Equity memanjang/memendek mengikuti tinggi layar, useTplFit); ukuran mengikuti lebar layar (satuan H(N,min) + faktor --fk untuk layar sempit); baris Share/Stats/DNA tetap ada, dipadatkan.
- v5.9.3 (APK 1.2.7): Template 1 Dasbor biru memakai header 'Hijau bersih' (id 15) dan menu bawah 'Standar (lama)' (id 0) persis screenshot; header/menu khusus Template 1 dihapus dari pilihan dan pengaturan lama (11/5) dimigrasi otomatis; Recent Trades menampilkan 7 posisi (sebelumnya 4); halaman utama kini memenuhi tepat satu layar HP: useT1Fit mengatur tinggi minimum sesuai sisa layar di atas menu bawah, kartu Equity Curve menyerap sisa ruang lewat flex (tanpa celah di atas menu, jarak 8px), dan kepadatan otomatis data-d 1-3 hanya aktif bila isi lebih tinggi dari layar (HP pendek).
- v5.9.4 (APK 1.2.8): Template 1 Dasbor biru dibangun ulang dengan ukuran, jarak, ukuran huruf dan letak ikon proporsional persis gambar rujukan lebar 1440 (tanpa batas minimum huruf yang membuat padat): kartu hero, 4 kartu ringkasan, 6 kartu statistik (ikon kotak lembut kanan-bawah, ikon lebih besar), Equity Curve + chip, P&L Breakdown (cincin lebih tebal), Instruments, Recent Trades 7 baris (baris/kolom persis rujukan), Daily P&L dan Risk Metrics. Muat satu layar HP: useT1Fit memilih skala vertikal terbesar (--dk 1..0.5) yang muat, grafik menyerap sisa, jarak ke menu bawah 8px.
- v5.9.5 (APK 1.2.9): Template 1 dirapikan lagi persis gambar rujukan: posisi label/angka kartu ringkasan, judul tiap kartu, jarak atas/bawah/samping dalam kartu hero, Instruments, Recent Trades, Daily P&L, Risk Metrics diukur ulang dan disamakan (selisih <=1%); bila layar tidak cukup, baris Recent Trades dikurangi otomatis (7 -> 4) dan baru jarak dipadatkan sedikit, sehingga ukuran dan jarak kartu tetap seperti gambar; teks TRADES di cincin disembunyikan saat sangat padat; layar 360px mendapat ikon dan huruf kartu ringkasan yang lebih kecil agar tidak terpotong.
- v5.9.6 (APK 1.2.10): Template 1 kartu Daily P&L tidak lagi menyisakan ruang kosong di bawah: baris Daily P&L ditambah (maks 5) dan jumlahnya adaptif mengikuti layar HP bersama Recent Trades (7/5 baris, 6/4, 6/3, 5/3, 4/3), baris Daily P&L meregang mengisi kartu, kartu Risk Metrics ikut rata; bar Daily P&L negatif kini merah.
- v5.9.7 (APK 1.2.11): Tema X / Twitter: baut petir logo di header (Template 1/3 dan semua header) kini selalu kontras lewat --ej-lgf, dan logo layar pembuka memakai --ej-spf/--ej-spg (tidak lagi hitam/putih polos); semua 48 tema dicek terang/gelap. Halaman Tools, Profil, My Journal kini bergaya benar saat HP diputar (gaya flat-pages berlaku di semua lebar, sebelumnya hanya <=760px); tidak ditemukan error JS.
- v5.9.8 (APK 1.2.12): +30 tema warna (49-78, seri "Dasar & netral": Pure Monochrome, Soft White, Charcoal, Cool Gray, Warm Gray, Silver Mist, Navy Core, Midnight Blue, Slate Blue, Ocean Blue, Sky Blue, Steel Blue, Powder Blue, Cyan Sea, Deep Teal, Aqua, Blue Gray, Denim, Cobalt, Royal Blue, Indigo, Deep Indigo, Dusty Purple, Black Gold, Graphite, Cloud Gray, Ash Gray, Snow & Ink, Mist Blue, Deep Sea; terang+gelap, 100% data sheet) -> total 78 tema; +20 font Google (Nunito Sans, Jost, PT Sans, Ubuntu, Titillium Web, Kumbh Sans, Syne, Readex Pro, Sarabun, Prompt, Gabarito, Wix Madefor Display, Reddit Sans, Afacad, Source Serif 4, Crimson Pro, Spectral, Source Code Pro, Geist Mono, Inconsolata) -> total 85 font; splash Android ikut 78 tema (158 gaya).
- v5.9.9 (APK 1.2.13): Tools > "Efek tampilan" menggantikan "Bandingkan rasa kartu": Tanpa efek / Semua efek + 7 saklar terpisah (latar, kartu, tombol, ikon kartu, ikon header, ikon menu bawah, gerak); pengguna lama otomatis dimigrasi (menu bawah default polos). Ikon punya warna tetap sendiri (ICON_COLORS) di kartu semua template, header, dan menu bawah (opsional). Template 1: jarak teks/angka ke kotak ikon pada kartu k4 & k6 dilonggarkan.
- v5.9.10: perbaikan kontras ikon (Template 2: ikon Catatan Jurnal & tombol Tulis Catatan; Template 4: ikon grafik garis di tombol jenis grafik; ikon di kotak tint pada tema terang dipertegas; ikon menu bawah pada tema beraksen pucat); Template 4: kartu 6 statistik diberi ikon (Trophy, LineChart, FileText, Scale, Target, Star).
- v5.9.11: ikon daun di header Template 2 hanya kerangka (tanpa isi warna), lebih tegas di tema terang.
- v5.9.12: Template 2 — jarak antar kartu disamakan 8px (4 kartu ringkasan, Insight/Catatan, dan antar-baris).
- v5.9.13: Template 4 — kartu 6 statistik disusun 2 kolom × 3 baris: ikon bulat di kiri, label + angka di kanan, dengan garis pemisah (seperti Template 5).
- v5.9.14: Template 4 — 6 statistik dipisah menjadi 6 kartu sendiri (2 kolom × 3 baris, jarak 8px), ikon bulat di kiri, label + angka di kanan.
- v5.9.15: Template 4 — kartu Saldo awal / Sekarang / Pertumbuhan / Hari aktif jadi satu baris; grafik/kandel naik mengisi ruang yang kosong (±70px lebih tinggi di layar 410×890).
- v5.9.16: Template 4 tata letak Bento — kartu P&L + saldo awal/sekarang/hari aktif digabung (kartu periode & 4 kartu saldo dihapus), grafik (candlestick/garis) lebih tinggi, 3 kartu kecil (R:R, Pips, Best Day) tepat di bawah grafik, lingkaran Win rate + Profit Factor + Total Trades, lalu Share/Stats/DNA.
- v5.9.17: Template baru "Template 5 · Sederhana" (id 7, memakai header & menu Template 4) = tata letak Bento + kartu P&L BREAKDOWN (donut Wins/Losses/BE + Profit Factor & Win rate). Template 4 · Kaca lembut dikembalikan ke tata letak sebelumnya (kartu periode, saldo 2×2, 6 statistik dalam satu kartu 2×3).
- v5.9.18: Template 5 · Sederhana — bentuk kartu kembali seperti Bento (kartu P&L BREAKDOWN di kiri, Profit Factor & Total Trades bertumpuk di kanan); isi kartu kiri jadi donut Wins/Losses/BE.
- v5.9.19: Template 5 · Sederhana — spasi seragam semua kartu (padding sekeliling sama, jarak ikon/judul/donut/legenda/label-angka diperlebar), donut P&L BREAKDOWN dikecilkan agar legenda tidak terpotong di layar sempit.
- v5.9.20: Template 5 · Sederhana — Saldo di atas, persen + dompet di bawahnya; isi kartu kecil dan P&L BREAKDOWN dipusatkan agar spasi kiri-kanan sama.
- v5.9.21: Template 5 — Saldo+Awal di atas dompet, persen di posisi Awal, warna P&L dan candlestick baku (hijau/merah standar). Template 1/2/3 dan grafik Growth/Balance/Profit/Drawdown di Performance kini punya pilihan garis/candlestick.
- v5.9.22: Template 2 — tulisan kenaikan/turun (header candlestick) diperkecil.
- v5.9.23: Template 3/4/5 — header candlestick (tanggal, kenaikan/turun, O/H/L/C) diperkecil sama seperti Template 2; label tanggal sumbu bawah di Template 4/5 tidak lagi terpotong.
- v5.9.24: Warna baku hijau (naik) / merah (turun) di semua template: P&L, Saldo, Pertumbuhan, persen, Max Drawdown, O/H/L/C. Template 3 & 4 tidak lagi ikut warna tema; candlestick Template 4 memakai warna standar.
- v5.9.25: Template 3 — garis pemisah antara persen kenaikan dan header grafik (tanggal/trade) dipertegas + diberi jarak agar batas grafik jelas.
- v5.9.26: Template 3 — persen kenaikan di samping total $ (satu baris, font lebih kecil); kartu Akun aktif dipindah ke kanan baris TOTAL P&L dalam ukuran ringkas.
- v5.9.27: Template 3 — tata letak hero dikembalikan (kartu Akun aktif tetap di kanan); persen kenaikan kini mengisi ruang kosong di samping total $ dalam satu baris (font lebih kecil; ikon disembunyikan di layar <=375px).
- v5.9.28: Template 3 — kotak Akun aktif dihilangkan (tinggal ikon dompet + nama akun), ukuran dan posisi teks tetap.
- v5.9.29: Template 4 — 3 kartu atas (hero, rentang 1 tahun/bulan/.., saldo) digabung jadi 1 kartu dengan garis pemisah; Saldo awal/Sekarang/Pertumbuhan/Hari aktif jadi 1 baris.
- v5.9.30: Template 4 — kartu gabungan dirapatkan sedikit sehingga kartu grafik lebih tinggi (sekitar +20px di layar 360-430).
- v5.9.31: Template 4 — baris rentang (tahun/bulan/minggu/hari/sesi) dihapus dari kartu atas; kartu grafik makin tinggi.
- v5.9.32: Template 3 — kolom Saldo awal/Sekarang/Pertumbuhan/Hari aktif mengikuti lebar isi (angka tidak tertutup garis, aman untuk font mono); Template 4/5 — gradasi gelap kartu P&L dihapus (sama seperti kartu bawah); label tanggal kiri grafik candlestick tidak terpotong.
- v5.9.33: Template 4/5 — lingkaran ikon metrik dibuat dop (warna rata, tanpa gradasi dan cahaya) saat efek ikon aktif.
- v5.9.34: Template 3 — garis pemisah kolom Saldo awal/Sekarang/Pertumbuhan/Hari aktif diganti ikon polos (tanpa lingkaran/kotak); ikon disembunyikan di layar <=375px.
- v5.9.36: Template 4 dikembalikan seperti semula (perubahan v5.9.35 dibatalkan). Template 3 — kartu 6 metrik: ikon kiri, angka di atas, keterangan di bawah; spasi kiri=kanan; ukuran seragam, otomatis mengecil bila teks/angka panjang.
- v5.9.37: Template 3 — kartu metrik: tulisan di atas, angka di bawah. Baris saldo: 4 kolom sama lebar + garis pemisah (garis tengah sejajar garis tengah kartu bawah), angka mengecil otomatis, ikon/jarak menyesuaikan lebar layar agar tidak tertutup garis.
- v5.9.38: Template 3 — baris saldo: isi tiap kolom di tengah, spasi atas/bawah/samping sama, garis pemisah simetris; semua angka satu ukuran dan mengecil otomatis bila perlu.
- v5.9.39: Template 5 (Sederhana) — tata letak baru: kartu P&L terpisah dari kartu grafik (kepala P&L + % + Akun aktif seperti Template 3, baris Saldo/Awal/Hari aktif), 3 metrik dalam satu kartu, header grafik lebih kecil, breakdown satu baris per kategori.
- v5.9.40: Efek permukaan kartu (Tools → Efek permukaan kartu): 25 gaya (10 dasar: solid, transparan, border, bayangan, kaca; 15 doff) + standar. Berlaku untuk kartu semua template, Trader DNA, Advanced Statistics, jurnal, header (semua 14 varian) dan menu bawah (semua 5 varian; menu datar jadi pil melayang). Default mati (tampilan standar). Opsi latar berpendar. CSS dibuat docs/gen-surfaces.py → css/23-surfaces.css; palet keluarga teks terang/gelap dipasang appearance.js (--sp-*).
- v5.9.41: Efek permukaan kartu diperluas ke semua elemen (tombol header/kembali/badge, select, pencarian & filter jurnal, form tambah trade, profil & akun, tools, dialog/sheet, kalender) — elemen di dalam kartu memakai tint rata (tanpa bayangan ganda); menu bawah kembali ke bentuk asli (tidak mengambang, hanya warna); kontras teks redup di gaya berwarna diperbaiki; placeholder terbaca; header Template 3 tidak terpotong di layar ≤350px.
- v5.9.42: Efek permukaan: halaman Tambah trade hanya kartu/kolom isiannya yang diberi efek (bukan seluruh halaman); Tools & Profil hanya ikon (lingkaran ikon + avatar), baris & panel akun dibiarkan polos.
- v5.9.43: Perbaikan efek permukaan: dialog/sheet & panel akun Profil kembali normal (tidak ikut efek), grafik/baris statistik tidak lagi berkotak, tombol periode aktif (1H dll) terbaca, menu bawah pakai bentuk aslinya, header Trader DNA / Advanced Statistics ikut tergulung (tidak menempel).
- v5.9.44: Efek permukaan: grafik & baris Saldo awal (Template 3) tidak lagi berkotak; tombol Share/Stats/DNA, kalender, panah tahun, tab & kartu ringkasan di Stats/DNA kini ikut efek; ikon terbaca di gaya Doff berwarna.
- v5.9.45: Efek permukaan: tombol/isian di dalam panel Tools & Profil (Risk calculator, Cloud backup, Export, akun) ikut efek; modal Account management (Backup, Deposit/WD, daftar akun) dirapikan; teks toggle tidak aktif terbaca.
- v5.9.46: Modal Account management (Accounts & Backup): kartu dibiarkan polos, efek hanya di ikon dan tombol; kotak di sekeliling catatan backup dihilangkan.
- v5.9.47: Efek permukaan: semua tombol & ikon ikut efek (tambah/FAB, Simpan, Long/Buy, Short/Sell, tombol Home, lingkaran ikon); teks aksen dikontraskan terhadap warna permukaan; grup Long/Short wadahnya polos.
- v5.9.48: Efek permukaan + Efek tampilan: saklar Efek ikon kartu / ikon header / kartu / tombol kini bekerja di semua gaya (ikon berwarna di Doff, keping terang di Doff bernada menengah, bayangan kartu/tombol mati-nyala, cahaya tombol aksen); memilih gaya di Efek permukaan kartu langsung menutup halaman; Transparan Gelap terbaca di mode terang.
- v5.9.49: Advanced Statistics (Performa per bulan/minggu/hari/sesi): tab ikon & tombol Kunci terpilih berwarna aksen penuh (jelas beda dari yang belum dipilih); kartu item ikut efek permukaan; tombol Kembali/Selanjutnya ikut efek; kotak info hari/minggu/bulan/sesi dibedakan warna; angka +/- terbaca di Doff gelap.
- v5.9.50: Halaman Kalender (ikon kalender di header): tombol tanggal dan panah bulan kini memakai tint rata seperti kalender di Advanced Statistics (tanpa bayangan tebal).
- v5.9.51: Kalender di Advanced Statistics: tombol tanggal dan panah bulan kembali bermuka penuh (timbul, berbayangan) seperti halaman Kalender dari ikon header; v5.9.50 dibatalkan.
- v5.9.52: Performa per bulan: chip '1 minggu / 2 hari / 3 sesi' ikut efek permukaan (timbul); chip hari/minggu/bulan/sesi berwarna diberi bayangan halus.
- v5.9.53: Latar aplikasi baru (Tools > Tampilan aplikasi): 34 latar (Dasar 8, Doff 6, Kaca 6, Anime 6, Pola 8 termasuk Organik hijau), Standar = latar tema/template seperti sebelumnya, slider redup, otomatis diredupkan bila nada latar tidak serasi dengan mode; kartu agak tembus saat Efek permukaan = Standar. File: js/lib/wallpapers.js (dibuat docs/gen-wallpapers.py), js/lib/wallpaper.js.
- v5.9.54: Latar aplikasi: kotak alas di bawah baris Tools/Profil dihapus; latar Anime otomatis diredupkan min. 60% + sedikit blur agar teks terbaca; tombol + (FAB) di gaya Transparan/Border Berwarna/Border Tipis kini punya alas penuh warna panel (tidak berlubang).
- v5.9.55: Pembagian sesi (WIB, jam entry) diubah di seluruh aplikasi: Asia 07-14, London 14-20, New York 20-04, Overlap 04-07 (sebelumnya 06-12 / 12-20 / 20-04 / 04-06). Hari trading di grafik 1D/1S dan Jurnal kini mulai 07:00 WIB (sebelumnya 06:00); grafik 1S menggabungkan Overlap ke New York (20-07).
- v5.9.56: Tools & Profil: penutup bilah status saat digulir dihapus (isi menggulir di belakang bilah status seperti DNA/Advanced Statistics); tautan teks (mis. 'Rincian skor & cara menjadi lebih baik' di DNA) tidak lagi diberi kotak oleh Efek permukaan.
- v5.9.57: Tools > Tampilan aplikasi: semua pilihan (tema, font, efek, latar, header, menu bawah, dll) dibuka sebagai lembar bawah (bottom sheet) dengan judul + tombol X, tanda centang, dan tombol ‹ 1/N ›; tombol "Kembalikan tampilan standar" (ketuk dua kali). Tambah posisi: status Terbuka/Sudah ditutup (harga exit, cara keluar, waktu close, P&L broker, catatan), biaya, tambah screenshot dengan thumbnail, Calculate / Adjust risk menyarankan lot dari % risiko, panel risiko 2x2, tombol Long/Short.
- v5.9.58: semua pop-up Tampilan aplikasi sama tinggi (setengah layar HP), isi menggulir di dalam.
- v5.9.59: pop-up Tampilan aplikasi didesain ulang minimalis seperti Pelita: judul Template beranda/Tema warna/Font/Efek permukaan/Latar/Header/Menu bawah, baris tanpa warna aksen + centang tipis, contoh warna 3 potong, Latar pakai chip Semua + daftar berhalaman, Mode jadi daftar, tinggi tetap 57% layar (min 500px).
- v5.9.60: pop-up Tampilan aplikasi pas satu layar tanpa skrol: font dan jarak baris dikecilkan, 6 baris per halaman (Tema, Font, Template, Header, Menu bawah), baris daftar pendek (Mode, Menu bawah) dibagi rata mengisi sheet, Mode tampilan diberi ikon dan keterangan.
- v5.9.61: pop-up Tampilan aplikasi: tinggi baris disamakan di semua sheet; daftar yang barisnya sedikit (Mode, Menu bawah, halaman terakhir Font/Latar) menempel di atas, tidak dilebarkan.
- v5.9.62: tombol (kalender, akun, Share/Stats/DNA, ikon, tombol grafik) dan pilihan timeframe dibuat polos: tanpa pinggiran, bayangan, kilap; pilihan timeframe rata dan sama ukuran.
- v5.9.63: Tambah posisi satu gaya: kolom isian, tombol pilihan (Long/Short, status, cara keluar), kotak hasil, dan tombol aksi disamakan ukuran dan bentuknya, lebih kecil dan datar; teks judul dan tombol berbahasa Indonesia.
- v5.9.64: Template 4/5 (dan 1/2): lingkaran tebal pada tombol header (kalender, akun, tanggal), tombol dompet, pilihan timeframe, tombol grafik dan logo dihilangkan; garis kartu disamakan satu garis tipis tanpa kilap.
- v5.9.65: semua tombol (header, dompet, timeframe, Share/Stats/DNA, grafik) dan kartu (termasuk kartu dalam kartu) diberi garis tipis 1px yang tegas, tanpa bayangan/kilap; tombol sedikit lebih tegas dari kartu.
- v5.9.66: pilihan Tampilan header dikurangi jadi 4 (Standar lama, Template 2, 3, 4); tombol header terbaca lagi di semua Efek permukaan (warna isi tombol tidak lagi bentrok); tombol kandel/garis tidak berwarna saat dipilih dan ikonnya selalu terlihat.
- v5.9.67: Border tipis 1px (tegas, tanpa bayangan) di tombol, kolom isi, dan kartu untuk My Journal, Tambah posisi, Tools, Profil; teks tombol hijau (Simpan posisi/trade, pil aktif) dipaksa putih supaya terbaca.
- v5.9.68: teks tombol utama (Simpan posisi/trade) dan pil aktif My Journal mengikuti kontras (terang=putih, gelap=hitam), isi solid; border ganda kartu dalam panel Profil dihapus.
- v5.9.69: penutup solid di belakang bilah status dihapus di semua halaman (sama seperti Tools/Profil); tombol nonaktif Risk calculator berborder tipis.
- v5.9.70: kartu Tahun My Journal disamakan dengan kartu Bulan/Minggu; kartu tanggal header Template 2 satu warna dengan kartu lain.
- v5.9.71: timeframe 1H..1Y (Template 2/klasik) disamakan dengan tombol candle/line: wadah netral bergaris tipis, penanda aktif netral.
- v5.9.72: Advanced Statistics: kalender bergaya halaman Kalender; pilihan Performa per bulan dan Growth jadi tulisan + ikon tanpa kartu; Kunci pindah ke judul; "terbaik"/"Mode Kunci" jadi tulisan info.
- v5.9.73: kalender Advanced Statistics tetap kartu, kalender header jadi kartu; Monthly gain didesain ulang (statistik 2x2, gauge, pilih bulan, ringkasan); tab Performa/Growth lebih besar dengan garis aktif tebal; teks "terbaik" lebih jelas.
- v5.9.74: tanggal kalender kembali kotak; tombol + My Journal terbaca; Tambah posisi: kalkulator, Net P&L, Terbuka/Sudah ditutup, TP/SL/BE/Manual tanpa efek warna.
- v5.9.75: tanggal kalender sedikit lebih tinggi dari lebar (rasio ±1.05); sel kosong tampil kotak redup; berlaku di Advanced Statistics dan kalender header.
- v5.9.76: sudut kartu dalam dibuat konsentris dengan kartu luar di semua halaman (js/lib/concentric.js): radius dalam = radius luar - jarak tepi, min 6px.
- v5.9.77: Growth/Performa: menu ikon di atas tulisan; judul + tombol grafik Growth di baris atas; Daily P&L jadi urutan pertama; tombol Kembali/Selanjutnya lebih kecil.
- v5.9.78: Kembali/Selanjutnya Performa per bulan jadi tombol kotak ikon panah + penghitung langkah (mis. 2 / 5).
- v5.9.79: kartu Growth/Performa membuka tab Daily P&L lebih dulu (urutan pertama); jarak sudut kartu grafik beranda (Template 5) sama rata.
- v5.9.80: jarak dalam kartu grafik beranda dikurangi seperempat (13/15px jadi 10/12px).
- v5.9.81: tombol Kembali/Selanjutnya dan penghitung 2/5 di Performa per bulan dihapus (pindah lewat ketuk kartu atau tab); sudut kartu baris dibuat 14px.
- v5.9.83: sesi disederhanakan jadi Asia, London, New York (jam London+NY bersamaan dihitung New York, sesuai jam asli NY); grafik 1S 3 candle sesi.
- v5.9.84: label sumbu X grafik maksimal 5 dan rata di semua skala (1H–1Y); kandel belum penuh tiap kandel berlabel.
- v5.9.85: label sumbu X grafik tepat 5 dengan jarak rata di 1H/1S/1D/1W/1M/1Y (tidak lagi bertabrakan di sisi kanan).
- v5.9.86: label sumbu X grafik garis (Total P&L) rata: maks 5, titik awal dilewati, label terakhir tidak lagi tebal/terdorong.
- v5.9.87: semua % profit/loss dihitung dari modal sekarang (saldo setelah deposit/WD), bukan modal awal; kalkulator risiko ikut.
- v5.9.88: % tiap posisi dihitung dari modal pada tanggal posisi itu (deposit/WD baru tidak mengubah % posisi lama); total/bulan/hari = jumlah % posisinya.
- v5.9.89: Deposit/WD tercatat sampai jam:menit:detik; modal untuk % posisi memakai deposit/WD yang waktunya sudah lewat sebelum posisi dibuka.
- v5.9.90: Tambah trade: Risk % dan hitung lot memakai modal pada waktu entry yang dipilih (ikut deposit/WD).
- v5.9.91: hitungan % baku (time-weighted): % posisi = P&L / equity saat dibuka; total/bulan/hari digabung berantai; drawdown % dari kurva berantai; Risk % form pakai equity saat entry.
- v5.9.92: Screenshot Trade Entry memotong gambar per posisi (OCR kotak baris) dan menyimpannya di posisi; ikon gambar di samping Hapus di My Journal membuka potongan screenshot.
- v5.9.93 (APK 1.3.0): Fitur Alarm di Tools (di bawah Risk calculator): daftar alarm, roda jam/menit, Ulangi (Sekali/Harian/Sen-Jum/pilih hari), getar, label, alarm susulan (bunyi lagi setelah N menit dengan pesan sendiri, bisa lebih dari satu), layar alarm berbunyi dengan Tunda 5 menit/Matikan. Data alarm hanya di HP (localStorage ej-alarms-v1). Di APK memakai plugin LocalNotifications (jadwal Android, bunyi walau aplikasi ditutup; perlu APK baru); di web hanya berbunyi saat aplikasi terbuka. patch-theme.js memasang izin dan nada ej_alarm.wav.
- v5.9.94 (APK 1.4.0): Alarm: detik di roda waktu (J:M:D); halaman Nada dering (Alarm klasik, Bip cepat, Lonceng, Digital, Pagi, + Nada alarm HP di APK) dengan contoh bunyi. APK: alarm native (android-app/native/EjAlarm*.java): AlarmManager.setAlarmClock, layanan bunyi berulang (aliran ALARM) + getar, banner Tunda/Matikan, pemberitahuan "Alarm yang akan datang" dengan Matikan, layar alarm di atas layar kunci, pasang ulang setelah HP restart. patch-theme.js memasang izin/komponen manifest dan membuat nada WAV; plugin LocalNotifications dilepas. Aplikasi memakai plugin EjAlarm bila ada, jalur LocalNotifications (APK 1.3.0) tetap sebagai cadangan.
- v5.9.95 (APK 1.5.0): Alarm: layar alarm berbunyi desain C (jam analog hidup dengan jarum detik dan gelombang, jam digital, tombol bulat berikon Tunda 5 menit/Matikan); "Alarm berikutnya" dan subjudul popup turun tiap detik; Nada dering bisa dipilih dari daftar nada dering HP (plugin EjAlarm.pickRingtone, RingtoneManager; disimpan per alarm: tone 'hp', tu = URI, tt = judul); popup Ubah alarm bisa ditarik: tarik gagang/header ke atas = hampir penuh, ke bawah = kembali ke tinggi biasa (76%), tarik lagi = tutup; ketuk gagang = ganti ukuran.
- v5.9.96: Data alarm ikut sinkron ke akun online bersama data jurnal: daftar alarm disimpan di field "alarms" pada edge-journal-v3 (store.js saveStore, app.js __applyRemoteState, alarms.js mirror/reload, event ej-state-applied dari cloud-sync.js). Pasang ulang aplikasi lalu login: alarm muncul lagi dan dijadwalkan ulang. Riwayat bunyi/tunda tetap lokal. Catatan: nada pilihan dari HP (URI) hanya berlaku di HP asalnya; di HP lain dipakai nada alarm bawaan.
- v5.9.97: Tools hanya 3 baris (Risk calculator, Alarm, Tampilan aplikasi dengan chip ringkasan mode/tema/font); Tampilan aplikasi jadi halaman sendiri dengan tombol kembali dan 4 kelompok (Umum, Warna & huruf, Efek & latar, Header & menu). Profil desain A: judul + tombol status sinkron, profil + tombol Akun, kartu akun (saldo, win rate, jumlah posisi, hasil tahun ini), 3 pintasan, daftar satu kartu, Keluar (ketuk dua kali) / Masuk. Baris Profil membuka halaman sendiri (SubHead di js/components/subpage.js, css/25-pages.css). Menu bawah tetap terlihat di halaman dalam.
- v5.9.98: perbaikan tampilan dan kecepatan. Kotak gelap di input Label alarm dan kotak siku di tab Backup (Account management) dihapus (tema permukaan menimpa gaya); jarak teks ke tombol di Cloud backup dan Export & share dirapikan; tombol Keluar di bawah Profil dihapus (Keluar tetap ada di Sinkron online). Halaman Performance jauh lebih cepat untuk data banyak: kurva tak terpakai yang dihitung O(n²) dibuang, pengelompokan hari tidak lagi memanggil toLocaleDateString per posisi, label tanggal pakai satu formatter, wib()/sesOf() disimpan sementara, dan pengurutan memakai waktu yang sudah dihitung (byDateAsc). Uji 800 posisi dengan CPU 4x lebih lambat: buka Performance 12 detik menjadi sekitar 0,5 detik.
- v5.9.99: alarm. Tombol aktif satu warna jelas di semua tema (jalur warna aksen, bulatan warna latar, tema X/Twitter tidak lagi putih di atas putih). Pop up alarm hanya tertutup lewat ikon X atau ceklis: ketuk di luar dan tarik ke bawah tidak menutup lagi (tarik tetap mengubah tinggi). Nada dari HP cukup dipilih sekali: tersimpan di daftar "Dari HP Anda" (ej-alarm-tones-v1, per perangkat), bisa dipakai di semua alarm, ada tombol hapus dari daftar dan tombol Tambah nada dari HP; nada dari alarm lama otomatis masuk daftar.
- v5.9.100 / APK 1.6.0: alarm. Roda jam, menit, detik berputar terus (23 di atas 00, 59 di atas 00; daftar diulang lalu diposisikan ulang ke tengah saat berhenti). Pengaturan baru "Berbunyi selama" per alarm (1, 2, 3, 5, 10, 15, 20, 30 menit, bawaan 5): bunyi dan getar berhenti sendiri bila tidak dimatikan atau ditunda; dibawa ke APK lewat extra dur (layanan memakainya untuk batas bunyi dan wake lock, juga untuk alarm tunda) dan ke jalur web. Contoh nada: ketuk nada dari HP atau Alarm bawaan HP kini diputar lewat plugin (previewTone/stopPreview, MediaPlayer suara media, 4,5 detik); butuh APK 1.6.0, di APK lama diam saja. Java hanya diuji kompilasi dengan stub.
- v5.10.1: Tools didesain ulang (peluncur tiga ikon bulat: Risk, Alarm, Tampilan + kartu Ringkasan: alarm berikutnya, jumlah alarm aktif, tema). Kartu Profil dan Tools sekarang ikut semua Efek tampilan (latar, kartu, tombol, ikon, gerak) dan 25 Efek permukaan. docs/gen-surfaces.py: daftar kartu/kontrol ditambah (.pf-*, .tl-*); jangan jalankan sendirian, ekor manual css/23-surfaces.css (mulai komentar v5.9.57) harus ditempel lagi setelahnya. Aturan versi: angka terakhir sampai 10 lalu naik (5.10.10 → 5.11.1).
- v5.10.2: halaman Tools. Header tetap; di bawahnya kolom cari tool, kartu tool yang bisa digeser (Risk Calculator, Alarm, Tampilan; tombol Buka Tool), dan ringkasan teks bergaya struk (saldo akun, jumlah alarm aktif + alarm berikutnya, tema). Pencarian menyaring kartu dan ringkasan. Kelas kartu .tl-card/.tl-kb ikut semua efek dan Efek permukaan.
- v5.10.3: pencarian Tools lebih dalam. Mengetik di kolom cari menelusuri pengaturan: Tampilan (efek per jenis, 25 efek permukaan, latar, tema, font, template, header, menu bawah), Risk Calculator (kolom isian), dan Alarm (nada dering, durasi, getar, nama alarm). Hasil dikelompokkan per tool; mengetuk hasil membuka bagian itu (dialog Tampilan langsung terbuka lewat prop openDlg/scrollTo di AppearanceRows; indeks ada di apSearchIndex di appearance-ui.js). (.tl-grp sudah dihapus di v5.10.4)
- v5.10.4: hasil pencarian Tools berupa daftar polos (lingkaran ikon, judul, keterangan, garis tipis, tanda panah) seperti baris di halaman Tampilan, tanpa kartu. Kelas .tl-grp dihapus dari daftar efek kartu.
- v5.10.5: screenshot MT5 membaca simbol broker dengan akhiran (GOLD.i#, XAUUSDm, EURUSD.pro, US30.cash). Header posisi sekarang menerima karakter # $ + - di nama simbol (sebelumnya GOLD.i# gagal dibaca sama sekali). Simbol di luar daftar bawaan tetap dipakai apa adanya (nama dasar tanpa akhiran): jurnal menerima simbol bebas (isTradeSymbol), pilihan Symbol di form memuat simbol yang pernah dicatat (symbolOptions), Performance per simbol ikut menampilkannya, ukuran kontrak ditebak dari nama (emas 100, perak 5000, minyak 1000, indeks/kripto 1, selain itu forex 100000). Pesan info di form bila nama broker diubah, mis. GOLD.i# dibaca sebagai GOLD.
- v5.10.6: kartu baru "Metode Satu Warna" di Tools (SOP H1 mekanis): halaman baca bagian lipat, tab Entry Buy/Sell, tombol pensil untuk ubah teks, bisa dicari lewat kolom cari Tools. Teks ubahan disimpan di field "metode" pada edge-journal-v3 (ikut sinkron), salinan lokal ej-metode-v1.
- v5.10.7: Alarm: kartu dua lapis (kaki berisi alarm susulan/tutup MT5), popup dari bawah saat alarm dimatikan (Matikan hari ini = lewati sekali, field `skip` pada alarm; Matikan selamanya; Hapus alarm), tombol + hilang saat daftar digulir naik dan muncul lagi saat digulir balik.
- v5.10.8: ketuk menu bawah selalu ke halaman awal menu itu: Tools/Profil menutup halaman dalam, Journal melipat panel terbuka, kalender dari ikon header ikut tertutup. Mekanisme: event window 'tab-home' dari goTab (app.js), didengar tiap halaman.
- v5.10.9: kartu Tools di carousel sama tinggi dan tombol Buka Tool sejajar di bawah (kartu flex kolom, deskripsi min 3 baris).
- v5.10.10: tombol Buka Tool di kartu Tools tidak lagi hilang di mode terang (efek permukaan kartu menimpa warna tombol); tombol selalu berwarna penuh, teks gelap untuk kuning.
- v5.11.1: kartu P&L Breakdown di Template 5 · Sederhana didesain ulang (angka win rate besar, bar bertumpuk Wins hijau / Losses merah / BE abu, legenda; ukuran kartu tetap); teks tombol Buka Tool semua putih, tombol kuning dipertegas.
- v5.11.2: isi Metode Satu Warna diganti dengan SOP terbaru (H1 + H4, jadwal alarm sesi Asia/London/New York, opsi kedua +1 jam, 4 kondisi skip, alur harian); judul bagian dan pencarian Tools ikut disesuaikan.
- v5.11.3: Metode Satu Warna diganti SOP H1 Murni terbaru: bagian 2 jadi visual (chart GOLD H1 dengan zona Fibonacci, tangga zona, strip jam alarm + tabel dengan tutup setelah +1 jam), tab matriks entry jadi Zona Retest / Follow Trend, kartu Versi PDF di bawah halaman (Buka PDF di aplikasi atau Unduh PDF). Teks ubahan versi lama kembali ke bawaan baru.
- v5.11.4: Metode Satu Warna diganti SOP H1 Murni 3: zona baru (Follow Trend 0.0–100.0, Retest 38.2–100, Lanjutan Follow Trend 100–161.8, Ekstensi Jenuh >161.8 dilarang entry), peta harga dengan pita zona dan kurung tumpang tindih, tampilan rapat tanpa indent kiri, matriks entry 2 tab (Retest / Follow Trend & Lanjutan), alur kerja dan PDF diganti. Daftar zona untuk form Tambah trade tersedia di METODE.ZONES. Tersisa: kolom wajib zona di form Tambah trade + teks zona di kartu jurnal (butuh trade-modals.js, journal.js, store.js, app.js terbaru dari pengguna).
- v5.11.5: Metode Satu Warna: semua bagian (1–5) rapat tanpa indent dan latar bagian memakai panel kaca blur statis; form Tambah trade: kolom wajib "Alasan entry · zona Metode" (dropdown 4 zona, catatan setup dihapus, trade lama tetap bisa diedit tanpa zona, Ekstensi Jenuh boleh disimpan dengan tanda Melanggar SOP); upload beberapa posisi: daftar kartu yang diketuk satu per satu ke halaman Tambah trade, progres tersimpan, tiket ganda ditandai dan harus dicentang untuk dicatat ulang; kartu jurnal menampilkan zona (CSV ada kolom Zona).
- v5.11.6: Kartu baru "Performa per entri" di bawah Performa per bulan (Advanced Statistics): tab pertama = matriks zona × Tahun/Bulan/Minggu/Hari/Sesi (pilihan lewat menu turun di tab, kotak bisa digeser kalau kolom > 3), tab Ringkasan = penyumbang profit/penggerus, kontribusi P&L, kartu per zona dengan detail (win rate + rentang Wilson 95%, PF, ekspektasi, sampel menuju 100). Win rate memakai BE di penyebut; trade lama tanpa zona masuk baris "Belum ada zona".
- v5.11.7: Judul kartu Performa per entri sekarang bisa dipilih (menu turun): "Performa per entri" (baris zona) atau "Performa per posisi" (baris Win / Loss / BE, memakai semua trade closed). Pilihan Tahun/Bulan/Minggu/Hari/Sesi dan geser kotak berlaku di kedua mode; tab Ringkasan per posisi: rasio rata-rata win vs loss, asal zona win/loss, total win vs loss, kartu Win/Loss (detail) dan BE.
- v5.11.8: Perbaikan kartu Performa per entri: angka di batang kontribusi (Ringkasan) tidak lagi keluar dari kartu; nilai sekarang di kolom kanan tersendiri, batang maksimal 48% dari setengah lebar.
- v5.12.0: Advanced Statistics: kartu P&L harian, Performa per bulan, Performa per entri dan Performa per posisi digabung jadi SATU kartu. Judul kartu = pilihan (menu turun): Performa per entri / per posisi / per bulan / keseluruhan (grafik P&L, default). Isi tiap mode tidak berubah; tombol Kunci jadi ikon bulat di kanan judul saat mode Bulan. Komponen: PerfHubHead (js/stats/entry-perf.js), DrillDown & EntryPerf menerima prop hubHead.
- v5.12.1: Advanced Statistics: judul jadi Performa Posisi / Entri / Bulanan / Keseluruhan (urutan itu; tampilan awal = Performa Posisi). Dua tombol Per sesi + Ringkasan digabung jadi SATU tombol lebar penuh (menu turun: Sesi, Hari, Minggu, Bulan, Tahun, Ringkasan). Matriks: 3 kolom kalau isinya <= 3, 5 kolom (kotak lebih pendek, font ikut mengecil, angka >= $1.000 disingkat k) kalau lebih; baris Total jadi 2 baris. Ringkasan Entri dan Posisi sekarang punya info pips (tombol P&L | Pips, baris info, pips di tiap kartu dan detail). Judul grafik P&L harian/Growth/Balance/Profit/Drawdown dihapus dari tampilan Keseluruhan.
- v5.12.2: Advanced Statistics: kartu Monthly gain, Advanced Statistics (Profitability), P&L per pair, dan Pair terpopuler digabung ke kartu Performa. Halaman hanya menampilkan Kalender + satu kartu gabungan; judul kartu jadi menu 8 pilihan (Performa Posisi [awal], Entri, Bulanan, Monthly gain, Performa Keseluruhan, Advanced Statistics, P&L per Pair, Pair Terpopuler) dengan label grup. Trader DNA tetap halaman terpisah. Isi tiap kartu tidak berubah.
- v5.12.3: Menu kartu gabungan: P&L per Pair + Pair Terpopuler digabung jadi satu pilihan "Performa Pair" (paling bawah di menu, 7 pilihan) dengan desain donut porsi trade + daftar pair (jumlah trade, porsi, P&L) + info Terbaik/Terpopuler.
- v5.12.4: Judul besar ganda "Advanced Statistics" dan "Trader DNA" di dalam halaman dihapus (subjudul tetap). Fix: menu kartu gabungan sekarang bisa di-scroll/ikut tergulir ke layar (tidak tertahan), subjudul Advanced Statistics tidak lagi menulis "undefined trade", kartu dalam Advanced Statistics tidak lagi tampak bertumpuk dua bingkai (kelas adv-flat).
- v5.12.5: Halaman Advanced Statistics jadi satu halaman datar (tanpa bingkai kartu luar, seperti halaman Tools). Header atas (judul, STAT, Periode) dihapus; tulisan "Periode" tidak dipakai lagi, pita "Menampilkan: … Semua waktu" muncul bila bulan dipilih. Kalender dipindah menjadi menu "Kalender" paling bawah. Menu Performa jadi pop-up dari bawah. Kotak pilihan Sesi/Hari/dst diberi tulisan "Lihat per" di kiri dan dikecilkan.
- v5.12.6: Halaman Advanced Statistics: menu bawah disembunyikan, diganti tombol kembali di samping judul (judul menu jadi 26). Pop-up menu melayang dengan tombol X dan jarak lebih rapat. Kartu penjelasan di bagian atas Ringkasan/Sesi dijadikan tulisan biasa (titik warna tetap).
- v5.12.7: Halaman Advanced Statistics: margin samping 16px; ikon kunci (Performa Bulanan) dan pilihan tahun (Monthly gain) pindah ke baris sendiri di bawah judul; tombol kembali ikut bergetar; warna zona Follow Trend (hijau tua) dan Lanjutan (mint terang) dibedakan jelas.
- v5.12.8 / APK 1.7.0: menu baru Tools > Tampilan > "Kecepatan & kelancaran": mode Normal/Ringan/Ngebut, saklar matikan blur kaca, matikan bayangan, animasi singkat, getar langsung saat ditekan (juga berlaku di halaman Statistik), dan pilihan laju layar Otomatis/60/90/120 Hz (butuh APK baru: plugin EjTheme setRefresh/getRefresh).
- v5.12.9: Performa Keseluruhan didesain ulang jadi "Sorotan akun": balance besar + garis, lalu garis waktu (balance tertinggi, hari terbaik, drawdown terdalam, hari terburuk, modal awal). Pop up Kecepatan & kelancaran tidak lagi terpotong (tinggi mengikuti isi, kelas ap-custom).
- v5.12.10: Performa Entri dan Posisi bisa ditampilkan dalam P&L atau Pips (semua pengelompokan Sesi/Hari/Minggu/Bulan/Tahun); saklar "Pips" ada di pop up "Pilih tampilan" (disimpan terpisah per halaman, kunci ej3-epp-entri / ej3-epp-posisi). Performa Entri jadi urutan pertama dan halaman yang terbuka pertama.
- v5.13.0: Kartu "Menampilkan: ... Semua waktu" dihapus di semua halaman performa. Performa Bulanan dibuka di tampilan Tahun (tab baru Tahun > Bulan > Minggu > Hari > Sesi > Win/Loss). Menu "Lihat per" (Performa Entri/Posisi) punya item "Custom date range" yang membuka kartu Start/End Date (ada tombol "Semua waktu"); rentang tampil di subjudul. Pilih bulan di Kalender / Monthly gain tidak lagi memfilter halaman lain. Saklar Pips kini ada di semua menu grup "Menurut hasil & waktu" (Entri, Posisi, Bulanan, Monthly gain). Isi SOP Metode Satu Warna diganti sesuai PDF terbaru (H1 Pure Mechanical System, 3 halaman: aturan baku zona terlarang, catatan alarm, 6 kondisi skip, checklist 4 langkah, evaluasi 100 posisi); isi ubahan lama direset (VER 4).
- v5.13.1: Gestur/tombol kembali bawaan HP kini bekerja di semua halaman (js/lib/back.js, useBackLayer): tutup popup/menu paling atas, lalu sub-halaman satu level, lalu tab selain Beranda kembali ke Beranda; di Beranda keluar aplikasi seperti biasa. Halaman utama tidak lagi terlihat "menyesuaikan diri" saat dibuka pertama: splash baru memudar setelah font termuat, tinggi bilah status diterima (nilai terakhir disimpan di ej-sat dan langsung dipakai) dan ukuran selesai dihitung; animasi masuk (hitung naik angka, gambar grafik, muncul bertahap) dilewati selama splash menutupi.
- v5.13.2: Gestur/tombol kembali di APK ditangani langsung oleh MainActivity (APK 1.7.1): bertanya ke halaman web lewat window.EJBackNative; bila ada popup, sub-halaman atau tab selain Beranda, web menutupnya (naik satu halaman), bila tidak aplikasi ditutup seperti biasa. Sebelumnya (v5.13.1) hanya mengandalkan riwayat WebView sehingga di APK gestur langsung menutup aplikasi.
- v5.13.3: Review posisi wajib saat menutup posisi (Tambah trade > Sudah ditutup dan Tutup posisi): pilih jenis TP / SL / ERR lalu kode dari katalog PDF (js/lib/review-codes.js, window.RVC; tersimpan di trade.rv). Kolom Catatan / review dihapus dari form; trade lama tetap menampilkan catatannya dan tidak dipaksa diisi (Edit trade opsional). Kartu My Jurnal: baris Review menampilkan teks ringkas satu baris dari kode. Halaman baru Performa Close (js/stats/close-perf.js, kunci ej3-epp-close untuk saklar Pips): matriks TP/SL/ERR x Sesi/Hari/Minggu/Bulan/Tahun, batang perbandingan, dan Keterangan kode (ketuk angka di matriks untuk rincian kode kolom itu). Ekspor CSV punya kolom Kode Review.
- v5.13.4: Alasan entry memakai 6 kode SOP baru (ENTRY-FT/RET/LANJ-H1/H2) plus ENTRY-LUAR untuk entry di luar SOP (js/lib/entry-codes.js, window.ENC; tersimpan di trade.en, trade.zone ikut diisi dari kode). Form Tambah trade menampilkan syarat konfirmasi; kartu My Jurnal menampilkan kode singkat (mis. RET-H2 · Retest). Performa Entri dibangun ulang: matriks kode × sesi/hari/minggu/bulan/tahun, ketuk kotak untuk rincian di Keterangan kode. Trade lama tanpa kode tidak dipetakan otomatis (baris "Belum ada kode", kodenya bisa diisi lewat Edit). Tools > Metode Satu Warna diganti isi SOP Master Lengkap (10 bagian, VER 5, PDF 4 halaman: assets/sop-master-*). CSV ada kolom Kode Entry.
- v5.13.5: Alasan entry jadi 8 kode: ENTRY-FT/RET/LANJ/TER-H1/H2 (ENTRY-TER-H1/H2 = Zona Terlarang > 161.8% pasca-reset, menggantikan ENTRY-LUAR; SOP Master Lengkap PDF terbaru). Performa Entri kembali 4 baris zona (Retest, Follow Trend, Lanjutan, Ekstensi Jenuh); Keterangan kode hanya muncul setelah kotak diketuk, boleh banyak kotak, satu kelompok per kotak (gaya Performa Close). Tools > Metode Satu Warna bagian 4 menampilkan 8 kode (VER 6), PDF dan 4 gambar halaman diganti. Trade yang sudah tersimpan dengan ENTRY-LUAR tetap masuk zona Ekstensi Jenuh tapi kodenya tidak dikenali lagi.
- v5.13.6: Istilah UI diganti sesuai Kamus Istilah Bisnis Logbook (PDF): Win/Menang -> Tercapai, Loss/Kalah -> Risiko, Win/Loss -> Target / Risiko, Win Rate/WR -> Rasio Target, Profitability -> Efisiensi, Profit -> Surplus, Loss total -> Defisit, Untung/Rugi -> Surplus/Defisit, Penggerus -> Beban Utama, Penyumbang profit -> Sumber Surplus, Gain/Monthly gain -> Return, Max Win/Loss Streak -> Runtutan Target/Risiko, Longs/Shorts Won -> Buy/Sell Tercapai, Trade(s) -> Eksekusi, Halo, Trader -> Halo, Operator. Hanya teks tampilan; kunci data, class CSS, nama Take Profit / Stop Loss dan kode TP/SL tidak diubah. Performa Entri: Keterangan kode hanya menampilkan kode yang ada isinya. Performa Close: Keterangan kode tampil hanya setelah kotak diketuk (boleh banyak kotak), sama seperti Performa Entri.
- v5.13.7: Perapian teks setelah ganti istilah: baris Hasil di kartu jurnal (TERCAPAI · % · pips) dikecilkan supaya satu baris; label statistik 6 kolom (Rasio Target, Surplus Factor, Total Eksekusi) dikecilkan dan lebar kolom kartu kecil disesuaikan; label EKSEKUSI di donut dan chip jumlah eksekusi di P&L Breakdown dikecilkan.
- v5.13.8: Keterangan kode: judul grup lebih besar (16px) dengan titik warna lebih besar dan bertumpuk; beberapa kotak di kolom yang sama digabung jadi satu judul (contoh: Asia · Retest - Follow Trend), maksimal 2 baris, jumlah posisi di baris kecil di bawahnya. Performa Posisi sekarang punya Keterangan kode (tap-only, multi-pilih) dengan baris pasangan ENTRY / TP-SL dan deskripsi Entry & Close. Berlaku di Performa Entri, Close, dan Posisi.
- v5.13.9: Cara keluar posisi: harga exit yang sampai atau melewati TP/SL dihitung TP/SL (selip harga tidak jadi Manual lagi), baik untuk impor screenshot maupun lencana di My Journal dan CSV; urutan menu Performa: Posisi, Entri, Close; catatan penjelasan di bawah Performa Posisi dan Entri (seperti di Close).
- v5.13.10: Statistik langsung membuka Performa Posisi; istilah Performa Posisi (SOP_Revisi_Performa_Posisi): Tercapai -> Target, Risiko -> Batas Risiko, BE -> Impas (baris, legenda, judul bar, Keterangan kode, ringkasan, catatan, menu pilihan); kartu P&L BREAKDOWN halaman utama (Template 1 dan 5) memakai istilah yang sama, satu baris dengan huruf dikecilkan (Template 5).
- v5.14.1: istilah baru Target / Batas Risiko / Impas dipakai di seluruh aplikasi (bukan hanya Performa Posisi): lencana hasil My Journal (TARGET / BATAS RISIKO), Advanced Statistics (Avg. Target / Batas Risiko, Buy/Sell Target, Runtutan Batas Risiko, Efisiensi), Performa Bulanan (distribusi, Target / Batas Risiko), rincian Performa Entri. Istilah risiko dalam arti risiko posisi (Risk Calculator, Manajemen Risiko) tidak diganti.
- v5.14.2: perbaikan bug menu bawah muncul lebih dulu di atas splash saat membuka aplikasi (z-index menu 100000 > splash 9999): menu bawah kini tersembunyi selama splash dan memudar masuk bersamaan dengan halaman utama (kelas html.ej-boot dari js/splash.js).
- v5.14.3 / APK 1.7.2: (1) judul bagian Performa Posisi/Entri/Close lebih besar dari keterangannya (huruf biasa 13px tebal, keterangan 11.5px abu); label Batas Risiko boleh 2 baris di matriks. (2) Template 1 Dasbor biru tahan huruf HP dibesarkan: angka 6 kartu, Active Account, judul Equity Curve + tombol skala, label donat, label 4 kartu atas tidak menempel/tertimpa. (3) Alarm: pemberitahuan 'Alarm yang akan datang' 20 menit sebelum (sebelumnya 30), satu kali, tanpa bunyi; bunyi ganda (nada HP + nada aplikasi) dan nada susulan setelah dimatikan diperbaiki: aplikasi tidak lagi membunyikan kejadian yang sudah lewat >6 detik atau sebelum plugin native siap, kartu ganda dibuang, tombol Matikan menghentikan bunyi native juga.
- v5.14.4: SOP Master baru (PDF 5 halaman dari pengguna): Zona Pembalikan Arah (< 0.0%) jadi zona terlarang ke-2 bersama Zona Jenuh (> 161.8%, dulu Ekstensi Jenuh). Kode baru: ENTRY-EXT0-H1/H2 (10 kode entry), TP-EXT0-H1/H2 dan TP-TER-H1/H2 (10 kode TP), SL-EXT0-H1/H2 dan SL-TER-H1/H2 (11 kode SL), ERR-EXT0 (5 kode pelanggaran). trade.zone baru 'balik'. Halaman Metode, form Tambah posisi, Performa Entri/Close/Posisi ikut diperbarui; isi ubahan Metode lama direset (VER 7). Label zona di matriks Performa Entri dilebarkan agar 'Pembalikan' tidak menempel ke kotak.
- v5.14.5: Trader DNA dibuat ulang jadi murni kepatuhan SOP (js/lib/dna.js, tampilan di perf-extra.js). Semua posisi closed dihitung tanpa syarat jumlah minimal. 7 flag pelanggaran: Zona terlarang, Overtrade (>1 per sesi / >3 per hari), Lot tak baku (bukan 0.01), Warna bodi, Target mepet, SL/TP tidak terpasang, Exit manual (BE dan Manual). Jam entry tidak dinilai (pending order), tidak ada aturan revenge, tidak ada SL baku. 4 dimensi: Disiplin 30, Risiko 30, Ketahanan Zona 25, Konsistensi 15 (Efisiensi/profit dihapus). Skor dimensi = kepatuhan berbobot (zona/overtrade/lot 1.0, lainnya 0.6); Konsistensi = 40% sesi bersih + 30% hari bersih + 30% EWMA. Grade S>=95 A>=85 B>=75 C>=60 D. Status Di-SOP-kan: skor>=85, zona terlarang 0, overtrade+lot 0. Kartu baru: skor+radar 4 sumbu, status Di-SOP-kan, rincian dimensi, rincian pelanggaran per posisi, cara menghitung, banner Lucky Gambling Profit bila profit tapi Grade C/D.
- v5.16.9: Fitur baru Analisa sebelum entry. Setelah alarm sesi (09, 10, 17, 18, 21, 22 menit :14 sampai :59) muncul banner di atas menu bawah; sheet berisi pilihan setup (Follow Trend, Retest, Lanjutan), 4 syarat yang dicentang, hasil kode ENTRY-FT/RET/LANJ-H1/H2 dan tombol Tambah posisi. Kode otomatis terisi di form posisi (manual maupun upload MT5) dan berlaku sampai posisi ditambah, ada analisa baru, atau sesi baru. Posisi tanpa analisa dicap an:0 menjadi pelanggaran Tanpa analisa (bobot 1.0); syarat tidak lengkap atau zona beda menjadi Tidak sesuai analisa (0.6); keduanya masuk Disiplin dan perilaku Operator. Setelah posisi disimpan ditanya Sesi diambil di alarm ini; Ya mematikan sisa alarm susulan hari itu (alarm asli tidak berubah). Di alarm sesi baru ditanya posisi sesi lalu masih running; Ya membatalkan analisa (bukan pelanggaran) dan ditanya lagi di alarm +1 jam. Tools: kartu Analisa entry berisi 4 saklar dan editor syarat per setup (tambah, ubah, hapus, geser, kembalikan bawaan). Pengaturan dan status tersimpan di HP ini. APK tetap 1.8.0.
- v5.16.8: Kunci aplikasi: halaman kini bisa di-scroll dan menu bawah ikut hilang saat digulir, teks catatan di bawah tidak tertutup menu. Jejak posisi (Operator): kotak otomatis menyesuaikan lebar layar sehingga baris terisi penuh sampai ujung kanan, tidak ada sisa kosong; bila posisi lebih banyak tetap bisa digeser. APK tetap 1.8.0.
- v5.16.7: Tata letak tulisan: paragraf penjelasan kini rata kiri-kanan (Statistik, Rapor DNA: Operator/Dimensi/Cara hitung, Tools: ringkasan, Metode, Kode, Kunci aplikasi, Risk Calc). Judul, label, angka, dan nilai tabel tetap rata kiri. Hanya CSS. APK tetap 1.8.0.
- v5.16.6: Operator: Rapor DNA kini langsung terbuka di Operator dan Operator paling atas di menu judul (Ringkasan jadi kedua). Status tanpa kartu (3 angka dasar dipisah garis tipis). Jejak posisi diganti kotak kecil ala GitHub (5 baris, kolom ke kanan, kotak redup sebagai sisa, titik putih = dibuka setelah loss), maks 400 posisi terakhir dan bisa digeser ke samping (terbaru di kanan, sisi kiri memudar). Bug nomor langkah di Cara memperbaiki diperbaiki (angka tepat di tengah lingkaran). APK tetap 1.8.0.
- v5.16.5: Halaman Operator (Rapor DNA) dibuat berbasis bukti. Status + 3 angka dasar (skor perilaku, pelanggaran setelah loss vs kondisi biasa); Jejak posisi (satu titik per posisi, maks 120 terakhir, cincin = dibuka setelah loss); Apa yang kamu langgar (hitungan per jenis); Kenapa perilaku terbentuk (pemicu dibaca dari data: Exit manual saat rugi/untung, Riven setelah loss/dobel + rata-rata menit, Overtrade di hari yang diawali loss, Lot setelah menang/loss, Aturan lain, Zona/Warna/Target); Bukti per posisi (4 pelanggaran terbaru + konteks, tombol ke daftar Pelanggaran); Uji SOP / Hasil SOP; Cara memperbaiki + sasaran (jumlah posisi bersih berturut-turut untuk naik level). Vonis Operator sejati/Hampir operator menampilkan daftar bukti bercentang. DNA.operator(R, fmt) dan baris DNA.calc kini membawa rg/rgp (menit dan hasil loss pemicu Riven). APK tetap 1.8.0.
- v5.16.4: Rapor DNA > menu judul > Operator. Menjawab apakah pelanggaran datang dari emosi atau dari SOP/analisa. Kebersihan perilaku (Riven, Overtrade, Exit manual, Lot, entry di luar jadwal) x/100; perbandingan pelanggaran setelah loss vs normal (selisih >= 20 poin = terpicu emosi, perlu minimal 5 posisi tiap sisi); uji SOP (win rate posisi bersih vs melanggar); vonis: Terpicu emosi / Belum jadi kebiasaan / Masalah analisa atau SOP / Hampir operator / Operator sejati; di bawah 10 posisi 'Data belum cukup', di bawah 100 posisi berlabel indikasi. Penjelasan ada di Cara hitung. APK tetap 1.8.0.
- v5.16.3: Riven dihitung berdasar jadwal masuk. Jam jadwal = menit 14-22 pada jam 09, 10 (Asia), 17, 18 (London), 21, 22 (New York) WIB. Masuk di jam jadwal tidak lagi dihitung Riven 1 jam / Sesi walau posisi rugi baru tutup (contoh: rugi tutup 20:55, masuk 21:15 bersih). Riven 1 jam / Sesi hanya di luar jam jadwal; Riven posisi dobel tetap kapan pun. Detail pelanggaran menampilkan semua alasan sekaligus (mis. dobel + di luar jadwal), peringatan form entry dan penjelasan Cara hitung diperbarui. APK tetap 1.8.0.
- v5.16.2 (APK 1.8.0): Kunci aplikasi diperluas. Kunci utama bisa PIN 6 angka atau Pola (hubungkan minimal 4 dari 9 titik), ditambah Sidik jari dan Wajah (plugin native EjBiometric lewat jendela biometrik Android; hanya di APK, aplikasi tidak menyimpan data biometrik). Sidik jari atau wajah muncul otomatis saat aplikasi terkunci, kunci utama jadi cadangan. Halaman Tools berganti nama Kunci aplikasi dengan pilihan Kunci utama, Sidik jari, Wajah, Kunci otomatis, Ubah, Hapus. Lupa kunci: password akun, lalu semua kunci direset. Berkas baru: android-app/native/EjBiometricPlugin.java.
- v5.16.1: fitur Kunci PIN. PIN 6 angka (bukan berurutan, bukan angka sama semua) diminta setiap aplikasi dibuka ulang atau dibuang dari memori HP; opsi kunci otomatis (dibuka ulang, tiap keluar, 1/5/15 menit di latar). Salah 5 kali terkunci 30 dtk, lalu 1, 5, 15 menit (tersimpan, tetap berjalan walau aplikasi ditutup). PIN disimpan hanya di HP sebagai hash PBKDF2-SHA256 + salt. Lupa PIN: password akun lalu PIN direset. Atur di Tools > Kunci PIN (butuh akun online). Berkas baru: js/components/pin-lock.js, css/26-pin.css.
- v5.15.10: bug menu bawah kadang tidak muncul di halaman utama setelah lama di Statistik / DNA. Penyebab: status menu-bawah-tersembunyi (otomatis saat menggulir ke bawah, js/app.js) ikut terbawa saat kembali ke halaman utama lewat tombol kembali, sedangkan halaman utama tidak bisa digulir untuk memunculkannya lagi. Kini kembali ke tampilan overview mengirim event ej-nav-show yang memunculkan menu, begitu juga saat aplikasi dibuka lagi dari latar belakang (visibilitychange / pageshow).
- v5.15.9 / APK 1.7.3: garis scrollbar abu-abu di sisi kanan layar (terlihat di video pengguna saat menggulir Tampilan aplikasi) ternyata scrollbar bawaan WebView Android, bukan elemen web, jadi CSS v5.15.8 tidak cukup. MainActivity kini mematikan scrollbar vertikal dan horizontal WebView (setVerticalScrollBarEnabled(false)); perlu build APK baru.
- v5.15.8: garis scrollbar di sisi kanan layar disembunyikan di semua halaman, modal, dan daftar yang bisa digulir (scrollbar-width:none dan ::-webkit-scrollbar); gulir tetap jalan seperti biasa.
- v5.15.7: Rapor DNA > Dimensi: teks penjelasan tidak lagi di dalam kotak (efek permukaan dari Tools ikut memberi latar dan bayangan pada kelas dna-item); kelas diganti dna-blk yang selalu rata tanpa kotak, dipisah garis tipis. Baris kecil sumber data (kode ERR-...) hanya tampil saat satu dimensi dipilih, disembunyikan di tampilan Semua.
- v5.15.6: menu Dimensi di Rapor DNA punya pilihan "Semua" (angkanya skor keseluruhan) yang menampilkan keempat dimensi sekaligus, jadi isi awal Dimensi; pilih satu dimensi tetap bisa.
- v5.15.5: Rapor DNA tidak lagi berupa kartu: jadi halaman biasa seperti Statistik dan Performa Posisi (tanpa bingkai dan latar kartu, lebar isi 16px kiri-kanan, kelas pg).
- v5.15.4: Rapor DNA memakai satu kontrol saja (menu turun seperti "Lihat per" di Performa Posisi), bukan lagi baris Periode dan baris Dimensi/Jenis yang terpisah. Isi menu: Dimensi (Disiplin, Risiko, Ketahanan, Konsistensi + skor) atau Jenis pelanggaran (+ jumlah), garis pemisah, lalu Custom date range. Pilihan All time / Year-to-date / Weekly / Monthly dihapus dari halaman DNA (ganti rentang lewat Custom date range; "Semua waktu" muncul di menu saat rentang aktif). Ringkasan dan Cara hitung memakai kontrol yang sama (Periode).
- v5.15.3: Rapor DNA jadi satu kartu dengan judul menu turun seperti halaman Statistik (PerfHubHead kini menerima opts dan title): Ringkasan (skor, grade, radar kecil, 4 angka, status Di-SOP-kan), Dimensi (pilihan turun 4 dimensi, default dimensi terlemah), Pelanggaran (pilihan turun filter jenis, tiap jenis dengan jumlahnya), Cara hitung (tabel bobot, rumus, aturan Riven). Periode pindah ke dalam kartu, header Operator DNA lama dihapus. Kartu Cara Riven dihitung lama diganti isi menu Cara hitung.
- v5.15.2: Riven (satu posisi saja) masuk penilaian Rapor DNA. Dicatat pada posisi baru: R1 dibuka dalam 60 menit setelah posisi rugi ditutup, R2 dibuka di sesi yang sama setelah posisi rugi ditutup (sesi tanpa terputus, dicek tiap 15 menit), R3 dibuka saat posisi lain masih terbuka (posisi terbuka > 24 jam dianggap data lama; posisi tanpa jam entry atau tanpa waktu close dilewati). Prioritas satu chip per posisi: dobel > 1 jam > sesi. Bobot 1.0, dimensi Risiko, syarat Di-SOP-kan: overtrade / lot / riven = 0. Chip pelanggaran aturan lain kini menampilkan nama kode buatan sendiri. Kartu penjelasan Cara Riven dihitung di halaman DNA. Form Tambah eksekusi menampilkan banner peringatan Riven (hanya peringatan, tidak memblokir). dna.js: DNA.rivenAt, DNA.RIV, DNA.sortedAll.
- v5.15.1: Layar lebar dan putar layar. Tabel Hari/Minggu (Performa Posisi, Entri, Close): ukuran huruf kotak diberi batas atas (clamp) sehingga tidak membesar tanpa batas di landscape, tablet, laptop, TV; kolom label dan tinggi kotak ikut melebar. Grafik halaman utama (candle-chart.js): ukuran viewBox mengikuti lebar kotak, tinggi dibatasi 58% tinggi layar (dibagi zoom), huruf maksimal 1.3x. HP landscape (lebar > 760, tinggi <= 520): menu samping jadi deretan ikon saja tanpa tulisan dan tanpa kotak. Layar >= 1500px zoom 1.25, >= 1800px zoom 1.4.
- v5.15.0: Tools > Kode & Alasan (halaman baru): kode Entry, TP, SL, ERR ditambah, diubah, disembunyikan langsung dari aplikasi (js/lib/code-store.js, js/components/codes-ui.js). Data = ubahan dari daftar bawaan (overlay ov/add/alias) disimpan di edge-journal-v3.codes sehingga ikut sinkron ke cloud. Kode diganti nama tetap terbaca lewat alias; kode dihapus hanya disembunyikan. Pengaruh Rapor DNA otomatis dari kelompok (jenis baru V = pelanggaran aturan, bobot 0.6 Disiplin). Metode Satu Warna bagian 4, 7, 8, 9 membaca daftar yang sama. My Jurnal: Review satu baris dengan titik tiga, ketuk untuk rincian. Performa Posisi: satu baris per kombinasi alasan (total 100%), baris Entry/Close turun dengan indentasi menggantung. Kartu Tools ringkas 150px, carousel putar 360 derajat dengan 5 titik, kartu ke-5 Kode & Alasan.
- v5.14.6: Alasan SL boleh BANYAK (trade.rvs = array kode, trade.rv = alasan pertama): 12 alasan dalam 3 kelompok (Kesalahan analisa: SL-SNR, SL-WARNA, SL-RET, SL-LANJ; Kondisi pasar: SL-BALIK, SL-FAKE, SL-WICK, SL-NEWS; Pelanggaran SOP: SL-ZONA, SL-NOCOLOR, SL-MEPET, SL-OVER). Zona/jam entry tidak diulang di SL karena sudah ada di Kode entry (ditampilkan sebagai konteks). Kode SL lama (SL-FT-H1 dst) tetap terbaca (legacy) tapi tidak ada di pilihan. Semua pilihan (Kode entry, TP, ERR, alasan SL) pindah ke pop-up gaya Alarm (PickSheet di form-controls.js): menutup menu bawah, gagang bisa ditarik naik/turun; TP dikelompokkan per zona, ERR 2 kelompok. Metode bagian 8 jadi 'Alasan Stop Loss' (VER 8, deskripsi + evaluasi, judul kelompok). Rapor DNA ikut membaca SL-ZONA/NOCOLOR/MEPET/OVER. Performa Close menghitung tiap alasan SL. CSV: alasan digabung ' ; '. Kartu jurnal: alasan digabung ' + '.
