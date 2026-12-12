# Test plan — KantinKu

## Laporan uji internal · 10 Desember 2026 · paket 0.8.0

Pengujian dilakukan pada Windows, Node 22.18.0, npm 10.9.3, Express 5 dan SQLite lokal. Build produksi disajikan oleh Express dalam pengujian browser. Satu database memori dibuat per skenario dan tiga peran memakai cookie terpisah. Uji restart memakai dua proses server berbeda dan satu file sementara di proyek.

| Pemeriksaan | Hasil aktual | Bukti |
|---|---|---|
| TypeScript dan lint | Keduanya exit 0, lint dengan max-warnings 0 | [Typecheck](../evidence/testing/v0.8/typecheck.txt) · [Lint](../evidence/testing/v0.8/lint.txt) |
| Build | Exit 0, aset JS/CSS/foto lokal di dist. Node memberi peringatan eksperimental SQLite, Rollup mengabaikan anotasi komentar dari Zod | [Build](../evidence/testing/v0.8/build.txt) |
| Unit/regresi Vitest | 40/40 lulus. Dua tes backend menguji rekomendasi/rotasi dan eligibility. 38 regresi menjalankan domain lama untuk menjaga baseline | [Vitest](../evidence/testing/v0.8/vitest.txt) |
| HTTP API dan integrasi SQLite | 7/7 lulus. AUTH, GUARD, CATALOG, ORDER, STOCK, ATOMIC dan RECOVERY. Salinan cadangan berhasil dipulihkan dan foreign key check bersih | [Log TAP](../evidence/testing/v0.8/api-integration.txt) |
| Black box Playwright Chrome | 15/15 lulus. Lima skenario masing-masing di viewport 1440×900, 768×1024 dan 360×800 | [Chrome](../evidence/testing/v0.8/playwright-chrome.txt) |
| Black box Playwright Edge | 5/5 lulus pada viewport desktop | [Edge](../evidence/testing/v0.8/playwright-edge.txt) |
| Waktu respons lokal | Beranda, dashboard mahasiswa dan katalog. Tiga kali navigasi per rute/viewport. Chrome 27 sampel 82–164 ms. Edge 9 sampel 95–199 ms. Target 3 detik tercapai pada seluruh sampel | Sampel per rute di log Chrome dan Edge |
| UI | 16 screenshot aktual dari empat layar pada tiga viewport Chrome dan desktop Edge. Lebar dokumen diperiksa saat pengambilan screenshot | [Bukti visual](../evidence/screenshots/v0.8/) |

Pengukuran NFR-01 menggunakan waktu dari awal navigasi sampai judul sesuai tampil, gambar pertama di main selesai didekode dan dua frame berlalu. Aset dilayani loopback, cache dan profil digunakan kembali dalam satu tes. Hasil tersebut terbatas pada kondisi pengujian ini.

### Skenario penerimaan dan regresi UTS

| Skenario | Eksekusi dan hasil |
|---|---|
| A | Beranda terbuka, stan/menu terlihat, pesan khusus muncul, pilihan menu dipertahankan setelah login mahasiswa. Salah role ditolak. Lulus di browser |
| B | Daftar penjual, login, lengkapi stan, tambahkan makanan dan minuman. Penjual mengubah stok dan stan terdaftar muncul di rekomendasi. Lulus di browser |
| C | Daftar mahasiswa, temukan stan, cari dan filter menu, beri catatan, tambah/ubah kuantitas, verifikasi total, pilih slot dan checkout. Stok akhir sesuai. Lulus di browser |
| D | Penjual melihat detail/catatan, memproses empat tahap termasuk konfirmasi penyerahan. Mahasiswa melihat perubahan melalui polling dan riwayat. Pendapatan dan popularitas sesuai transaksi selesai. Lulus di browser |
| E | Admin masuk terpisah, memeriksa peserta, stan, stok, transaksi dan statistik, menonaktifkan dan mengaktifkan akun. Lulus di browser |
| F | Uji integrasi membuat akun baru, stan, menu, pesanan dan keranjang. Setelah proses dihentikan dan dimulai lagi, login baru membaca data dan stok yang sama. Backup dibuat saat server aktif, kemudian diuji dengan reset dan restore pada file uji. Lulus |
| G | Not Tested pada dua perangkat fisik. Sesi browser terisolasi di satu komputer sudah diuji. Prosedur LAN tersedia pada README |
| TC-01–04 | Input kosong, email/password keduanya salah, email salah saja dan password salah saja ditolak oleh endpoint login. Lulus pada AUTH |
| TC-05–08 | Login mahasiswa/penjual dan registrasi keduanya diteruskan ke area yang sesuai. Lulus di AUTH dan alur B–E |
| TC-09–13 | Katalog/detail, larangan order publik, tambah/ubah jumlah dan penentuan waktu. Lulus di A, B–E, ORDER dan STOCK |
| TC-14–15 | Menu/stok, navigasi, dialog simpan/nonaktif/detail dan konfirmasi. Lulus di B–E dan INVENTORY |

Perubahan harga saat keranjang sudah terbuka, stok nol, menu nonaktif, akun dinonaktifkan, putus koneksi dan ekspor lokal diuji lewat UI. Tes API memeriksa replay checkout, dua mahasiswa memesan porsi terakhir, kontrol kepemilikan, penolakan harga dari klien dan rollback menyeluruh melalui kegagalan tulis pada fixture. Database UAT terpisah dari seluruh uji.

UAT manusia belum dijalankan. Lanjutkan skenario UAT di bagian arsip di bawah dengan akun fiktif dan database UAT tersendiri. Untuk skenario lintas peran gunakan profil browser/perangkat yang berbeda. Nomor dan hasil UTS yang tercantum di tabel lama adalah data historis. [Form responden](UAT_FORM.md) · [Requirement coverage](../TRACEABILITY.md)

---

## Arsip acuan dan catatan hingga V0.5

## Eksekusi teknis V0.5 dan persiapan responden

Rencana UAT di bawah tetap menunggu responden. Untuk UAT-08, buka URL privat tanpa sesi dan URL peran lain setelah login. V0.5 menentukan role dari akun terdaftar sehingga langkah memilih role pada login dari rencana awal sudah diganti oleh pengujian URL lintas peran. Pada UAT-17, konfirmasi **Selesai** setelah makanan diserahkan.

| Suite / berkas | Hal yang diperiksa |
|---|---|
| [Repository](../../tests/unit/repository.test.ts) | Seed idempoten, data rusak/versi asing, gagal tulis, reset, notifikasi, penyimpanan snapshot. |
| [Domain fungsional](../../tests/unit/functional.test.ts) | Validasi registrasi/login, kredensial TC-01–04, sesi, kepemilikan, slot, stok, checkout, idempotensi, transisi dan migrasi V0.1. |
| [Browser fondasi](../../tests/e2e/foundation.spec.ts) | Navigasi publik/404, reload, gagal tulis/retry, reset batal/setuju dan sinkronisasi dua tab. |
| [Browser fungsional](../../tests/e2e/functional.spec.ts) | Registrasi dan login tiga peran, URL privat, katalog/keranjang, pesanan dari checkout sampai penyerahan/riwayat, CRUD dan stok, admin, isolasi akun, konflik perubahan stok. |

Hasil teknis bertanggal 10 Desember 2026 tersedia dalam [rekap](../PROGRESS.md), [JSON Vitest](../evidence/testing/v0.5/vitest.json) dan [JSON Playwright](../evidence/testing/v0.5/playwright.json). Playwright memakai konteks browser terpisah per tes, kemudian membuka beberapa tab pada origin yang sama untuk alur lintas aktor. Data penguji di luar konteks tersebut tidak digunakan.

**TC-01–04.** Pada pengujian browser, setiap kombinasi email/password dikirim melalui formulir. Kolom kosong menghasilkan permintaan untuk mengisi kredensial. Ketiga kombinasi salah menghasilkan pesan email atau kata sandi salah dan pengguna tetap di halaman masuk. Verifier juga diuji langsung dengan Vitest.

**Pengukuran lokal NFR-01.** Build produksi dilayani melalui Vite preview di loopback Windows. Pada viewport 1280 × 800 dilakukan tiga navigasi per rute, dalam profil dan cache yang sama, dari awal navigasi hingga judul tampil, foto pertama selesai didekode dan dua frame render berlalu. Chrome 158 mencatat 105–226 ms dan Edge 158 mencatat 84–211 ms pada beranda, katalog dan dashboard mahasiswa. Semua 18 sampel berada di bawah sasaran 3 detik untuk kondisi ini. [Data perangkat, metode dan sampel](../evidence/testing/v0.5/browser-local.json)

**Skenario tambahan UAS.** Dengan akun admin, verifikasi total pesanan sebelum/sesudah checkout, detail transaksi dan filter. Nonaktifkan akun uji yang sedang dipakai di tab lain. Verifikasi sesi berakhir, lalu aktifkan dan login kembali. Pastikan admin tidak dapat memproses pesanan melalui halaman monitoring. Untuk UAT manusia, rekam identitas anonim responden, langkah, hasil aktual dan feedback di [form UAT](UAT_FORM.md). Simpan bukti sebelum reset.

Status awal: seluruh skenario berikut merupakan rencana, Not run. Ini bukan laporan hasil. Sumber: Tugas 1 BAB IV–VI, Tugas 2 BAB IV–VI, rubrik Excellent (seluruh fitur front-end punya skenario jelas/terukur).

Pengujian tambahan mengirim dua konfirmasi dari tab mahasiswa yang berbagi keranjang. Pemeriksaan menyatakan satu order tercipta, stok berkurang tepat satu porsi, penjual dapat menyelesaikannya, dan mahasiswa lain tidak dapat membaca riwayat tersebut.

## 1. Strategi
- Internal: black box, unit validator/domain, e2e UI, regression setelah perubahan, responsive/compatibility. Tester internal berbeda dari responden UAT bila memungkinkan.
- UAT: minimal 3 responden relevan dan 10 skenario; target 2 mahasiswa dan 1 penjual aktual, 27 skenario sesuai role (distribusikan, bukan wajib setiap orang mengerjakan semua skenario). Jika komposisi aktual berbeda, jelaskan relevansi dan keterbatasan. Jangan menyebut teman sebagai penjual nyata bila hanya role-play.
- Freeze version, catat tanggal, browser, perangkat, user demo, data awal, dan hasil. Jalankan skenario terisolasi atau catat dependency; reset data demo hanya sesuai kebutuhan dan dokumentasikan. Gunakan slot valid yang tersedia pada seed, bukan tanggal/jam nyata yang tidak diketahui.
- Status Pass bila actual result memenuhi expected; Fail bila tidak; Blocked bila tak dapat dieksekusi; Not run sebelum dicoba. UAT menggunakan hasil dari manusia, bukan otomatis disalin dari tes Playwright. Feedback usability terpisah dari keberhasilan teknis.

## 2. Skenario UAT (rencana; gunakan UAT_FORM.md)
| ID | FR/BR/NFR | Aktor | Prasyarat dan tindakan | Expected result |
|---|---|---|---|---|
| UAT-01 | FR-01 | Mahasiswa | Buka register; isi nama/email/password dummy valid dan konfirmasi, kirim | Akun demo dibuat; pengguna dapat menuju login dan masuk dengan akun tersebut |
| UAT-02 | FR-01 | Penjual | Register role penjual dengan data dummy unik | Akun role penjual dibuat; dapat login ke panel penjual |
| UAT-03 | FR-01 | Keduanya | Register email yang sudah ada, field kosong atau konfirmasi berbeda (catat subkasus terpisah) | Form menolak dan menunjukkan pesan sesuai kondisi; tidak ada akun tambahan |
| UAT-04 | FR-02 BR-01 | Mahasiswa | Login dengan akun demo mahasiswa valid | Dashboard mahasiswa tampil |
| UAT-05 | FR-02 BR-01 | Penjual | Login dengan akun demo penjual valid | Dashboard penjual tampil |
| UAT-06 | FR-02 BR-02 | Keduanya | Login field kosong | Validasi muncul, tidak ada sesi login |
| UAT-07 | FR-02 BR-02 | Keduanya | Login email/password salah; uji kombinasi salah-salah, email salah/password benar, email benar/password salah sebagai subkasus | Semua ditolak; user tetap di login |
| UAT-08 | FR-02 BR-01 BR-08 NFR-05 | Mahasiswa/publik | Tanpa sesi buka route student; login mahasiswa lalu buka route seller; pilih role yang keliru saat login | Redirect/akses ditolak sesuai role; tidak bisa mengubah menu melalui UI |
| UAT-09 | FR-03 FR-04 | Mahasiswa | Buka dashboard/menu, cari dan filter makanan/minuman, lihat detail | Katalog, kategori, harga, stok dan detail sesuai data demo |
| UAT-10 | FR-04 FR-05 BR-03 | Mahasiswa | Pilih menu stok 0 | Status habis jelas dan menu tidak bisa dipesan |
| UAT-11 | FR-05 | Mahasiswa | Tambahkan dua menu penjual sama, ubah quantity, lihat total, hapus salah satu | Cart dan total tepat; item terhapus sesuai pilihan |
| UAT-12 | FR-05 FR-06 BR-04 | Mahasiswa | Coba quantity lebih besar dari stok; uji batas tepat stok | Lebih stok ditolak; jumlah tepat stok diterima bila tersedia |
| UAT-13 | FR-07 BR-05 | Mahasiswa | Cart berisi item, buka checkout, coba tanpa slot lalu pilih slot valid | Tanpa slot tidak dapat konfirmasi; slot valid tampil pada ringkasan |
| UAT-14 | FR-06 BR-06 | Mahasiswa | Kosongkan cart, coba konfirmasi | Empty state jelas; tidak membuat order |
| UAT-15 | FR-06 FR-07 BR-03 BR-04 | Mahasiswa | Cart valid dan slot dipilih, konfirmasi | Order ID, total, item, waktu, status Menunggu dan instruksi bayar di kantin tampil; stok berkurang satu kali |
| UAT-16 | FR-12 | Penjual | Setelah UAT-15, berganti ke akun penjual pada browser sama, buka order masuk/detail | Order sesuai ID, pemesan dummy, quantity, total dan pickup time tampil |
| UAT-17 | FR-13 BR-07 | Penjual | Ubah Menunggu→Diproses→Siap Diambil→Selesai dengan langkah terpisah; coba lompat/mundur | Transisi berurutan berhasil; aksi lompat/mundur tidak tersedia atau ditolak |
| UAT-18 | FR-08 | Mahasiswa | Setelah masing-masing perubahan UAT-17, buka ulang pesanan akun mahasiswa yang sama | Status/timeline mencerminkan state terbaru |
| UAT-19 | FR-09 | Mahasiswa | Selesaikan order; buka riwayat | Order selesai muncul dengan informasi snapshot sesuai pesanan |
| UAT-20 | FR-10 | Penjual | Tambah menu dengan data valid; periksa daftar dan katalog mahasiswa | Menu baru terlihat dengan informasi yang benar |
| UAT-21 | FR-10 | Penjual | Edit nama/harga/kategori pada menu milik sendiri | Perubahan tampil; detail order lama tetap sama |
| UAT-22 | FR-10 | Penjual | Hapus/nonaktifkan menu; cek katalog mahasiswa | Menu tidak dapat dipesan lagi; riwayat order tetap ada |
| UAT-23 | FR-11 FR-04 BR-03 | Penjual | Ubah stok menjadi 0 lalu positif; cek katalog mahasiswa | Stok dan status Habis/Tersedia diperbarui sesuai nilai |
| UAT-24 | FR-11 | Penjual | Masukkan stok negatif/desimal/tidak valid atau harga invalid pada form | Data invalid ditolak, stok/harga lama tidak rusak |
| UAT-25 | FR-02 FR-08 FR-12 BR-01 BR-08 NFR-05 | Keduanya | Logout dan login akun demo lain; akses order atau menu milik akun berbeda melalui UI | Sesi lama berakhir; UI hanya menampilkan data yang sesuai role/pemilik |
| UAT-26 | NFR-02 NFR-03 | Keduanya | Buka homepage/login/dashboard/fitur utama pada HP dan laptop yang tersedia; coba navigasi | Tampilan terbaca, navigasi dan tombol dapat diakses, tidak ada overflow halaman yang menghambat |
| UAT-27 | FR-05 FR-06 FR-08 FR-11 | Keduanya | Refresh dan login ulang pada origin/browser yang sama setelah cart/order/stok berubah | Data demo yang sudah disimpan tetap tersedia sesuai akun |

Catat subkasus UAT-03/UAT-07/UAT-08/UAT-17/UAT-26 sebagai baris terpisah jika dijalankan terpisah. Tambahkan skenario untuk fitur lain yang akhirnya benar-benar dibuat (misalnya note, filter riwayat atau cart lintas stan bila ada). Minimum resmi tetap 10, bukan wajib 27; 27 adalah target awal yang dipilih untuk coverage. Untuk pengujian dua role, tentukan langkah pergantian role dan jangan berasumsi browser/perangkat terpisah sinkron.

## 3. Retest 15 test case UTS (internal)
Tugas 1 Tabel 6.1–6.2: 11 Pass, 0 Fail, 4 Belum Diuji pada Figma. Semua status di bawah adalah historis, bukan hasil UAS. Ulangi pada website dan catat actual result baru.
| TC UTS | Kondisi | Status UTS | UAT terkait / pengujian internal |
|---|---|---|---|
| TC-01 | Identitas dan password kosong | Belum Diuji | UAT-06 |
| TC-02 | Identitas dan password invalid | Belum Diuji | UAT-07a |
| TC-03 | Password valid, identitas invalid | Belum Diuji | UAT-07b |
| TC-04 | Identitas valid, password invalid | Belum Diuji | UAT-07c |
| TC-05 | Login mahasiswa | Pass (simulasi) | UAT-04 |
| TC-06 | Login penjual | Pass (simulasi) | UAT-05 |
| TC-07 | Registrasi mahasiswa | Pass (akses halaman) | UAT-01 |
| TC-08 | Registrasi penjual | Pass (akses halaman) | UAT-02 |
| TC-09 | Akses menu | Pass | UAT-09 |
| TC-10 | Order tanpa login | Pass | UAT-08 |
| TC-11 | Add order | Pass | UAT-11 |
| TC-12 | Update cart | Pass | UAT-11 |
| TC-13 | Select pickup time | Pass | UAT-13 |
| TC-14 | Manage menu & stock | Pass | UAT-20–24 |
| TC-15 | Navigation & popup | Pass | UAT-09, UAT-26; smoke test dialog/navigation |

UTS menggunakan istilah username/password, mockup memakai email; pengujian UAS menggunakan email sebagai identitas login.

## 4. Tes teknis tambahan
- Unit: validasi qty/stock/harga, total integer, checkout tanpa slot/cart, perubahan harga/stok setelah cart, idempotensi klik konfirmasi, transisi status, ownership, format IDR, parse/schema storage dan reset. Simulasikan kegagalan storage; jangan tampilkan sukses.
- E2E prioritas: registrasi/login valid-invalid, route guard, catalog/cart/checkout, seller CRUD/stock, status mahasiswa, logout, refresh. Uji 1 browser profile dengan role bergantian/dua tab; isolasi data antar test. Gunakan selector semantik (`getByRole`, label); hindari sleep arbitrer. Uji duplicate checkout dan penolakan stale cart. Catat hasil Playwright sebenarnya, tidak menggantikan UAT manusia.
- NFR-01: pilih 3 halaman (landing, menu, dashboard), ukur pemuatan dan interaksi utama pada kondisi normal; catat device, browser, jaringan, cache, metode, beberapa pengukuran, bandingkan target maksimal 3 detik dari UTS. Jangan menggeneralisasi ke performa server. NFR-02/03: Chrome/Edge/Firefox bila tersedia; viewport 360, 768, 1440; keyboard, label, kontras, navigasi dan feedback.
- NFR-04/06/08 memerlukan backend/data layer produksi; status Not in scope/Blocked dengan alasan. NFR-05 hanya perilaku guard/ownership demo. NFR-07 smoke test link bila deploy, bukan bukti ketersediaan jangka panjang. Jangan mengklaim lulus keamanan produksi.
- API testing: jika belum ada backend, hanya daftar API usulan di ARCHITECTURE.md, bukan hasil HTTP test. Bila ada backend yang disetujui, tambahkan tes valid/invalid, autentikasi, akses lintas role, dan error handling.

## 5. Rekap dan perbaikan
Satu baris per eksekusi/responden/skenario/subkasus/versi. Laporkan jumlah Pass, Fail, Blocked, Not run dan denominator dengan jelas; pass rate = Pass/(Pass+Fail) jika ingin menghitung skenario yang dapat dievaluasi; laporkan pula coverage eksekusi (termasuk blocked dilaporkan terpisah). Jangan menghitung Blocked sebagai Pass atau menggabungkan hasil retest dengan baseline. Temuan → bukti → dampak → severity → hipotesis/penyebab terverifikasi → rekomendasi → tindakan → retest dan status. Gunakan feedback asli. Tidak harus mengarang defect jika tidak ditemukan; jelaskan hasil dan batasan.
