# Requirement traceability matrix (RTM)

## Katalog UAT · 18 Desember 2026

FR-03 dan FR-04 mencakup pencarian menu, lima kategori, foto serta detail enam stan. FR-05 sampai FR-08 dan BR-03 sampai BR-06 mencakup stok kosong, keranjang dan checkout. FR-10, FR-11 dan BR-08 mencakup harga, stok dan kepemilikan menu setelah pengisian ulang. [Uji katalog dan pengisian ulang](../tests/api/demo-catalog.test.mjs) · [Pemeriksaan antarmuka](../tests/browser/presentation.spec.mjs) · [Hasil](PROGRESS.md)

## Verifikasi konfigurasi hosting · 11 Desember 2026

FR-02 dan kontrol akses sesi diuji dengan origin HTTPS, proksi satu hop serta cookie produksi. Persistensi dan pemulihan diuji pada database terisolasi, termasuk pemisahan asal backup lokal dan hosting. [Pengujian hosting](../tests/api/hosting.test.mjs) · [Hasil aktual](evidence/testing/alwaysdata/) · [Prosedur operator](../DEPLOYMENT_GUIDE.md)

## Bukti tambahan 11 Desember 2026 · versi 0.8.0

FR-03 dan FR-04 diperiksa kembali melalui katalog publik, perubahan stok, stan tutup, dan pemulihan gambar. FR-05 sampai FR-08 mencakup pembatalan konfirmasi dan satu checkout yang menghasilkan pesanan terpisah untuk dua stan. Alur FR-01 sampai FR-13 menggunakan browser dan sesi per peran. Pembatasan rute pemeliharaan dan pemeriksaan ulang sesi admin untuk ekspor mencakup EXT-DB-01. [Skenario browser](../tests/browser/) · [Hasil dan batas pengujian](PROGRESS.md) · [Log regresi](evidence/testing/polish/)

## Matriks versi 0.8.0 · 10 Desember 2026

Endpoint di bawah memakai prefiks `/api`. Kolom terakhir mencatat **implementasi / pengujian internal**. Bukti lulus merujuk pada file keluaran yang disimpan di [TEST_PLAN](testing/TEST_PLAN.md). AUTH, GUARD, CATALOG, ORDER, STOCK, ATOMIC dan RECOVERY adalah nama kelompok pada [suite integrasi](../tests/api/). A, B–E, INVENTORY, DATA dan NFR adalah skenario [black box browser](../tests/browser/). UAT responden belum dijalankan.

| ID | Halaman dan komponen | Layanan dan endpoint | Tabel utama | Tes | Implementasi / hasil |
|---|---|---|---|---|---|
| FR-01 | /register · Auth | auth / POST /auth/register | users | AUTH, B–E | Implemented / Lulus |
| FR-02 | /login, /admin/login · Auth, Workspace | auth, security / POST /auth/login, /auth/logout | users, sessions, login_limits | AUTH, GUARD, A | Implemented / Lulus |
| FR-03 | /student/menu, /student/menu/:id · Catalog, Detail | read-model.catalog / GET /view, /menu | stalls, menu_items, categories | B–E, INVENTORY | Implemented / Lulus |
| FR-04 | Detail, MenuCards, MenuManager | read-model.catalog / GET /menu/:id, /view | menu_items, stalls | STOCK, INVENTORY | Implemented / Lulus |
| FR-05 | /student/cart · CartPage, Detail | orders.editCart / POST /cart/items, PATCH/DELETE /cart/items/:id | carts, cart_items, menu_items | ORDER, STOCK, B–E, INVENTORY | Implemented / Lulus |
| FR-06 | /student/cart, /student/orders · CartPage, Orders | orders.checkout / POST /orders | checkouts, orders, order_items, order_status_history, menu_items, carts | ORDER, STOCK, ATOMIC, B–E | Implemented / Lulus |
| FR-07 | /student/cart · CartPage | orders.chooseSlot, checkout / PUT /cart/slot | carts, pickup_slots, orders | ORDER, B–E | Implemented / Lulus |
| FR-08 | /student/orders · Orders, Provider | read-model.visibleOrders / GET /view, /orders | orders, order_status_history | ORDER, B–E | Implemented / Lulus |
| FR-09 | /student/history · Orders, Ticket | read-model.visibleOrders / GET /view, /orders/:id | orders, order_items | ORDER, B–E | Implemented / Lulus |
| FR-10 | /seller/menu · MenuManager, Editor | catalog.saveMenu, ownedMenu / POST /seller/menu, PUT/DELETE /seller/menu/:id | menu_items, stalls, categories | CATALOG, ORDER, INVENTORY, B–E | Implemented / Lulus |
| FR-11 | /seller/stock · StockControl | catalog.stock / PATCH /seller/menu/:id/stock | menu_items, audit_logs | CATALOG, STOCK, B–E | Implemented / Lulus |
| FR-12 | /seller/orders · Orders, Ticket | read-model.visibleOrders / GET /view, /orders/:id | orders, order_items, stalls | ORDER, B–E | Implemented / Lulus |
| FR-13 | /seller/orders · Ticket | orders.progress / PATCH /orders/:id/status | orders, order_status_history | ORDER, B–E | Implemented / Lulus |
| BR-01 | Semua ruang privat · Workspace | security.guard, currentUser / seluruh endpoint privat | users, sessions | GUARD, A, INVENTORY | Implemented / Lulus |
| BR-02 | /login · Auth | auth.login / POST /auth/login | users, login_limits | AUTH TC-01–04, A | Implemented / Lulus |
| BR-03 | Detail, CartPage | orders.checkItem / POST /cart/items, /orders | users, stalls, menu_items | CATALOG, STOCK, INVENTORY | Implemented / Lulus |
| BR-04 | Detail, CartPage, StockControl | orders.checkItem, checkout / POST /orders | menu_items, cart_items | STOCK, ORDER, ATOMIC | Implemented / Lulus |
| BR-05 | CartPage | orders.chooseSlot, checkout / PUT /cart/slot, POST /orders | pickup_slots, carts | ORDER, B–E | Implemented / Lulus |
| BR-06 | CartPage | orders.checkout / POST /orders | carts, cart_items, checkouts | ORDER, A | Implemented / Lulus |
| BR-07 | Orders, Ticket | orders.progress / PATCH /orders/:id/status | orders, order_status_history | ORDER, B–E | Implemented / Lulus |
| BR-08 | MenuManager, StockControl | security.guard, catalog.ownedMenu / /seller/menu/:id, /stock | users, stalls, menu_items | CATALOG, STOCK | Implemented / Lulus |
| EXT-ADM-01 | /admin/login, /admin · Auth, AdminDashboard | auth, read-model.view, dashboard / GET /view, /dashboard | users, stalls, menu_items, orders, audit_logs | AUTH, ORDER, B–E | Implemented / Lulus |
| EXT-ADM-02 | /admin/students · Accounts | admin users / PATCH /admin/users/:id | users, sessions, audit_logs | AUTH, INVENTORY, B–E | Implemented / Lulus |
| EXT-ADM-03 | /admin/sellers · Accounts | admin users, read-model.view / GET /view, PATCH /admin/users/:id | users, sessions, stalls, menu_items, audit_logs | CATALOG, B–E | Implemented / Lulus |
| EXT-ADM-04 | /admin/stalls, /admin/menu, /admin/orders · StallDirectory, MenuManager, Orders | read-model.catalog, visibleOrders / GET /view, /orders | stalls, menu_items, orders, order_items | ORDER, B–E | Implemented / Lulus |
| EXT-STA-01 | /seller/stall, /stan, /student/stalls · StallEditor, StallDirectory | catalog.saveStall / PUT/DELETE /seller/stall, GET /stalls/:id | users, stalls, menu_items | CATALOG, B–E | Implemented / Lulus |
| EXT-REC-01 | Beranda, StudentDashboard, StallDirectory | read-model.recommendations / GET /view, /recommendations | users, stalls, menu_items, orders, order_items | Dua unit rekomendasi, CATALOG, ORDER, B–E | Implemented / Lulus |
| EXT-DB-01 | Provider, /admin/pemeliharaan · Maintenance, CLI | security, database / GET /auth/session, /view | seluruh skema, sessions | RECOVERY, GUARD, DATA | Implemented / Lulus lokal |
| EXT-ORD-01 | CartPage, Ticket | orders.checkout / POST /orders | checkouts, orders, order_items, carts, menu_items | ORDER, STOCK, ATOMIC | Implemented / Lulus |
| EXT-PRO-01 | /student/profile · StudentProfile | auth / PATCH /users/me, PUT /users/me/password | users, sessions | AUTH, A | Implemented / Lulus |
| NFR-01 | Beranda, dashboard, katalog · Provider | read-model.view / GET /view | users, menu_items, orders, stalls | NFR, 36 sampel | Implemented / Lulus pada kondisi loopback |
| NFR-02 | Layout publik/privat · AppLayout, Workspace | Express static + API | lintas modul | Chrome 3 ukuran, Edge desktop | Implemented / Lulus emulasi. Perangkat fisik Not Tested |
| NFR-03 | Form, dialog, navigasi, toast · Blocks, Dialog, Provider | Respons dan validasi API | lintas modul | A, B–E, DATA, INVENTORY | Partially verified / Alur internal lulus, usability responden Not Tested |
| NFR-04 | Auth, StudentProfile | auth, security.hashPassword / login, register, password | users | AUTH | Implemented / Hash server dan alur password diperiksa |
| NFR-05 | Workspace dan semua halaman privat | security.guard, catalog.ownedMenu, visibleOrders | users, sessions, stalls, orders | AUTH, GUARD, ORDER, CATALOG | Implemented / Lulus kontrol peran dan pemilik |
| NFR-06 | Provider, Auth, LegacyExport | security.writeProtection, currentUser, read-model.account | sessions, login_limits, users | AUTH, GUARD, DATA | Implemented untuk demo / Kontrol terpilih lulus. HTTP LAN, file database/backup lokal tanpa enkripsi bawaan |
| NFR-07 | Seluruh halaman lokal | server/start, dev/preview / GET /view | seluruh skema | RECOVERY dan smoke loopback | Partially Implemented / Restart lulus, uptime sepanjang jam operasional Not Tested |
| NFR-08 | CLI pemeliharaan dan reset admin | database.backupDatabase, restoreDatabase, resetDatabase | seluruh skema | RECOVERY | Implemented / Backup saat aktif dan pemulihan lulus |

Kriteria rilis eksternal, uptime jangka panjang, perangkat fisik dan penerimaan responden tetap memerlukan bukti tersendiri. Empat berkas akademik dan dua belas gambar acuan cocok dengan SHA-256 paket awal.

---

## Arsip acuan dan catatan hingga V0.5

## Cakupan aktual V0.5.0

Status seluruh baris berikut **Implemented** pada demo browser lokal. Kolom verifikasi menunjukkan perilaku yang diperiksa melalui [unit domain](../tests/unit/functional.test.ts) dan [alur browser](../tests/e2e/functional.spec.ts). Hasil mesin tersedia di [Vitest](evidence/testing/v0.5/vitest.json) dan [Playwright](evidence/testing/v0.5/playwright.json). Penerimaan responden UAS masih **Not run**.

| ID | Implementasi | Verifikasi teknis |
|---|---|---|
| FR-01 | Auth, accounts, register dua role | Akun mahasiswa dan penjual baru dapat login. Kolom wajib, email, password pendek, konfirmasi berbeda, duplikat dan pendaftaran admin diperiksa. |
| FR-02 | Auth, Provider, Workspace | Login tiga peran, TC-01–04, akses URL privat, refresh, logout, sesi akun nonaktif. |
| FR-03 | Catalog dan Detail | Cari, filter kategori dan stok, hasil kosong, buka detail dari kartu. |
| FR-04 | Catalog, Preview, MenuManager | Harga IDR, label stok, stok habis dan perubahan stok dari tab penjual tercermin di mahasiswa. |
| FR-05 | CartPage, addItem, changeQuantity | Catatan dan kuantitas tersimpan, tambah/kurang/hapus, batas stok, keranjang kosong dan total. |
| FR-06 | checkout dan Orders | ID, snapshot, total, stok berkurang, keranjang kosong, pesanan diterima stan terkait. Dua tab yang mengonfirmasi isi yang sama menghasilkan satu order. |
| FR-07 | CartPage, checkout | Slot wajib dan tersedia. Pilihan waktu bertahan setelah reload dan terlihat di pesanan. |
| FR-08 | Orders dan event storage | Tracker mahasiswa mengikuti perubahan status dari tab penjual. |
| FR-09 | Orders pada /student/history | Setelah penyerahan, pesanan selesai berpindah ke riwayat dan dapat dicari. Akun mahasiswa kedua tidak melihat transaksi selesai tersebut. |
| FR-10 | MenuManager dan saveMenu/deactivateMenu | Tambah, edit, konfirmasi nonaktif. Katalog mengikuti perubahan dan snapshot transaksi tetap tersimpan. |
| FR-11 | StockControl dan setStock | Stok nol/habis, tambah stok, harga/stok negatif dan desimal, perlindungan dari formulir edit lama. |
| FR-12 | Orders pada /seller/orders | Filter stan, ID, nama pemesan, jumlah, harga, catatan, slot, pencarian dan filter status. |
| FR-13 | advanceOrder dan riwayat status | Empat tahap berurutan, konfirmasi penyerahan, tolak lompat/mundur dan penjual lain. |
| BR-01 | Workspace, sessionUser, requireRole | Pengunjung diarahkan ke login. Salah role kembali ke dashboard sendiri. |
| BR-02 | authenticate | TC-01 kolom kosong, TC-02 keduanya salah, TC-03 identitas salah, TC-04 password salah. |
| BR-03 | listed, checkedItem | Menu habis atau nonaktif serta menu penjual nonaktif dibatasi. Saat habis, tombol tambah nonaktif. |
| BR-04 | checkedItem dan checkout | Kuantitas harus bulat positif. Tepat stok diterima, melebihi stok ditolak, stok/penawaran terbaru diperiksa. |
| BR-05 | checkout | Tanpa slot atau slot tertutup tidak membuat order. |
| BR-06 | checkout | Keranjang kosong tidak memiliki tombol konfirmasi. Service menolak panggilan kosong/ulang. |
| BR-07 | advanceOrder | Transisi satu langkah oleh pemilik order, timestamp dan riwayat status tersimpan. |
| BR-08 | ownMenu, requireRole | Hanya penjual aktif pemilik menu dapat menyimpan perubahan dan stok. |
| EXT-ADM-01 | AdminDashboard | Login admin, statistik aktual, distribusi status, aktivitas dan reset terkonfirmasi. |
| EXT-ADM-02 | Accounts untuk mahasiswa | Cari, detail, operasi pengaktifan dan penonaktifan, pemeriksaan terhadap sesi lama. |
| EXT-ADM-03 | Accounts untuk penjual | Cari/detail, daftar menu dan aktivitas stan, nonaktif memutus sesi, reaktivasi memungkinkan login baru. |
| EXT-ADM-04 | MenuManager monitoring, Orders admin | Filter menu per penjual, transaksi per kedua aktor/tanggal/status. Admin dapat membaca detail tanpa aksi proses pesanan. |

**NFR.** NFR-01 diperiksa secara lokal pada tiga rute dan dua browser. NFR-02/03 memiliki bukti viewport dan navigasi pada [screenshot](evidence/screenshots/v0.5/). Evaluasi usability responden, uptime, backup, serta keamanan/otorisasi tingkat server belum diuji. NFR-04/05/06 hanya memiliki implementasi demo sesuai [arsitektur](ARCHITECTURE.md). NFR-07/08 tetap memiliki gap deployment dan produksi.

## Baseline UTS dan bukti V0.1

Baseline dari Tugas 1; route dan skenario adalah rencana implementasi. Kolom status dimulai Planned. Codex memperbarui dengan path kode, bukti dan hasil tes aktual saat tersedia; `Implemented` bukan `UAT Passed`.

| Requirement | Halaman/area | UAT terkait | Status awal |
|---|---|---|---|
| FR-01 | /register, /login | 01–03 | Planned |
| FR-02 | /login, role guards, logout | 04–08, 25 | Planned |
| FR-03 | /student, /student/menu, /student/menu/:id | 09 | Planned |
| FR-04 | Katalog/detail, stok seller | 09, 10, 23 | Planned |
| FR-05 | /student/cart, detail | 10–12, 27 | Planned |
| FR-06 | /student/cart, /student/orders | 12, 14, 15, 27 | Planned |
| FR-07 | /student/cart | 13, 15 | Planned |
| FR-08 | /student/orders | 18, 25, 27 | Planned |
| FR-09 | /student/orders (riwayat) | 19 | Planned |
| FR-10 | /seller/menu | 20–22 | Planned |
| FR-11 | /seller/stock | 23, 24, 27 | Planned |
| FR-12 | /seller/orders | 16, 25 | Planned |
| FR-13 | /seller/orders | 17, 18 | Planned |
| BR-01 | Guard, checkout | 04, 05, 08, 25 | Planned |
| BR-02 | Login | 06, 07 | Planned |
| BR-03 | Katalog, checkout | 10, 15, 23 | Planned |
| BR-04 | Cart/checkout validator | 12, 15 | Planned |
| BR-05 | Pickup/checkout | 13 | Planned |
| BR-06 | Cart/checkout | 14 | Planned |
| BR-07 | Order status | 17, 18 | Planned |
| BR-08 | Seller guards/ownership | 08, 25 | Planned |
| NFR-01 | Halaman dan interaksi | Internal performance | Planned |
| NFR-02 | Semua layar utama | 26, internal compatibility | Planned |
| NFR-03 | Semua layar utama | 26 dan feedback UAT | Planned |
| NFR-04 | Password hashing | Backend security testing | Deferred production |
| NFR-05 | Role guard/ownership | 08, 25; server-level deferred | Planned demo only |
| NFR-06 | Data protection | Backend security testing | Deferred production |
| NFR-07 | Availability | Smoke test deployment, monitoring produksi deferred | Planned limited |
| NFR-08 | Backup/recovery | Backup and recovery testing | Deferred production |

## Bukti implementasi (diisi selama coding)
| ID | Versi/commit | Path kode atau test | Hasil teknis | Bukti | Gap |
|---|---|---|---|---|---|
| FR-01–02, BR-01–02, BR-08 | V0.1 lokal | `src/domain/store.ts`, `src/data/seed.ts`, `src/app/routes.tsx` | Dua identitas dummy dan dua pratinjau publik tersedia | Seed dibaca dalam unit test, rute dibuka di smoke test | Registrasi, login, sesi, guard dan pemeriksaan kepemilikan masih Planned |
| FR-03–04, FR-10–11, BR-03 | V0.1 lokal | `src/pages/Preview.tsx`, `src/lib/rupiah.ts`, `src/data/use-demo-store.ts` | Fondasi parsial. Daftar contoh, harga, stok, stan dan label Habis tampil. Uji lintas tab mengubah fixture storage lalu memeriksa label dan reload. | [Tes browser](../tests/e2e/foundation.spec.ts) | Pencarian, detail, CRUD, ubah stok melalui UI dan pembatasan pemesanan belum tersedia |
| FR-05–09, FR-12–13, BR-04–07 | V0.1 lokal | `src/domain/store.ts`, `src/data/repository.ts` | Struktur cart, slot, status pesanan dan snapshot terdefinisi. Tes repository menyimpan snapshot dan membacanya kembali setelah perubahan katalog. | [Tes unit](../tests/unit/repository.test.ts) | Checkout, pengurangan stok, validasi bisnis, transisi status dan riwayat masih Planned |
| NFR-02–03 | V0.1 lokal | `src/app/AppLayout.tsx`, `src/styles/global.css`, `tests/e2e/foundation.spec.ts` | Navigasi, deep link dan lebar dokumen diperiksa untuk tiga rute pada Chrome dengan viewport 360, 768 dan 1440 px | [Sembilan screenshot](evidence/screenshots/v0.1/) | Kompatibilitas lintas browser, layar V0.2 dan penilaian usability oleh pengguna belum diuji |
| Fondasi penyimpanan dan penanganan error | V0.1 lokal | `src/data/repository.ts`, `src/components/StorageNotice.tsx` | Seed idempoten, penolakan versi/format yang tidak didukung, retry setelah gagal simpan, batal/setujui reset, dan notifikasi diuji | [Unit](evidence/testing/v0.1-vitest.json) · [Browser](evidence/testing/v0.1-playwright.txt) | Penyimpanan lokal per origin. Belum ada pemulihan data atau backup produksi NFR-08 |

Tabel pertama mempertahankan status baseline dan rencana skenario. Bukti V0.1 di atas mencakup pemeriksaan teknis fondasi. UAT-01–27 masih **Not run**. Status historis TC UTS pada Figma tetap tercatat di TEST_PLAN.md.
