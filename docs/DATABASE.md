# Database KantinKu

SQLite merupakan sumber data aplikasi. Dalam mode lokal server membuka `var/kantinku.sqlite`, mengaktifkan foreign keys, WAL dan busy timeout 5 detik. Database lokal baru memperoleh skema 1 dan seed dalam transaksi yang sama. Pada hosting, operator menginisialisasi database demo secara eksplisit di path privat absolut. Server memeriksa versi skema dan penanda asal sebelum melayani permintaan. Mode hosting memakai rollback journal DELETE, synchronous FULL, dan cache SQLite 2 MiB. Paket kode serta data dapat diperbarui secara terpisah. [Skema awal](../server/migrations/001-initial.sql) · [Prosedur hosting](../DEPLOYMENT_GUIDE.md)

## Tabel dan hubungan

Semua tabel menggunakan STRICT. Waktu bisnis disimpan dalam teks ISO-8601 UTC. Batas sesi dan percobaan login menggunakan milidetik Unix. Nominal dalam bilangan bulat rupiah. Kolom wajib memiliki NOT NULL, dengan pengecualian relasi atau waktu opsional yang disebutkan di bawah.

| Tabel | Primary key | Foreign key | Kolom data dan batas penting |
|---|---|---|---|
| users | id | — | role (student/seller/admin), name, email unik case-insensitive, passwordHash, active, createdAt, updatedAt |
| stalls | id | sellerId → users, unik | name, description, location, hours, imagePath, active, open, createdAt, updatedAt |
| categories | name | — | Nama kategori menjadi kunci referensi |
| menu_items | id | stallId → stalls, category → categories.name | name, description, price 0–100.000.000, stock 0–1.000.000, imagePath, active, version, createdAt, updatedAt |
| pickup_slots | id | — | label dan available. Slot seed berulang setiap hari |
| carts | studentId | studentId → users, pickupSlotId opsional → pickup_slots | revision baru pada mutasi dan updatedAt |
| cart_items | studentId + menuId | studentId → carts dengan ON DELETE CASCADE, menuId → menu_items | quantity bulat 1–1.000.000 dan note |
| checkouts | id | studentId → users | revision, createdAt. Pasangan studentId + revision unik untuk idempotensi |
| orders | id | checkoutId → checkouts, studentId → users, stallId → stalls, pickupSlotId → pickup_slots | Snapshot stallName, studentName, pickupLabel, total, status, createdAt, updatedAt, completedAt opsional. Satu baris unik per checkoutId + stallId |
| order_items | orderId + menuId | orderId → orders, menuId → menu_items, stallId → stalls | Snapshot name, unitPrice, quantity, note, stallId dan stallName |
| order_status_history | orderId + status | orderId → orders, actorId → users | Satu waktu at dan aktor untuk tiap tahap pesanan |
| sessions | digest | userId → users | SHA-256 token acak, expiresAt, createdAt. Token mentah hanya di cookie |
| login_limits | key | — | Digest identitas/IP, attempts, untilTime untuk jendela percobaan |
| audit_logs | id | actorId opsional → users | message dan at untuk aktivitas akun, stan, menu dan pesanan |

Nilai boolean disimpan sebagai 0/1. Status pesanan terbatas pada waiting, processing, ready, completed. Indeks melayani pencarian menu per stan, transaksi per mahasiswa/stan, popularitas per menu, sesi per pengguna dan kedaluwarsa.

```mermaid
erDiagram
  users ||--o| stalls : memiliki
  stalls ||--o{ menu_items : menjual
  categories ||--o{ menu_items : mengelompokkan
  users ||--o| carts : menyimpan
  pickup_slots o|--o{ carts : dipilih
  carts ||--o{ cart_items : berisi
  menu_items ||--o{ cart_items : dipilih
  users ||--o{ checkouts : mengonfirmasi
  checkouts ||--|{ orders : membentuk
  users ||--o{ orders : memesan
  stalls ||--o{ orders : menerima
  pickup_slots ||--o{ orders : menjadwalkan
  orders ||--|{ order_items : mencatat
  menu_items ||--o{ order_items : dipesan
  stalls ||--o{ order_items : memasok
  orders ||--|{ order_status_history : melacak
  users ||--o{ order_status_history : mengubah
  users ||--o{ sessions : masuk
  users o|--o{ audit_logs : bertindak
```

`login_limits` berdiri sendiri agar percobaan dengan alamat email yang belum terdaftar tetap dapat dibatasi.

## Siklus data dan pemulihan

Seed menyediakan delapan akun fiktif, enam stan, 60 menu, lima kategori dan dua slot. [Data katalog](../server/demo-catalog.mjs) memakai ID tetap. Pada database lama, `npm run db:seed` melengkapi data, memperbarui foto bawaan dan menyesuaikan kategori kedua makanan awal. Label lama dipertahankan bila masih dipakai menu lain. Pengisian berulang mempertahankan perubahan stok, kata sandi, transaksi dan sesi. Checkout mempertahankan snapshot walau penjual kemudian mengganti nama, harga, foto, atau menonaktifkan menu.

Backup memakai SQLite online backup sehingga snapshot konsisten saat database aktif. Restore memeriksa versi, integritas, FK dan ketersediaan tabel sumber, membuat backup pengaman, lalu mengganti isi dalam satu transaksi. Sesi dan penghitung login dikosongkan saat restore. Reset juga membuat backup pengaman sebelum mengisi ulang seed. Kedua operasi memerlukan konfirmasi. File cadangan mengandung hash akun dan data transaksi, sehingga perlu disimpan privat. [Perintah operasional](../README.md) · [Uji restart, backup dan restore](../tests/api/recovery.test.mjs)
