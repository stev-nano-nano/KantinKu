# DESIGN — KantinKu (Figma → front-end)

## Implementasi visual saat ini

Versi 0.8.0 meneruskan hero, foto lokal, tipografi, warna hijau, sidebar, kartu menu, dialog dan tracker dari antarmuka sebelumnya. Akses langsung ke file Figma dibatasi pada sesi ini. Acuan visual yang dapat digunakan adalah render desain UTS di direktori referensi dan implementasi sebelumnya.

Halaman publik menyediakan tautan katalog dan direktori stan. Login mahasiswa/penjual memakai pemilih jenis akun, sedangkan admin memakai halaman tersendiri. Direktori menyediakan pilihan semua, rekomendasi, populer, dan baru. Kartu menampilkan status buka/tutup, lokasi, jam, dan jumlah menu. Penjual baru mendapat form stan. Checkout menampilkan harga, catatan, waktu, pembayaran di stan dan peringatan bila ringkasan berubah.

Ukuran viewport pemeriksaan ialah 360, 768, dan 1440 piksel. Bukti UI aktual disimpan terpisah dari gambar referensi. [Screenshot aplikasi](evidence/screenshots/v0.8/)

---

## Arsip acuan dan catatan hingga V0.5

## 1. Sumber desain
Tautan Figma dan pengenal dokumen disimpan bersama referensi lokal tim di `docs/design/reference/tautan-figma-internal.md`. Akses editor diperlukan untuk memeriksa frame, token, dan aset asli.

Jika Codex memiliki Figma MCP dan akses yang sesuai: inventarisasi frame, ambil design context beserta screenshot untuk frame yang dikerjakan, ambil token/style/asset, lalu implementasikan native responsive layout; cocokkan screenshot browser dengan frame. Jangan mengedit file Figma atau izin akses tanpa permintaan. Jika tidak tersedia, gunakan screenshot PDF yang sudah disertakan sebagai fallback, bukan alasan mengubah identitas desain.

## 2. Referensi visual lokal
Gambar berikut adalah render halaman asli laporan UTS (nomor PDF fisik; nomor tercetak satu lebih kecil pada bagian ini). Buka gambar sebelum mengembangkan halaman terkait. Gambar bersifat referensi, tidak dimasukkan ke DOM sebagai screenshot halaman, tidak dipublikasikan sebagai asset aplikasi.

| Halaman/figura | File di `design/reference/` | Catatan |
|---|---|---|
| Sitemap, Gambar 7.1 | 27-sitemap.png | Area publik, mahasiswa, penjual |
| Use case, Gambar 7.2 | 29-use-case.png | Dua aktor, fungsi sesuai role |
| Landing, Gambar 7.3 | 30-landing.png | Hero, manfaat, menu populer, cara kerja, CTA |
| Login, Gambar 7.4 | 31-login.png | Form terpusat, pilihan Mahasiswa/Penjual |
| Registrasi, Gambar 7.5 | 32-registration.png | Pilihan role, nama, email, password dan konfirmasi |
| Dashboard mahasiswa, Gambar 7.6 | 33-student-dashboard.png | Sidebar, sapaan, pesanan aktif, pencarian, kategori, kartu makanan |
| Menu, Gambar 7.7 | 34-menu.png | Gambar pada UTS tampak seperti detail pemesanan; gunakan deskripsi menu 7.3.5 dan kartu dari dashboard sebagai fallback |
| Detail, Gambar 7.8 | 35-order-detail.png | Foto, harga, stok, catatan, jumlah, ringkasan keranjang |
| Keranjang, Gambar 7.9 | 36-cart-pickup.png | Daftar item, quantity, jadwal, ringkasan pembayaran langsung |
| Pesanan/Riwayat, Gambar 7.10 | 37-orders-history.png | Kartu pesanan, timeline status, tabel riwayat |
| Panel penjual, Gambar 7.11 | 38-seller-dashboard.png | Sidebar, statistik, pesanan masuk, stok hari ini |
| Kelola, Gambar 7.12 | 39-manage-menu-stock-orders.png | Tabel menu, pencarian/filter, status stok, tambah/edit/hapus |

## 3. Identitas visual
Dari mockup: hijau tua untuk CTA, hijau muda lembut dan putih/off-white untuk permukaan, abu-abu netral untuk teks pendukung, kuning/oranye/merah/ biru untuk indikasi status bila relevan. Layout rapi, sidebar pada dashboard desktop, kartu makanan dengan foto, tabel penjual yang ringkas, status dengan label dan warna. Landing page memiliki foto makanan dan suasana kantin. Hindari gradien neon, glassmorphism berlebihan, dekorasi generik, dan warna dominan lain.

Token fallback usulan (bukan hasil ekstraksi Figma):
- primary #07543F; primary-hover #064534; surface #FFFFFF; page #F5F8F5; primary-soft #E8F4EC; text #17251E; muted #59675F; border #DBE5DE; warning #A65C06; danger #B42318; info #1D4ED8.
- Font fallback: system-ui, sans-serif; gunakan font Figma jika teridentifikasi dan lisensinya sesuai. Ukuran body 14–16 px, heading sesuai hierarki, radius 8–12 px, spacing dasar 4/8 px. Sesuaikan setelah inspeksi desain.
- Layout responsif: desktop sidebar + main content, mobile drawer/compact navigation, grid menu 1–3 kolom sesuai ruang, tabel boleh scroll dalam container. Gunakan viewport pengujian 360/390, 768, 1280/1440 px; angka ini adalah target QA, bukan dimensi frame Figma.
- Foto makanan: gunakan asset Figma asli bila diizinkan dan tersedia. Simpan lokal dan periksa lisensi/izin; jika tidak tersedia, gunakan placeholder/foto berizin dengan dokumentasi, bukan screenshot halaman yang dipotong menjadi UI. Jangan memakai URL asset Figma sementara pada build.

## 4. Screen map (route usulan)
| Area | Route | Perilaku utama |
|---|---|---|
| Publik | `/` | Landing, menu populer, cara kerja, CTA login/daftar |
| Publik | `/login` | Tab role, input email/password, feedback error, navigasi daftar |
| Publik | `/register` | Form role-specific, validasi field/konfirmasi, menuju login |
| Mahasiswa | `/student` | Dashboard, status aktif, menu populer, sidebar |
| Mahasiswa | `/student/menu` | Kategori, pencarian, harga/stok, tambah/detail |
| Mahasiswa | `/student/menu/:id` | Detail, quantity, catatan opsional, tambah ke keranjang |
| Mahasiswa | `/student/cart` | Ubah/hapus item, total, pilihan waktu, konfirmasi |
| Mahasiswa | `/student/orders` | Pesanan aktif, timeline, detail, riwayat (tab atau route `/student/history`) |
| Penjual | `/seller` | Ringkasan pesanan, menu, stok dan navigasi |
| Penjual | `/seller/menu` | Tambah/edit/hapus menu, status stok |
| Penjual | `/seller/stock` | Kelola stok (boleh gunakan komponen tabel bersama dengan menu) |
| Penjual | `/seller/orders` | Pesanan masuk, detail, status (route detail opsional) |

Jumlah route boleh lebih dari 10 mockup agar navigasi logis; jangan mengklaim setiap route memiliki frame Figma. Deskripsi UTS 7.3.5 menghendaki katalog meskipun gambar menu dan detail sangat mirip. Detail pesanan dan riwayat boleh berupa tab/modal yang berfungsi. Jika Figma mengklarifikasi, perbarui dokumen dan catat.

## 5. Komponen reusable dan states
Button, input/password, role selector, AppShell/sidebar, mobile navigation, ProductCard, StockBadge, StatusBadge, QuantityControl, CartSummary, PickupSlotPicker, OrderTimeline, EmptyState, ErrorMessage, ConfirmDialog, toast, table. Gunakan HTML semantik, label input, keyboard/focus terlihat, alt text, status bukan warna saja, kontras yang cukup, validasi dekat field.

States wajib: form kosong/invalid/sukses, menu habis, hasil pencarian kosong, keranjang kosong, slot belum dipilih, pesanan kosong, status lengkap, stok tidak valid, akses role ditolak, 404, penyimpanan gagal. Loading hanya bila ada proses async nyata; jangan membuat delay palsu. Tautan yang tidak disyaratkan (misalnya lupa password) jangan dibuat seolah berfungsi: beri status demo yang jelas atau hilangkan dengan catatan perbedaan visual.

## 6. Visual QA
Untuk setiap halaman, catat sumber frame atau nama PNG, screenshot browser desktop/mobile, perbedaan dan alasannya. Verifikasi posisi visual, tipografi, warna, komponen, asset, dan interaksi. Jangan menimpa file referensi. Screenshot implementasi aktual disimpan terpisah di `docs/evidence/` lokal dan dilampirkan ke laporan, bukan disamakan dengan mockup.
