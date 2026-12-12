# UAS report guide dan rubric checklist

Sumber: `source/Tugas 2 - Deskripsi Umum.pdf` (4 halaman), template Word, rubrik CSV. Gunakan template resmi untuk laporan akhir. Isi berdasarkan bukti aktual. BAB I sudah disusun dalam chat sebelumnya sebagai draft; cocokkan lagi dengan implementasi aktual. Tidak perlu membuat laporan fiktif dari kode yang belum ada.

| Bagian | Isi dan bukti yang harus disiapkan |
|---|---|
| Sampul | Tugas 2, nomor/nama kelompok, website, anggota. Ketentuan tiga mahasiswa/kelompok yang sama, tetapi UTS hanya mencantumkan dua nama; konfirmasi anggota ketiga dan nomor kelompok, jangan mengarang. |
| I.1 Ringkasan Proyek | Tujuan, pengguna utama, fitur inti, penyempurnaan dari Tugas 1; jelaskan yang benar-benar dibuat setelah selesai. |
| I.2 Ringkasan Kebutuhan Sistem | 13 FR, 8 NFR, prioritas, batasan front-end. |
| II.1 Rancangan dan Screenshot Implementasi | Daftar halaman dan penjelasan fungsi; screenshot asli minimal homepage/login/dashboard/fitur utama, termasuk kedua role. Bandingkan mockup dengan implementasi bila relevan. |
| II.2 Teknologi | Stack dan versi aktual dari package.json/lockfile, fungsi masing-masing. |
| II.3 Kendala Implementasi | Masalah aktual dan bagaimana diatasi (template punya instruksi yang kurang tepat di bagian ini; utamakan deskripsi umum resmi). |
| III.1 Strategi Deployment | Hosting, langkah build/deploy, link, verifikasi, batasan. |
| III.2 Version Control | Riwayat nyata versi/commit/tag, perubahan, tanggal, screenshot jika ada. Jangan menciptakan sejarah palsu. |
| III.3 Dampak | Manfaat bagi mahasiswa/penjual dan efisiensi; bedakan tujuan vs dampak terukur. |
| IV.1 Tujuan UAT | Kesesuaian dengan kebutuhan pengguna. |
| IV.2 Profil Responden | Minimal 3 yang relevan; profil singkat dan peran nyata. |
| IV.3 Skenario | Minimal 10; target seluruh fitur, traceability, langkah/input/expected result. |
| IV.4 Hasil | Actual result, Pass/Fail/Blocked, rekap dan feedback nyata. |
| V.1–V.3 | Temuan, RCA, rekomendasi yang realistis, bukti dan hasil retest jika ada. |
| VI.1 QA | Pencegahan defect: requirement/design/code review, standar, quality gate. QC: hasil pemeriksaan dan tes yang benar-benar dijalankan (jelaskan dalam BAB VI sesuai fokus judul). |
| VI.2 UI/UX | Konsistensi, navigasi, responsivitas, usability, kepuasan berdasarkan pengamatan/feedback. |
| VII.1 Agile Testing | Hubungan pengujian dengan iterasi nyata. |
| VII.2 Automation Testing | Fitur yang bisa diotomasi dan hasil aktual jika sudah dijalankan. |
| VII.3 API Testing | API yang diperlukan jika terintegrasi backend; jika belum ada, tulis rencana, bukan hasil. |
| VIII.1–VIII.2 | Kesimpulan hasil implementasi dan UAT, batasan serta rekomendasi. |
| Lampiran | Link prototype/front-end, screenshot implementasi, form/dokumen UAT, feedback responden, referensi yang digunakan. |

## Rubrik asli (bobot 100%)
| Kriteria | Bobot | Target Excellent berdasarkan CSV |
|---|---:|---|
| Kelengkapan Skenario UAT | 25 | Seluruh fitur front-end memiliki skenario yang jelas, terukur, lengkap dan mudah divalidasi. |
| Kesesuaian Front-End dengan Kebutuhan Pengguna | 25 | Rancangan memenuhi seluruh kebutuhan pengguna, mendukung tujuan dan menunjukkan kesesuaian kuat. |
| Analisis Hasil Pengujian dan Temuan | 20 | Temuan terdokumentasi lengkap, dianalisis kritis, rekomendasi jelas dan relevan. |
| Kualitas UI/UX | 15 | Konsisten, responsif, mudah digunakan, navigasi jelas, UX sangat baik. |
| Dokumentasi UAT dan Presentasi Kelompok | 15 | Lengkap, sistematis, profesional; seluruh anggota berpartisipasi dan menguasai materi. |

## Bukti yang perlu dicatat sepanjang kerja
Simpan lokal: `docs/evidence/screenshots/`, `docs/evidence/testing/`, `docs/evidence/uat/` (buat saat diperlukan). Gunakan nama versi, halaman, viewport/tanggal dan skenario. Jangan memasukkan mockup sebagai screenshot hasil implementasi, atau test otomatis sebagai UAT manusia. Catat kondisi pengujian, command, output, bug/retest, link deployment, versi/commit. Redaksi data pribadi sebelum lampiran. Jangan publish bahan akademik dan data responden di repo/public hosting.

## Pengumpulan
Laporan PDF melalui Microsoft Teams, nama `Tugas2_NoKelompok_NamaKelompok.pdf` (contoh dosen `Tugas2_Kelompok03_Reserved`). Nomor kelompok dan deadline belum diketahui pada sumber; konfirmasi sebelum submit. Screenshot/lampiran harus terbaca. Persiapkan presentasi: demo student→seller→student, jelaskan FR/BR, test case tertunda UTS, hasil aktual, temuan dan keterbatasan. Setiap anggota perlu memahami sistem dan proses QA/UAT.
