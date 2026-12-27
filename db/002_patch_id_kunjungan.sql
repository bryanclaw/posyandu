-- Patch: link each measurement row to the visit it was taken in.
-- Needed to compute D, N-T-O-B and "last month's weight" from history.
-- Run once, after importing 001_posyandu_ilp_new.sql.
ALTER TABLE `balita`
  ADD COLUMN `id_kunjungan` varchar(36) DEFAULT NULL AFTER `id_penduduk`,
  ADD KEY `idx_balita_id_kunjungan` (`id_kunjungan`),
  ADD CONSTRAINT `fk_balita_kunjungan` FOREIGN KEY (`id_kunjungan`) REFERENCES `kunjungan` (`id_kunjungan`) ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE `dewasa`
  ADD COLUMN `id_kunjungan` varchar(36) DEFAULT NULL AFTER `id_penduduk`,
  ADD KEY `idx_dewasa_id_kunjungan` (`id_kunjungan`),
  ADD CONSTRAINT `fk_dewasa_kunjungan` FOREIGN KEY (`id_kunjungan`) REFERENCES `kunjungan` (`id_kunjungan`) ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE `lansia`
  ADD COLUMN `id_kunjungan` varchar(36) DEFAULT NULL AFTER `id_penduduk`,
  ADD KEY `idx_lansia_id_kunjungan` (`id_kunjungan`),
  ADD CONSTRAINT `fk_lansia_kunjungan` FOREIGN KEY (`id_kunjungan`) REFERENCES `kunjungan` (`id_kunjungan`) ON DELETE SET NULL ON UPDATE CASCADE;

-- Sample data only: attach existing rows to the resident's latest visit so the
-- demo recap is not empty. Skip this block for real data.
UPDATE `balita` b JOIN `kunjungan` k ON k.id_penduduk = b.id_penduduk
  AND k.tanggal_kunjungan = (SELECT MAX(tanggal_kunjungan) FROM `kunjungan` WHERE id_penduduk = b.id_penduduk)
  SET b.id_kunjungan = k.id_kunjungan WHERE b.id_kunjungan IS NULL;
UPDATE `dewasa` b JOIN `kunjungan` k ON k.id_penduduk = b.id_penduduk
  AND k.tanggal_kunjungan = (SELECT MAX(tanggal_kunjungan) FROM `kunjungan` WHERE id_penduduk = b.id_penduduk)
  SET b.id_kunjungan = k.id_kunjungan WHERE b.id_kunjungan IS NULL;
UPDATE `lansia` b JOIN `kunjungan` k ON k.id_penduduk = b.id_penduduk
  AND k.tanggal_kunjungan = (SELECT MAX(tanggal_kunjungan) FROM `kunjungan` WHERE id_penduduk = b.id_penduduk)
  SET b.id_kunjungan = k.id_kunjungan WHERE b.id_kunjungan IS NULL;
