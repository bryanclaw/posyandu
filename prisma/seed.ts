// Synthetic data only. Re-running clears these four tables first.
import { PrismaClient } from "@prisma/client";
const prisma = new PrismaClient();

async function main() {
  await prisma.kunjungan.deleteMany();
  await prisma.balita.deleteMany();
  await prisma.penduduk.deleteMany();
  await prisma.keluarga.deleteMany();

  await prisma.keluarga.create({ data: { no_kk: "KK-0001", nama_kepala_keluarga: "Contoh Kepala Keluarga", alamat: "Jl. Contoh" } });
  const now = new Date();
  const bulan = (n: number) => new Date(now.getFullYear(), now.getMonth() - n, 15);
  const base = { no_kk: "KK-0001", rt: "03", rw: "05" };

  const anakA = await prisma.penduduk.create({
    data: { ...base, nama: "Anak A", tanggal_lahir: new Date(2026, 0, 15), jenis_kelamin: "P", hubungan_keluarga: "Anak", tahap: "balita" },
  });
  await prisma.balita.create({ data: { id_penduduk: anakA.id_penduduk, punya_kia: true } });
  await prisma.kunjungan.createMany({
    data: [
      { id_penduduk: anakA.id_penduduk, tanggal: bulan(2), berat_kg: 8.6, panjang_cm: 70, lingkar_kepala_cm: 43, lila_cm: 14, status_ntob: "B" },
      { id_penduduk: anakA.id_penduduk, tanggal: bulan(1), berat_kg: 9.0, panjang_cm: 72, lingkar_kepala_cm: 44, lila_cm: 14, status_ntob: "N" },
    ],
  });
  await prisma.penduduk.create({
    data: { ...base, nama: "Anak F", tanggal_lahir: new Date(2025, 8, 3), jenis_kelamin: "L", hubungan_keluarga: "Anak", tahap: "balita" },
  });
  const anakG = await prisma.penduduk.create({
    data: { ...base, nama: "Anak G", tanggal_lahir: new Date(2025, 5, 10), jenis_kelamin: "L", hubungan_keluarga: "Anak", tahap: "balita" },
  });
  await prisma.balita.create({ data: { id_penduduk: anakG.id_penduduk, punya_kia: true } });
  await prisma.kunjungan.createMany({
    data: [
      { id_penduduk: anakG.id_penduduk, tanggal: bulan(3), berat_kg: 8.0, panjang_cm: 70, status_ntob: "B" },
      { id_penduduk: anakG.id_penduduk, tanggal: bulan(2), berat_kg: 8.0, panjang_cm: 71, status_ntob: "T" },
      { id_penduduk: anakG.id_penduduk, tanggal: bulan(1), berat_kg: 7.9, panjang_cm: 72, status_ntob: "T" },
    ],
  });
  await prisma.penduduk.create({
    data: { ...base, nama: "Ibu B", tanggal_lahir: new Date(1996, 4, 20), jenis_kelamin: "P", hubungan_keluarga: "Istri", tahap: "ibu hamil" },
  });
}

main().finally(() => prisma.$disconnect());
