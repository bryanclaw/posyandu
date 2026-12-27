# Posyandu ILP (Next.js + MySQL/MariaDB)

Aplikasi web untuk **satu aktor: kader Posyandu**, berdasarkan skema 17 tabel (3NF) dan desain sistem di makalah.

## Menjalankan tanpa XAMPP (hanya VS Code + Docker)

1. Pasang Node.js 20 LTS dan Docker Desktop.
2. Di terminal VS Code: `docker compose up -d`. Database `posyandu_ilp` dibuat dan SQL di folder `db/` diimpor otomatis
   (hanya saat pertama kali; untuk mengulang dari nol: `docker compose down -v`).
3. Salin `.env.example` menjadi `.env` (pengaturan database bawaan sudah cocok), isi akun kader, lalu `npm install` dan `npm run dev`.

Tanpa Docker: pasang MariaDB atau MySQL biasa, buat database `posyandu_ilp`, lalu impor `db/001...sql` dan `db/002...sql`
(di klien `mysql`: `source db/001_posyandu_ilp_new.sql;`).

## Menjalankan dengan XAMPP / phpMyAdmin

1. Nyalakan MySQL/MariaDB di XAMPP.
2. Di phpMyAdmin, buat database `posyandu_ilp`, lalu **Import** berurutan:
   `db/001_posyandu_ilp_new.sql`, lalu `db/002_patch_id_kunjungan.sql`.
   (Blok `UPDATE` di akhir file 002 hanya untuk data contoh. Hapus jika memakai data asli.)
3. Salin `.env.example` menjadi `.env`, lalu isi `KADER_USER`, `KADER_PASSWORD`, `SESSION_SECRET`.
   Jika MySQL Anda memakai kata sandi, isi `DB_PASSWORD`.
4. ```
   npm install
   npm run dev          # http://localhost:3000
   ```

Uji cepat parser suara: `npm run test:suara`.

## Perubahan terhadap SQL asli
`002_patch_id_kunjungan.sql` menambah kolom `id_kunjungan` (kunci asing, boleh kosong) pada `balita`, `dewasa`, `lansia`.
Tanpa kolom ini, penimbangan per bulan (D, N-T-O-B, berat bulan lalu) tidak bisa dihitung dari riwayat.
Jumlah tabel tetap 17. Sebutkan perubahan ini di makalah.

## Fitur
- **Login kader** (satu akun dari `.env`; tidak ada tabel pengguna).
- **Warga:** filter RT/RW, kategori, cari nama; daftar baru; Detail/Edit; riwayat kunjungan.
- **Catat kunjungan** untuk balita, ibu hamil, ibu nifas, dewasa, lansia. Semua kolom tabel tahap tersedia
  (kolom utama dulu, sisanya di "Isian lainnya"), plus KPSP per butir, vitamin A, obat cacing, dan tabel anak ibu hamil.
- **Voice-to-Form (Algorithm 1):** Web Speech API (id-ID) -> `/api/suara/parse` (aturan kata kunci, termasuk angka dalam kata)
  -> validasi deterministik. Nilai dari suara yang janggal memunculkan **prompt ketat** (wajib verifikasi atau rekam ulang);
  nilai yang diketik hanya mendapat **pengingat lembut**. Server menolak simpan jika anomali suara belum diverifikasi.
  Nilai tidak pernah diubah otomatis, dan ada langkah **Tinjau lalu Konfirmasi** sebelum disimpan.
- **Rekap:** S-K-D-N, N-T-O-B, L/P, ekspor CSV, daftar warga perlu rujukan, surat rujukan terisi dari database.

## Hal yang perlu Anda putuskan / ketahui
- **K (punya KIA/KMS):** skema tidak punya kolomnya. K dihitung dari `no_peserta_posyandu` yang terisi (perkiraan).
- **Tahap kehidupan tidak disimpan.** Aturan sementara ada di `src/server/warga.ts` (umur dan baris tabel tahap). Tentukan aturan resmi.
- **Batas kewajaran** angka ada di `src/lib/validasi.ts`. Itu batas pengecekan data, bukan ambang klinis.
- **Pilihan teks** (ASI, ANC, dll.) di `src/lib/label.ts` diambil dari data contoh.
- Daftar "perlu rujukan" memakai aturan sederhana (dua penimbangan berturut-turut tidak naik). Keputusan rujukan tetap di tenaga kesehatan.
- Tidak ada tombol hapus warga, karena relasi memakai `ON DELETE CASCADE`.
- Web Speech API di Chrome mengirim audio ke server Google. Cantumkan di bagian privasi/etika.
- Pertanyaan KPSP per usia tidak disertakan; butir hanya diberi nomor 1-10 dengan jawaban Ya/Tidak.

## Struktur
```
db/                  SQL asli + patch
src/app/             halaman dan API (REST)
src/server/          akses database, layanan, parser suara, skema (dibuat otomatis dari database)
src/lib/             aturan validasi, N-T-O-B, label
src/components/      formulir (warga, catat, rujukan)
scripts/             uji parser suara, uji end-to-end (butuh python3 + klien mariadb)
```
