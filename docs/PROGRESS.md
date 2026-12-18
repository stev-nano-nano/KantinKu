# Progress — KantinKu

## 18 Desember 2026 · Katalog UAT pada versi 0.8.0

Katalog lokal berisi 6 stan, 6 akun penjual, dan 60 menu berbeda. Setiap stan memiliki 10 menu, termasuk 2 menu dengan stok 1–5 porsi dan 1 menu habis. Pada saat pemeriksaan, 54 menu bisa dipesan. Kategori terdiri atas 16 makanan berat, 11 makanan ringan, 11 minuman, 10 sarapan, dan 12 paket hemat.

Sebelum pengisian, database lokal dicadangkan melalui SQLite. Pengisian kedua pada salinan uji menghasilkan nol perubahan. Pengisian pada database lokal menggunakan satu transaksi dengan pemeriksaan terhadap cadangan. Seluruh akun awal, satu pesanan, satu item keranjang, dan stok 13 porsi Nasi Ayam Geprek tetap tersimpan. Setelah database dibuka kembali, pemeriksaan integritas menghasilkan `ok` dan pemeriksaan kunci asing menghasilkan nol pelanggaran.

| Pemeriksaan | Hasil |
|---|---|
| Build dan pemeriksaan tipe | Lulus melalui `npm run package:hosting`, termasuk `npm run build`. Arsip lokal memuat modul seed dan 66 gambar JPEG. Rollup melaporkan dua peringatan anotasi Zod. |
| Lint dan uji unit | ESLint lulus dengan batas nol peringatan. Vitest lulus 40/40. |
| API dan SQLite | Lulus 11/11, termasuk login enam penjual, kepemilikan stan, ketersediaan menu, pengisian ulang setelah transaksi, dan pemulihan data. |
| Chrome | 30/30 eksekusi lulus pada lebar 1440, 768, dan 360 piksel. Cakupan meliputi pencarian, lima filter kategori, detail enam stan, foto, keranjang, konfirmasi lintas stan, perubahan harga dan stok. |
| Pemeriksaan tambahan tiga peran | Pada database uji, penjual Pojok Jajan menyimpan profil, mengubah harga Dimsum Ayam menjadi Rp12.500 dan menaikkan stok dari 2 ke 3. Setelah mahasiswa membeli satu porsi, penjual dan administrator melihat stok 2. Foto katalog tetap sesuai. |

Pengujian menggunakan database terpisah. UAT dengan responden masih menunggu pelaksanaan. [Seed](../server/demo-catalog.mjs) · [Uji API](../tests/api/demo-catalog.test.mjs) · [Uji katalog](../tests/browser/presentation.spec.mjs)

## 12 Desember 2026 · Pemeriksaan sebelum publikasi versi 0.8.0

Tim menginisialisasi Git di direktori proyek pada branch `main`. GitHub melaporkan repository tujuan bersifat publik dan menggunakan branch utama `main`. Pemeriksaan awal dengan `git ls-remote` tidak menampilkan branch atau tag. Nama kontributor tim tercantum dalam README. Identitas Git khusus proyek memakai nama Steven Ho dan alamat noreply dari akun GitHub pemilik.

Sebanyak 96 berkas dipilih untuk commit awal. Pemeriksaan meliputi nama dan isi berkas, pola token dan kunci privat, alamat email, konfigurasi seed, sumber paket npm, dan metadata gambar. Kata sandi tetap yang digunakan dalam pengujian adalah data demo lokal. Mode hosting meminta kredensial administrator tersendiri. Database aktif, cadangan, dokumen tugas asli, tautan desain internal, dan bukti pengujian mentah tetap berada di penyimpanan lokal.

Pemeriksaan berikut dijalankan pada Windows dengan Node.js 22.18.0 menggunakan salinan bersih dari berkas yang sudah masuk indeks Git. Instalasi menggunakan lockfile dan cache npm. Pengujian memakai SQLite dalam memori atau berkas sementara untuk kasus persistensi dan pemulihan.

| Pemeriksaan | Hasil aktual |
|---|---|
| Instalasi bersih dengan `npm ci` | Berhasil, 280 paket terpasang. |
| `npm run build` | Pemeriksaan tipe dan build Vite berhasil. Rollup memberi dua peringatan anotasi dari dependensi Zod. |
| `npm run lint` | Lulus dengan batas nol peringatan. |
| `npm run test` | 40 dari 40 uji unit lulus. |
| `npm run test:api` | 9 dari 9 uji lulus, termasuk autentikasi, stok, pembatalan transaksi, pencadangan dan pemulihan. |

## Publikasi dan bukti untuk subbab 3.2

Pada 12 Desember 2026 pukul 10.34.30 WIB, Git mencatat initial commit versi 0.8.0 atas nama Steven Ho dengan pesan `Initial release of KantinKu v0.8.0`. Push ke branch `main` berhasil. Sesudah push, `git rev-parse HEAD` dan `git ls-remote origin refs/heads/main` menghasilkan SHA yang sama, yaitu `4af977d9866f41290b6caf76c5c58ceb4ad37add`. GitHub mengaitkan author dengan akun `stev-nano-nano`. README mencatat Steven Ho dan Fandi Putra Yangama sebagai kontributor Anomali Team. [Initial commit di GitHub](https://github.com/stev-nano-nano/KantinKu/commit/4af977d9866f41290b6caf76c5c58ceb4ad37add)

Clone baru dari GitHub menghasilkan SHA yang sama. Instalasi dari lockfile, build, lint, 40 uji unit dan 9 uji API lulus kembali pada clone tersebut. Pemeriksaan jalan aplikasi pada salinan bersih juga memperoleh respons HTTP 200 dari halaman React dan API yang mengembalikan dua stan demo. Publikasi ini mencakup source code dan dokumentasi. [Riwayat branch utama](https://github.com/stev-nano-nano/KantinKu/commits/main/)

## 11 Desember 2026 · Persiapan Alwaysdata

**Paket siap untuk uji penerimaan di hosting setelah disetujui.** Verifikasi lokal menggunakan arsip hasil build, instalasi dependensi bersih, dan database demo sementara. Proses Express melayani React dan API dari satu alamat. Browser berhasil login sebagai admin di belakang proksi HTTPS lokal, mempertahankan sesi setelah proses server dimulai kembali, lalu logout.

| Pemeriksaan | Hasil | Bukti |
|---|---|---|
| Typecheck dan build Node 22.18.0 | Lulus. Arsip terkompresi 954.624 byte. Isi instalasi rilis beserta dependensi runtime 9.898.473 byte, sebelum data dan log | [Build](evidence/testing/alwaysdata/build.txt) · [Isi dan SHA-256](evidence/testing/alwaysdata/paket.json) |
| Lint dan unit | ESLint lulus dengan batas nol peringatan. Vitest 40/40 | [Lint](evidence/testing/alwaysdata/lint.txt) · [Unit](evidence/testing/alwaysdata/unit.txt) |
| Integrasi HTTP dan SQLite | 9/9 pada Node 22.18.0 dan 9/9 pada Node 24.24.0. Mencakup alamat listener, origin, cookie, pemisahan database hosting, bootstrap, transaksi, reset serta restore | [Node 22](evidence/testing/alwaysdata/api-node22.txt) · [Node 24](evidence/testing/alwaysdata/api-node24.txt) |
| Browser | 27/27 Chrome pada tiga ukuran layar dan 9/9 Edge desktop | [Chrome](evidence/testing/alwaysdata/e2e-chrome.txt) · [Edge](evidence/testing/alwaysdata/e2e-edge.txt) |
| Paket terpasang dan HTTPS | Chrome memakai origin HTTPS lokal dan Node 24 dengan heap lama 96 MiB. Dengan empat menu awal, puncak working set proses server hingga login admin mencapai 77,9 MiB pada Windows x64 | [Uji paket](evidence/testing/alwaysdata/paket-https.txt) |
| Target Linux | Instalasi npm untuk linux/x64/glibc berhasil dengan lockfile rilis, 66 paket terpasang dan nol addon native eksternal. Lingkungan uji memakai Windows tanpa distribusi WSL | [Pemeriksaan target](evidence/testing/alwaysdata/linux-target.txt) |

Uji direktori sementara Windows menemukan masalah resolusi path. Pemeriksaan arsip juga menemukan HTTP 404 saat memuat rute React secara langsung dari direktori dengan komponen nama tersembunyi. Kedua kasus diperbaiki dan diuji ulang. Pada tahap ini pekerjaan berlangsung lokal. Verifikasi langsung pada Debian Alwaysdata, sertifikat publik, dan pengukuran ketika beberapa pengguna memesan bersamaan masih memerlukan situs aktif. [Panduan operator](../DEPLOYMENT_GUIDE.md)

## 11 Desember 2026 · Penyempurnaan dan verifikasi 0.8.0

**Siap untuk UAT lokal.** Pada build yang diuji, penjual baru membuat stan dan menu, mahasiswa menemukan menu dan memesan, lalu penjual memproses dan menyerahkan pesanan. Mahasiswa melihat transaksi selesai di riwayat. Dasbor penjual, rekomendasi mahasiswa, dan pemantauan administrator menampilkan perubahan dari SQLite melalui sesi masing-masing.

- Katalog publik, footer, navigasi keyboard, judul tab dan favicon memakai identitas KantinKu. Pada beranda, nama dan foto hidangan mengikuti rekomendasi. Saat stok habis, stan tutup, atau foto gagal dimuat, etalase menampilkan pilihan atau gambar pengganti yang sesuai.
- Keranjang memerlukan peninjauan ulang ketika harga atau jumlah berubah. Konfirmasi terkunci bila porsi melebihi stok atau menu sudah tidak tersedia. Dalam uji checkout dua stan, pembatalan mempertahankan kedua item. Satu konfirmasi berikutnya menghasilkan pesanan Rp18.000 dan Rp5.000 untuk masing-masing stan, lalu mengosongkan keranjang.
- Ekspor arsip lama dan pemulihan data awal tersedia melalui pemeliharaan administrator. Unggah foto stan dan menu memeriksa format, ukuran serta keterbacaan gambar. Form dan notifikasi menampilkan pesan bahasa Indonesia.

| Pemeriksaan | Hasil aktual | Bukti |
|---|---|---|
| TypeScript | Lulus | [Typecheck](evidence/testing/polish/typecheck.txt) |
| ESLint | Lulus dengan batas nol peringatan | [Lint](evidence/testing/polish/lint.txt) |
| Build produksi | Vite selesai dalam 3,61 detik | [Build](evidence/testing/polish/build.txt) |
| Unit dan regresi | 40/40. Sebanyak 38 tes mencakup domain dan repository lama, dua tes memeriksa aturan rekomendasi backend | [Vitest](evidence/testing/polish/unit.txt) |
| API dan integrasi SQLite | 7/7 kelompok, termasuk autentikasi, peran, kepemilikan data, perhitungan harga, persaingan porsi terakhir, pencegahan checkout ganda, rollback dan pemulihan | [Log integrasi](evidence/testing/polish/api-integrasi.txt) |
| Chrome | 27/27 eksekusi dari sembilan skenario pada lebar 1440, 768 dan 360 piksel. Delapan skenario dijalankan bersama, lalu satu skenario checkout dua stan dijalankan tersendiri | [Regresi Chrome](evidence/testing/polish/chrome.txt) · [Checkout dua stan](evidence/testing/polish/checkout-chrome.txt) |
| Edge | 9/9 eksekusi pada desktop, dengan pembagian skenario yang sama | [Regresi Edge](evidence/testing/polish/edge.txt) · [Checkout dua stan](evidence/testing/polish/checkout-edge.txt) |
| Persistensi dan integritas | Dua proses server membuka file uji yang sama. Akun, stan, menu, keranjang, pesanan, dan stok dapat dibaca kembali. Backup dan restore lulus. Pemeriksaan hanya-baca pada database utama menghasilkan `ok` dan nol pelanggaran foreign key | [Uji RECOVERY](evidence/testing/polish/api-integrasi.txt) · [Integritas database utama](evidence/testing/polish/integritas-sqlite.txt) |

Setiap skenario browser menggunakan database SQLite memori tersendiri. Uji restart dan pemulihan menggunakan file sementara. Pada percobaan awal, pemilih kontrol otomatis untuk foto stan keliru di tiga ukuran layar. Setelah diarahkan ke kontrol pilihan foto yang tepat, uji pemuatan dan penyimpanan foto lulus. Pemeriksaan di Chrome pada server pengembangan lokal juga mencakup beranda, pencarian menu, dan tautan Cara Kerja. [Percobaan awal](evidence/testing/polish/chrome-awal.txt) · [Tangkapan layar](evidence/screenshots/polish/)

Akun Figma yang tersedia belum dapat membaca file desain. Peninjauan visual memakai referensi UTS lokal dan tampilan proyek sebelumnya. Pengujian pada dua perangkat fisik melalui Wi-Fi, reboot Windows, operasi sepanjang jam kantin, dan UAT bersama mahasiswa serta penjual masih menunggu pelaksanaan.

## Status pada 10 Desember 2026 · versi 0.8.0

**Siap memasuki UAT lokal.** Pengujian internal meliputi alur publik, onboarding penjual, transaksi mahasiswa, penyerahan oleh penjual, pengawasan admin dan restart server. Pengujian dua perangkat fisik, reboot Windows, ketersediaan sepanjang jam operasional dan UAT responden berstatus **Not Tested**.

| Fitur atau kontrol | Status saat audit V0.5 | Kondisi pada 0.8.0 |
|---|---|---|
| Tampilan utama, tiga workspace dan transaksi dasar | Implemented untuk demo satu browser | Implemented melalui API bersama. Shell, kartu, foto dan tracker dipertahankan |
| Login, guard dan penyimpanan | Partially Implemented, terbatas pada browser | Implemented di server, dengan cookie, hashing dan pembatasan peran serta pemilik |
| Profil dan direktori stan, rekomendasi berbasis transaksi selesai | Partially Implemented, identitas lama mengikuti akun | Implemented dengan tabel stan, menu eligible dan urutan deterministik |
| Database persisten, backup/restore dan checkout multistan | Not Implemented | Implemented. Uji checkout paralel, rollback, replay dan restart berhasil |
| UAT manusia dan LAN lintas perangkat fisik | Not Tested | Not Tested, menunggu peserta serta perangkat di jaringan yang sama |

Typecheck, lint, build, 40 unit/regresi, tujuh kelompok API/integrasi, 15 pengujian Chrome dan lima pengujian Edge lulus. Sebanyak 38 dari 40 unit adalah regresi domain/repository lama. Dua unit lainnya menguji aturan rekomendasi backend. Bukti API dan browser menggunakan arsitektur saat ini. Hash SHA-256 dari **16 file** di `docs/source` dan `docs/design/reference` cocok dengan file pada ZIP starter. [Hasil perbandingan SHA-256](evidence/testing/v0.8/source-integrity.json)

Perbaikan selama integrasi mencakup sesi yang sebelumnya hanya berlaku di tab, pembelian dari lebih dari satu stan, pemeriksaan ulang harga/stok, pemisahan login admin, penjual yang belum mempunyai stan, pembatasan katalog penjual saat login dan kesempatan tampil untuk stan tanpa transaksi. Pada QA, uji restart mula-mula terhalang akses ke folder sementara Windows. Fixture kini memakai direktori uji proyek dan berhasil melewati restart serta restore. Konfigurasi lint diperbaiki untuk callback yang berjalan di browser. Toast disesuaikan agar tetap bisa ditutup tanpa menghalangi tombol checkout.

Akses langsung Figma dibatasi. Gambar referensi lokal menjadi acuan tambahan antarmuka yang sudah ada. Berkas akademik asli, laporan lama dan bukti V0.1/V0.5 tetap tersedia. [Matriks](TRACEABILITY.md) · [Bukti pengujian](evidence/testing/v0.8/) · [Screenshot](evidence/screenshots/v0.8/)

---

## Arsip acuan dan catatan hingga V0.5

V0.5.0 tersedia untuk UAT lokal pada 10 Desember 2026. Alur mahasiswa, penjual, dan perluasan administrator telah diimplementasikan di atas V0.1. UAT responden masih **Not run**. Draft BAB I dari sesi sebelumnya masih perlu dicocokkan dengan implementasi untuk laporan akhir.

- [x] Baseline requirement, business rules, design references, test plan dan panduan laporan disusun.
- [x] V0.1 Foundation
- [x] V0.2 UI implementation
- [x] V0.3 Student features
- [x] V0.4 Seller features
- [x] V0.5 Internal QA dan perluasan administrator
- [ ] V0.9 UAT release
- [ ] UAT responden aktual
- [ ] V1.0 Final release, laporan dan presentasi

## Current next action
Jalankan UAT lokal dengan minimal tiga responden relevan dan sepuluh skenario. Gunakan versi, seed, origin dan jam ambil yang terdokumentasi. Siapkan freeze serta keputusan hosting untuk V0.9. Deployment/push memerlukan izin pengguna.

## Open decisions
- Figma MCP/akses editor yang sesuai, jika ingin fidelity penuh.
- Nomor kelompok, anggota ketiga, deadline.
- Validasi jam/slot demo serta apakah asumsi satu penjual per checkout diterima.
- Repo/hosting dan izin push/deploy; backend hanya bila diputuskan perlu.
- Versi release UAT, responden aktual dan dokumentasi penggunaan AI sesuai ketentuan kelas. Kredensial seed tersedia di README.md.

## Log sesi (tambahkan setelah eksekusi)
| Tanggal | Versi | Pekerjaan nyata | Checks dan hasil aktual | Blocker/keputusan | Next |
|---|---|---|---|---|---|
| 2026-12-10 | Documentation baseline | Starter kit dan referensi UTS/UAS disiapkan | Belum ada aplikasi untuk diuji | Figma live tidak dapat diakses; fallback PDF | V0.1 |
| 2026-12-10 | V0.1 lokal | Fondasi React, routing/layout, skema data, seed, repository dan perangkat uji | Lint, typecheck, build, 11 unit dan 12 eksekusi browser lulus | Figma meminta akses editor. Mockup UTS dipakai sebagai acuan. Folder awal belum memiliki repositori Git. | V0.2 |
| 2026-12-10 | V0.5.0 lokal | UI privat, fitur mahasiswa/penjual, admin UAS, migrasi data dan QA terintegrasi | Lint, typecheck, build, 38 unit dan 27 eksekusi browser lulus | Figma tetap memerlukan akses editor. Mockup UTS dan aset hidangan lokal digunakan. | UAT lokal, persiapan V0.9 |

## Audit sebelum implementasi fungsional

| Area saat menerima tugas | Kategori awal | Temuan inspeksi |
|---|---|---|
| Beranda, navigasi dua pratinjau, 404, reset saat data rusak | Implemented | Tautan membuka tujuan, tombol pemulihan memiliki handler dan konfirmasi. Hasil V0.1 tersedia. |
| Repository, seed, harga/stok, model cart dan order | Partially Implemented | Data bertahan dan dibaca antar-tab. Belum ada perintah transaksi, kredensial, atau riwayat transisi. |
| Registrasi, login, sesi, guard | Not Implemented | Belum ada form atau rute privat. |
| Mahasiswa | Partially Implemented | Ada pratinjau daftar menu. Detail, filter, keranjang, checkout, tracker dan riwayat belum terhubung. |
| Penjual | Partially Implemented | Ada pratinjau stok. Form CRUD, perubahan stok dan pemrosesan pesanan belum tersedia. |
| Administrator | Not Implemented | Perluasan baru dari permintaan UAS. |
| Alur bisnis website TC-01–04 dan UAT manusia | Not Tested | Baseline hanya memiliki tes fondasi. Status TC UTS adalah catatan historis prototipe Figma. |

Tidak ada fitur baseline yang dikategorikan **Failed** pada audit awal. Risiko yang ditemukan adalah kehilangan data saat menambah skema kredensial, perubahan harga/stok di antara tinjauan dan checkout, serta formulir penjual yang terbuka ketika transaksi mahasiswa mengubah stok.

## Pemeriksaan V0.5.0

| Pemeriksaan | Hasil aktual |
|---|---|
| `npm.cmd run lint` dan `npm.cmd run typecheck` | Kode keluar 0. ESLint memakai batas nol peringatan. |
| `npm.cmd run build` | Berhasil melalui typecheck dan Vite. `dist` berisi HTML, CSS, JavaScript dan tiga JPEG. Dua peringatan Rollup berkaitan dengan anotasi komentar Zod. |
| `npm.cmd test` | 38/38 lulus pada Node 22.18.0. Sebelas tes repository dan 27 tes domain/migrasi. [JSON Vitest](evidence/testing/v0.5/vitest.json) |
| `npm.cmd run test:e2e -- --reporter=list,json` dengan channel chrome | 27/27 lulus, 0 gagal, dilewati atau flaky. Sembilan skenario pada masing-masing viewport 360×800, 768×1024 dan 1440×900. Chrome 158.0.8127.108, build lokal, konteks baru per skenario. [JSON Playwright](evidence/testing/v0.5/playwright.json) |
| Checkout bersamaan | Dua tab mahasiswa meninjau keranjang yang sama lalu mengonfirmasi. Hasilnya satu order dan satu pengurangan stok 15 → 14. Setelah penyerahan, riwayat mahasiswa lain kosong. |
| Bukti visual | 20 tampilan × 3 viewport tersimpan. Screenshot merekam data eksekusi, termasuk detail menu, checkout, tracker, ketiga dashboard dan monitoring. [Screenshot](evidence/screenshots/v0.5/) |
| Kompatibilitas/performa lokal | Login dan tiga rute terbuka pada Chrome dan Edge. Sebanyak 18 pengukuran 84–226 ms pada loopback, 0 pageerror pada pengukuran tersebut. [Metode dan sampel](evidence/testing/v0.5/browser-local.json) |
| Dokumen dan batas build | Seluruh 31 berkas starter tetap ada. SHA-256 AGENTS.md, empat sumber akademik dan dua belas gambar referensi sama dengan ZIP. Dokumen akademik dan bukti tidak disalin ke dist. |

**Perbaikan terverifikasi.** Form penjual membandingkan data awal dengan record terkini saat menyimpan. Pengujian membuka form ubah, membuat transaksi dari tab lain, lalu menyimpan form lama. Aplikasi menampilkan konflik di dalam dialog dan stok tetap 14. Tes migrasi memeriksa stok serta cart lama tetap tersedia setelah upgrade. Tes sesi memeriksa deaktivasi/reaktivasi dan reset membatalkan sesi terkait. Tes checkout memeriksa penawaran usang dan konfirmasi ulang.

**Batas hasil.** Ketiga peran berjalan pada data lokal. Jam ambil merupakan slot demo. Admin yang menonaktifkan stan dengan pesanan terbuka perlu mengaktifkannya kembali agar penjual dapat melanjutkan. Bukti browser berasal dari Chrome dengan emulasi viewport dan smoke test tambahan pada Edge. UAT responden, uji perangkat fisik, layanan produksi, commit/tag, push dan deployment belum dilakukan.

## Pemeriksaan V0.1

Bagian ini merupakan catatan historis milestone fondasi.

Windows, Node 22.18.0, npm 10.9.3, Git 2.49.0.windows.1, Google Chrome 158.0.8127.108. Versi paket yang terpasang tercatat di [lockfile](../package-lock.json). Ketiga puluh satu berkas starter cocok dengan ZIP sebelum pembaruan dokumentasi.

| Pemeriksaan | Hasil aktual |
|---|---|
| Instalasi bersih dari lockfile | `npm.cmd ci --offline --engine-strict --no-audit --no-fund` di folder sementara berisi kedua manifest, kode keluar 0. Cache lokal menyediakan 217 paket. |
| `npm.cmd run lint` dan `npm.cmd run typecheck` | Masing-masing kode keluar 0. ESLint dijalankan dengan batas nol peringatan. |
| `npm.cmd test` | 11/11 tes repository lulus, termasuk seed sekali, struktur/versi rusak, penolakan akses, kegagalan tulis, notifikasi, snapshot dan reset terisolasi. [Hasil Vitest](evidence/testing/v0.1-vitest.json) |
| `npm.cmd run build` | TypeScript dan Vite selesai. `dist/` berisi HTML, JS, CSS, serta satu JPEG. Rollup mengabaikan dua anotasi komentar dalam Zod dan mencetak peringatan. |
| `npm.cmd run dev -- --port 5173 --strictPort` | Tiga rute dibuka langsung di Chrome pada dev server. Masing-masing mengembalikan HTTP 200, konten tampil, 0 kesalahan runtime teramati. |
| `npm.cmd run test:e2e` dengan channel `chrome` | 12/12 lulus (4 skenario × 3 viewport). Build lokal diuji pada lebar 360, 768 dan 1440 px. Navigasi, reload, data rusak, konfirmasi reset, penyegaran lintas tab dan retry setelah gagal tulis berjalan. Proses selesai dengan kode 0. [Keluaran Playwright](evidence/testing/v0.1-playwright.txt) |
| Pemeriksaan visual | Sembilan screenshot beranda serta kedua pratinjau disimpan. Ketiga halaman lulus pemeriksaan lebar dokumen pada setiap viewport. [Screenshot lokal](evidence/screenshots/v0.1/) |

### Temuan dan keputusan

- Resolver npm 10 sempat berhenti pada peer dependency Vitest dengan pesan `reading 'edgesOut'`. Rentang Vitest disesuaikan ke 4.0.x. Instalasi kemudian berhasil, termasuk pengujian instalasi bersih dari lockfile.
- Pada eksekusi dua viewport pertama, delapan tes browser menyelesaikan skenario, tetapi penutupan subprocess Vite di Windows tertahan. Server uji kini dimulai dan ditutup melalui API Vite di siklus Playwright. Pengujian ulang tiga viewport selesai otomatis dan port 4173 dilepas.
- Sesi Figma ditolak karena integrasi memerlukan akses editor. Tata letak mengacu pada gambar UTS 7.3, 7.6 dan 7.11 serta token fallback DESIGN.md. Foto sajian dibuat dengan ImageGen. Asal aset dan prompt tercatat di [README](../README.md).
- Dua rute `/pratinjau/...` terbuka untuk membaca data fiktif. Login, guard dan operasi pesanan masih direncanakan. Jam ambil pada seed hanya contoh. Pemeriksaan V0.1 mencakup satu browser dengan emulasi viewport. UAT manusia, audit performa dan pengujian lintas browser dijadwalkan pada milestone berikutnya.
- Pekerjaan berlangsung di folder starter lokal. Belum ada commit, tag, push atau deployment.
