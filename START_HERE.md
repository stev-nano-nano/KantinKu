# KantinKu — Panduan proyek

Versi lokal 0.8.0 tersedia. Jalankan aplikasi dan pengujian mengikuti [README](README.md). Bagian berikut menyimpan instruksi asli paket starter.

## Mulai di Windows
1. Ekstrak ZIP. Letakkan folder `KantinKu-Codex` di lokasi proyek, misalnya `D:\KantinKu`. Nama folder boleh diganti. Buka folder yang berisi AGENTS.md di Codex (workspace/project lokal), bukan folder docs saja.
2. Jika Node.js belum tersedia, instal Node.js LTS yang kompatibel dari https://nodejs.org/ dan pastikan `node --version`, `npm --version`, serta `git --version` berjalan. Codex juga diminta memeriksa environment.
3. Bila integrasi Figma tersedia di Codex, hubungkan akun yang memiliki akses desain. Link ada di `docs/DESIGN.md`. Jika tidak, gunakan PNG dari laporan UTS yang sudah disertakan; tidak perlu menunggu Figma untuk mulai.
4. Kirim prompt dari bagian berikut. Codex harus mempertahankan file dokumentasi ketika setup Vite. Jangan menjalankan scaffold yang menghapus folder yang tidak kosong.

## Prompt awal — salin utuh ke Codex
```text
Baca AGENTS.md dan seluruh dokumen Markdown yang dirujuk di sana. Periksa dokumen asli bila ada ketidakjelasan. Inspeksi workspace dan environment. Baca docs/DESIGN.md; periksa screenshot referensi yang relevan dan coba akses desain Figma melalui integrasi yang tersedia, jika berizin. Jangan mengarang token atau node Figma yang belum diverifikasi.

Mulai proyek KantinKu pada milestone V0.1 di docs/IMPLEMENTATION_PLAN.md. Pertahankan seluruh dokumen. Jika belum ada aplikasi, buat foundation React + Vite + TypeScript, Tailwind CSS, routing, reusable layout, struktur data demo, dan setup pengujian menggunakan dependency yang kompatibel. Jangan membuat semua fitur sekaligus. Jangan deploy atau push tanpa izin saya. Jalankan pemeriksaan yang tersedia, perbaiki error, perbarui PROGRESS.md, CHANGELOG.md dan TRACEABILITY.md secara jujur. Berhenti pada akhir V0.1 dan beri saya ringkasan singkat file yang dibuat, perintah menjalankan aplikasi, hasil pemeriksaan nyata, batasan, serta langkah berikutnya.
```

## Prompt lanjutan (setiap milestone)
```text
Baca AGENTS.md dan docs/PROGRESS.md, inspeksi kode dan git status, lalu lanjutkan milestone berikutnya yang belum selesai sesuai docs/IMPLEMENTATION_PLAN.md. Ikuti PRD, DESIGN, BUSINESS_RULES dan TEST_PLAN. Implementasikan sampai kriteria milestone terpenuhi; jalankan pemeriksaan aktual, perbaiki kegagalan, dokumentasikan bukti dan perubahan, lalu berhenti di akhir milestone. Jangan menandai hasil UAT manusia tanpa responden nyata.
```

## Peta file
- AGENTS.md: instruksi lintas sesi untuk agent.
- docs/PRD.md: tujuan, scope, kebutuhan dan acceptance criteria.
- docs/DESIGN.md: referensi Figma, screenshot, halaman, panduan UI.
- docs/BUSINESS_RULES.md: aturan dan perilaku yang harus diuji.
- docs/ARCHITECTURE.md: stack, data, routing dan batasan keamanan.
- docs/IMPLEMENTATION_PLAN.md: milestone dan quality gate.
- docs/TRACEABILITY.md: pemetaan requirement ke halaman dan skenario.
- docs/testing/TEST_PLAN.md: test internal, UAT, evaluasi NFR.
- docs/testing/UAT_FORM.md: format pencatatan hasil asli.
- docs/REPORT_GUIDE.md: struktur laporan, rubrik dan bukti.
- docs/PROGRESS.md dan docs/CHANGELOG.md: riwayat kerja.
- docs/source/ dan docs/design/reference/: dokumen asli dan screenshot referensi lokal (jangan publikasikan).

Tidak perlu menyalin dokumen UTS/UAS ulang. Simpan ZIP asli sebagai backup. File .gitignore disiapkan agar bahan akademik dan bukti pribadi tidak ikut ke repositori.
