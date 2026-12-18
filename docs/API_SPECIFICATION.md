# Spesifikasi REST KantinKu

Semua path pada tabel berada di bawah `/api`. Respons sukses memakai `{"data": ...}`. Kesalahan memakai `{"error":"pesan"}`. Body menggunakan JSON. Semua mutasi memerlukan header `X-KantinKu-Request: 1`. Origin browser diperiksa terhadap origin aplikasi. Cookie sesi HttpOnly, SameSite Strict dikirim otomatis pada origin yang sama. Respons API menggunakan Cache-Control no-store.

| Metode dan path | Akses | Body | Data sukses |
|---|---|---|---|
| GET /auth/session | Semua | — | Akun publik milik sesi atau null |
| POST /auth/register | Publik | name, email, password, confirm, role student/seller | 201, true |
| POST /auth/login | Publik | email, password, role student/seller/admin | Akun dan Set-Cookie |
| POST /auth/logout | Semua | — | true, mencabut sesi dan cookie |
| PATCH /users/me | Login | name | true |
| PUT /users/me/password | Login | oldPassword, password, confirm | true dan cookie pengganti |
| GET /view | Semua, cakupan sesuai peran | — | user, users, stalls, menu, orders, cart, categories, slots, recommendations, activity |
| GET /categories | Semua | — | Array objek dengan name |
| GET /stalls | Semua | — | Array stan dalam cakupan |
| GET /stalls/:id | Semua, dalam cakupan | — | Stan dan menu stannya |
| GET /menu | Semua | — | Array menu dalam cakupan |
| GET /menu/:id | Semua, dalam cakupan | — | Menu, harga, stok, versi dan identitas stan |
| GET /recommendations | Semua | — | Enam array ID sesuai algoritma rekomendasi |
| GET /dashboard | Login | — | orders, menus, activeMenus, lowStock, emptyStock, completedRevenue, distribution. Admin juga memperoleh students, sellers dan stalls |
| PUT /seller/stall | Penjual | name, description, location, hours, imagePath, active, open | ID stan baru atau lama |
| DELETE /seller/stall | Penjual | — | true, menonaktifkan dan menutup stan sendiri |
| POST /seller/menu | Penjual dengan stan | Kolom menu | 201, ID menu |
| PUT /seller/menu/:id | Penjual pemilik | Kolom menu dan version terakhir | ID menu |
| DELETE /seller/menu/:id | Penjual pemilik | — | true, soft delete |
| PATCH /seller/menu/:id/stock | Penjual pemilik | stock, version | true |
| GET /cart | Mahasiswa | — | studentId, items, pickupSlotId, revision, quote |
| POST /cart/items | Mahasiswa | menuId, quantity, note opsional | true, menambah jumlah pada item |
| PATCH /cart/items/:id | Mahasiswa pemilik | quantity | true, mengganti jumlah |
| DELETE /cart/items/:id | Mahasiswa pemilik | — | true, menghapus item. ID pada path adalah menuId |
| PUT /cart/slot | Mahasiswa pemilik | slotId (string kosong membatalkan pilihan) | true |
| POST /orders | Mahasiswa aktif | slotId, revision, quote dari keranjang | 201, array ID pesanan per stan, termasuk saat replay sukses |
| GET /orders | Login | — | Pesanan dalam cakupan akun dengan snapshot item dan history |
| GET /orders/:id | Login, dalam cakupan | — | Satu pesanan |
| PATCH /orders/:id/status | Penjual pemilik | status berikutnya | true, riwayat diperbarui |
| GET /admin/users | Admin | — | Daftar akun tanpa kredensial |
| PATCH /admin/users/:id | Admin | active boolean | true, target mahasiswa/penjual |
| POST /admin/reset | Admin | `{"confirm":"RESET"}` | true sesudah backup dan reset |

## Bentuk data dan validasi

Akun publik berisi id, role, name, email dan active. Daftar pengguna penuh dan log aktivitas hanya untuk admin. Daftar transaksi mahasiswa terbatas pada pemilik, daftar penjual pada stannya. Pembacaan publik hanya menampilkan stan aktif dengan pemilik aktif dan menu aktif. Stan yang tutup tetap dapat dilihat. Item yang sebelumnya masuk keranjang tetap tersedia bagi pemilik keranjang untuk diperiksa atau dihapus.

Kolom menu ialah name, description, category, price, stock, imagePath dan active. Nama, lokasi dan jam dibatasi 1–100 karakter, deskripsi 1–500, catatan maksimal 300. Email dinormalisasi dan unik. Password baru harus 8–128 karakter serta cocok dengan konfirmasi. Harga integer 0–100.000.000 dan stok integer 0–1.000.000. Kuantitas minimal 1 dan tidak dapat melebihi stok saat ini. Foto menerima kode aset dari [katalog lokal](../server/demo-catalog.mjs) atau data URL JPEG, PNG, WebP sesuai batas server. UI membatasi unggahan 350 KB. Body JSON dibatasi 520 KB. Objek validasi menolak field tambahan.

Contoh body konfirmasi pesanan setelah memilih jam ambil.

```json
{"slotId":"istirahat-1","revision":"<revisi dari GET /cart>","quote":"<64 karakter hex dari GET /cart>"}
```

ID, waktu, total dan harga transaksi berasal dari server. Endpoint rekomendasi mengembalikan stallPicks, stallPopular, stallNew, menuPicks, menuPopular, menuNew. Nilai waktu memakai ISO-8601 UTC, label jam ambil memakai jadwal WIB seed. Etalase mengambil ulang view pada navigasi, saat dokumen kembali aktif dan setiap tiga detik ketika terlihat.

## Status HTTP

| Kode | Kondisi |
|---|---|
| 200 / 201 | Operasi sukses. 201 untuk pembuatan akun, menu dan checkout |
| 400 | JSON/input salah, kategori atau slot tidak sesuai, password lama atau konfirmasi salah |
| 401 | Sesi hilang/kedaluwarsa, email atau password login salah |
| 403 | Role berbeda, akun tidak aktif atau validasi asal permintaan gagal |
| 404 | Resource tidak ada, di luar cakupan pemilik atau endpoint tidak dikenal |
| 409 | Email duplikat, stok/penawaran berubah, stan belum dibuat, keranjang kosong, transisi status atau versi edit konflik |
| 413 / 429 | Body terlalu besar atau batas percobaan login tercapai |
| 500 | Operasi internal gagal. Client mendapat pesan generik |

Jendela login 10 menit mengizinkan maksimal 12 percobaan per identitas dan 60 per IP. Login berhasil menghapus penghitung identitas. Frontend menampilkan pesan backend dan mengambil data terkini setelah mutasi gagal. [Router](../server/app.mjs) · [Autentikasi](../server/auth.mjs) · [Pengujian API](../tests/api/)
