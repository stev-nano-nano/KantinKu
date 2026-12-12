# Architecture — front-end demo

## Arsitektur yang berjalan pada versi 0.8.0

```text
Browser peserta → React Router → Provider → fetch /api
                                        ↓
                         Express + cookie + pemeriksaan role
                                        ↓
                      validasi Zod → layanan dan kueri berparameter
                                        ↓
                         SQLite dengan foreign keys
```

Mode lokal memakai WAL. Pada paket Alwaysdata, proksi HTTPS meneruskan permintaan ke satu proses Express yang menyajikan `dist/` dan `/api`. SQLite ditempatkan di luar rilis dan menggunakan rollback journal. [Konfigurasi dan siklus rilis](../DEPLOYMENT_GUIDE.md)

| Lapisan | Lokasi | Tanggung jawab |
|---|---|---|
| Halaman dan navigasi | src/app, src/pages, src/features | Shell publik, tiga ruang kerja, akses URL dan onboarding penjual |
| Client API | src/data/api.ts, src/app/Provider.tsx | Envelope data/error, cookie same-origin, refetch setelah perubahan, saat rute/fokus kembali, dan tiap 3 detik ketika dokumen terlihat |
| HTTP | server/app.mjs, server/auth.mjs | Routing, controller, respons JSON, status HTTP dan batas ukuran body |
| Middleware dan identitas | server/security.mjs | Validasi, active session, expiry, guard peran, hash scrypt dengan salt acak, pemeriksaan origin dan header mutasi |
| Katalog dan pesanan | server/catalog.mjs, server/orders.mjs | Kepemilikan, soft delete, versi stok/menu, revisi keranjang, checkout dan transisi status |
| Pembacaan | server/read-model.mjs | Kueri SQL parameterized sesuai akun, ringkasan, statistik dan rekomendasi |
| Persistensi | server/database.mjs, server/migrations, server/maintenance.mjs | SQLite STRICT, migrasi, seed, transaksi, backup dan restore |
| Penyajian | server/vite-plugin.mjs, server/start.mjs | Dev/preview menggabungkan Vite dan Express. Mode build/LAN hanya melayani dist dan API |

Ketika checkout, server memperoleh lock tulis dengan `BEGIN IMMEDIATE`, mencocokkan akun aktif, slot, revisi dan hash penawaran dari pembacaan keranjang, lalu mengelompokkan item per stan. Snapshot harga, kuantitas, identitas, status awal, pengurangan stok dan pengosongan keranjang tersimpan dalam satu commit. Perubahan harga, stok atau revisi membutuhkan peninjauan ulang. Pengulangan revisi yang sudah berhasil mengembalikan ID pesanan semula.

Sesi browser memakai cookie acak HttpOnly dan SameSite Strict dengan umur 8 jam. Database menyimpan digest token. Password disimpan dengan scrypt dan salt individual. Dinonaktifkannya akun mencabut sesi dari semua perangkat. Penggantian password mencabut semua sesi dan membuat sesi baru untuk browser yang mengganti. Kueri mahasiswa dibatasi ke keranjang dan pesanannya, penjual ke menu dan pesanan stannya. Admin memantau seluruh stan dan transaksi tanpa tombol pemrosesan pesanan.

Foto tersedia sebagai aset bundel atau gambar unggahan JPEG/PNG/WebP. Ekspor arsip browser lama tersedia di pemeliharaan administrator. Aplikasi memeriksa sesi ke server saat tombol unduh ditekan, lalu membaca arsip pada browser tersebut. Rincian skema dan endpoint ada di [DATABASE.md](DATABASE.md) dan [API_SPECIFICATION.md](API_SPECIFICATION.md).

---

## Arsip acuan dan catatan hingga V0.5

## Implementasi V0.5

- React 19.3.1, React Router 7.18.7, Vite 7.3.8, TypeScript 5.9.3, Tailwind CSS 4.3.5 dan Lucide 0.577.0. Zod 4.6.7 memeriksa bentuk data. Vitest 4.0.18 dan Playwright 1.65.2 menguji domain serta browser.
- UI fitur berada di `src/features/{student,seller,orders,admin}`. Provider memuat repository bersama, menyelesaikan sesi, meneruskan perubahan ke pelanggan React, dan melaporkan kegagalan simpan. Guard di `components/Workspace.tsx` mengalihkan pengunjung ke login dan mengembalikan akun salah role ke dashboard sendiri.
- `domain/accounts.ts` menormalisasi email dan memeriksa verifier PBKDF2-SHA256 100.000 iterasi dengan Web Crypto. Akun pendaftaran menggunakan salt acak. Session menyimpan ID akun, versi sesi dan generasi demo di sessionStorage. Saat admin mengubah status akun, versi sesi berubah. Reset data mengganti generasi sehingga sesi lama tidak berlaku. Gunakan localhost atau HTTPS untuk Web Crypto.
- `domain/commerce.ts` memeriksa peran, kepemilikan, jumlah, stok, keranjang satu stan dan slot. Repository memuat salinan terbaru untuk setiap perubahan. Saat tersedia, Web Locks menserialkan perintah tulis antar-tab pada origin yang sama. Tanpa Web Locks gunakan peran secara berurutan. Event storage memperbarui tampilan tab lain.
- Checkout membandingkan isi keranjang, harga dan stok yang sedang ditinjau, memvalidasi lagi stok dan slot, lalu menyimpan snapshot item, mengurangi stok dan membersihkan keranjang dalam satu penulisan. Setiap status berikutnya divalidasi dan mendapat timestamp. Pendapatan dihitung dari total snapshot pesanan selesai.
- Skema 2 memakai kunci localStorage lama. Migrasi membaca pengguna, menu, cart, slot, dan order lama dengan validasi, melengkapi identitas demo dan menambahkan admin. Snapshot order lama dipertahankan. Riwayat transisi baru dicatat sejak perubahan berikutnya. Data rusak/versi asing memerlukan pemulihan terkonfirmasi.
- Penjual direpresentasikan oleh pengguna dengan role seller. Menu dan order memiliki sellerId, cart dan order memiliki studentId. CartItem, OrderItem dan riwayat status berada di dalam entitas induk. Aktivitas akun/menu menyimpan maksimal 100 kejadian terbaru. Admin dapat melihat aktivitas transaksi dari riwayat order.
- Data, pembatasan akses, dan pemrosesan transaksi berjalan di browser. Rencana API di bawah tetap menjadi rancangan masa depan. Pengujian deployment, otorisasi server, backup, dan sinkronisasi lintas perangkat memerlukan infrastruktur tersendiri.

## Stack dan keputusan
React + Vite + TypeScript; Tailwind CSS; React Router; Lucide icons; npm; Playwright untuk e2e; unit test (Vitest bila cocok); Git; target hosting statis Vercel. TypeScript direkomendasikan untuk model data, bukan ketentuan akademik. Gunakan Node.js LTS dan versi dependency kompatibel pada saat setup; verifikasi dokumentasi resmi jika perlu, simpan `package-lock.json`, jangan mengunci versi asumsi di dokumen ini. Bila workspace sudah berisi kode, inspeksi sebelum mengubahnya.

## Struktur folder (usulan)
```text
KantinKu/
  AGENTS.md
  START_HERE.md
  docs/                     # spesifikasi, sumber lokal, bukti lokal
  public/assets/            # asset aplikasi yang berizin, bukan screenshot referensi
  src/
    app/                    # providers, routes, app shell
    components/ui/          # reusable UI
    features/auth/
    features/catalog/
    features/cart/
    features/orders/
    features/seller/
    pages/public/
    pages/student/
    pages/seller/
    domain/                 # types, pure validators, domain operations
    data/                   # seed, repository, storage schema, demo service
    lib/                    # format rupiah, date, IDs
    styles/                 # tokens, CSS global
  tests/unit/
  tests/e2e/
  README.md                 # setup dan demo guide, dibuat setelah setup nyata
  package.json
  package-lock.json
  vite.config.ts
```
Gunakan penamaan yang konsisten; Codex boleh menyesuaikan struktur jika alasan dicatat. Jangan menimpa docs ketika scaffold.

## Alur data
UI → action/service → validator/domain → repository → localStorage → subscriber/state → UI. Pisahkan logika bisnis dari komponen. Gunakan satu repository dengan schemaVersion, seed idempotent dan validasi parse; jika data rusak atau versi tidak sesuai, tampilkan error/prompt reset yang aman. Jangan diam-diam menghapus data.

## Model data konseptual (usulan, TypeScript)
```ts
type Role = 'student' | 'seller';
type OrderStatus = 'waiting' | 'processing' | 'ready' | 'completed';
type ID = string;
type User = { id: ID; role: Role; name: string; email: string; demoVerifier?: string; demoSalt?: string };
type MenuItem = { id: ID; sellerId: ID; name: string; category: string; description: string; price: number; stock: number; imagePath?: string; active: boolean };
type CartItem = { menuId: ID; quantity: number; note?: string };
type Cart = { studentId: ID; items: CartItem[]; pickupSlotId?: ID };
type PickupSlot = { id: ID; label: string; startAt?: string; available: boolean };
type OrderItem = { menuId: ID; name: string; unitPrice: number; quantity: number; note?: string };
type Order = { id: ID; studentId: ID; sellerId: ID; items: OrderItem[]; total: number; pickupSlotId: ID; pickupLabel: string; status: OrderStatus; createdAt: string; updatedAt: string; completedAt?: string };
type Store = { schemaVersion: number; users: User[]; menu: MenuItem[]; carts: Cart[]; orders: Order[]; slots: PickupSlot[] };
```
Currency integer IDR; use `Intl.NumberFormat('id-ID', {style:'currency', currency:'IDR', maximumFractionDigits:0})`. ID unik (crypto.randomUUID bila tersedia). Waktu menggunakan nilai yang konsisten dengan konfigurasi demo. Snapshot nama dan harga item order, jangan kalkulasi ulang riwayat dari katalog. Sesuaikan tipe dengan desain, jangan menambah fitur tak perlu.

## Simulasi autentikasi dan data
- Seed contoh `mahasiswa@kantinku.test` dan `penjual@kantinku.test` dengan kredensial demo yang dibuat/didokumentasikan Codex; tidak menggunakan akun asli. Buat menu dummy sesuai foto/nama pada mockup (mis. Nasi Ayam Geprek, Es Teh Manis) dengan harga/stock yang konsisten, bukan klaim harga kantin sebenarnya.
- Sesi sebaiknya di sessionStorage supaya dua tab bisa memegang role berbeda, atau gunakan bergantian dalam satu tab; logout bersihkan session. Data bisnis bersama berada di localStorage dengan key bernamespace (`kantinku:store:v1`). `storage` event menyegarkan tab lain; local update harus mengabari subscriber tab sendiri. Jangan mengklaim transaksi concurrent, otorisasi server, atau data realtime lintas perangkat. Uji alur dua role secara sekuensial.
- Route guard, filter kepemilikan dan domain validator adalah demonstrasi perilaku. Jangan menyimpan password nyata/plaintext, token asli, data mahasiswa/penjual nyata. Jelaskan keterbatasan di UI login/demo guide dan laporan. Hash/verifier client-side tidak memenuhi NFR-04–06 produksi. Tidak ada API key dalam frontend.
- Jika kelak membutuhkan data bersama lintas perangkat, evaluasi backend/auth/database dan akses role server-side secara terpisah; butuh persetujuan sebelum implementasi atau layanan eksternal.

## Deployment dan checks
Target script `npm run dev`, `npm run build`, `npm run preview`, `npm run lint`, `npm run typecheck`, `npm test` (unit jika dibuat), `npm run test:e2e`. Nama script ini target; pastikan benar-benar tersedia di package.json. Hosting statis perlu SPA rewrite/fallback agar refresh pada deep link bekerja. Vercel target output `dist`; validasi sesuai konfigurasi nyata. Jangan deploy/push tanpa izin; gunakan akun dan repo yang ditentukan pengguna.

## API masa depan (rencana saja)
POST /auth/register, POST /auth/login, GET /menu, GET /menu/:id, CRUD /seller/menu, PATCH /seller/menu/:id/stock, GET /pickup-slots, POST /orders, GET /orders, GET /seller/orders, PATCH /seller/orders/:id/status. Otorisasi dan validasi stok harus server-side bila diimplementasikan. Tidak ada payment API. Saat demo lokal, tidak ada API HTTP aktual untuk diuji.
