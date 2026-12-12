# KantinKu — instruksi permanen untuk Codex

## Misi
Kembangkan aplikasi full-stack lokal Sistem Pre-Order Makanan Kantin Kampus sesuai Tugas 1 Anomali Team dan ketentuan Tugas 2 Testing dan Implementasi. Prioritas: kesesuaian requirement, UAT, analisis temuan, lalu kualitas UI/UX dan dokumentasi. Jangan mengubah proyek menjadi e-commerce umum.

## Baca sebelum mengubah kode
1. `START_HERE.md`, `docs/PRD.md`, `docs/BUSINESS_RULES.md`.
2. `docs/DESIGN.md` dan gambar pada `docs/design/reference/` (lihat gambar sebelum membangun halaman terkait).
3. `docs/ARCHITECTURE.md`, `docs/IMPLEMENTATION_PLAN.md`, `docs/TRACEABILITY.md`, `docs/testing/TEST_PLAN.md`.
4. `docs/DATABASE.md`, `docs/API_SPECIFICATION.md`, `docs/PROGRESS.md`, `docs/CHANGELOG.md`, `docs/REPORT_GUIDE.md` untuk melanjutkan pekerjaan.

Sumber asli ada di `docs/source/`: Tugas 1 menetapkan requirement dan rancangan, Tugas 2 Deskripsi Umum menetapkan deliverable, template menetapkan struktur laporan, rubrik CSV menetapkan penilaian. Link Figma di DESIGN.md adalah referensi visual utama jika dapat diakses; gambar dari PDF adalah fallback. Jika bertentangan, dokumentasikan perbedaan: ketentuan UAS menentukan deliverable, UTS menentukan fungsi, Figma menentukan tampilan. Jangan menutupi ketidakpastian atau mengarang detail sumber.

## Cara bekerja
- Inspeksi workspace, git status, dan file yang ada; jangan menimpa pekerjaan pengguna. Workspace kini berisi implementasi lanjutan dari starter dan bukti tes per versi.
- Stack default: React + Vite + TypeScript, Tailwind CSS, React Router, Lucide, npm, Express 5, SQLite lokal (node:sqlite), Playwright. Periksa Node LTS dan kompatibilitas aktual sebelum memasang dependency; catat versi dan pertahankan lockfile. Jika proyek sudah mempunyai stack, adaptasi tanpa migrasi diam-diam.
- Gunakan bahasa Indonesia pada UI. Ikuti Figma; bukan template SaaS generik. Semua tombol yang ditampilkan harus bekerja atau jelas ditandai di luar ruang lingkup.
- Implementasikan FR-01..FR-13 dan BR-01..BR-08. Jangan menambahkan payment gateway, delivery, atau fitur produksi yang tidak diperlukan.
- SQLite menjadi sumber akun, sesi, keranjang, menu dan pesanan. Semua akses privat diperiksa server. Gunakan akun fiktif saat pengujian. Ekspor versi lama berdasarkan tindakan pengguna, pertahankan data asal. Jalankan tes pada database terpisah dari database UAT.
- Gunakan localhost secara default. Mode LAN adalah pilihan operator. Pembayaran langsung saat pengambilan. Tiga peran, profil stan, rekomendasi, multistan dan backend termasuk cakupan yang disetujui.
- Jangan menambah layanan berbayar, melakukan deploy eksternal, push, mengubah izin, menghapus file pengguna, atau menggunakan secret tanpa izin yang relevan. Untuk publikasi, jangan sertakan dokumen akademik, foto referensi, atau data responden.
- Jalankan tahapan sesuai `IMPLEMENTATION_PLAN.md`. Setelah satu milestone: jalankan pemeriksaan yang relevan (lint/typecheck, test, build, smoke test browser), perbaiki kegagalan, perbarui PROGRESS/CHANGELOG/TRACEABILITY, laporkan bukti dan batasan. Jangan lanjut milestone berikutnya bila kriteria belum terpenuhi; minta bantuan hanya jika benar-benar terblokir atau perlu keputusan scope/biaya/akses.
- Bedakan skenario rencana, hasil tes otomatis, hasil tes internal, dan UAT manusia. Jangan isi actual result/Pass/Fail/feedback sebelum eksekusi nyata. Jika tidak dapat diuji, tandai Blocked atau Not run dan alasan.
- Jangan commit atau publikasikan `docs/source/`, `docs/design/reference/`, `docs/evidence/`, file `.env` dan data pengguna. Jika sudah tracked, beri tahu pengguna sebelum mengambil tindakan. Jangan gunakan screenshot desain sebagai halaman website atau asset UI.

## Definition of Done
FR dan BR terlacak ke implementasi dan tes; alur tiga peran berjalan melalui sesi terpisah di atas API dan database bersama; UI cocok dengan sumber, responsif dan aksesibel; build dan tes yang tersedia lulus; keterbatasan jujur; deployment teruji bila diizinkan; UAT minimal 3 responden relevan dan 10 skenario, target seluruh fitur; bukti hasil aktual terdokumentasi. Nilai UAS tidak hanya berasal dari visual.
