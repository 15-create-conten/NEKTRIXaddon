# NEKTRIX

**Duniamu, tanpa batas.** Platform untuk mempublikasikan dan mengelola addon Minecraft Bedrock, dengan desain hitam–abu gradasi dan aksen merah darah. Dibangun menggunakan React, Vite, dan Express; bukan sekadar mockup statis.

## Menjalankan website

Prasyarat: **Node.js 22 atau lebih baru** dan npm.

```bash
npm install
npm run dev
```

Buka **http://localhost:3000**. Server terikat ke `0.0.0.0`, sehingga juga dapat dibuka dari HP pada jaringan yang sama menggunakan alamat IP komputer dan port 3000.

### Mode produksi

```bash
npm ci
npm run build
npm start
```

`npm start` menyajikan hasil build dan API pada satu port. Jangan hanya mengunggah folder `dist` ke hosting statis: login, penyimpanan addon, upload, dan download bertiket memerlukan server Node.js.

### Konfigurasi

Salin `.env.example` menjadi `.env`, kemudian sesuaikan:

| Variabel | Default | Fungsi |
|---|---|---|
| `PORT` | `3000` | Port HTTP |
| `DEVELOPER_CODE` | `UN-RVN-666` | Kode akses panel developer |
| `DATA_DIR` | `./data` | Direktori data dan upload persisten |
| `LIBRETRANSLATE_URL` | kosong | Opsional: endpoint LibreTranslate milik sendiri |
| `LIBRETRANSLATE_API_KEY` | kosong | Kunci layanan LibreTranslate, jika diperlukan |

**Ganti kode developer sebelum dipasang di internet**, terutama karena kode awal sudah diketahui dari spesifikasi proyek. Gunakan HTTPS. Kode diverifikasi di server, bukan melalui perbandingan di frontend.

## Cara menggunakan

### Pengunjung

- **Beranda:** hero Minecraft, katalog kartu, dan akses komunitas.
- **Pencarian langsung:** cari nama, kreator, atau isi deskripsi. Shortcut `Ctrl+K`, `⌘K`, atau `/`.
- **Empat kategori:** Addon, Addon Pack, Resource Pack, dan Behavior Pack.
- **Filter & urutan:** versi Minecraft, terpopuler, terakhir diperbarui, dan nama A–Z.
- **Grid/daftar, muat lebih banyak, dan koleksi tersimpan:** pilihan favorit disimpan pada browser pengunjung.
- **Halaman detail:** klik nama, icon, atau sampul addon. Tersedia deskripsi, galeri, serta file dan riwayat rilis.
- **Galeri:** foto dengan lightbox, video dari file MP4/WebM, serta tautan YouTube atau Vimeo. Tautan video lain yang tidak dapat disematkan akan dibuka sebagai tautan eksternal.
- **Download:** countdown 5 detik, kemudian pengalihan otomatis ke link yang diatur kreator. Server juga menolak penggunaan tiket sebelum jeda berakhir. Klik ulang pada tiket yang sama tidak menambah statistik berulang.
- **Bahasa:** Bahasa Indonesia secara default; tombol ID/EN mengganti UI dan deskripsi. Pilihan bahasa disimpan pada browser.

### Developer

1. Klik **Panel Developer** atau **Publikasikan addon**.
2. Masukkan kode awal **`UN-RVN-666`** (atau kode dari `.env`).
3. Klik tombol **+ Tambah addon**.
4. Isi nama, kreator, kategori, deskripsi, icon, galeri, versi Minecraft, versi addon, dan link download.
5. Simpan sebagai draf atau publikasikan.
6. Gunakan tombol edit untuk memperbarui addon, tombol mata untuk membuka halaman publik, dan tombol hapus untuk menghapus dengan konfirmasi.

Menerbitkan versi addon atau link download baru menambahkan entri riwayat rilis. Rilis sebelumnya tetap tersedia pada tab **File & versi**. Draf tidak ditampilkan pada katalog/API publik.

### Terjemahan deskripsi

- Konten contoh sudah menyediakan deskripsi Indonesia dan Inggris.
- Editor menyediakan tab kedua bahasa dan tombol **Terjemahkan otomatis**.
- Saat publikasi, deskripsi yang belum memiliki terjemahan akan diterjemahkan di server.
- Jika hanya satu bahasa pada addon lama yang diubah, terjemahan bahasa lainnya diperbarui otomatis. Jika kedua bahasa diubah, terjemahan manual kreator digunakan.
- Nama addon dan nama kreator dianggap sebagai nama karya/brand sehingga tidak diterjemahkan.
- Secara default, terjemahan menggunakan endpoint publik Google Translate tanpa API key. Ini membutuhkan internet dan tidak memiliki SLA; untuk website produksi, disarankan memakai konfigurasi LibreTranslate milik sendiri atau mengintegrasikan layanan terjemahan berlisensi.
- Jika layanan terjemahan gagal, website menampilkan pesan yang jelas. Isi kedua deskripsi secara manual untuk tetap bisa mempublikasikan; draf dapat disimpan tanpa koneksi ke layanan terjemahan.
- Teks yang diterjemahkan dikirim ke layanan penerjemah. Jangan masukkan informasi sensitif ke dalam deskripsi.

### Saluran WhatsApp

Link saluran **sengaja belum diisi**, karena belum diberikan. Semua tombol WhatsApp menampilkan informasi “segera hadir”, bukan mengarahkan ke saluran yang tidak diketahui.

Buka **Panel Developer → Pengaturan website**, lalu masukkan nama dan URL saluran atau grup WhatsApp. Setelah disimpan, seluruh tombol komunitas memakai URL tersebut.

## Konten contoh

Katalog awal berisi **9 addon demonstrasi**, statistik contoh, dan ilustrasi Minecraft yang dibuat dengan AI. Konten ini disertakan agar tampilan dan seluruh alur bisa langsung dicoba.

**File `nektrix-demo.mcpack` hanya memuat manifest resource pack demonstrasi. File ini tidak memuat shader, furnitur, mob, animasi, atau fitur gameplay pada deskripsi contoh.** Label dan penjelasan demo tersedia pada halaman detail, dialog download, dan footer.

Ganti atau hapus entri contoh melalui panel developer. Untuk menerbitkan addon asli, siapkan file addon pada hosting file pilihanmu dan masukkan link download sebenarnya.

## Upload dan penyimpanan

- Foto: PNG, JPG, WebP, GIF, AVIF.
- Video lokal: MP4, WebM.
- Maksimal **32 MB per file**, **12 file sekali upload**, dan **20 item galeri per addon**.
- Icon ditampilkan di beranda dan detail; foto pertama di galeri menjadi sampul kartu.
- Database: `data/nektrix.json`.
- Upload: `data/uploads/`.
- Data ditulis secara atomik dan bertahan setelah refresh maupun restart server.
- Cadangkan direktori `data` secara utuh. Pada hosting dengan filesystem sementara, pasang persistent disk atau gunakan `DATA_DIR` pada volume persisten.
- Penyimpanan JSON ini dirancang untuk **satu instance server dan situs komunitas kecil**. Untuk banyak server/traffic besar, migrasikan ke PostgreSQL/SQLite dengan kontrol konkurensi serta object storage untuk media.
- Media yang dihapus dari galeri tidak langsung dihapus dari disk, untuk menghindari file yang masih dipakai addon lain ikut terhapus. Bersihkan upload yang tidak direferensikan secara berkala jika diperlukan.

## Keamanan

- Validasi kode server-side, perbandingan hash dengan timing-safe comparison.
- Pembatasan percobaan login: 8 percobaan gagal per IP dalam 15 menit.
- Cookie sesi `HttpOnly`, `SameSite=Lax`, dan `Secure` saat menggunakan HTTPS. Sesi berakhir setelah 12 jam dan dibatalkan saat logout.
- Token CSRF wajib pada operasi pengelolaan dan upload.
- Validasi URL download, media, dan domain WhatsApp.
- Nama upload diacak dan tipe file dibatasi; SVG/HTML tidak dapat diunggah melalui panel.
- Direktori server, database, script, dan `.env` tidak disajikan sebagai file publik.
- Semua deskripsi dirender sebagai teks, bukan HTML mentah.
- Sesi dan tiket download disimpan di memori; restart akan membatalkan sesi/tiket aktif, bukan menghapus addon.

Kode bersama cocok untuk pemilik situs kecil, bukan pengganti sistem akun multi-kreator. Untuk produksi skala besar, tambahkan akun individual, MFA, audit log, moderation, scanning file, dan rate limiting di reverse proxy.

## Docker

```bash
docker build -t nektrix .
docker run -d --name nektrix -p 3000:3000 \
  -e DEVELOPER_CODE="ganti-dengan-kode-rahasia-baru" \
  -v nektrix-data:/app/data nektrix
```

Letakkan reverse proxy HTTPS di depan server. Konfigurasi `trust proxy` pada Express menggunakan satu reverse proxy; sesuaikan apabila infrastrukturmu berbeda.

## Pengujian

```bash
npm run check
npx playwright install chromium
# Jalankan server terlebih dahulu pada terminal lain:
node scripts/smoke-test.mjs
```

Pada Linux, dependensi sistem Chromium mungkin perlu dipasang menggunakan `npx playwright install-deps chromium` dengan izin administrator. `BASE_URL`, `DEVELOPER_CODE`, dan `QA_OUTPUT` dapat disetel untuk pengujian pada lingkungan lain.

Smoke test mencakup katalog, pencarian, filter, tersimpan, bahasa dan deskripsi, galeri, download 5 detik, akses developer, upload, publikasi, pembaruan rilis, draf privat, hapus, pengaturan WhatsApp, logout, serta overflow pada lebar **320, 390, 768, 1024, dan 1440 px**. Gunakan database pengujian, karena pengujian mencoba upload, mutasi konten, pengaturan saluran, dan statistik download; addon pengujian dibersihkan setelahnya.

## Struktur proyek

```text
nektrix/
├── src/                 React, halaman, komponen, bahasa, dan CSS responsif
├── server/              API, autentikasi, upload, terjemahan, download, data contoh
├── public/              Font, ilustrasi, dan icon lokal
├── scripts/             Persiapan aset dan smoke test
├── data/                Database dan media persisten (dibuat otomatis)
├── Dockerfile
├── .env.example
├── vite.config.js
└── package.json
```

Font dan artwork utama disimpan lokal; tampilan website tidak bergantung pada Google Fonts/CDN eksternal. Video eksternal dan terjemahan otomatis tetap memerlukan akses internet.

---

NEKTRIX bukan produk resmi Minecraft dan tidak berafiliasi dengan Mojang atau Microsoft. Desain terinspirasi pola katalog CurseForge, tanpa memakai logo atau identitas merek mereka.
