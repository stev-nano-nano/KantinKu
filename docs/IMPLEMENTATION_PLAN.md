# Rencana implementasi dan version control

## Pelaksanaan perluasan lokal sesudah V0.5

Versi paket 0.8.0 menandai integrasi backend yang diminta sebelum UAT. Penomoran ini berada di antara baseline internal V0.5 dan rencana rilis UAT V0.9. Tidak ada commit atau tag yang digunakan sebagai bukti versi.

| Fase | Pemeriksaan keluar | Hasil |
|---|---|---|
| 1. Audit | Bandingkan starter, sumber UTS/UAS, UI, repository, rute dan dependency | Alur lama memakai data per origin, sesi per tab, nama akun sebagai stan dan checkout satu penjual |
| 2–4. Arsitektur, migrasi dan backend | Inisialisasi SQLite, seed, API role/ownership, backup dan restore | 14 tabel, versi skema 1, pengujian AUTH, GUARD dan RECOVERY |
| 5–9. Publik, mahasiswa, penjual, admin, rekomendasi | Hubungkan halaman sebelumnya ke API. Tambahkan direktori stan, onboarding, profil dan monitoring | Skenario browser A–E berjalan melalui UI |
| 10–12. Integrasi, pengujian dan koreksi | Simulasikan dua sesi memesan porsi terakhir, klik ulang, kegagalan tulis, penonaktifan dan restart | Bukti eksekusi saat ini tercantum pada [TEST_PLAN](testing/TEST_PLAN.md) |
| 13. Dokumentasi dan verifikasi | Periksa build, arsip sumber, panduan lokal, API, ERD dan matriks | Catatan dan bukti versi lokal tersedia |

Tahap berikutnya adalah menjalankan skenario G di dua perangkat fisik, lalu UAT dengan sedikitnya tiga responden relevan dan sepuluh skenario sesuai tugas. Gunakan skenario dan rekam hasil asli. Tindak lanjuti temuan dengan analisis penyebab, perbaikan, retest dan laporan. Publikasi memerlukan izin terpisah.

---

## Arsip acuan dan catatan hingga V0.5

Ikuti milestone secara berurutan. Scope tidak boleh berubah tanpa alasan yang dicatat. Setelah setiap milestone, perbarui PROGRESS, CHANGELOG dan TRACEABILITY dengan bukti aktual; jangan menandai selesai jika belum berjalan. Commit/tag versi setelah pemeriksaan dan jika workflow Git diizinkan; jangan membuat riwayat palsu atau menghapus pekerjaan pengguna. Simpan screenshot aktual sepanjang proyek.

| Versi | Target | Kriteria keluar / bukti |
|---|---|---|
| V0.1 | Foundation: setup React/Vite/TS, Tailwind, routing/layout, domain types, storage/repo dan seed awal, test setup | Dev server/build/lint/typecheck berjalan sejauh tool tersedia; struktur dan dokumentasi; belum menyatakan fitur selesai. |
| V0.2 | Visual: landing, login/register, student dan seller shell serta seluruh layar inti sesuai Figma/referensi | Semua route layar dapat dibuka di mode demo/development; layout desktop/mobile; screenshot per halaman; tombol yang belum diwire ditandai dalam catatan development, bukan release final. |
| V0.3 | Fitur mahasiswa: registrasi/login role, menu, harga/stok, cart, pickup, checkout, status/history | FR-01–09, BR-01–06 terkait diuji internal; order tercipta di data store dan stok benar. |
| V0.4 | Fitur penjual: CRUD menu/stock, daftar/detail order, status, ownership | FR-10–13 dan BR-07–08 teruji, alur mahasiswa → penjual → mahasiswa dengan satu sumber data. |
| V0.5 | Internal QA: unit/e2e, seluruh FR/BR, TC UTS, responsiveness, bugfix | Jalankan test plan, catat hasil nyata termasuk failure/blocked, regression/retest; tidak ada blocker alur utama sebelum UAT. |
| V0.9 | Release untuk UAT: build, hosting/link dengan izin, smoke test, freeze versi, dokumen UAT | Link dan route refresh bekerja jika deploy disetujui; responden dan skenario siap; rekam versi/commit, bukti screenshot dan batasan. |
| V1.0 | Final: analisis UAT, RCA, perbaikan dan retest, rekomendasi, laporan | UAT manusia nyata minimal 3 responden dan 10 skenario; target coverage penuh; evidence, versi aktual, laporan sesuai template. Jika belum diuji, jangan label final. |

## Flow setiap milestone
1. Baca AGENTS.md, PRD, DESIGN, BUSINESS_RULES, TEST_PLAN, PROGRESS dan kode yang relevan. Tentukan target dan file yang diubah.
2. Implementasikan secara bertahap, gunakan komponen dan fungsi domain bersama. Jangan menjalankan command destruktif untuk scaffold atau menghapus pekerjaan lain.
3. Jalankan checks aktual. Lakukan visual check menggunakan browser screenshot bila tersedia. Catat command/output, bukan hanya pernyataan lulus.
4. Perbarui dokumen, simpan screenshot yang tidak mengandung data asli, catat commit/tag nyata (jika dibuat). Sampaikan ringkasan dan stop pada akhir milestone.

## Persiapan UAT
Freeze versi dan data demo, tentukan profil responden, perangkat/browser, akun dummy, instruksi singkat dan reset terkontrol antarsesi. Uji end-to-end bergantian dalam browser yang sama. Responden perangkat berbeda memiliki state demo independen; jangan menjanjikan sinkronisasi antarperangkat. Setelah UAT simpan hasil versi awal, perbaiki temuan yang dipilih, retest versi baru dan pisahkan hasilnya.
