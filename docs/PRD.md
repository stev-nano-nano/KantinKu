# PRD — KantinKu

## Cakupan aktif · kandidat UAT 0.8.0

Versi ini menerapkan FR-01 hingga FR-13 dan BR-01 hingga BR-08 dalam aplikasi lokal bersama. SQLite menyimpan akun, keranjang dan transaksi lintas sesi. Pengunjung dapat menelusuri stan tanpa akun. Memesan memerlukan login mahasiswa. Pemilik stan mengatur profil, menu, stok dan penyerahan. Administrator mengawasi akun, stan dan transaksi.

| Tambahan UAS | Kriteria penerimaan |
|---|---|
| EXT-ADM-01–04 | Login admin terpisah, statistik dan aktivitas aktual, pengelolaan akun mahasiswa/penjual, monitoring seluruh stan/menu/transaksi dan filter |
| EXT-STA-01 | Penjual baru membuat identitas stan, foto, lokasi dan jam. Stan tutup membatasi pesanan baru sementara pesanan aktif dapat diselesaikan |
| EXT-REC-01 | Rekomendasi, populer dan baru hanya memakai basis data, eligibility operasional dan transaksi selesai. Stan tanpa penjualan mendapat kesempatan muncul |
| EXT-DB-01 | API satu origin, sesi backend, rute privat dan database persisten, backup/restore, ekspor data lama |
| EXT-ORD-01 | Checkout multistan atomik, penawaran harga/stok terkini, idempotensi, histori berisi snapshot |
| EXT-PRO-01 | Mahasiswa dapat mengubah nama dan kata sandi setelah verifikasi password lama |

Kriteria UAS yang masih memerlukan pelaksanaan lapangan mencakup UAT responden dan pengujian perangkat pada Wi-Fi yang sama. Cakupan serta hasil setiap requirement dicatat dalam [matriks pengujian](TRACEABILITY.md).

---

## Arsip acuan dan catatan hingga V0.5

Sumber requirement asli adalah Tugas 1 BAB I–II, VI–VII dan Tugas 2 BAB I–VIII. Status implementasi dan pengujian V0.5 tercatat di [TRACEABILITY.md](TRACEABILITY.md). Kode FR/NFR/BR UTS tetap berlaku.

## 1. Problem dan tujuan
Mahasiswa harus datang, melihat menu, memesan, lalu menunggu; antrean meningkat pada jam istirahat. Informasi stok belum diketahui sebelum datang. Penjual perlu mengelola pesanan dan mengurangi kesalahan pencatatan. KantinKu memungkinkan mahasiswa melihat menu/harga/stok, memesan sebelumnya, memilih waktu pengambilan, dan memantau status; penjual menyiapkan pesanan dan mengelola menu/stok. Manfaat berupa pengurangan antrean dan efisiensi adalah tujuan/hipotesis, bukan hasil terukur sebelum ada data.

## 2. Pengguna dan alur
- Mahasiswa: registrasi/login → dashboard → menu/detail → keranjang → waktu pengambilan → konfirmasi → pantau status → riwayat; bayar langsung di kantin.
- Penjual: registrasi/login → dashboard → kelola menu/harga/stok → pesanan masuk/detail → Menunggu → Diproses → Siap Diambil → Selesai.
- Pengunjung: akses landing/login/registrasi dan informasi menu publik; pemesanan mensyaratkan login.

## 3. Ruang lingkup
Wajib untuk target UAS: front-end fungsional, 13 FR, 8 BR, halaman utama sesuai rancangan, data demo terhubung dalam satu browser, responsivitas, validasi, UAT, deployment/link prototipe, version control, dokumentasi. Pembayaran langsung ketika mengambil makanan; tidak ada payment gateway.
Di luar target awal: backend/database produksi, pembayaran online, delivery, SSO kampus, admin terpisah, push notification, backup produksi. Integrasi backend merupakan pengembangan opsional yang harus disetujui. Tidak ada perubahan requirement UTS secara diam-diam.

### Perluasan UAS pada V0.5

Permintaan implementasi lengkap menambahkan administrator demo. Login menentukan role dari akun. Pilihan peran hanya tersedia pada registrasi mahasiswa/penjual.

| ID tambahan | Kriteria penerimaan |
|---|---|
| EXT-ADM-01 | Admin masuk melalui akun seed, melihat total mahasiswa, penjual, menu, pesanan, distribusi status dan aktivitas dari data lokal. |
| EXT-ADM-02 | Admin dapat mencari, melihat detail dan mengaktifkan/menonaktifkan mahasiswa. Akun nonaktif kehilangan akses. |
| EXT-ADM-03 | Admin dapat mengelola status akun penjual, melihat menu dan aktivitas stan. Penjual baru dapat langsung masuk setelah registrasi. |
| EXT-ADM-04 | Admin dapat memantau seluruh menu dan pesanan, memfilter transaksi per mahasiswa, penjual, tanggal dan status. Pemrosesan pesanan tetap menjadi tindakan penjual pemilik. |

## 4. Functional requirements dan acceptance criteria
| ID | Prioritas | Requirement (ringkasan UTS) | Acceptance criteria front-end demo |
|---|---|---|---|
| FR-01 | High | Registrasi akun mahasiswa dan penjual | Form per role menerima data dummy valid, menolak field wajib kosong/format tidak valid/identitas duplikat/konfirmasi password tidak cocok; akun demo dapat digunakan login. |
| FR-02 | High | Login sesuai hak akses | Kredensial dummy valid membuka dashboard role terkait; data salah/kosong ditolak; logout menghapus sesi; akses halaman role lain ditolak dalam UI. |
| FR-03 | High | Melihat daftar menu | Menu tersedia tampil dengan nama, kategori, gambar bila ada; pencarian/filter dari desain bekerja; detail sesuai item. |
| FR-04 | High | Melihat harga dan stok | Harga rupiah dan stok berdasarkan sumber data demo; status habis terlihat; perubahan penjual terlihat setelah data disegarkan. |
| FR-05 | High | Mengelola keranjang | Tambah, ubah kuantitas, hapus; total benar; tidak melebihi stok; empty state jelas. |
| FR-06 | High | Melakukan pre-order | Keranjang valid dan waktu dipilih menghasilkan order ID, item, total, pickup time, status Menunggu; stok berkurang tepat sekali; penjual melihat order terkait. |
| FR-07 | High | Menentukan waktu pengambilan | Slot yang tersedia dapat dipilih, terlihat pada ringkasan dan order; konfirmasi tanpa slot ditolak. |
| FR-08 | High | Melihat status pesanan | Mahasiswa melihat status pesanan miliknya sesuai perubahan penjual. |
| FR-09 | Medium | Melihat riwayat pemesanan | Pesanan Selesai tampil di riwayat dengan ID, waktu, item dan total; hanya milik akun demo terkait. |
| FR-10 | High | Tambah, ubah, hapus menu | Penjual membuat/edit/hapus menu miliknya; input valid; perubahan tercermin pada daftar menu; snapshot order lama tidak rusak. |
| FR-11 | High | Kelola stok | Penjual dapat memperbarui stok ke bilangan bulat non-negatif; stok 0 ditandai Habis; mahasiswa tidak dapat memesan item habis. |
| FR-12 | High | Melihat dan mengelola pesanan masuk | Penjual melihat daftar/detail order terkait, jumlah, catatan, waktu dan total; bukan order penjual lain. |
| FR-13 | High | Perbarui status dan konfirmasi selesai | Penjual mengubah status sesuai urutan BR-07; mahasiswa melihat perubahan dan pesanan Selesai pindah ke riwayat. |

## 5. Non-functional requirements
| ID | Prioritas UTS | Requirement | Cara evaluasi dan batasan |
|---|---|---|---|
| NFR-01 | Medium | Respons maksimal 3 detik kondisi normal | Ukur pemuatan halaman/interaksi pada kondisi yang dicatat. Tidak menyimpulkan performa server dari demo. |
| NFR-02 | Medium | Komputer, tablet, smartphone | Uji viewport dan browser yang tersedia. |
| NFR-03 | Medium | UI konsisten, jelas, mudah digunakan | UAT, navigasi, kontras, keyboard, feedback dan responsivitas. |
| NFR-04 | High | Hashing password aman | Keamanan produksi belum terpenuhi oleh demo browser; jangan simpan password nyata/plaintext. Evaluasi server diperlukan. |
| NFR-05 | High | Pembatasan akses role | Simulasi guard UI dan kepemilikan data; bukan otorisasi server. |
| NFR-06 | High | Perlindungan data | Pakai dummy dan hindari PII; belum menguji kontrol keamanan backend. |
| NFR-07 | Medium | Tersedia selama jam operasional | Smoke test deployment, belum membuktikan SLA atau uptime jangka panjang. |
| NFR-08 | Low | Backup dan recovery | Belum dalam scope demo; catat sebagai kebutuhan tahap backend. |

## 6. Keberhasilan UAS
Seluruh FR dan BR punya implementasi/tes atau gap eksplisit, minimal tiga responden relevan dan sepuluh skenario UAT, target mencakup seluruh fitur. Laporkan hasil nyata, temuan, RCA, rekomendasi, kualitas UI/UX, deployment/versi, serta bukti. Lihat REPORT_GUIDE.md untuk rubrik dan TEST_PLAN.md untuk skenario.

## 7. Keputusan awal (bukan ketentuan UTS)
- Data demo lokal, satu origin dan browser profile; uji dua role secara bergantian atau dua tab. Tidak ada sinkronisasi lintas device.
- Email menjadi identitas login karena mockup memakai email; istilah Username pada TC UTS dimaknai sebagai identitas login. Form role mengikuti mockup.
- Default contoh slot dalam seed/config dan tampilkan jelas sebagai jadwal demo; jam nyata belum dikonfirmasi. Satu checkout berisi item satu penjual (asumsi implementasi sederhana berdasarkan tampilan keranjang per stan; beri pesan bila memilih stan berbeda; catat bila perlu diubah). Penjual yang baru registrasi memiliki katalog sendiri.
- Target awal TypeScript dan alat yang tercantum di ARCHITECTURE.md adalah rekomendasi, bukan kewajiban dosen.
