# KantinKu

KantinKu adalah aplikasi pre-order makanan kantin kampus yang dikembangkan oleh Anomali Team. Mahasiswa memilih menu dan waktu pengambilan, lalu membayar langsung di stan saat mengambil pesanan. Versi aplikasi saat ini **0.8.0**.

**Kontributor Anomali Team** — Steven Ho dan Fandi Putra Yangama.

## Fitur utama

- Pengunjung dapat mencari menu, menyaring katalog, dan melihat stan yang buka.
- Mahasiswa dapat memesan dari beberapa stan, meninjau perubahan harga atau stok, serta mengikuti status pesanan hingga selesai.
- Penjual dapat mendaftarkan stan, mengelola menu, harga dan stok, memproses pesanan, serta memantau pendapatan dari pesanan selesai.
- Administrator dapat mengelola akun, memantau transaksi dan aktivitas stan, serta mengakses pemeliharaan data.

React, TypeScript, Vite, Tailwind CSS dan React Router menangani antarmuka. Express menyediakan REST API. SQLite melalui `node:sqlite` menyimpan akun, sesi, menu, stok, dan pesanan. Vitest, modul uji Node.js dan Playwright digunakan untuk pengujian.

## Instalasi dan menjalankan website

Gunakan Git dan Node.js 22.18 atau lebih baru pada seri 22, atau Node.js 24. Jalankan perintah berikut di terminal. Di Windows PowerShell, gunakan `npm.cmd` bila kebijakan sistem membatasi `npm.ps1`.

```sh
git clone https://github.com/stev-nano-nano/KantinKu.git
cd KantinKu
npm ci
npm run db:init
npm run dev
```

Buka alamat lokal yang dicetak Vite, biasanya [http://127.0.0.1:5173](http://127.0.0.1:5173). Inisialisasi lokal membuat skema dan data demo pada instalasi baru. Database tersimpan di `var/kantinku.sqlite` dan dapat digunakan kembali setelah server dimulai ulang. Dua profil peramban yang berbeda dapat digunakan untuk mencoba peran mahasiswa dan penjual secara bersamaan.

Untuk menjalankan hasil build, gunakan `npm run build`, lalu `npm start`. Express menyajikan antarmuka dan API pada [http://127.0.0.1:4173](http://127.0.0.1:4173). Hentikan server dengan Ctrl+C.

## Data demo dan pemeliharaan

Pada instalasi lokal baru, mahasiswa dan penjual dapat mendaftar dari website. Data contoh menyediakan enam stan, 60 menu, lima kategori, dan dua waktu pengambilan. Untuk melengkapi instalasi lama, jalankan `npm run db:backup` lalu `npm run db:seed` dari direktori proyek. Perintah seed mempertahankan akun, transaksi, dan stok yang sudah ada.

| Stan | Akun penjual fiktif |
|---|---|
| Kantin Sejahtera | `penjual@kantinku.test` |
| Kedai Segar | `minuman@kantinku.test` |
| Dapur Pagi | `pagi@kantinku.test` |
| Pojok Jajan | `jajan@kantinku.test` |
| Mangkuk Hangat | `mangkuk@kantinku.test` |
| Bekal Hemat | `hemat@kantinku.test` |

Kredensial contoh dalam seed hanya berlaku untuk simulasi lokal. Inisialisasi mode hosting mewajibkan kata sandi administrator unik dari operator. [Panduan konfigurasi, pencadangan dan pemulihan](DEPLOYMENT_GUIDE.md)

| Tujuan | Perintah |
|---|---|
| Inisialisasi database yang dipilih | `npm run db:init` |
| Lengkapi data contoh yang belum ada | `npm run db:seed` |
| Cadangkan database ke berkas baru | `npm run db:backup` |

## Pengujian

Dari direktori proyek, jalankan perintah berikut. Build juga menjalankan pemeriksaan tipe TypeScript.

```sh
npm run build
npm run lint
npm run test
npm run test:api
```

Uji API menggunakan SQLite dalam memori dan berkas sementara khusus untuk pengujian persistensi, cadangan, dan pemulihan. Untuk uji antarmuka dengan Google Chrome terpasang, jalankan `npm run test:e2e`. [Rencana pengujian](docs/testing/TEST_PLAN.md)

## Struktur proyek

| Lokasi | Isi |
|---|---|
| `src/` dan `public/` | Halaman React, fitur per peran, komponen, gaya dan aset antarmuka |
| `server/` | REST API, autentikasi, aturan transaksi dan akses SQLite |
| `server/migrations/` | Skema awal database |
| `tests/` | Uji unit, API, antarmuka, dan uji arsip versi sebelumnya |
| `scripts/` | Pembuatan paket distribusi |
| `docs/` | Persyaratan, keputusan desain, arsitektur, riwayat versi dan rencana pengujian |

## Status pengembangan

Versi 0.8.0 mencakup alur pemesanan tiga peran dan telah diuji secara lokal. Persiapan paket Alwaysdata sudah terdokumentasi. UAT dengan responden dan verifikasi situs pada hosting masih memerlukan pelaksanaan. Bahan tugas asli, referensi desain internal, bukti pengujian mentah, database dan cadangan disimpan secara lokal oleh tim. [Perkembangan proyek](docs/PROGRESS.md) · [Riwayat versi](docs/CHANGELOG.md) · [Arsitektur](docs/ARCHITECTURE.md) · [Skema database](docs/DATABASE.md) · [Spesifikasi API](docs/API_SPECIFICATION.md)

## Penggunaan AI dan sumber visual

Katalog UAT menggunakan 63 ilustrasi tambahan dari ImageGen. Enam gambar menampilkan stan dan 57 gambar menampilkan menu. Aset disimpan di [direktori katalog](src/assets/catalog/).

Tim menggunakan Codex untuk membantu implementasi, pemeriksaan teknis dan dokumentasi. Tampilan mengacu pada rancangan UTS. Foto mi ayam, es teh, dan nasi ayam geprek dibuat menggunakan ImageGen. Dua foto pertama berasal dari ilustrasi dua panel hidangan di meja kantin kampus. Instruksi asli untuk ilustrasi nasi ayam geprek tersimpan di bawah agar asal aset dapat ditelusuri. [Catatan desain](docs/DESIGN.md) · [Aset ilustrasi](src/assets/)

> Photorealistic editorial food photograph for KantinKu. A plate of Indonesian nasi ayam geprek with coarse red sambal, white rice, sliced cucumber and kemangi on a wooden campus canteen table. A glass of iced tea and a sunlit Indonesian university canteen softly out of focus behind it. Natural midday light, warm tones, authentic modest lunch portion. Horizontal 4:3 composition, plate in sharp focus, no text or logos.
