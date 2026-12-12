# Business rules dan validasi

## Penerapan server pada versi 0.8.0

BR-01 dan BR-02 berjalan di guard dan login Express. BR-03 dan BR-04 memeriksa akun pemilik, stan aktif dan buka, menu aktif, stok, serta jumlah bulat positif saat mengubah keranjang dan checkout. BR-05 mengharuskan slot tersedia yang tersimpan di keranjang. BR-06 menolak checkout kosong. BR-07 membatasi status ke satu langkah per tindakan, dengan catatan waktu dan aktor. BR-08 memeriksa kepemilikan pada setiap operasi stok/menu.

Satu stan dimiliki satu penjual. Pada satu checkout, setiap stan mendapatkan pesanan terpisah. Menutup stan atau menonaktifkan menu mempertahankan histori. Pengurangan stok terjadi saat checkout, sedangkan pendapatan dan popularitas bertambah saat pesanan **Selesai**.

Daftar rekomendasi menyaring stan aktif, pemilik aktif, stan buka, dan sedikitnya satu menu aktif berstok. Stan populer diurutkan berdasarkan jumlah pesanan selesai, menu populer berdasarkan jumlah porsi dari pesanan selesai. Urutan seri menggunakan waktu pembuatan terbaru lalu ID. Stan baru mencakup stan eligible tanpa transaksi selesai. Sampai tiga pilihan stan menggabungkan stan terpopuler, stan terbaru dan satu stan baru bergilir menurut nomor hari UTC modulo jumlah stan baru, lalu melengkapi dari urutan populer/terbaru dengan deduplikasi. Daftar menu terbaru/populer memuat maksimal empat menu. Daftar pilihan menu menggabungkan populer lalu terbaru, maksimal tiga. Semua daftar diperbarui saat API dibaca.

---

## Arsip acuan dan catatan hingga V0.5

Sumber wajib: Tugas 1 Tabel 2.4, halaman PDF 10–11. Kolom perilaku demo menerjemahkan aturan menjadi kondisi yang dapat diuji.

| ID | Aturan UTS | Implementasi yang diharapkan |
|---|---|---|
| BR-01 | Mahasiswa dan penjual harus login sebelum mengakses fitur sesuai hak akses | Guard rute dan operasi; redirect login/halaman role yang benar; public menu informatif boleh dibuka. |
| BR-02 | Login tidak valid tidak diperbolehkan | Field kosong dan kredensial salah ditolak, termasuk role salah; pesan jelas tanpa membocorkan data sensitif. |
| BR-03 | Hanya menu tersedia yang dapat dipesan | Stok 0/nonaktif tidak bisa ditambah atau dikonfirmasi. |
| BR-04 | Jumlah pesanan tidak boleh melebihi stok | Quantity bilangan bulat positif, validasi di UI dan fungsi domain ketika cart berubah serta saat checkout. |
| BR-05 | Pilih waktu pengambilan sebelum konfirmasi | Slot yang valid wajib; tampilkan pesan jika belum memilih atau slot sudah tidak berlaku. |
| BR-06 | Keranjang kosong tidak dapat dikonfirmasi | Disable/validasi aksi, tampilkan empty state dan CTA menuju menu. |
| BR-07 | Status sesuai tahapan Menunggu, Diproses, Siap Diambil, Selesai | Transisi satu arah; hanya status berikutnya dapat dipilih. |
| BR-08 | Pengelolaan menu/stok hanya oleh penjual | Guard role dan kepemilikan menu di fungsi domain; mahasiswa tidak dapat mengakses operasi. |

## Perilaku domain usulan
- Registrasi dummy: nama, email, role, password demo, konfirmasi. Normalisasi email (`trim`, lowercase); email unik per akun; pastikan peran cocok dengan pilihan login. Validasi panjang minimum demo yang disepakati (default 8 karakter) dan jangan menggunakan password asli. Gunakan verifier demo dengan salt melalui Web Crypto bila diterapkan; jangan simpan raw password. Client-side verifier/guard bukan keamanan produksi. Akun demo awal terdokumentasi dan dapat direset.
- Cart terkait user ID, satu penjual per checkout sebagai asumsi awal yang eksplisit (jika beda, tampilkan pesan dan minta pengguna menyelesaikan/mengosongkan keranjang secara sadar; jangan hilangkan otomatis). Cart bukan reservasi stok. Simpan kuantitas dan optional note; total dihitung dari harga terkini, bukan input pengguna.
- Pada konfirmasi: baca state terbaru, validasi role/kepemilikan/cart/stock/slot/availability, hitung total ulang, buat ID unik, snapshot item/harga/catatan, kurangi stok tepat sekali, bersihkan cart, simpan perubahan dalam satu state update. Cegah klik ganda. Jika simpan gagal, jangan menampilkan sukses. Jika stok/harga berubah, tampilkan kondisi dan minta tinjau ulang. Demo tidak menjamin transaksi concurrent antar-tab/perangkat.
- Stok tidak negatif dan integer; harga rupiah integer non-negatif, nama wajib; penjual hanya memodifikasi menu miliknya. Soft delete/nonaktif agar order lama tetap utuh; tolak checkout untuk menu nonaktif.
- Order baru `waiting`; transisi `waiting → processing → ready → completed`; UI memakai label Indonesia. Seller harus pemilik order; student hanya melihat miliknya. Completed masuk riwayat. Status tidak boleh dilompati atau mundur.
- Pembayaran di kantin: tampilkan keterangan Bayar saat pengambilan; tidak membuat simulasi pembayaran digital. Tidak perlu status payment terpisah kecuali sumber desain dan kebutuhan memerlukannya.
- Reset data demo harus meminta konfirmasi, khusus development/UAT; jangan gunakan untuk mengubah atau menyembunyikan hasil UAT.

Perilaku detail di atas merupakan usulan implementasi, tidak menambah kode BR resmi. Bila ada perubahan scope, catat alasan dan minta persetujuan pengguna.
