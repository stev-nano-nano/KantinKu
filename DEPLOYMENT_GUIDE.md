# KantinKu di Alwaysdata Free

Paket ini menjalankan React dan REST API Express pada satu alamat HTTPS. SQLite tetap menjadi sumber data. Panduan ini untuk operator setelah mendapat persetujuan deployment. Inisialisasi pertama, pemulihan cadangan, dan migrasi skema merupakan tindakan terpisah dari mengunggah rilis.

## 1. Buat paket di komputer pengembang

Gunakan Node 22.x minimal 22.18 atau Node 24 LTS, npm dan `tar`. Dari folder yang berisi `package.json`, jalankan di PowerShell:

```powershell
npm.cmd ci
npm.cmd run lint
npm.cmd test
npm.cmd run test:api
npm.cmd run package:hosting
Get-ChildItem release/*.tar.gz
```

Pada Linux gunakan `npm` sebagai pengganti `npm.cmd`. Perintah terakhir npm memeriksa TypeScript, membangun React dan mencetak path arsip baru. Pilih arsip dari keluaran tersebut. Periksa dengan `tar -tzf NAMA_ARSIP.tar.gz`. Isinya mencakup HTML, favicon, aset yang dirujuk manifest Vite, modul Express, SQL skema awal, serta manifest dan lockfile runtime. Database, file environment, sertifikat, unggahan pengguna, dokumentasi, tes, dan `node_modules` berada di luar paket. Penanda dalam manifest rilis mengaktifkan mode hosting untuk server dan CLI.

Untuk pengembangan lokal gunakan `npm.cmd run dev` dari source dan buka [localhost](http://127.0.0.1:5173/). Akun latihan lokal tercantum di [README](README.md). Build lokal adalah jalur utama untuk Free karena batas akun adalah RAM 256 MB, disk 1 GB dan CPU ¼. [Spesifikasi paket](https://www.alwaysdata.com/en/offers/)

## 2. Siapkan akun, penyimpanan, dan rilis pertama

1. Buat akun Free untuk demo. Catat nama akun, misalnya `AKUN`, beserta alamat `AKUN.alwaysdata.net`. Pilih Node 24 di **Environment → Node.js**. Bila memakai jalur 22, periksa versi patch dengan `node --version`. [Konfigurasi Node.js](https://help.alwaysdata.com/en/docs/web-hosting/languages/nodejs/configuration/)
2. Aktifkan pengguna SSH/SFTP di **Remote access → SSH/SFTP**. Hubungkan melalui `ssh AKUN@ssh-AKUN.alwaysdata.net` dan cocokkan sidik jari server dengan panel. [Akses SSH](https://help.alwaysdata.com/en/docs/web-hosting/remote-access/ssh/)
3. Di SSH jalankan perintah di bawah. Gunakan ID rilis baru setiap kali memasang pembaruan. Simpan database di luar semua root situs, termasuk `www`.

```bash
umask 077
export NODEJS_VERSION=24
export KANTINKU_DB="$HOME/private/kantinku/kantinku.sqlite"
release_id=0.8.0-r1
release_dir="$HOME/kantinku/releases/$release_id"
mkdir -p "$HOME/kantinku/incoming" "$HOME/kantinku/releases" "$HOME/private/kantinku"
mkdir "$release_dir"
node --version
```

4. Unggah **hanya arsip** dari langkah 1 ke `kantinku/incoming/` melalui SFTP. Contoh berikut mengasumsikan nama unggahan `kantinku.tar.gz`. Bandingkan SHA-256 lokal (`Get-FileHash`) dengan `sha256sum` di SSH, kemudian pasang dependensi sesuai lockfile.

```bash
archive="$HOME/kantinku/incoming/kantinku.tar.gz"
sha256sum "$archive"
tar -xzf "$archive" -C "$release_dir"
cd "$release_dir"
npm ci --omit=dev --ignore-scripts --no-audit --no-fund
npm ls --omit=dev --depth=0
```

Hasil tingkat teratas adalah `express` dan `zod`. Foto dan React sudah dibundel. Gunakan satu proses Node untuk situs. Build, browser Playwright, Vite dan PM2 tidak diperlukan pada server.

## 3. Inisialisasi database demo setelah disetujui

Langkah ini berlaku **sekali** untuk instalasi baru pada path privat. Pastikan situs masih dinonaktifkan. Server akan menolak startup bila database hosting belum siap, path berada di dalam rilis, atau file berasal dari mode lokal. Pembaruan biasa melanjutkan ke langkah 6.

Buat password unik di pengelola sandi untuk administrator dan setiap akun demo yang ingin dipakai. Gunakan 24 karakter acak atau lebih, maksimum 128. Di Bash, masukkan melalui prompt tersembunyi agar nilai tidak masuk riwayat perintah. Dari direktori rilis dan sesi SSH yang sama:

```bash
read -rsp 'Password administrator: ' KANTINKU_ADMIN_PASSWORD; echo
export KANTINKU_ADMIN_PASSWORD
read -rsp 'Password mahasiswa demo (opsional): ' KANTINKU_STUDENT_PASSWORD; echo
read -rsp 'Password penjual Sejahtera (opsional): ' KANTINKU_SEJAHTERA_PASSWORD; echo
read -rsp 'Password penjual Segar (opsional): ' KANTINKU_SEGAR_PASSWORD; echo
export KANTINKU_STUDENT_PASSWORD KANTINKU_SEJAHTERA_PASSWORD KANTINKU_SEGAR_PASSWORD
node server/maintenance.mjs init
unset KANTINKU_ADMIN_PASSWORD KANTINKU_STUDENT_PASSWORD KANTINKU_SEJAHTERA_PASSWORD KANTINKU_SEGAR_PASSWORD
```

Periksa bahwa CLI menampilkan `Database siap` dengan path yang benar sebelum meneruskan. Hasil awal berisi enam stan, 60 menu, dan delapan akun fiktif. Login admin menggunakan `admin@kantinku.test` di `/admin/login`. Untuk memakai akun Dapur Pagi, Pojok Jajan, Mangkuk Hangat, atau Bekal Hemat, ikuti pola input tersembunyi dan ekspor di atas sebelum perintah `init` dengan variabel `KANTINKU_PAGI_PASSWORD`, `KANTINKU_JAJAN_PASSWORD`, `KANTINKU_MANGKUK_PASSWORD`, atau `KANTINKU_HEMAT_PASSWORD`. Jalankan `unset` untuk variabel tersebut setelah inisialisasi. Akun opsional dengan isian kosong mendapat rahasia acak internal. [Daftar akun penjual](README.md#data-demo-dan-pemeliharaan)

Untuk rilis pertama, aktifkan jalur program stabil:

```bash
ln -s "$release_dir" "$HOME/kantinku/current"
```

## 4. Atur situs dan HTTPS

Di **Web → Sites**, buat atau ubah situs yang melayani alamat akun. Pilih tipe **Node.js**. Hindari dua situs dengan alamat yang sama. Gunakan nilai berikut, dengan `AKUN` diganti nama akun asli di setiap kolom. Panel memakai path absolut.

| Kolom | Nilai |
|---|---|
| Address | `AKUN.alwaysdata.net` |
| Command | `node --max-old-space-size=96 /home/AKUN/kantinku/current/server/start.mjs` |
| Working directory | `/home/AKUN/kantinku/current` |
| Environment variables | Satu entri per baris seperti contoh di bawah |
| HTTPS | Aktifkan pengalihan HTTP ke HTTPS. Periksa sertifikat untuk hostname yang dipilih |
| Cache proksi | Biarkan cache aplikasi di proksi nonaktif. Respons API pribadi memakai `no-store`, aset bernama hash memiliki cache browser sendiri |

```text
NODEJS_VERSION=24
NODE_ENV=production
KANTINKU_ORIGIN=https://AKUN.alwaysdata.net
KANTINKU_DB=/home/AKUN/private/kantinku/kantinku.sqlite
```

Biarkan panel mengisi `IP` atau `HOST` serta `PORT`. Express mendahulukan `IP`, lalu `HOST`, dan menerima IPv6. Backend HTTP berada di belakang satu proksi Alwaysdata yang membersihkan dan mengisi header penerusan. Hanya jalur proksi tersebut yang semestinya dapat mengakses listener. TLS berakhir di proksi. Aplikasi mengaktifkan HSTS setelah menerima HTTPS, mengalihkan pembacaan HTTP ke origin kanonis dan menolak mutasi HTTP. Cookie sesi memakai `Secure`, `HttpOnly` dan `SameSite=Strict`. Mutasi memerlukan origin HTTPS yang tepat dan header aplikasi. [Menambah situs](https://help.alwaysdata.com/en/docs/web-hosting/sites/add-a-site/) · [Proksi dan header](https://help.alwaysdata.com/en/docs/web-hosting/sites/http-stack/)

## 5. Pemeriksaan setelah situs diaktifkan

- Buka alamat HTTPS, muat ulang langsung `/menu` dan `/admin/login`, lalu periksa foto. Pada alamat yang sama, `/api/stalls` menampilkan enam stan awal di instalasi baru.
- Uji login dan logout admin, kemudian gunakan dua sesi terpisah untuk penjual dan mahasiswa. Buat pesanan fiktif, selesaikan, dan cocokkan stok, riwayat dan dasbor. Periksa atribut cookie melalui panel penyimpanan browser.
- Restart situs dari panel dan periksa kembali transaksi tersebut. Periksa log dan pemakaian RAM, CPU serta disk saat beberapa peserta aktif. Batas 96 MiB mengatur heap lama V8. Memori SQLite, operasi scrypt dan bagian proses lain juga menggunakan RAM.
- Jika panel menunjukkan kegagalan startup, periksa versi Node, command, path database, izin direktori dan log di `$HOME/admin/logs`. Jika login ditolak meski password benar, cocokkan persis hostname HTTPS dengan `KANTINKU_ORIGIN` dan periksa bahwa akses melalui proksi situs.

## 6. Cadangan, pemulihan, dan pembaruan

Direktori data berada di luar `current` dan `releases`. Gunakan `umask 077` di sesi pemeliharaan. Untuk **setiap sesi SSH baru**, tentukan ulang `NODEJS_VERSION` dan `KANTINKU_DB` seperti di langkah 2. Hosting menggunakan rollback journal `DELETE` dengan `synchronous=FULL`. Alwaysdata menyediakan disk lokal ke proses HTTP dan akses NFS ke SSH serta tugas terjadwal. Untuk operasi SQLite dari SSH, nonaktifkan situs dan tunggu proses web berhenti. Ini memberi satu penulis selama pemeliharaan. [Penyimpanan Alwaysdata](https://help.alwaysdata.com/en/docs/technical-specifications/architecture/) · [Batas WAL SQLite](https://www.sqlite.org/wal.html)

**Backup.** Dari rilis aktif jalankan perintah berikut. Catat path file baru yang dicetak, unduh melalui SFTP ke penyimpanan privat, dan cocokkan checksum. Aktifkan kembali situs seusai pencadangan.

```bash
cd "$HOME/kantinku/current"
node server/maintenance.mjs backup
du -sh "$HOME/private/kantinku" "$HOME/kantinku" "$HOME/.npm"
```

**Restore.** Periksa checksum dan pilih snapshot hosting yang benar. Dengan persetujuan pemulihan, jalankan perintah berikut ketika situs berhenti. Ganti nama contoh dengan nama snapshot aktual.

```bash
cd "$HOME/kantinku/current"
node server/maintenance.mjs restore "$HOME/private/kantinku/backups/NAMA-SNAPSHOT.sqlite" --confirm
```

CLI memeriksa skema, integritas, relasi dan asal cadangan, membuat salinan pengaman, lalu mengganti data dalam satu transaksi. Sesi lama dicabut. Aktifkan situs, login ulang dan cocokkan pesanan serta stok. Jika database tujuan hilang seluruhnya, buat dulu database hosting baru di path privat kosong melalui langkah 3 dengan persetujuan operator, lalu pulihkan snapshot. Reset mengembalikan data demo serta menghapus transaksi. Gunakan prosedur restore untuk memulihkan data bisnis.

**Pembaruan tanpa kehilangan data.** Siapkan rilis lokal baru. Unggah, ekstrak, dan pasang dependensinya di direktori rilis baru saat versi lama masih aktif. Periksa kapasitas untuk dua rilis, database, cadangan, dan jurnal transaksi. Nonaktifkan situs, buat backup, lalu tukar symlink pada Linux. Jalankan dari sesi yang variabel `release_dir`-nya menunjuk ke **versi baru**.

```bash
readlink "$HOME/kantinku/current"
ln -s "$release_dir" "$HOME/kantinku/current.next"
mv -Tf "$HOME/kantinku/current.next" "$HOME/kantinku/current"
```

Aktifkan kembali situs dengan **path database yang sama**. Versi ini menggunakan skema 1. Startup memeriksa kompatibilitas dan tidak menjalankan migrasi otomatis pada database hosting. Bila rilis mendatang memerlukan perubahan skema, jadwalkan backup dan mintakan persetujuan migrasi terpisah. Untuk rollback pada skema yang kompatibel, hentikan situs dan ulangi pergantian symlink ke rilis sebelumnya. Ini mempertahankan transaksi yang sudah masuk setelah pembaruan.

Simpan satu rilis sebelumnya sampai pemeriksaan berhasil. Pantau kuota untuk log, foto unggahan, arsip masuk, cache npm, dan cadangan. Pastikan salinan luar host dapat dipulihkan sebelum membersihkan salinan lama. [Hasil pengujian lokal dan batas verifikasi](docs/PROGRESS.md)
