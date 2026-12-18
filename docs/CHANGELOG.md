# Changelog — KantinKu

## 18 Desember 2026 · Katalog lokal untuk UAT

- Memperluas data contoh dari 2 stan dan 4 menu menjadi 6 stan dengan 10 menu per stan. Dapur Pagi, Pojok Jajan, Mangkuk Hangat, dan Bekal Hemat masing-masing memiliki akun penjual sendiri.
- Menyediakan lima kategori, harga Rp3.000–Rp28.000, dan tiga kondisi stok. Menu yang habis tetap muncul di katalog dengan status tidak dapat dipesan.
- Menambahkan 57 ilustrasi menu dan 6 ilustrasi stan. Formulir penjual mengenali foto katalog saat menyimpan perubahan. Paket distribusi menyertakan data dan gambar baru.
- Memeriksa pengisian ulang seed, alur tiga peran, dan pemuatan gambar pada tiga ukuran layar. [Hasil pemeriksaan](PROGRESS.md)

## 12 Desember 2026 · Pembaruan logo lokal

Logo PNG dari tim menggantikan ikon lama di header, footer publik, menu samping, halaman akun, dan tab peramban. Berkas yang sama disertakan dalam paket distribusi. Build, lint, dan enam pengujian tampilan publik serta privat di Chrome lulus pada ukuran desktop, tablet, dan ponsel.

## 12 Desember 2026 · Publikasi source code 0.8.0 di GitHub

- Menginisialisasi Git pada branch `main` dan menyiapkan repository publik [stev-nano-nano/KantinKu](https://github.com/stev-nano-nano/KantinKu). Riwayat versi sebelum inisialisasi tetap mengacu pada catatan pengembangan.
- Merapikan README untuk instalasi dari hasil clone, inisialisasi database, penggunaan, pengujian, dan atribusi kepada Steven Ho serta Fandi Putra Yangama dari Anomali Team. Asal ilustrasi dan penggunaan Codex tetap didokumentasikan.
- Memperluas pengecualian Git untuk kredensial, ekspor data, cache, dan laporan uji mentah. Tautan Figma internal disimpan bersama bahan desain lokal. Hasil pemeriksaan berkas dan verifikasi instalasi tersedia di [PROGRESS](PROGRESS.md).
- Mengunggah [initial commit `4af977d`](https://github.com/stev-nano-nano/KantinKu/commit/4af977d9866f41290b6caf76c5c58ceb4ad37add) ke `main`. GitHub mengaitkannya dengan akun Steven Ho. Instalasi, build, lint, 40 uji unit dan 9 uji API berhasil dijalankan kembali dari clone repository publik.

## 11 Desember 2026 · Persiapan hosting Alwaysdata untuk 0.8.0

- Server menerima IP/HOST dan PORT, termasuk alamat IPv6. Rilis menyajikan SPA dan API di belakang satu proksi HTTPS dengan cookie aman, HSTS, pemeriksaan origin dan pembatasan pekerjaan hashing yang berjalan bersamaan.
- Database hosting memiliki path privat terpisah, penanda asal, dan inisialisasi manual. Password admin diberikan saat bootstrap. Reset data demo mempertahankan hash kredensial akun contoh. Backup lokal dan backup hosting dibedakan sebelum pemulihan.
- Perintah `package:hosting` membuat arsip dari daftar berkas server dan manifest Vite. Lockfile rilis hanya berisi dependensi runtime. Operator dapat mengganti rilis dan mempertahankan database di luar direktori aplikasi.
- Memperbaiki resolusi direktori privat pada Windows dan pembukaan rute langsung React pada direktori rilis tersembunyi. [Panduan](../DEPLOYMENT_GUIDE.md) · [Bukti pengujian](evidence/testing/alwaysdata/)

## 11 Desember 2026 · Penyempurnaan website 0.8.0

- Identitas browser memakai judul **KantinKu — Pre-Order Kantin Kampus** dan favicon lokal. Logo yang sama tampil pada header, sidebar, dan footer. Footer publik menyediakan navigasi, akses akun, informasi pembayaran, dan tahun berjalan. Footer ruang kerja memuat tautan kembali ke beranda.
- Katalog publik di `/menu` memakai data dan filter yang sama dengan katalog mahasiswa. Tautan pratinjau lama mengarah ke katalog atau stan yang tersedia. Tautan Cara Kerja membawa fokus keyboard ke judul bagian yang dituju.
- Tampilan utama beranda kini mengambil nama dan foto menu dari rekomendasi API. Jika stok habis atau stan tutup, menu tersebut keluar dari pilihan. Ketika semua stan tutup, beranda tetap menampilkan ilustrasi kantin. Jika foto gagal dimuat, komponen gambar memakai aset lokal sesuai kategori.
- Kartu mengecualikan aksi pesan untuk pengunjung saat menu tidak tersedia. Keranjang menonaktifkan konfirmasi ketika jumlah melebihi stok atau item sudah tidak bisa dipesan. Foto menu dan stan memakai satu fungsi untuk memeriksa format, ukuran, serta keterbacaan berkas.
- Ekspor arsip browser lama dan pemulihan data awal berada di `/admin/pemeliharaan`. Unduhan memeriksa ulang sesi administrator. Rute publik lama untuk ekspor sudah ditutup. Form akun, notifikasi koneksi dan kesalahan API memakai pesan bahasa Indonesia. Catatan akademik, migrasi, seed, CLI cadangan serta bukti versi terdahulu tetap tersedia.
- Pengujian antarmuka mencakup pembatalan konfirmasi dan pemesanan dua stan dalam satu checkout. Sembilan skenario browser lulus di tiga ukuran layar Chrome dan di Edge desktop.

<details>
<summary>Berkas produk dan pengujian yang berubah</summary>

| Bagian | Berkas |
|---|---|
| Identitas dan tata letak | `index.html`, `public/favicon.svg`, `src/app/AppLayout.tsx`, `src/app/routes.tsx`, `src/components/Brand.tsx`, `Footer.tsx`, `Workspace.tsx`, `src/styles/global.css`, `workspace.css` |
| Katalog, foto dan akun | `src/pages/Home.tsx`, `Auth.tsx`, `Profile.tsx`, `src/components/Food.tsx`, `MenuCards.tsx`, `PublicMenu.tsx`, `src/lib/read-photo.ts` |
| Ruang kerja | `src/features/student/Catalog.tsx`, `Cart.tsx`, `src/features/seller/Dashboard.tsx`, `MenuManager.tsx`, `src/features/stalls/Stalls.tsx`, `src/features/orders/Orders.tsx`, `src/features/admin/Admin.tsx`, `Maintenance.tsx` |
| Pesan aplikasi | `src/data/api.ts`, `src/app/Provider.tsx`, `server/app.mjs`, `server/security.mjs` |
| Browser | `tests/browser/fixture.mjs`, `public.spec.mjs`, `journey.spec.mjs`, `inventory.spec.mjs`, `presentation.spec.mjs` |
| Berkas lama yang tidak mempunyai pemanggil | `src/pages/Preview.tsx`, `src/data/use-demo-store.ts`, `src/components/StorageNotice.tsx` dihapus dari source aktif |
| Dokumentasi pengembangan | `START_HERE.md`, `README.md`, `docs/ARCHITECTURE.md`, `docs/TRACEABILITY.md`, `docs/PROGRESS.md`, `docs/CHANGELOG.md` |

</details>

Hasil tiap pemeriksaan tersedia di [progress](PROGRESS.md) dan [bukti regresi](evidence/testing/polish/).

## 0.8.0 · 10 Desember 2026 · integrasi full-stack lokal

- Memindahkan sumber akun, sesi, etalase, keranjang, checkout, histori, dan aktivitas ke Express dan SQLite. Menambahkan migrasi, seed idempoten, CLI backup/restore/reset dan ekspor lokal data browser lama.
- Menambahkan login dengan pilihan peran, login admin terpisah, profil mahasiswa, pergantian password, profil dan foto stan, katalog stan, rekomendasi, serta pemantauan perubahan melalui refetch dan polling.
- Menambahkan checkout multistan yang atomik dengan revisi keranjang dan snapshot per item. Konflik stok/harga memerlukan peninjauan ulang. Pemrosesan pesanan yang sudah masuk tetap tersedia saat stan tutup.
- Menyesuaikan dashboard tiga peran dan monitoring admin untuk data aktual, termasuk total stan, status akun, stok, pendapatan selesai serta filter stan/kategori/status.
- Menambahkan pengujian integrasi HTTP/SQLite, rollback saat kegagalan tulis, persaingan porsi terakhir, restart backend, online backup, pemulihan dan browser dengan sesi terpisah. Build dan regresi lulus. Bukti terdapat pada [TEST_PLAN](testing/TEST_PLAN.md).
- Mengoreksi pemilihan peran sesudah registrasi, membatasi akses katalog penjual, memberi giliran stan baru pada daftar rekomendasi dan menyesuaikan toast pada layar kecil. Pembaruan tetap lokal.

---

## Arsip acuan dan catatan hingga V0.5

Catat perubahan nyata per versi dan tanggal/commit; jangan mengisi perubahan yang hanya direncanakan sebagai selesai. Milestone rencana ada di IMPLEMENTATION_PLAN.md.

## V0.5.0 — 2026-12-10, kandidat UAT lokal

- Melanjutkan V0.1 dengan form registrasi/login, sesi per tab, logout dan pembatasan akses tiga peran. Beranda mempertahankan layout awal serta menambahkan pilihan menu dari repository dan akses langsung ke pendaftaran.
- Mahasiswa dapat mencari/filter menu, membaca detail, menambahkan jumlah/catatan, mengatur keranjang, memilih jam ambil, mengonfirmasi pre-order dan mengikuti status hingga riwayat selesai. Checkout menyimpan snapshot serta mengurangi stok satu kali.
- Penjual dapat mengelola menu dan gambar, menyesuaikan stok, mencari dan memproses pesanan stannya melalui empat tahap. Pendapatan berasal dari pesanan selesai.
- Administrator UAS (EXT-ADM-01–04) memperoleh dashboard, pengelolaan akun, aktivitas stan, monitoring menu/transaksi dan reset terkonfirmasi.
- Memigrasikan isi localStorage ke skema 2, melindungi checkout dari penawaran lama, dan mencegah form edit menimpa stok transaksi yang lebih baru. Pesan konflik tampil di dialog.
- Lint, typecheck dan build berhasil. Sebanyak 38 tes unit dan 27 eksekusi browser lulus. [Bukti dan audit](PROGRESS.md) memuat kondisi pengujian serta keterbatasannya.

## Documentation baseline — 2026-12-10

- Added: AGENTS.md, PRD, desain, aturan bisnis, arsitektur, rencana implementasi, RTM, rencana/form UAT, panduan laporan, progress dan sumber tugas.
- Limitations: belum ada source code aplikasi, hasil testing, git tag, deploy atau UAT aktual. Desain Figma langsung belum dapat diakses karena izin; referensi PDF tersedia.

## V0.1 — 2026-12-10 (lokal)

- Menambahkan fondasi React 19.3.1, Vite 7.3.8, TypeScript 5.9.3, Tailwind CSS 4.3.5, React Router 7.18.7, dan Lucide React 0.577.0. Versi dependensi terkunci di package-lock.json.
- Menambahkan layout responsif, beranda, pratinjau baca-saja mahasiswa/penjual, navigasi keyboard dan halaman 404. Mockup UTS menjadi acuan visual, dengan foto hidangan ilustratif buatan ImageGen.
- Menambahkan model data tervalidasi Zod 4.6.7, seed dua pengguna fiktif, tiga menu, dua slot, serta repository localStorage versi 1. Keranjang dan pesanan awal kosong. Pemulihan data meminta konfirmasi.
- Menambahkan skrip pengembangan, build, lint, typecheck, Vitest dan Playwright, panduan lokal, serta bukti screenshot. Penyesuaian versi Vitest menyelesaikan kegagalan resolver npm. Siklus server uji Vite diperbaiki agar Playwright dapat selesai sendiri di Windows.
- Pemeriksaan akhir menghasilkan 11 tes unit lulus dan 12 eksekusi Playwright lulus. Rincian perintah dan batasan tersedia di [PROGRESS.md](PROGRESS.md).
