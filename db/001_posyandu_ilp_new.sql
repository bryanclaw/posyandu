-- phpMyAdmin SQL Dump
-- version 5.2.1
-- https://www.phpmyadmin.net/
--
-- Host: 127.0.0.1
-- Generation Time: Dec 22, 2026 at 09:21 AM
-- Server version: 10.4.32-MariaDB
-- PHP Version: 8.2.12

SET SQL_MODE = "NO_AUTO_VALUE_ON_ZERO";
START TRANSACTION;
SET time_zone = "+00:00";


/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!40101 SET NAMES utf8mb4 */;

--
-- Database: `posyandu_ilp`
--

-- --------------------------------------------------------

--
-- Table structure for table `balita`
--

CREATE TABLE `balita` (
  `id_balita` varchar(36) NOT NULL,
  `id_penduduk` varchar(36) NOT NULL,
  `panjang_tinggi_badan_cm` decimal(5,2) NOT NULL,
  `berat_badan_kg` decimal(5,2) NOT NULL,
  `lingkar_kepala_cm` decimal(5,2) DEFAULT NULL,
  `lingkar_lengan_atas_cm` decimal(5,2) DEFAULT NULL,
  `status_pertumbuhan_ntob` varchar(2) NOT NULL,
  `status_imunisasi_dasar_lengkap` tinyint(1) NOT NULL DEFAULT 0,
  `status_asi_eksklusif` varchar(20) DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `balita`
--

INSERT INTO `balita` (`id_balita`, `id_penduduk`, `panjang_tinggi_badan_cm`, `berat_badan_kg`, `lingkar_kepala_cm`, `lingkar_lengan_atas_cm`, `status_pertumbuhan_ntob`, `status_imunisasi_dasar_lengkap`, `status_asi_eksklusif`) VALUES
('033d2bce-575a-4d2c-a5c5-650c8186a576', 'f54ad0a2-e874-46d7-ad66-a1bd93676a02', 85.89, 12.25, 45.42, 16.38, 'B', 1, 'Tidak'),
('217d65a0-c568-41cd-9563-f61600e85ece', 'be0f051b-1b66-45a9-a3c4-36571d8cbbac', 82.92, 9.90, 47.96, 15.16, 'B', 1, 'Ya'),
('63f2ae24-fc3d-4348-808d-4127610461e3', '3ff350bf-766e-4b15-874e-bc192ef91276', 87.18, 14.53, 48.32, 15.27, 'B', 1, 'Ya'),
('680bac63-b856-4035-bdc9-829015eabb27', 'ab0e664e-9c3e-42d5-91e1-aa9676f72255', 145.00, 45.50, 62.00, 28.00, 'T', 0, 'Sedang Berjalan'),
('78660765-14f7-4e8d-95bc-b8d04094dded', '06f028ff-a9ba-4a27-907b-fe36978648f8', 84.23, 13.43, 50.50, 15.05, 'N', 1, 'Ya'),
('aa38d0a1-6ba2-4efe-b11c-6eb62095eef6', '006ed6e3-6fa1-4735-b572-f3d00b5cea6a', 87.17, 11.64, 48.61, 15.35, 'O', 0, 'Sedang Berjalan'),
('b227462c-f53d-4330-8dda-24ba2d06e8cf', '0bd4a990-0640-4e0f-a5b8-fd4b32fa2de8', 101.32, 13.30, 49.00, 17.47, 'B', 1, 'Tidak'),
('cb9bc326-d20e-4c17-8e20-fd1a598336e3', 'ee0caeb5-ecfe-4b99-a790-cebdbfddc3d9', 107.68, 14.34, 50.64, 15.89, 'O', 1, 'Tidak'),
('d5385b0e-34f3-493c-8ff0-a55c6a702e2f', '49257af1-b6aa-405b-93d5-f2f7709b7d97', 79.88, 12.60, 47.34, 15.59, 'B', 0, 'Ya'),
('edd4253b-50f0-4d0a-b50c-ab754ccc9bc2', '91d63f78-e3e9-4e99-b10c-718b1eb0e38a', 93.02, 11.33, 48.33, 17.00, 'N', 1, 'Sedang Berjalan');

-- --------------------------------------------------------

--
-- Table structure for table `detail_risiko_4t`
--

CREATE TABLE `detail_risiko_4t` (
  `id_risiko_4t` varchar(36) NOT NULL,
  `id_ibu_hamil` varchar(36) NOT NULL,
  `jenis_risiko_4t` varchar(100) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `detail_risiko_4t`
--

INSERT INTO `detail_risiko_4t` (`id_risiko_4t`, `id_ibu_hamil`, `jenis_risiko_4t`) VALUES
('30974b2b-46a0-4a9b-a5ec-7acd0f8035f5', '38ab854c-9c2e-48de-aa4e-361753f8382b', 'Terlalu Muda (<20 th)'),
('697c3923-87fa-441a-be83-b91f25440fe0', '68f45bce-24e7-4e8e-b8f2-142303edd1f8', 'Terlalu Tua (>35 th)'),
('6dc7cac7-fd72-4050-96a9-954fdc33e1f9', '4d6168bd-2def-4193-9c62-b3a23a3c563e', 'Terlalu Dekat (<2 th)'),
('90fa6b57-24ac-4130-9eaf-528d2e709838', 'bd21bc11-be9d-41ee-98b8-72456e8f75a1', 'Terlalu Banyak (>3 anak)'),
('9475dbc9-9641-4ced-9664-d2644c6e27ff', '1f15c7b6-7c16-428d-b2c0-8394e17f29e1', 'Terlalu Banyak (>3 anak)'),
('95da75c1-a211-40f9-9fd3-4579466772ce', 'ca3c6f5f-5bb5-440c-83cd-e2e321bddb41', 'Terlalu Dekat (<2 th)');

-- --------------------------------------------------------

--
-- Table structure for table `dewasa`
--

CREATE TABLE `dewasa` (
  `id_dewasa` varchar(36) NOT NULL,
  `id_penduduk` varchar(36) NOT NULL,
  `riwayat_ptm_sendiri` varchar(100) DEFAULT NULL,
  `riwayat_ptm_keluarga` varchar(100) DEFAULT NULL,
  `perilaku_merokok` varchar(100) DEFAULT NULL,
  `pola_diet_ggl` varchar(100) DEFAULT NULL,
  `berat_badan` decimal(5,2) NOT NULL,
  `tinggi_badan` decimal(5,2) NOT NULL,
  `indeks_massa_tubuh` decimal(5,2) NOT NULL,
  `tensi_sistolik` smallint(6) NOT NULL,
  `tensi_diastolik` smallint(6) NOT NULL,
  `lingkar_perut` decimal(5,2) NOT NULL,
  `gula_darah_sewaktu` decimal(5,2) DEFAULT NULL,
  `kolesterol_total` decimal(5,2) DEFAULT NULL,
  `asam_urat` decimal(5,2) DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `dewasa`
--

INSERT INTO `dewasa` (`id_dewasa`, `id_penduduk`, `riwayat_ptm_sendiri`, `riwayat_ptm_keluarga`, `perilaku_merokok`, `pola_diet_ggl`, `berat_badan`, `tinggi_badan`, `indeks_massa_tubuh`, `tensi_sistolik`, `tensi_diastolik`, `lingkar_perut`, `gula_darah_sewaktu`, `kolesterol_total`, `asam_urat`) VALUES
('12e153a6-932c-4e01-92c6-5ee468d0a2a8', 'b5a5f8e6-b639-4f04-a852-4385d9f2dd0d', 'Hipertensi', 'Hipertensi', 'Mantan Perokok', 'Normal', 51.10, 178.06, 16.12, 109, 74, 83.93, 162.45, 187.87, 5.43),
('143029a9-d88f-4c94-88b7-63d5e519dd7e', 'c7bf4fbc-d43c-4d6d-a0c1-ff1e20da8972', 'Diabetes Melitus', 'Tidak Ada', 'Mantan Perokok', 'Berisiko (Tinggi Gula/Garam/Lemak)', 185.00, 160.00, 72.27, 235, 140, 145.00, 540.00, 380.00, 12.50),
('19e45c6a-c9c2-4e69-982c-75654bb907ec', 'eaafe543-2434-4678-a9e2-7ba9952e6abb', 'Tidak Ada', 'Diabetes Melitus', 'Merokok Aktif', 'Normal', 59.52, 180.34, 18.30, 126, 95, 98.65, 102.08, 240.00, 4.23),
('2339ba19-2563-4cc3-8a97-ebf555d596af', 'ef2ddcc4-8df6-41da-9f07-c1a5dfc620ce', 'Tidak Ada', 'Hipertensi', 'Merokok Aktif', 'Normal', 68.59, 156.02, 28.18, 110, 76, 76.98, 116.65, 149.91, 6.86),
('3d959e3f-5a52-46e6-9d64-29320066853d', '41843b03-04dd-4054-9448-23f7e7e646c7', 'Asma', 'Tidak Ada', 'Mantan Perokok', 'Normal', 84.32, 164.99, 30.98, 139, 65, 93.28, 146.13, 211.85, 4.87),
('4b1f0d7b-0977-4513-b52a-7d25f1901b7e', '0b251279-785a-45d0-9f92-a62163f4c69d', 'Hipertensi', 'Tidak Ada', 'Tidak Merokok', 'Normal', 53.23, 174.49, 17.48, 134, 87, 87.14, 100.96, 153.49, 6.87),
('4b3446bc-8ba4-45cc-ae32-6567d284f54e', '7930ba20-8b04-4f49-90be-73eefd372539', 'Diabetes Melitus', 'Tidak Ada', 'Tidak Merokok', 'Berisiko (Tinggi Gula/Garam/Lemak)', 77.53, 160.49, 30.10, 138, 73, 100.05, 163.61, 147.89, 6.33),
('9ae77eab-084a-4780-9136-f1f8f31046dc', '2aa93b43-6d15-416f-b7b8-c1a59a45693d', 'Hipertensi', 'Diabetes Melitus', 'Merokok Aktif', 'Berisiko (Tinggi Gula/Garam/Lemak)', 84.89, 171.06, 29.01, 133, 66, 73.05, 107.14, 204.52, 5.20),
('cf7dcb43-1679-442f-bf4c-96d671f2ce8f', '5df06e8c-878a-4ed9-a33f-fc8292ec89af', 'Diabetes Melitus', 'Diabetes Melitus', 'Merokok Aktif', 'Normal', 58.42, 179.16, 18.20, 136, 71, 72.91, 178.08, 185.20, 7.72),
('f75d599f-6b2d-4b09-8707-9ad480be7e35', 'c566aa81-b15e-44f6-94d3-07952e4bebc4', 'Hipertensi', 'Tidak Ada', 'Mantan Perokok', 'Normal', 87.49, 154.60, 36.60, 148, 95, 90.82, 130.67, 216.94, 7.16);

-- --------------------------------------------------------

--
-- Table structure for table `hasil_kpsp`
--

CREATE TABLE `hasil_kpsp` (
  `id_kpsp` varchar(36) NOT NULL,
  `id_balita` varchar(36) NOT NULL,
  `tanggal_pemeriksaan` date NOT NULL,
  `nomor_butir` smallint(6) NOT NULL,
  `jawaban` varchar(10) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `hasil_kpsp`
--

INSERT INTO `hasil_kpsp` (`id_kpsp`, `id_balita`, `tanggal_pemeriksaan`, `nomor_butir`, `jawaban`) VALUES
('0cd620c2-0ea2-422b-9048-67babf7b539b', '63f2ae24-fc3d-4348-808d-4127610461e3', '2026-10-30', 2, 'Tidak'),
('17d2582e-046a-4df5-8afd-a61372bb912d', '680bac63-b856-4035-bdc9-829015eabb27', '2026-10-23', 2, 'Tidak'),
('3e493f43-b118-468d-a786-d50638ba8abc', '680bac63-b856-4035-bdc9-829015eabb27', '2026-10-23', 3, 'Tidak'),
('3e896c64-e117-4ac3-919c-4ea3e1805081', 'edd4253b-50f0-4d0a-b50c-ab754ccc9bc2', '2026-10-20', 2, 'Tidak'),
('4eea04e7-0ab5-4bde-a0a0-45026e068097', '217d65a0-c568-41cd-9563-f61600e85ece', '2026-10-02', 3, 'Tidak'),
('5e84f058-d5a8-44eb-8939-23de8babce3b', '217d65a0-c568-41cd-9563-f61600e85ece', '2026-10-02', 2, 'Ya'),
('6e0d2648-35ce-4841-8973-2d6c4dcabfb7', 'aa38d0a1-6ba2-4efe-b11c-6eb62095eef6', '2026-09-23', 1, 'Tidak'),
('6f92f25e-45df-46b6-b82c-043f7cfc9b79', 'd5385b0e-34f3-493c-8ff0-a55c6a702e2f', '2026-11-07', 3, 'Tidak'),
('714c7df4-e434-4d51-8158-1092f335cba3', 'b227462c-f53d-4330-8dda-24ba2d06e8cf', '2026-12-17', 2, 'Tidak'),
('722764e6-8c41-461b-a827-a1b9d4a02e53', 'b227462c-f53d-4330-8dda-24ba2d06e8cf', '2026-12-17', 3, 'Ya'),
('770c7798-37cc-463b-b2a0-345990604f62', '78660765-14f7-4e8d-95bc-b8d04094dded', '2026-10-24', 3, 'Tidak'),
('87f7e1fb-da4b-49ca-ab5c-f46780bacd64', '63f2ae24-fc3d-4348-808d-4127610461e3', '2026-10-30', 3, 'Ya'),
('89c5b31a-eb6c-4016-8ee6-24d09dac6e83', '033d2bce-575a-4d2c-a5c5-650c8186a576', '2026-10-15', 2, 'Tidak'),
('8bcf53a1-bc10-4a52-bf5d-2fdf89c8d2ab', 'd5385b0e-34f3-493c-8ff0-a55c6a702e2f', '2026-11-07', 2, 'Ya'),
('944528c0-0ef8-42d6-b7fd-564637bb3eec', '63f2ae24-fc3d-4348-808d-4127610461e3', '2026-10-30', 1, 'Ya'),
('986f9025-8f15-4a58-bce6-850487f8424d', 'b227462c-f53d-4330-8dda-24ba2d06e8cf', '2026-12-17', 1, 'Tidak'),
('9f0fda8d-0537-4ff6-96d7-b3b833094d35', '78660765-14f7-4e8d-95bc-b8d04094dded', '2026-10-24', 1, 'Ya'),
('a6846099-f729-4951-8591-31d2bbda0242', '033d2bce-575a-4d2c-a5c5-650c8186a576', '2026-10-15', 1, 'Tidak'),
('ab61a7b1-793b-4c32-a050-04943d114802', '78660765-14f7-4e8d-95bc-b8d04094dded', '2026-10-24', 2, 'Ya'),
('acf5e81e-7131-4269-b118-e36477097749', 'aa38d0a1-6ba2-4efe-b11c-6eb62095eef6', '2026-09-23', 2, 'Ya'),
('adf4e62d-6651-429e-8268-690ba43825b5', 'cb9bc326-d20e-4c17-8e20-fd1a598336e3', '2026-11-06', 1, 'Tidak'),
('b63b4dc3-a559-4463-b9e1-3ceab0cbc61f', '680bac63-b856-4035-bdc9-829015eabb27', '2026-10-23', 1, 'Tidak'),
('bb2488a3-d363-47b6-af81-cf4f7701f7bb', '033d2bce-575a-4d2c-a5c5-650c8186a576', '2026-10-15', 3, 'Tidak'),
('d5704f32-702c-4d20-a862-18b848f4ef12', 'edd4253b-50f0-4d0a-b50c-ab754ccc9bc2', '2026-10-20', 3, 'Tidak'),
('da7b9095-63d6-4a39-80e3-befd4c71e0fe', 'd5385b0e-34f3-493c-8ff0-a55c6a702e2f', '2026-11-07', 1, 'Tidak'),
('e08596db-1d87-4966-8710-d430f071d879', 'cb9bc326-d20e-4c17-8e20-fd1a598336e3', '2026-11-06', 2, 'Tidak'),
('e6b3c944-cb32-4e35-b922-bac282dc4c8e', 'aa38d0a1-6ba2-4efe-b11c-6eb62095eef6', '2026-09-23', 3, 'Ya'),
('e767dcea-b0e6-4969-a213-42b0f1eedba3', '217d65a0-c568-41cd-9563-f61600e85ece', '2026-10-02', 1, 'Ya'),
('eeea163e-21e8-4c68-83e4-2caf8181a8cc', 'edd4253b-50f0-4d0a-b50c-ab754ccc9bc2', '2026-10-20', 1, 'Tidak'),
('fbc9f87a-f668-4617-94a1-875d2db69edb', 'cb9bc326-d20e-4c17-8e20-fd1a598336e3', '2026-11-06', 3, 'Tidak');

-- --------------------------------------------------------

--
-- Table structure for table `ibu_hamil`
--

CREATE TABLE `ibu_hamil` (
  `id_ibu_hamil` varchar(36) NOT NULL,
  `id_penduduk` varchar(36) NOT NULL,
  `kehamilan_ke` smallint(6) NOT NULL,
  `jumlah_anak_hidup` smallint(6) NOT NULL,
  `is_riwayat_keguguran` tinyint(1) NOT NULL DEFAULT 0,
  `hpht` date NOT NULL,
  `tgl_perkiraan_lahir` date NOT NULL,
  `status_pendataan_ibu_hamil` tinyint(1) NOT NULL DEFAULT 0,
  `status_deteksi_risiko_4t` tinyint(1) NOT NULL DEFAULT 0,
  `status_pemantauan_ibu_hamil` tinyint(1) NOT NULL DEFAULT 0,
  `catatan_pemantauan_ibu_hamil` text DEFAULT NULL,
  `status_pendampingan_ibu_hamil` tinyint(1) NOT NULL DEFAULT 0,
  `catatan_pendampingan_ibu_hamil` text DEFAULT NULL,
  `status_kunjungan_anc` varchar(20) DEFAULT NULL,
  `status_keikutsertaan_kelas_ibu_hamil` varchar(20) DEFAULT NULL,
  `jumlah_kehadiran_kelas_ibu_hamil` smallint(6) DEFAULT 0,
  `status_konseling_kb_kehamilan` tinyint(1) NOT NULL DEFAULT 0,
  `rencana_metode_kb` varchar(30) DEFAULT NULL,
  `status_skrining_tbc` varchar(20) DEFAULT NULL,
  `is_gejala_batuk_lama` tinyint(1) NOT NULL DEFAULT 0,
  `is_kontak_serumah_tbc` tinyint(1) NOT NULL DEFAULT 0,
  `hasil_tindak_lanjut_skrining_tbc` text DEFAULT NULL,
  `status_ibu_hamil_kek` tinyint(1) NOT NULL DEFAULT 0,
  `status_kekurangan_berat_badan_ibu` tinyint(1) NOT NULL DEFAULT 0,
  `status_pemberian_mt_ibu_hamil` tinyint(1) NOT NULL DEFAULT 0,
  `status_kunjungan_rumah_gizi` tinyint(1) NOT NULL DEFAULT 0,
  `catatan_kunjungan_rumah_gizi` text DEFAULT NULL,
  `status_kepatuhan_konsumsi_ttd` varchar(20) DEFAULT NULL,
  `nama_pendamping_ttd` varchar(150) DEFAULT NULL,
  `hubungan_pendamping_ttd` varchar(30) DEFAULT NULL,
  `is_terindikasi_cemas` tinyint(1) NOT NULL DEFAULT 0,
  `status_kesiapan_persalinan` tinyint(1) NOT NULL DEFAULT 0,
  `is_ada_tabungan_bersalin` tinyint(1) NOT NULL DEFAULT 0,
  `is_ada_jkn` tinyint(1) NOT NULL DEFAULT 0,
  `is_dokumen_siap` tinyint(1) NOT NULL DEFAULT 0,
  `status_kesiapan_calon_pendonor` tinyint(1) NOT NULL DEFAULT 0,
  `is_kendaraan_siap` tinyint(1) NOT NULL DEFAULT 0,
  `is_stiker_p4k_tertempel` tinyint(1) NOT NULL DEFAULT 0,
  `is_janin_aktif` tinyint(1) NOT NULL DEFAULT 0,
  `tensi_sistolik` smallint(6) DEFAULT NULL,
  `tensi_diastolik` smallint(6) DEFAULT NULL,
  `status_gula_darah` varchar(20) DEFAULT NULL,
  `is_ada_tanda_bahaya` tinyint(1) NOT NULL DEFAULT 0,
  `status_edukasi_tanda_bahaya_kehamilan` tinyint(1) NOT NULL DEFAULT 0,
  `status_edukasi_kunjungan_rumah` tinyint(1) NOT NULL DEFAULT 0,
  `status_rujukan_faskes` varchar(20) DEFAULT NULL,
  `status_evaluasi_kunjungan_rumah` tinyint(1) NOT NULL DEFAULT 0,
  `status_pencatatan_kunjungan_rumah` tinyint(1) NOT NULL DEFAULT 0,
  `status_pelaporan_layanan_luar_gedung` tinyint(1) NOT NULL DEFAULT 0
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `ibu_hamil`
--

INSERT INTO `ibu_hamil` (`id_ibu_hamil`, `id_penduduk`, `kehamilan_ke`, `jumlah_anak_hidup`, `is_riwayat_keguguran`, `hpht`, `tgl_perkiraan_lahir`, `status_pendataan_ibu_hamil`, `status_deteksi_risiko_4t`, `status_pemantauan_ibu_hamil`, `catatan_pemantauan_ibu_hamil`, `status_pendampingan_ibu_hamil`, `catatan_pendampingan_ibu_hamil`, `status_kunjungan_anc`, `status_keikutsertaan_kelas_ibu_hamil`, `jumlah_kehadiran_kelas_ibu_hamil`, `status_konseling_kb_kehamilan`, `rencana_metode_kb`, `status_skrining_tbc`, `is_gejala_batuk_lama`, `is_kontak_serumah_tbc`, `hasil_tindak_lanjut_skrining_tbc`, `status_ibu_hamil_kek`, `status_kekurangan_berat_badan_ibu`, `status_pemberian_mt_ibu_hamil`, `status_kunjungan_rumah_gizi`, `catatan_kunjungan_rumah_gizi`, `status_kepatuhan_konsumsi_ttd`, `nama_pendamping_ttd`, `hubungan_pendamping_ttd`, `is_terindikasi_cemas`, `status_kesiapan_persalinan`, `is_ada_tabungan_bersalin`, `is_ada_jkn`, `is_dokumen_siap`, `status_kesiapan_calon_pendonor`, `is_kendaraan_siap`, `is_stiker_p4k_tertempel`, `is_janin_aktif`, `tensi_sistolik`, `tensi_diastolik`, `status_gula_darah`, `is_ada_tanda_bahaya`, `status_edukasi_tanda_bahaya_kehamilan`, `status_edukasi_kunjungan_rumah`, `status_rujukan_faskes`, `status_evaluasi_kunjungan_rumah`, `status_pencatatan_kunjungan_rumah`, `status_pelaporan_layanan_luar_gedung`) VALUES
('1f15c7b6-7c16-428d-b2c0-8394e17f29e1', 'fcf56188-d32e-4dcd-83bc-9478dd6ac7b8', 1, 1, 1, '2026-04-23', '2027-01-28', 1, 1, 0, 'Kondisi umum baik', 1, 'Didampingi suami', 'Rujukan', 'Aktif', 3, 0, 'Belum Memilih', 'Belum', 0, 0, NULL, 0, 0, 1, 0, NULL, 'Patuh', 'Surya Hidayat', 'Suami', 0, 1, 1, 1, 1, 1, 0, 0, 1, 135, 65, 'Tinggi', 0, 1, 0, 'Tidak', 1, 1, 1),
('38ab854c-9c2e-48de-aa4e-361753f8382b', '6502d6a2-ca6a-4224-971e-16cc5da36f1b', 2, 0, 1, '2026-09-28', '2027-07-05', 1, 1, 0, 'Perlu pemantauan ketat', 0, 'Didampingi suami', 'Sesuai Jadwal', 'Aktif', 1, 1, 'Pil', 'Suspek', 0, 0, NULL, 1, 0, 0, 0, NULL, 'Patuh', 'Taufik Ramadhan', 'Suami', 0, 1, 0, 1, 1, 1, 0, 0, 1, 141, 78, 'Normal', 1, 1, 0, 'Dirujuk', 1, 1, 1),
('4d6168bd-2def-4193-9c62-b3a23a3c563e', '3b048a8b-405b-4dc9-8e7e-d827455ac762', 2, 3, 1, '2026-04-19', '2027-01-24', 1, 1, 1, 'Kondisi umum baik', 0, 'Didampingi suami', 'Terlambat', 'Tidak Aktif', 3, 0, 'Implan', 'Negatif', 0, 0, NULL, 1, 1, 0, 1, 'Edukasi gizi seimbang', 'Tidak Patuh', 'Taufik Saputra', 'Suami', 1, 1, 1, 1, 1, 0, 1, 1, 1, 103, 82, 'Normal', 0, 1, 0, 'Tidak', 1, 1, 1),
('68f45bce-24e7-4e8e-b8f2-142303edd1f8', '69288e92-c68a-452f-9b23-aa8c3bcabf85', 1, 2, 0, '2026-09-30', '2027-07-07', 1, 1, 0, 'Kondisi umum baik', 0, 'Didampingi suami', 'Rujukan', 'Aktif', 4, 1, 'Implan', 'Belum', 0, 1, NULL, 1, 0, 1, 0, NULL, 'Patuh', 'Dani Pratama', 'Suami', 0, 1, 0, 1, 1, 1, 1, 0, 1, 116, 75, 'Normal', 0, 1, 0, 'Tidak', 0, 1, 1),
('bd21bc11-be9d-41ee-98b8-72456e8f75a1', '3a7e8e14-e359-4ee1-b399-1a476e191042', 1, 3, 0, '2026-07-20', '2027-04-26', 1, 1, 0, 'Perlu pemantauan ketat', 1, 'Didampingi suami', 'Terlambat', 'Tidak Aktif', 2, 1, 'Belum Memilih', 'Belum', 1, 1, NULL, 0, 1, 1, 0, NULL, 'Patuh', 'Bayu Putra', 'Suami', 1, 0, 1, 1, 1, 0, 1, 0, 1, 220, 135, 'Normal', 1, 1, 1, 'Dirujuk', 0, 1, 1),
('bfbbb17f-9854-4e4e-8ebf-a5c3cae9b4a7', '3b4206c5-085b-45fb-8a8f-f810784c2f29', 4, 2, 0, '2026-09-08', '2027-06-15', 1, 0, 0, 'Kondisi umum baik', 1, 'Didampingi suami', 'Rujukan', 'Aktif', 3, 0, 'Belum Memilih', 'Suspek', 1, 1, NULL, 1, 1, 0, 1, 'Edukasi gizi seimbang', 'Tidak Patuh', 'Gilang Wijaya', 'Suami', 1, 0, 0, 1, 1, 0, 1, 0, 1, 129, 87, 'Tinggi', 0, 1, 1, 'Tidak', 0, 1, 1),
('ca3c6f5f-5bb5-440c-83cd-e2e321bddb41', 'c3e15a85-d46e-4104-9190-6f5034885a46', 2, 3, 1, '2026-11-03', '2027-08-10', 1, 1, 1, 'Perlu pemantauan ketat', 0, 'Didampingi suami', 'Terlambat', 'Tidak Aktif', 4, 1, 'Pil', 'Belum', 1, 1, NULL, 0, 0, 0, 1, 'Edukasi gizi seimbang', 'Patuh', 'Andi Maulana', 'Suami', 0, 0, 1, 1, 1, 0, 0, 1, 1, 111, 73, 'Normal', 1, 1, 0, 'Dirujuk', 1, 1, 1),
('fe2110d0-4bbe-4aff-9326-dffd5be4bf51', 'e6b5a92c-771a-4655-8dfc-6ee0e61ede90', 4, 2, 1, '2026-10-12', '2027-07-19', 1, 0, 0, 'Perlu pemantauan ketat', 1, 'Didampingi suami', 'Rujukan', 'Aktif', 4, 0, 'Implan', 'Belum', 1, 1, NULL, 0, 0, 1, 0, NULL, 'Patuh', 'Gilang Putra', 'Suami', 1, 1, 0, 1, 1, 0, 0, 1, 1, 117, 65, 'Normal', 1, 1, 1, 'Dirujuk', 0, 1, 1);

-- --------------------------------------------------------

--
-- Table structure for table `ibu_pascapersalinan`
--

CREATE TABLE `ibu_pascapersalinan` (
  `id_ibu_pascapersalinan` varchar(36) NOT NULL,
  `id_penduduk` varchar(36) NOT NULL,
  `status_belum_mendapat_pelayanan_bersalin` tinyint(1) NOT NULL DEFAULT 0,
  `status_tindak_lanjut_kunjungan_bersalin` varchar(20) DEFAULT NULL,
  `catatan_tindak_lanjut_bersalin` text DEFAULT NULL,
  `status_pendataan_ibu_nifas` tinyint(1) NOT NULL DEFAULT 0,
  `status_belum_mendapat_pelayanan_nifas` tinyint(1) NOT NULL DEFAULT 0,
  `status_kunjungan_kf1` tinyint(1) NOT NULL DEFAULT 0,
  `status_kunjungan_kf2` tinyint(1) NOT NULL DEFAULT 0,
  `status_kunjungan_kf3` tinyint(1) NOT NULL DEFAULT 0,
  `status_kunjungan_kf4` tinyint(1) NOT NULL DEFAULT 0,
  `status_pemantauan_kondisi_umum_nifas` tinyint(1) NOT NULL DEFAULT 0,
  `catatan_pemantauan_kondisi_nifas` text DEFAULT NULL,
  `status_pemantauan_tanda_bahaya_nifas` tinyint(1) NOT NULL DEFAULT 0,
  `catatan_tanda_bahaya_nifas` text DEFAULT NULL,
  `status_pemantauan_risiko_penularan` tinyint(1) NOT NULL DEFAULT 0,
  `status_edukasi_perawatan_bayi` tinyint(1) NOT NULL DEFAULT 0,
  `status_edukasi_asi_eksklusif_nifas` tinyint(1) NOT NULL DEFAULT 0,
  `status_edukasi_kb_pascapersalinan` tinyint(1) NOT NULL DEFAULT 0,
  `status_tindak_lanjut_kunjungan_nifas` varchar(20) DEFAULT NULL,
  `catatan_tindak_lanjut_nifas` text DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `ibu_pascapersalinan`
--

INSERT INTO `ibu_pascapersalinan` (`id_ibu_pascapersalinan`, `id_penduduk`, `status_belum_mendapat_pelayanan_bersalin`, `status_tindak_lanjut_kunjungan_bersalin`, `catatan_tindak_lanjut_bersalin`, `status_pendataan_ibu_nifas`, `status_belum_mendapat_pelayanan_nifas`, `status_kunjungan_kf1`, `status_kunjungan_kf2`, `status_kunjungan_kf3`, `status_kunjungan_kf4`, `status_pemantauan_kondisi_umum_nifas`, `catatan_pemantauan_kondisi_nifas`, `status_pemantauan_tanda_bahaya_nifas`, `catatan_tanda_bahaya_nifas`, `status_pemantauan_risiko_penularan`, `status_edukasi_perawatan_bayi`, `status_edukasi_asi_eksklusif_nifas`, `status_edukasi_kb_pascapersalinan`, `status_tindak_lanjut_kunjungan_nifas`, `catatan_tindak_lanjut_nifas`) VALUES
('1c6345ab-6e0e-41e8-985d-3f861d2324e6', '530ac1c7-b8ba-4368-8fc7-77685ebbcca5', 0, 'Proses', 'Persalinan normal di faskes', 1, 0, 1, 0, 0, 1, 1, 'Ibu dan bayi sehat', 1, 'Tidak ada tanda bahaya', 0, 1, 1, 1, 'Selesai', NULL),
('4f6e274b-deda-4027-a550-f74a1422373f', 'a3e05309-b5a1-4949-a788-420992ca525a', 0, 'Proses', 'Persalinan normal di faskes', 1, 0, 1, 1, 0, 1, 1, 'Ibu dan bayi sehat', 1, 'Tidak ada tanda bahaya', 0, 1, 1, 1, 'Terjadwal', NULL),
('65a674c2-1273-4a23-9aaa-b32fce6322b6', 'f200c261-4d29-41ab-b455-12f701f7c7ec', 0, 'Selesai', 'Persalinan normal di faskes', 1, 0, 1, 0, 1, 0, 1, 'Ibu dan bayi sehat', 1, 'Tidak ada tanda bahaya', 0, 1, 1, 1, 'Selesai', NULL),
('9082889b-e1cd-487f-ac95-5f87ae5ec365', '5970a859-c6b6-44ad-a7ea-8d5a31a3ac4d', 0, 'Proses', 'Persalinan normal di faskes', 1, 0, 1, 0, 1, 0, 1, 'Ibu dan bayi sehat', 1, 'Tidak ada tanda bahaya', 0, 1, 1, 1, 'Selesai', NULL),
('ca0ac6ac-0d67-438e-990f-0c5badcc3daf', 'd65e59dd-e62d-4d06-8f9b-85581a7f195b', 0, 'Proses', 'Persalinan normal di faskes', 1, 0, 1, 1, 0, 1, 1, 'Ibu dan bayi sehat', 1, 'Tidak ada tanda bahaya', 0, 1, 1, 0, 'Selesai', NULL),
('e5582e16-bd29-4de9-8ab4-923bf4488385', '0e614bcd-9767-4900-8651-0367cbdc4318', 0, 'Selesai', 'Persalinan normal di faskes', 1, 0, 1, 0, 1, 0, 1, 'Ibu dan bayi sehat', 1, 'Tidak ada tanda bahaya', 0, 1, 1, 0, 'Terjadwal', NULL);

-- --------------------------------------------------------

--
-- Table structure for table `keluarga`
--

CREATE TABLE `keluarga` (
  `no_kk` char(16) NOT NULL,
  `nama_kepala_keluarga` varchar(150) NOT NULL,
  `nomor_rt` varchar(3) NOT NULL,
  `nomor_rw` varchar(3) NOT NULL,
  `alamat_lengkap` text NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `keluarga`
--

INSERT INTO `keluarga` (`no_kk`, `nama_kepala_keluarga`, `nomor_rt`, `nomor_rw`, `alamat_lengkap`) VALUES
('3174104332181960', 'Budi Saputra', '002', '001', 'Gg. Pacuan Kuda No. 218, Kel. Contoh, Kec. Contoh'),
('3174154303911718', 'Hendra Hidayat', '004', '003', 'Jalan Moch. Ramdan No. 564, Kel. Contoh, Kec. Contoh'),
('3174165667010651', 'Wahyu Kurniawan', '002', '003', 'Jl. Jakarta No. 2, Kel. Contoh, Kec. Contoh'),
('3174183473829973', 'Taufik Ramadhan', '002', '001', 'Gang Siliwangi No. 287, Kel. Contoh, Kec. Contoh'),
('3174235116155940', 'Bagus Hakim', '005', '001', 'Gg. Merdeka No. 94, Kel. Contoh, Kec. Contoh'),
('3174248963834657', 'Ilham Hakim', '001', '001', 'Gg. Lembong No. 7, Kel. Contoh, Kec. Contoh'),
('3174287101226916', 'Arif Hakim', '005', '002', 'Gg. Pelajar Pejuang No. 52, Kel. Contoh, Kec. Contoh'),
('3174315098393010', 'Wahyu Saputra', '001', '002', 'Jalan Pasirkoja No. 388, Kel. Contoh, Kec. Contoh'),
('3174475255341928', 'Bagus Setiawan', '002', '002', 'Jl. Sukabumi No. 559, Kel. Contoh, Kec. Contoh'),
('3174618495931034', 'Agus Setiawan', '001', '002', 'Gg. Sadang Serang No. 23, Kel. Contoh, Kec. Contoh'),
('3174648350305641', 'Joko Gunawan', '002', '003', 'Gg. Jayawijaya No. 618, Kel. Contoh, Kec. Contoh'),
('3174767242388496', 'Gilang Rahman', '003', '001', 'Jalan Cikutra Timur No. 341, Kel. Contoh, Kec. Contoh'),
('3174801845146270', 'Bagus Wibowo', '005', '001', 'Jalan Otto Iskandardinata No. 19, Kel. Contoh, Kec. Contoh'),
('3174814893252880', 'Reza Gunawan', '004', '001', 'Jl. Rawamangun No. 48, Kel. Contoh, Kec. Contoh'),
('3174890838637940', 'Rudi Ramadhan', '003', '002', 'Jalan Astana Anyar No. 338, Kel. Contoh, Kec. Contoh');

-- --------------------------------------------------------

--
-- Table structure for table `kunjungan`
--

CREATE TABLE `kunjungan` (
  `id_kunjungan` varchar(36) NOT NULL,
  `id_penduduk` varchar(36) NOT NULL,
  `tanggal_kunjungan` date NOT NULL,
  `status_kehadiran` varchar(20) NOT NULL,
  `catatan_pmt` text DEFAULT NULL,
  `topik_penyuluhan` text DEFAULT NULL,
  `rujukan_puskesmas` text DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `kunjungan`
--

INSERT INTO `kunjungan` (`id_kunjungan`, `id_penduduk`, `tanggal_kunjungan`, `status_kehadiran`, `catatan_pmt`, `topik_penyuluhan`, `rujukan_puskesmas`) VALUES
('0308aa5e-694d-4b00-8d38-8327883f13c6', 'ef2ddcc4-8df6-41da-9f07-c1a5dfc620ce', '2026-09-25', 'Hadir', 'Biskuit / Bubur Kacang Hijau', 'Hipertensi & PTM', NULL),
('0c6b7074-ab10-4c9b-9168-2e09f1f7d904', 'eaafe543-2434-4678-a9e2-7ba9952e6abb', '2026-09-23', 'Hadir', 'Biskuit / Bubur Kacang Hijau', 'Pencegahan Stunting', NULL),
('193e638d-774c-4afa-bf4d-908ce1fff6c0', '0e614bcd-9767-4900-8651-0367cbdc4318', '2026-11-22', 'Tidak Hadir', NULL, 'Hipertensi & PTM', 'Dirujuk ke Poli Umum'),
('277b0667-4499-40a6-9500-717012d15585', 'c7bf4fbc-d43c-4d6d-a0c1-ff1e20da8972', '2026-11-10', 'Tidak Hadir', NULL, 'Pencegahan Stunting', NULL),
('2bdfcb41-b3ed-48f1-826b-5383a301ec03', '7930ba20-8b04-4f49-90be-73eefd372539', '2026-10-03', 'Hadir', 'Biskuit / Bubur Kacang Hijau', 'Kesehatan Ibu', NULL),
('3040413c-4690-4b15-a7b6-08dc589decb0', '3b4206c5-085b-45fb-8a8f-f810784c2f29', '2026-10-07', 'Hadir', NULL, 'Kesehatan Ibu', NULL),
('31227592-3db0-4235-a61e-2555863e1f2a', '41843b03-04dd-4054-9448-23f7e7e646c7', '2026-12-11', 'Hadir', 'Biskuit / Bubur Kacang Hijau', 'Hipertensi & PTM', NULL),
('379ef467-8a2d-42e6-bbfd-a8a6705fddf5', '69288e92-c68a-452f-9b23-aa8c3bcabf85', '2026-09-30', 'Hadir', NULL, 'Hipertensi & PTM', NULL),
('389641dd-8570-459f-a903-ae67fc568b53', 'e6b5a92c-771a-4655-8dfc-6ee0e61ede90', '2026-11-14', 'Hadir', NULL, 'Gizi Seimbang', NULL),
('39b02e2a-d96e-484f-bdb0-174e7938878a', 'c3e15a85-d46e-4104-9190-6f5034885a46', '2026-10-31', 'Tidak Hadir', NULL, 'Pencegahan Stunting', NULL),
('3ae28023-5472-4d2d-b239-9ffb27046f25', 'd65e59dd-e62d-4d06-8f9b-85581a7f195b', '2026-11-10', 'Hadir', 'Biskuit / Bubur Kacang Hijau', 'Pencegahan Stunting', NULL),
('41e02a89-566a-4ce7-af52-1b94f186e47a', 'd65e59dd-e62d-4d06-8f9b-85581a7f195b', '2026-11-24', 'Tidak Hadir', NULL, 'Kesehatan Ibu', NULL),
('44d7df9a-238b-45b7-ab64-777c6177a771', '98f6fd7f-7eb1-42f1-8806-f8040cf0374c', '2026-10-31', 'Tidak Hadir', NULL, 'Hipertensi & PTM', NULL),
('4cbc9044-6bcd-4ce7-86a5-6fe86f46f1b1', '09f64405-0b99-4034-8a4e-255280051b10', '2026-11-23', 'Hadir', 'Biskuit / Bubur Kacang Hijau', 'Hipertensi & PTM', NULL),
('4e8adc4b-7724-4041-9e43-fbd2aaf407f7', 'be0f051b-1b66-45a9-a3c4-36571d8cbbac', '2026-10-13', 'Hadir', 'Biskuit / Bubur Kacang Hijau', 'Hipertensi & PTM', NULL),
('52555c75-8d55-419e-bd44-cb2cea45ba41', '5970a859-c6b6-44ad-a7ea-8d5a31a3ac4d', '2026-10-29', 'Hadir', NULL, 'Hipertensi & PTM', NULL),
('52d78f10-7a3a-4e96-a3ff-23d3fb4fb88a', '91d63f78-e3e9-4e99-b10c-718b1eb0e38a', '2026-10-24', 'Hadir', NULL, 'Kesehatan Ibu', NULL),
('53ff8461-2a1f-4b61-a65c-b9d989628f6e', '0bd4a990-0640-4e0f-a5b8-fd4b32fa2de8', '2026-11-28', 'Tidak Hadir', NULL, 'Kesehatan Ibu', NULL),
('553d2625-e833-4da5-9e95-d6953579c143', 'f200c261-4d29-41ab-b455-12f701f7c7ec', '2026-10-31', 'Hadir', 'Biskuit / Bubur Kacang Hijau', 'Gizi Seimbang', NULL),
('5c9deee0-b42a-4456-8736-5a84725e134d', '006ed6e3-6fa1-4735-b572-f3d00b5cea6a', '2026-10-02', 'Tidak Hadir', NULL, 'Gizi Seimbang', NULL),
('5f8a14bd-74bd-4c93-8177-b66137fe032c', 'c566aa81-b15e-44f6-94d3-07952e4bebc4', '2026-09-30', 'Hadir', 'Biskuit / Bubur Kacang Hijau', 'Kesehatan Ibu', NULL),
('649f7d88-8989-45ab-be2b-34d82db0728d', '3b048a8b-405b-4dc9-8e7e-d827455ac762', '2026-11-29', 'Hadir', NULL, 'Pencegahan Stunting', NULL),
('65f30779-f6ee-4cdb-ad79-a2d1506e50c7', '963a8617-bdab-47e7-9d9d-028e1bf645f6', '2026-11-02', 'Hadir', NULL, 'Kesehatan Ibu', 'Dirujuk ke Poli Umum'),
('6883ac6e-6a94-4054-b241-4482519894d8', 'c3e15a85-d46e-4104-9190-6f5034885a46', '2026-10-12', 'Tidak Hadir', NULL, 'Hipertensi & PTM', NULL),
('7580e050-67f1-498c-b594-8a545f804eeb', '0b251279-785a-45d0-9f92-a62163f4c69d', '2026-12-04', 'Hadir', NULL, 'Pencegahan Stunting', NULL),
('7d024c6d-8bea-45c1-b866-77aa23d4526b', 'eaafe543-2434-4678-a9e2-7ba9952e6abb', '2026-10-16', 'Hadir', 'Biskuit / Bubur Kacang Hijau', 'Gizi Seimbang', NULL),
('7ee1011a-8e4c-4ab5-ad5d-0477adc29178', '6502d6a2-ca6a-4224-971e-16cc5da36f1b', '2026-09-29', 'Tidak Hadir', NULL, 'Hipertensi & PTM', 'Dirujuk ke Poli Umum'),
('8c9aa1e9-b3b2-4337-aa74-dbb75fa5e0aa', 'ee0caeb5-ecfe-4b99-a790-cebdbfddc3d9', '2026-11-22', 'Tidak Hadir', NULL, 'Pencegahan Stunting', NULL),
('8e969227-72e7-4b51-ae54-ac6d2ff8e87e', '27794685-94a5-4fde-b10d-27c89780c215', '2026-12-03', 'Hadir', 'Biskuit / Bubur Kacang Hijau', 'Gizi Seimbang', NULL),
('8eaa5841-6aa0-426d-b7c0-d5f769a53b4f', '3a7e8e14-e359-4ee1-b399-1a476e191042', '2026-11-29', 'Tidak Hadir', NULL, 'Pencegahan Stunting', NULL),
('90019ed4-0bb4-41e7-a9f7-53f1501ba851', '0e614bcd-9767-4900-8651-0367cbdc4318', '2026-10-21', 'Hadir', 'Biskuit / Bubur Kacang Hijau', 'Gizi Seimbang', NULL),
('905c7bdd-74f0-4eae-aa59-43ce836435e3', '06f028ff-a9ba-4a27-907b-fe36978648f8', '2026-09-30', 'Hadir', 'Biskuit / Bubur Kacang Hijau', 'Hipertensi & PTM', NULL),
('92a81713-b90e-444b-951c-25d54d4c5280', 'be0f051b-1b66-45a9-a3c4-36571d8cbbac', '2026-09-24', 'Hadir', NULL, 'Hipertensi & PTM', NULL),
('9647ff9f-3508-407a-b622-d84204022b3c', '2aa93b43-6d15-416f-b7b8-c1a59a45693d', '2026-10-11', 'Hadir', 'Biskuit / Bubur Kacang Hijau', 'Kesehatan Ibu', 'Dirujuk ke Poli Umum'),
('980cb95c-19d4-4deb-9139-fa1234c1c3ea', 'fcf56188-d32e-4dcd-83bc-9478dd6ac7b8', '2026-09-27', 'Hadir', 'Biskuit / Bubur Kacang Hijau', 'Gizi Seimbang', NULL),
('9aec56a8-5731-4609-9375-ee90d6b361e4', 'b5a5f8e6-b639-4f04-a852-4385d9f2dd0d', '2026-12-10', 'Hadir', 'Biskuit / Bubur Kacang Hijau', 'Kesehatan Ibu', 'Dirujuk ke Poli Umum'),
('9dde0188-9803-422e-beec-e88da002352a', 'f8d8b7f1-c86c-4544-a7d4-cf50f791f1e5', '2026-10-18', 'Tidak Hadir', NULL, 'Kesehatan Ibu', NULL),
('a43afb7a-c40d-4874-a2ab-7752c4db5a62', 'ab0e664e-9c3e-42d5-91e1-aa9676f72255', '2026-12-14', 'Hadir', 'Biskuit / Bubur Kacang Hijau', 'Hipertensi & PTM', 'Dirujuk ke Poli Umum'),
('a65f7b8a-dbb4-4021-bdde-64afa75b395a', '0b251279-785a-45d0-9f92-a62163f4c69d', '2026-09-27', 'Hadir', NULL, 'Kesehatan Ibu', NULL),
('a6aa59e5-dc08-4f29-92d3-3488d0c30018', 'f5141058-3138-4975-bbf3-3a349c2dfa97', '2026-12-08', 'Hadir', NULL, 'Hipertensi & PTM', NULL),
('a921cb4c-95fb-4976-ae00-7b7e2f8c83e5', 'c7bf4fbc-d43c-4d6d-a0c1-ff1e20da8972', '2026-11-10', 'Hadir', NULL, 'Hipertensi & PTM', NULL),
('ac6a7c85-7687-4c62-8c61-845efa7e5d94', '3b048a8b-405b-4dc9-8e7e-d827455ac762', '2026-12-01', 'Hadir', 'Biskuit / Bubur Kacang Hijau', 'Kesehatan Ibu', NULL),
('ac75c344-608e-449e-84b9-e6020d31812e', '530ac1c7-b8ba-4368-8fc7-77685ebbcca5', '2026-12-09', 'Hadir', 'Biskuit / Bubur Kacang Hijau', 'Gizi Seimbang', NULL),
('ac8d6c7d-b2a6-4468-902b-124380913ac1', '41843b03-04dd-4054-9448-23f7e7e646c7', '2026-11-17', 'Hadir', 'Biskuit / Bubur Kacang Hijau', 'Pencegahan Stunting', NULL),
('af36b8cc-1308-4974-ac95-b3ac0beb7c34', '2aa93b43-6d15-416f-b7b8-c1a59a45693d', '2026-10-28', 'Hadir', 'Biskuit / Bubur Kacang Hijau', 'Gizi Seimbang', NULL),
('b076a7dc-fd0c-4433-8a5e-151b23d3cd4c', '5df06e8c-878a-4ed9-a33f-fc8292ec89af', '2026-10-03', 'Tidak Hadir', NULL, 'Hipertensi & PTM', NULL),
('b98f5dbe-15ae-4e0f-8777-a07f6346d4ef', 'c2baf0e0-2179-43f0-a612-4ab4f9b21e6e', '2026-12-03', 'Hadir', 'Biskuit / Bubur Kacang Hijau', 'Pencegahan Stunting', NULL),
('beed0af9-00c5-4f30-9103-142441241bb4', '06f028ff-a9ba-4a27-907b-fe36978648f8', '2026-10-20', 'Hadir', 'Biskuit / Bubur Kacang Hijau', 'Gizi Seimbang', NULL),
('c11bd1c4-ffe3-4366-bf33-7a151e086f20', 'a3e05309-b5a1-4949-a788-420992ca525a', '2026-11-23', 'Tidak Hadir', NULL, 'Pencegahan Stunting', NULL),
('c8969c5b-45f8-428d-a255-e1bb07958c1f', 'b5a5f8e6-b639-4f04-a852-4385d9f2dd0d', '2026-11-19', 'Hadir', 'Biskuit / Bubur Kacang Hijau', 'Hipertensi & PTM', NULL),
('c8d0f9e5-9919-45ea-98d0-0c2c17d30f32', 'c2baf0e0-2179-43f0-a612-4ab4f9b21e6e', '2026-11-03', 'Tidak Hadir', NULL, 'Kesehatan Ibu', NULL),
('c92e8c93-d105-48d6-87c1-c01760452909', 'ef158d5b-2d00-4d05-966d-4627e1dace6a', '2026-11-12', 'Hadir', NULL, 'Pencegahan Stunting', NULL),
('d18183d1-ac2b-4cfc-85c5-1060991121e7', 'e6b5a92c-771a-4655-8dfc-6ee0e61ede90', '2026-11-03', 'Tidak Hadir', NULL, 'Pencegahan Stunting', NULL),
('d5aba8ae-9112-4bc0-bd8f-95f4905f9096', '5df06e8c-878a-4ed9-a33f-fc8292ec89af', '2026-11-11', 'Hadir', 'Biskuit / Bubur Kacang Hijau', 'Hipertensi & PTM', NULL),
('d773f98d-550c-4fe9-a54c-11d9f2e61828', 'f5141058-3138-4975-bbf3-3a349c2dfa97', '2026-12-11', 'Hadir', NULL, 'Hipertensi & PTM', NULL),
('e4eb8000-ef40-4162-8f6c-e9bffe7ee362', 'f54ad0a2-e874-46d7-ad66-a1bd93676a02', '2026-10-01', 'Tidak Hadir', NULL, 'Kesehatan Ibu', NULL),
('e5a4983b-a383-489a-9b2c-6ac89c678393', '3ff350bf-766e-4b15-874e-bc192ef91276', '2026-11-13', 'Hadir', 'Biskuit / Bubur Kacang Hijau', 'Hipertensi & PTM', NULL),
('e61d9cde-1747-4387-bd23-d47995492a82', '49257af1-b6aa-405b-93d5-f2f7709b7d97', '2026-11-27', 'Tidak Hadir', NULL, 'Kesehatan Ibu', NULL),
('e821e716-eac8-4da1-9e9f-6f5b72d35458', 'ab0e664e-9c3e-42d5-91e1-aa9676f72255', '2026-11-10', 'Hadir', NULL, 'Pencegahan Stunting', NULL),
('ec170298-143d-45b3-a58e-83dd548c1d84', '530ac1c7-b8ba-4368-8fc7-77685ebbcca5', '2026-11-19', 'Hadir', 'Biskuit / Bubur Kacang Hijau', 'Gizi Seimbang', NULL),
('f165d779-0154-4950-976d-e21f1b46ebdc', '27794685-94a5-4fde-b10d-27c89780c215', '2026-11-01', 'Hadir', 'Biskuit / Bubur Kacang Hijau', 'Hipertensi & PTM', NULL),
('f5159494-3818-4fd3-b889-936a9d5817e8', 'ee0caeb5-ecfe-4b99-a790-cebdbfddc3d9', '2026-10-10', 'Hadir', 'Biskuit / Bubur Kacang Hijau', 'Kesehatan Ibu', NULL),
('f94d8fcb-dba3-496f-ba32-3f6990dbfad6', '7930ba20-8b04-4f49-90be-73eefd372539', '2026-10-05', 'Hadir', 'Biskuit / Bubur Kacang Hijau', 'Gizi Seimbang', NULL);

-- --------------------------------------------------------

--
-- Table structure for table `lansia`
--

CREATE TABLE `lansia` (
  `id_lansia` varchar(36) NOT NULL,
  `id_penduduk` varchar(36) NOT NULL,
  `skor_adl` smallint(6) NOT NULL,
  `skor_amt` smallint(6) NOT NULL,
  `skor_gds` smallint(6) NOT NULL,
  `keluhan_utama_lansia` varchar(100) DEFAULT NULL,
  `berat_badan` decimal(5,2) NOT NULL,
  `tinggi_badan` decimal(5,2) NOT NULL,
  `indeks_massa_tubuh` decimal(5,2) NOT NULL,
  `tensi_sistolik` smallint(6) NOT NULL,
  `tensi_diastolik` smallint(6) NOT NULL,
  `gula_darah_sewaktu` decimal(5,2) DEFAULT NULL,
  `kolesterol_total` decimal(5,2) DEFAULT NULL,
  `asam_urat` decimal(5,2) DEFAULT NULL,
  `lingkar_perut` decimal(5,2) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `lansia`
--

INSERT INTO `lansia` (`id_lansia`, `id_penduduk`, `skor_adl`, `skor_amt`, `skor_gds`, `keluhan_utama_lansia`, `berat_badan`, `tinggi_badan`, `indeks_massa_tubuh`, `tensi_sistolik`, `tensi_diastolik`, `gula_darah_sewaktu`, `kolesterol_total`, `asam_urat`, `lingkar_perut`) VALUES
('54a7b69b-1cd6-4b09-8f0e-6d2b315c167a', 'ef158d5b-2d00-4d05-966d-4627e1dace6a', 14, 9, 10, 'Pegal-pegal', 72.64, 156.04, 29.83, 160, 75, 86.76, 183.71, 5.48, 93.60),
('a689b424-7a3a-40e1-b9c7-73a0e0decc3d', '963a8617-bdab-47e7-9d9d-028e1bf645f6', 15, 8, 5, 'Pegal-pegal', 56.65, 170.05, 19.59, 156, 71, 198.49, 158.95, 6.87, 88.73),
('b56ff8ce-7d66-471e-8847-6c56827c9f8c', '09f64405-0b99-4034-8a4e-255280051b10', 16, 9, 0, 'Pegal-pegal', 63.37, 157.22, 25.64, 136, 91, 98.70, 191.65, 5.54, 101.46),
('c35bec2c-3098-47b2-900e-15c0b89bdf7f', 'c2baf0e0-2179-43f0-a612-4ab4f9b21e6e', 14, 9, 8, 'Tidak ada', 71.29, 170.01, 24.66, 146, 98, 123.57, 152.32, 8.73, 87.69),
('c3affcfe-734a-4ca3-8116-e3fc62e7c1a6', '98f6fd7f-7eb1-42f1-8806-f8040cf0374c', 20, 8, 9, 'Nyeri sendi', 55.05, 150.66, 24.25, 123, 73, 134.24, 229.49, 5.70, 102.86),
('c66495a7-8077-4e33-a90e-7e6234323ec6', 'f8d8b7f1-c86c-4544-a7d4-cf50f791f1e5', 19, 6, 2, 'Pusing', 57.08, 154.39, 23.95, 150, 80, 209.77, 197.84, 5.88, 103.48),
('ceae71cf-ce00-4af0-beb0-51817ba24588', '27794685-94a5-4fde-b10d-27c89780c215', 18, 8, 7, 'Nyeri sendi', 52.43, 170.70, 17.99, 159, 71, 104.76, 191.56, 6.32, 81.91),
('f4613f09-585a-4efb-9181-2f7765001423', 'f5141058-3138-4975-bbf3-3a349c2dfa97', 14, 8, 0, 'Pegal-pegal', 61.55, 168.87, 21.58, 160, 72, 128.30, 194.24, 5.28, 86.77);

-- --------------------------------------------------------

--
-- Table structure for table `penduduk`
--

CREATE TABLE `penduduk` (
  `id_penduduk` varchar(36) NOT NULL,
  `no_kk` char(16) NOT NULL,
  `nik` char(16) NOT NULL,
  `nama_lengkap` varchar(150) NOT NULL,
  `tanggal_lahir` date NOT NULL,
  `jenis_kelamin` varchar(15) NOT NULL,
  `golongan_darah` varchar(2) DEFAULT NULL,
  `telepon` varchar(20) DEFAULT NULL,
  `hubungan_keluarga` varchar(30) NOT NULL,
  `no_peserta_posyandu` varchar(30) DEFAULT NULL,
  `status_pernikahan` varchar(25) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `penduduk`
--

INSERT INTO `penduduk` (`id_penduduk`, `no_kk`, `nik`, `nama_lengkap`, `tanggal_lahir`, `jenis_kelamin`, `golongan_darah`, `telepon`, `hubungan_keluarga`, `no_peserta_posyandu`, `status_pernikahan`) VALUES
('006ed6e3-6fa1-4735-b572-f3d00b5cea6a', '3174767242388496', '3174561595148465', 'Ilham Kurniawan', '2025-06-19', 'Laki-laki', 'O', '+62 (52) 880 9570', 'Anak', 'PSY-82667', 'Belum Kawin'),
('06f028ff-a9ba-4a27-907b-fe36978648f8', '3174801845146270', '3174272046537556', 'Agus Ramadhan', '2024-09-07', 'Laki-laki', 'AB', '(038) 346-5787', 'Anak', 'PSY-65255', 'Belum Kawin'),
('09f64405-0b99-4034-8a4e-255280051b10', '3174315098393010', '3174787298259526', 'Hendra Gunawan', '1952-12-05', 'Laki-laki', NULL, '+62 (615) 951-4846', 'Orang Tua', 'PSY-49221', 'Cerai Mati'),
('0b251279-785a-45d0-9f92-a62163f4c69d', '3174801845146270', '3174540515319520', 'Mila Nurhaliza', '1970-01-13', 'Perempuan', 'AB', '+62-005-242-7868', 'Istri', 'PSY-94252', 'Kawin'),
('0bd4a990-0640-4e0f-a5b8-fd4b32fa2de8', '3174475255341928', '3174917693676320', 'Wahyu Maulana', '2022-05-16', 'Laki-laki', 'A', '+62 (054) 303-9117', 'Anak', 'PSY-38683', 'Belum Kawin'),
('0e614bcd-9767-4900-8651-0367cbdc4318', '3174287101226916', '3174477005411998', 'Ayu Kartika', '1994-08-02', 'Perempuan', 'O', '+62-091-699-8543', 'Istri', 'PSY-82655', 'Kawin'),
('27794685-94a5-4fde-b10d-27c89780c215', '3174235116155940', '3174900109439690', 'Putri Maharani', '1948-03-10', 'Perempuan', 'O', '+62 (0586) 850 1429', 'Orang Tua', 'PSY-81509', 'Kawin'),
('2aa93b43-6d15-416f-b7b8-c1a59a45693d', '3174154303911718', '3174570596401658', 'Tika Permata', '1980-09-30', 'Perempuan', 'B', '(020) 450-5331', 'Istri', 'PSY-28714', 'Belum Kawin'),
('3a7e8e14-e359-4ee1-b399-1a476e191042', '3174248963834657', '3174766156545271', 'Maya Maharani', '1990-08-24', 'Perempuan', 'A', '+62-13-267-7360', 'Istri', 'PSY-22219', 'Kawin'),
('3b048a8b-405b-4dc9-8e7e-d827455ac762', '3174248963834657', '3174518233749894', 'Dewi Handayani', '2001-05-10', 'Perempuan', 'A', '+62-0010-310-5183', 'Istri', 'PSY-48829', 'Kawin'),
('3b4206c5-085b-45fb-8a8f-f810784c2f29', '3174287101226916', '3174713493618324', 'Kartika Kusuma', '2007-08-22', 'Perempuan', 'B', NULL, 'Istri', 'PSY-31747', 'Kawin'),
('3ff350bf-766e-4b15-874e-bc192ef91276', '3174287101226916', '3174810801326773', 'Agus Hakim', '2024-07-11', 'Laki-laki', 'O', '(091) 669-7848', 'Anak', 'PSY-31579', 'Belum Kawin'),
('41843b03-04dd-4054-9448-23f7e7e646c7', '3174315098393010', '3174898614341036', 'Anisa Rahmawati', '1987-02-14', 'Perempuan', NULL, '+62-534-874-0164', 'Istri', 'PSY-24530', 'Kawin'),
('49257af1-b6aa-405b-93d5-f2f7709b7d97', '3174154303911718', '3174558122362316', 'Wahyu Wibowo', '2025-05-09', 'Laki-laki', 'O', '+62 (082) 278 2489', 'Anak', 'PSY-71069', 'Belum Kawin'),
('530ac1c7-b8ba-4368-8fc7-77685ebbcca5', '3174648350305641', '3174022901476797', 'Intan Kartika', '1988-01-23', 'Perempuan', 'O', '+62 (60) 647-4687', 'Istri', 'PSY-77154', 'Kawin'),
('5970a859-c6b6-44ad-a7ea-8d5a31a3ac4d', '3174801845146270', '3174312432921277', 'Ayu Rahmawati', '2003-11-17', 'Perempuan', NULL, '+62 (091) 361 9399', 'Istri', 'PSY-68838', 'Kawin'),
('5df06e8c-878a-4ed9-a33f-fc8292ec89af', '3174648350305641', '3174431027868144', 'Ratna Maharani', '2001-03-25', 'Perempuan', 'O', '+62 (869) 232-2602', 'Istri', 'PSY-90199', 'Kawin'),
('6502d6a2-ca6a-4224-971e-16cc5da36f1b', '3174183473829973', '3174817549651370', 'Siti Pratiwi', '2006-01-01', 'Perempuan', NULL, '+62 (47) 317-8108', 'Istri', 'PSY-83584', 'Kawin'),
('69288e92-c68a-452f-9b23-aa8c3bcabf85', '3174814893252880', '3174766270289517', 'Nurul Maharani', '1998-03-07', 'Perempuan', 'A', '+62-116-566-7010', 'Istri', 'PSY-69890', 'Kawin'),
('7930ba20-8b04-4f49-90be-73eefd372539', '3174648350305641', '3174345054156676', 'Wulandari Lestari', '1990-02-13', 'Perempuan', 'AB', '+62-11-280-5982', 'Istri', 'PSY-75038', 'Belum Kawin'),
('91d63f78-e3e9-4e99-b10c-718b1eb0e38a', '3174890838637940', '3174916998543534', 'Wahyu Wijaya', '2024-08-18', 'Laki-laki', 'O', NULL, 'Anak', 'PSY-94607', 'Belum Kawin'),
('963a8617-bdab-47e7-9d9d-028e1bf645f6', '3174618495931034', '3174083301657120', 'Lestari Utami', '1956-03-08', 'Perempuan', NULL, '+62 (648) 236 6299', 'Orang Tua', 'PSY-30701', 'Kawin'),
('98f6fd7f-7eb1-42f1-8806-f8040cf0374c', '3174618495931034', '3174480162456506', 'Dani Maulana', '1959-10-30', 'Laki-laki', 'A', '(093) 406 0883', 'Orang Tua', 'PSY-35513', 'Kawin'),
('a3e05309-b5a1-4949-a788-420992ca525a', '3174814893252880', '3174160529751613', 'Maya Kusuma', '2000-04-04', 'Perempuan', 'O', '+62-097-882-0812', 'Istri', 'PSY-78676', 'Kawin'),
('ab0e664e-9c3e-42d5-91e1-aa9676f72255', '3174287101226916', '3174075273545494', 'Arif Gunawan', '2022-09-08', 'Laki-laki', NULL, NULL, 'Anak', 'PSY-35042', 'Belum Kawin'),
('b5a5f8e6-b639-4f04-a852-4385d9f2dd0d', '3174801845146270', '3174583132370589', 'Tika Sari', '2006-12-25', 'Perempuan', 'AB', '+62 (634) 216 0733', 'Istri', 'PSY-82305', 'Belum Kawin'),
('be0f051b-1b66-45a9-a3c4-36571d8cbbac', '3174165667010651', '3174449353487401', 'Dimas Hidayat', '2025-05-30', 'Laki-laki', 'O', '+62-18-451-4627', 'Anak', 'PSY-15778', 'Belum Kawin'),
('c2baf0e0-2179-43f0-a612-4ab4f9b21e6e', '3174235116155940', '3174537147321046', 'Ayu Puspita', '1958-04-28', 'Perempuan', NULL, '+62 (0019) 655 6981', 'Orang Tua', 'PSY-30932', 'Cerai Mati'),
('c3e15a85-d46e-4104-9190-6f5034885a46', '3174235116155940', '3174933529042284', 'Yuni Handayani', '2006-04-30', 'Perempuan', 'B', NULL, 'Istri', 'PSY-13379', 'Kawin'),
('c566aa81-b15e-44f6-94d3-07952e4bebc4', '3174814893252880', '3174706537947383', 'Laila Sari', '1973-12-02', 'Perempuan', 'AB', '+62 (427) 849-8084', 'Istri', 'PSY-71474', 'Kawin'),
('c7bf4fbc-d43c-4d6d-a0c1-ff1e20da8972', '3174287101226916', '3174268018242253', 'Yuni Sari', '1997-07-04', 'Perempuan', 'AB', '(0543) 303 6541', 'Istri', 'PSY-78012', 'Belum Kawin'),
('d65e59dd-e62d-4d06-8f9b-85581a7f195b', '3174104332181960', '3174820377889255', 'Fitri Kartika', '2001-03-18', 'Perempuan', 'AB', '+62 (346) 247 5107', 'Istri', 'PSY-54350', 'Kawin'),
('e6b5a92c-771a-4655-8dfc-6ee0e61ede90', '3174475255341928', '3174175946474367', 'Kartika Sari', '1981-06-03', 'Perempuan', 'A', '(051) 333 8726', 'Istri', 'PSY-84963', 'Kawin'),
('eaafe543-2434-4678-a9e2-7ba9952e6abb', '3174475255341928', '3174629148652816', 'Bayu Susanto', '1981-12-14', 'Laki-laki', NULL, '+62 (018) 384-2513', 'Kepala Keluarga', 'PSY-57526', 'Kawin'),
('ee0caeb5-ecfe-4b99-a790-cebdbfddc3d9', '3174315098393010', '3174260256342160', 'Lestari Sari', '2023-05-31', 'Perempuan', 'O', '+62-48-281-4893', 'Anak', 'PSY-70332', 'Belum Kawin'),
('ef158d5b-2d00-4d05-966d-4627e1dace6a', '3174248963834657', '3174724004991547', 'Andi Rahman', '1951-11-08', 'Laki-laki', NULL, '+62 (0680) 443-6995', 'Orang Tua', 'PSY-27589', 'Cerai Mati'),
('ef2ddcc4-8df6-41da-9f07-c1a5dfc620ce', '3174183473829973', '3174412478261375', 'Dewi Puspita', '1969-05-04', 'Perempuan', 'A', '+62 (024) 118-2449', 'Istri', 'PSY-61964', 'Belum Kawin'),
('f200c261-4d29-41ab-b455-12f701f7c7ec', '3174814893252880', '3174445107622683', 'Anisa Rahmawati', '1983-06-17', 'Perempuan', NULL, '+62 (34) 309 8050', 'Istri', 'PSY-97562', 'Kawin'),
('f5141058-3138-4975-bbf3-3a349c2dfa97', '3174287101226916', '3174843443757584', 'Lestari Pratiwi', '1959-11-22', 'Perempuan', 'AB', NULL, 'Orang Tua', 'PSY-98686', 'Cerai Mati'),
('f54ad0a2-e874-46d7-ad66-a1bd93676a02', '3174890838637940', '3174319314919058', 'Arif Rahman', '2025-02-22', 'Laki-laki', 'O', '+62 (033) 150-9839', 'Anak', 'PSY-19038', 'Belum Kawin'),
('f8d8b7f1-c86c-4544-a7d4-cf50f791f1e5', '3174183473829973', '3174097289623091', 'Gilang Setiawan', '1965-04-15', 'Laki-laki', 'B', NULL, 'Orang Tua', 'PSY-51116', 'Cerai Mati'),
('fcf56188-d32e-4dcd-83bc-9478dd6ac7b8', '3174890838637940', '3174603859770348', 'Siti Permata', '1999-02-18', 'Perempuan', 'B', '+62 (0738) 299 7376', 'Istri', 'PSY-67424', 'Kawin');

-- --------------------------------------------------------

--
-- Table structure for table `riwayat_kelas_bumil`
--

CREATE TABLE `riwayat_kelas_bumil` (
  `id_kelas_bumil` varchar(36) NOT NULL,
  `id_ibu_hamil` varchar(36) NOT NULL,
  `tgl_kelas_bumil` date NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `riwayat_kelas_bumil`
--

INSERT INTO `riwayat_kelas_bumil` (`id_kelas_bumil`, `id_ibu_hamil`, `tgl_kelas_bumil`) VALUES
('8cd321b0-c2b0-4cfd-9045-dd1c668409e3', 'bfbbb17f-9854-4e4e-8ebf-a5c3cae9b4a7', '2026-09-12'),
('9549c931-e9af-499d-bf67-1eec3da70577', '68f45bce-24e7-4e8e-b8f2-142303edd1f8', '2026-10-18'),
('eecf67d2-7491-46f4-a090-d6978b1e3b9d', '1f15c7b6-7c16-428d-b2c0-8394e17f29e1', '2026-07-14');

-- --------------------------------------------------------

--
-- Table structure for table `riwayat_kunjungan_anc`
--

CREATE TABLE `riwayat_kunjungan_anc` (
  `id_kunjungan_anc` varchar(36) NOT NULL,
  `id_ibu_hamil` varchar(36) NOT NULL,
  `tanggal_kunjungan_anc` date NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `riwayat_kunjungan_anc`
--

INSERT INTO `riwayat_kunjungan_anc` (`id_kunjungan_anc`, `id_ibu_hamil`, `tanggal_kunjungan_anc`) VALUES
('0cf2b69b-0577-4ea9-b899-924698de8ebb', '38ab854c-9c2e-48de-aa4e-361753f8382b', '2026-11-09'),
('14c8b3b4-a911-4192-83bf-d9313605bf54', '4d6168bd-2def-4193-9c62-b3a23a3c563e', '2026-05-29'),
('1963c26d-6e21-4b09-9afd-4015816bcb9f', 'ca3c6f5f-5bb5-440c-83cd-e2e321bddb41', '2026-12-17'),
('3531968d-c342-4d2b-b295-456e19675f06', '4d6168bd-2def-4193-9c62-b3a23a3c563e', '2026-09-26'),
('4b7e6b3c-87d2-42a6-98ee-ac2bfe9fecaa', 'ca3c6f5f-5bb5-440c-83cd-e2e321bddb41', '2026-12-02'),
('585a0afa-7bfd-4c12-89e0-6ab37250ee18', '1f15c7b6-7c16-428d-b2c0-8394e17f29e1', '2026-07-17'),
('7ed70ed7-b194-490b-a961-929e546e035a', 'bfbbb17f-9854-4e4e-8ebf-a5c3cae9b4a7', '2026-10-14'),
('a446be72-364c-411a-a9ab-364a1777e8cb', '38ab854c-9c2e-48de-aa4e-361753f8382b', '2026-12-18'),
('bf1e8366-4b8e-43d4-8e76-07adf7a67b94', 'fe2110d0-4bbe-4aff-9326-dffd5be4bf51', '2026-11-24'),
('db946570-1ac7-4ec0-ab8d-deb45230dfbd', 'bfbbb17f-9854-4e4e-8ebf-a5c3cae9b4a7', '2026-09-28'),
('deef580f-9c07-4751-9437-45092cd1586a', '68f45bce-24e7-4e8e-b8f2-142303edd1f8', '2026-11-17'),
('f5c9b047-9c10-4572-8f6b-40d09efba58b', '4d6168bd-2def-4193-9c62-b3a23a3c563e', '2026-10-25'),
('f6802cdb-77e4-40c7-9d7b-c313cde22f1c', 'fe2110d0-4bbe-4aff-9326-dffd5be4bf51', '2026-10-21'),
('f8c88fae-a217-4f84-bdb0-25ff2451e5a4', 'bd21bc11-be9d-41ee-98b8-72456e8f75a1', '2026-07-27');

-- --------------------------------------------------------

--
-- Table structure for table `riwayat_kunjungan_gizi`
--

CREATE TABLE `riwayat_kunjungan_gizi` (
  `id_kunjungan_gizi` varchar(36) NOT NULL,
  `id_ibu_hamil` varchar(36) NOT NULL,
  `tanggal_kunjungan_rumah_gizi` date NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `riwayat_kunjungan_gizi`
--

INSERT INTO `riwayat_kunjungan_gizi` (`id_kunjungan_gizi`, `id_ibu_hamil`, `tanggal_kunjungan_rumah_gizi`) VALUES
('00af5b3a-2812-459a-9337-739e8d4f5d27', '4d6168bd-2def-4193-9c62-b3a23a3c563e', '2026-08-01'),
('409d3602-5084-4242-968b-1625746f7891', 'bfbbb17f-9854-4e4e-8ebf-a5c3cae9b4a7', '2026-10-19'),
('c4dabddb-e0b1-4aba-a6a2-7967a79b44b6', 'ca3c6f5f-5bb5-440c-83cd-e2e321bddb41', '2026-12-08');

-- --------------------------------------------------------

--
-- Table structure for table `riwayat_pemberian_mt`
--

CREATE TABLE `riwayat_pemberian_mt` (
  `id_pemberian_mt` varchar(36) NOT NULL,
  `id_ibu_hamil` varchar(36) NOT NULL,
  `tanggal_pemberian_mt` date NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `riwayat_pemberian_mt`
--

INSERT INTO `riwayat_pemberian_mt` (`id_pemberian_mt`, `id_ibu_hamil`, `tanggal_pemberian_mt`) VALUES
('4104a8b5-a34d-47c5-b60d-ebbb3b70b3a1', '68f45bce-24e7-4e8e-b8f2-142303edd1f8', '2026-11-27'),
('6b7a2460-604e-46cb-b712-f2d187cdb6a1', 'bd21bc11-be9d-41ee-98b8-72456e8f75a1', '2026-11-13'),
('ad238d36-dc32-4c97-b9c1-e262f76c8ede', 'fe2110d0-4bbe-4aff-9326-dffd5be4bf51', '2026-12-01'),
('b28f41de-fb14-4bc3-b04b-8590de9e3757', '1f15c7b6-7c16-428d-b2c0-8394e17f29e1', '2026-06-23');

-- --------------------------------------------------------

--
-- Table structure for table `riwayat_pemberian_obat_cacing`
--

CREATE TABLE `riwayat_pemberian_obat_cacing` (
  `id_obat_cacing` varchar(36) NOT NULL,
  `id_balita` varchar(36) NOT NULL,
  `tanggal_pemberian` date NOT NULL,
  `catatan` text DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `riwayat_pemberian_obat_cacing`
--

INSERT INTO `riwayat_pemberian_obat_cacing` (`id_obat_cacing`, `id_balita`, `tanggal_pemberian`, `catatan`) VALUES
('4ca415ea-8dfa-4a56-912d-bc9aaaf91531', 'edd4253b-50f0-4d0a-b50c-ab754ccc9bc2', '2026-12-11', 'Dosis tunggal 400 mg'),
('77a6e17c-d72b-4108-aa40-5f12b963f37f', 'd5385b0e-34f3-493c-8ff0-a55c6a702e2f', '2026-07-27', NULL),
('8ce6424d-bef5-4fe6-bf23-3d5f6cedd15d', '680bac63-b856-4035-bdc9-829015eabb27', '2026-09-17', 'Diminum di depan kader'),
('aabc25fa-3fe1-4e47-ae9b-ec3635c7936c', '217d65a0-c568-41cd-9563-f61600e85ece', '2026-07-21', 'Diminum di depan kader'),
('c40c5d91-46fd-4062-a33d-c7afd701410d', 'b227462c-f53d-4330-8dda-24ba2d06e8cf', '2026-11-05', 'Diminum di depan kader'),
('d1bdb8c0-c71d-4e60-9d52-06abb7e6427c', '78660765-14f7-4e8d-95bc-b8d04094dded', '2026-08-05', 'Diminum di depan kader'),
('f3b63fe1-d184-4324-97e8-392a55cee5db', 'aa38d0a1-6ba2-4efe-b11c-6eb62095eef6', '2026-08-24', NULL),
('fbf6e16f-9b30-40d5-afb7-8271504d281f', 'cb9bc326-d20e-4c17-8e20-fd1a598336e3', '2026-11-02', 'Dosis tunggal 400 mg');

-- --------------------------------------------------------

--
-- Table structure for table `riwayat_pemberian_vitamin_a`
--

CREATE TABLE `riwayat_pemberian_vitamin_a` (
  `id_vitamin_a` varchar(36) NOT NULL,
  `id_balita` varchar(36) NOT NULL,
  `tanggal_pemberian` date NOT NULL,
  `dosis` varchar(50) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `riwayat_pemberian_vitamin_a`
--

INSERT INTO `riwayat_pemberian_vitamin_a` (`id_vitamin_a`, `id_balita`, `tanggal_pemberian`, `dosis`) VALUES
('14822f53-8201-4c62-b5f5-9b220e8fa8e0', '63f2ae24-fc3d-4348-808d-4127610461e3', '2026-08-11', '200.000 IU (Merah)'),
('6f3f920c-98b8-44cc-9bc0-44fc09cb3942', 'cb9bc326-d20e-4c17-8e20-fd1a598336e3', '2026-09-21', '200.000 IU (Merah)'),
('7337c599-7984-4388-9c8a-ee30be6033f7', 'b227462c-f53d-4330-8dda-24ba2d06e8cf', '2026-08-30', '200.000 IU (Merah)'),
('79279973-5e78-4fd7-94e0-d3baa9f948b2', '680bac63-b856-4035-bdc9-829015eabb27', '2026-11-13', '200.000 IU (Merah)'),
('83f4a9a9-48a6-49d0-95b5-2908a8aa7158', 'aa38d0a1-6ba2-4efe-b11c-6eb62095eef6', '2026-12-11', '200.000 IU (Merah)'),
('9b1bc895-2af4-4ab7-9e6f-ea07c4536f1d', '78660765-14f7-4e8d-95bc-b8d04094dded', '2026-11-27', '200.000 IU (Merah)'),
('ab3b4d37-560c-45ee-a38c-254c076e2bba', 'd5385b0e-34f3-493c-8ff0-a55c6a702e2f', '2026-12-15', '200.000 IU (Merah)'),
('ce9e1a11-fcbb-4e59-bbdd-cf7c9c96e9ec', 'edd4253b-50f0-4d0a-b50c-ab754ccc9bc2', '2026-12-09', '200.000 IU (Merah)'),
('d4aac9a3-3ed8-456c-9a09-dfa052828d80', '033d2bce-575a-4d2c-a5c5-650c8186a576', '2026-07-17', '200.000 IU (Merah)'),
('f8e1daa7-cbce-4bde-aede-db07e623a689', '217d65a0-c568-41cd-9563-f61600e85ece', '2026-07-05', '200.000 IU (Merah)');

-- --------------------------------------------------------

--
-- Table structure for table `riwayat_penyakit_ibu`
--

CREATE TABLE `riwayat_penyakit_ibu` (
  `id_riwayat_penyakit` varchar(36) NOT NULL,
  `id_ibu_hamil` varchar(36) NOT NULL,
  `nama_penyakit` varchar(100) NOT NULL,
  `keterangan` text DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `riwayat_penyakit_ibu`
--

INSERT INTO `riwayat_penyakit_ibu` (`id_riwayat_penyakit`, `id_ibu_hamil`, `nama_penyakit`, `keterangan`) VALUES
('2a1f955a-d499-4a99-85c4-5a3ee9da484a', 'fe2110d0-4bbe-4aff-9326-dffd5be4bf51', 'Asma', 'Riwayat tercatat saat ANC'),
('59dcabd0-56fe-4fb9-abe9-e2074f199ec0', 'bd21bc11-be9d-41ee-98b8-72456e8f75a1', 'Hipertensi', 'Riwayat tercatat saat ANC'),
('715629ee-e893-4e3d-b354-ea6f61607459', '4d6168bd-2def-4193-9c62-b3a23a3c563e', 'Asma', 'Riwayat tercatat saat ANC'),
('fa53e34d-e6d5-401d-8b62-1d415e09a9ee', '38ab854c-9c2e-48de-aa4e-361753f8382b', 'Asma', 'Riwayat tercatat saat ANC');

--
-- Indexes for dumped tables
--

--
-- Indexes for table `balita`
--
ALTER TABLE `balita`
  ADD PRIMARY KEY (`id_balita`),
  ADD KEY `idx_balita_id_penduduk` (`id_penduduk`);

--
-- Indexes for table `detail_risiko_4t`
--
ALTER TABLE `detail_risiko_4t`
  ADD PRIMARY KEY (`id_risiko_4t`),
  ADD KEY `idx_detail_risiko_4t_id_ibu_hamil` (`id_ibu_hamil`);

--
-- Indexes for table `dewasa`
--
ALTER TABLE `dewasa`
  ADD PRIMARY KEY (`id_dewasa`),
  ADD KEY `idx_dewasa_id_penduduk` (`id_penduduk`);

--
-- Indexes for table `hasil_kpsp`
--
ALTER TABLE `hasil_kpsp`
  ADD PRIMARY KEY (`id_kpsp`),
  ADD KEY `idx_hasil_kpsp_id_balita` (`id_balita`);

--
-- Indexes for table `ibu_hamil`
--
ALTER TABLE `ibu_hamil`
  ADD PRIMARY KEY (`id_ibu_hamil`),
  ADD KEY `idx_ibu_hamil_id_penduduk` (`id_penduduk`);

--
-- Indexes for table `ibu_pascapersalinan`
--
ALTER TABLE `ibu_pascapersalinan`
  ADD PRIMARY KEY (`id_ibu_pascapersalinan`),
  ADD KEY `idx_ibu_pascapersalinan_id_penduduk` (`id_penduduk`);

--
-- Indexes for table `keluarga`
--
ALTER TABLE `keluarga`
  ADD PRIMARY KEY (`no_kk`);

--
-- Indexes for table `kunjungan`
--
ALTER TABLE `kunjungan`
  ADD PRIMARY KEY (`id_kunjungan`),
  ADD KEY `idx_kunjungan_id_penduduk` (`id_penduduk`);

--
-- Indexes for table `lansia`
--
ALTER TABLE `lansia`
  ADD PRIMARY KEY (`id_lansia`),
  ADD KEY `idx_lansia_id_penduduk` (`id_penduduk`);

--
-- Indexes for table `penduduk`
--
ALTER TABLE `penduduk`
  ADD PRIMARY KEY (`id_penduduk`),
  ADD UNIQUE KEY `uq_penduduk_nik` (`nik`),
  ADD KEY `idx_penduduk_no_kk` (`no_kk`);

--
-- Indexes for table `riwayat_kelas_bumil`
--
ALTER TABLE `riwayat_kelas_bumil`
  ADD PRIMARY KEY (`id_kelas_bumil`),
  ADD KEY `idx_kelas_bumil_id_ibu_hamil` (`id_ibu_hamil`);

--
-- Indexes for table `riwayat_kunjungan_anc`
--
ALTER TABLE `riwayat_kunjungan_anc`
  ADD PRIMARY KEY (`id_kunjungan_anc`),
  ADD KEY `idx_kunjungan_anc_id_ibu_hamil` (`id_ibu_hamil`);

--
-- Indexes for table `riwayat_kunjungan_gizi`
--
ALTER TABLE `riwayat_kunjungan_gizi`
  ADD PRIMARY KEY (`id_kunjungan_gizi`),
  ADD KEY `idx_kunjungan_gizi_id_ibu_hamil` (`id_ibu_hamil`);

--
-- Indexes for table `riwayat_pemberian_mt`
--
ALTER TABLE `riwayat_pemberian_mt`
  ADD PRIMARY KEY (`id_pemberian_mt`),
  ADD KEY `idx_pemberian_mt_id_ibu_hamil` (`id_ibu_hamil`);

--
-- Indexes for table `riwayat_pemberian_obat_cacing`
--
ALTER TABLE `riwayat_pemberian_obat_cacing`
  ADD PRIMARY KEY (`id_obat_cacing`),
  ADD KEY `idx_obat_cacing_id_balita` (`id_balita`);

--
-- Indexes for table `riwayat_pemberian_vitamin_a`
--
ALTER TABLE `riwayat_pemberian_vitamin_a`
  ADD PRIMARY KEY (`id_vitamin_a`),
  ADD KEY `idx_vit_a_id_balita` (`id_balita`);

--
-- Indexes for table `riwayat_penyakit_ibu`
--
ALTER TABLE `riwayat_penyakit_ibu`
  ADD PRIMARY KEY (`id_riwayat_penyakit`),
  ADD KEY `idx_riwayat_penyakit_id_ibu_hamil` (`id_ibu_hamil`);

--
-- Constraints for dumped tables
--

--
-- Constraints for table `balita`
--
ALTER TABLE `balita`
  ADD CONSTRAINT `fk_balita_penduduk` FOREIGN KEY (`id_penduduk`) REFERENCES `penduduk` (`id_penduduk`) ON DELETE CASCADE ON UPDATE CASCADE;

--
-- Constraints for table `detail_risiko_4t`
--
ALTER TABLE `detail_risiko_4t`
  ADD CONSTRAINT `fk_detail_risiko_4t_ibu_hamil` FOREIGN KEY (`id_ibu_hamil`) REFERENCES `ibu_hamil` (`id_ibu_hamil`) ON DELETE CASCADE ON UPDATE CASCADE;

--
-- Constraints for table `dewasa`
--
ALTER TABLE `dewasa`
  ADD CONSTRAINT `fk_dewasa_penduduk` FOREIGN KEY (`id_penduduk`) REFERENCES `penduduk` (`id_penduduk`) ON DELETE CASCADE ON UPDATE CASCADE;

--
-- Constraints for table `hasil_kpsp`
--
ALTER TABLE `hasil_kpsp`
  ADD CONSTRAINT `fk_hasil_kpsp_balita` FOREIGN KEY (`id_balita`) REFERENCES `balita` (`id_balita`) ON DELETE CASCADE ON UPDATE CASCADE;

--
-- Constraints for table `ibu_hamil`
--
ALTER TABLE `ibu_hamil`
  ADD CONSTRAINT `fk_ibu_hamil_penduduk` FOREIGN KEY (`id_penduduk`) REFERENCES `penduduk` (`id_penduduk`) ON DELETE CASCADE ON UPDATE CASCADE;

--
-- Constraints for table `ibu_pascapersalinan`
--
ALTER TABLE `ibu_pascapersalinan`
  ADD CONSTRAINT `fk_ibu_pascapersalinan_penduduk` FOREIGN KEY (`id_penduduk`) REFERENCES `penduduk` (`id_penduduk`) ON DELETE CASCADE ON UPDATE CASCADE;

--
-- Constraints for table `kunjungan`
--
ALTER TABLE `kunjungan`
  ADD CONSTRAINT `fk_kunjungan_penduduk` FOREIGN KEY (`id_penduduk`) REFERENCES `penduduk` (`id_penduduk`) ON DELETE CASCADE ON UPDATE CASCADE;

--
-- Constraints for table `lansia`
--
ALTER TABLE `lansia`
  ADD CONSTRAINT `fk_lansia_penduduk` FOREIGN KEY (`id_penduduk`) REFERENCES `penduduk` (`id_penduduk`) ON DELETE CASCADE ON UPDATE CASCADE;

--
-- Constraints for table `penduduk`
--
ALTER TABLE `penduduk`
  ADD CONSTRAINT `fk_penduduk_keluarga` FOREIGN KEY (`no_kk`) REFERENCES `keluarga` (`no_kk`) ON UPDATE CASCADE;

--
-- Constraints for table `riwayat_kelas_bumil`
--
ALTER TABLE `riwayat_kelas_bumil`
  ADD CONSTRAINT `fk_kelas_bumil_ibu_hamil` FOREIGN KEY (`id_ibu_hamil`) REFERENCES `ibu_hamil` (`id_ibu_hamil`) ON DELETE CASCADE ON UPDATE CASCADE;

--
-- Constraints for table `riwayat_kunjungan_anc`
--
ALTER TABLE `riwayat_kunjungan_anc`
  ADD CONSTRAINT `fk_kunjungan_anc_ibu_hamil` FOREIGN KEY (`id_ibu_hamil`) REFERENCES `ibu_hamil` (`id_ibu_hamil`) ON DELETE CASCADE ON UPDATE CASCADE;

--
-- Constraints for table `riwayat_kunjungan_gizi`
--
ALTER TABLE `riwayat_kunjungan_gizi`
  ADD CONSTRAINT `fk_kunjungan_gizi_ibu_hamil` FOREIGN KEY (`id_ibu_hamil`) REFERENCES `ibu_hamil` (`id_ibu_hamil`) ON DELETE CASCADE ON UPDATE CASCADE;

--
-- Constraints for table `riwayat_pemberian_mt`
--
ALTER TABLE `riwayat_pemberian_mt`
  ADD CONSTRAINT `fk_pemberian_mt_ibu_hamil` FOREIGN KEY (`id_ibu_hamil`) REFERENCES `ibu_hamil` (`id_ibu_hamil`) ON DELETE CASCADE ON UPDATE CASCADE;

--
-- Constraints for table `riwayat_pemberian_obat_cacing`
--
ALTER TABLE `riwayat_pemberian_obat_cacing`
  ADD CONSTRAINT `fk_obat_cacing_balita` FOREIGN KEY (`id_balita`) REFERENCES `balita` (`id_balita`) ON DELETE CASCADE ON UPDATE CASCADE;

--
-- Constraints for table `riwayat_pemberian_vitamin_a`
--
ALTER TABLE `riwayat_pemberian_vitamin_a`
  ADD CONSTRAINT `fk_vit_a_balita` FOREIGN KEY (`id_balita`) REFERENCES `balita` (`id_balita`) ON DELETE CASCADE ON UPDATE CASCADE;

--
-- Constraints for table `riwayat_penyakit_ibu`
--
ALTER TABLE `riwayat_penyakit_ibu`
  ADD CONSTRAINT `fk_riwayat_penyakit_ibu_hamil` FOREIGN KEY (`id_ibu_hamil`) REFERENCES `ibu_hamil` (`id_ibu_hamil`) ON DELETE CASCADE ON UPDATE CASCADE;
COMMIT;

/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
