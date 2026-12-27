// Recomputes N/T/O/B for all saved toddler visits with the current rule.
// Run once after updating: npm run db:ntob
import { PrismaClient } from "@prisma/client";
import { statusNtob } from "../src/lib/rules";
const prisma = new PrismaClient();

async function main() {
  const semua = await prisma.kunjungan.findMany({
    where: { berat_kg: { not: null }, penduduk: { tahap: "balita" } },
    orderBy: { tanggal: "asc" },
  });
  let diubah = 0;
  for (const k of semua) {
    const awalBulan = new Date(k.tanggal.getFullYear(), k.tanggal.getMonth(), 1);
    const prev = semua.filter((x) => x.id_penduduk === k.id_penduduk && x.tanggal < awalBulan).pop() ?? null;
    const baru = statusNtob(k.tanggal, k.berat_kg!, prev && { tanggal: prev.tanggal, berat_kg: prev.berat_kg });
    if (baru !== k.status_ntob) {
      await prisma.kunjungan.update({ where: { id_kunjungan: k.id_kunjungan }, data: { status_ntob: baru } });
      diubah++;
    }
  }
  console.log(`${diubah} dari ${semua.length} kunjungan diperbarui.`);
}
main().finally(() => prisma.$disconnect());
