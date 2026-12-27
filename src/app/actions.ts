"use server";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/db";
import { statusNtob } from "@/lib/rules";

const angka = (v: FormDataEntryValue | null) => {
  const n = parseFloat(String(v ?? "").replace(",", "."));
  return Number.isFinite(n) ? n : null;
};
const teks = (v: FormDataEntryValue | null) => String(v ?? "").trim() || null;

export async function simpanKunjungan(fd: FormData) {
  const id = Number(fd.get("id_penduduk"));
  const tahap = teks(fd.get("tahap")) ?? "";
  const berat = angka(fd.get("berat_kg"));
  if (!id) throw new Error("Warga tidak ditemukan.");
  if (tahap === "balita" && berat == null) throw new Error("Berat badan wajib diisi.");

  const tensi = String(fd.get("tekanan_darah") ?? "").match(/(\d+)\s*[/-]\s*(\d+)/);
  const tanggal = new Date();
  // Compare with the latest weighing before this month, so visits saved earlier
  // in the same month do not count as "last month".
  const awalBulan = new Date(tanggal.getFullYear(), tanggal.getMonth(), 1);
  const prev = tahap === "balita"
    ? await prisma.kunjungan.findFirst({ where: { id_penduduk: id, tanggal: { lt: awalBulan }, berat_kg: { not: null } }, orderBy: { tanggal: "desc" } })
    : null;

  await prisma.kunjungan.create({
    data: {
      id_penduduk: id, tanggal, berat_kg: berat,
      panjang_cm: angka(fd.get("panjang_cm")),
      lingkar_kepala_cm: angka(fd.get("lingkar_kepala_cm")),
      lila_cm: angka(fd.get("lila_cm")),
      lingkar_perut_cm: angka(fd.get("lingkar_perut_cm")),
      gula_darah: angka(fd.get("gula_darah")),
      sistol: tensi ? Number(tensi[1]) : null,
      diastol: tensi ? Number(tensi[2]) : null,
      status_ntob: tahap === "balita" && berat != null ? statusNtob(tanggal, berat, prev) : null,
    },
  });

  if (tahap === "balita") {
    const data = { imunisasi_dasar: teks(fd.get("imunisasi_dasar")), asi_eksklusif: teks(fd.get("asi_eksklusif")) };
    const b = await prisma.balita.findFirst({ where: { id_penduduk: id } });
    const balita = b
      ? await prisma.balita.update({ where: { id_balita: b.id_balita }, data })
      : await prisma.balita.create({ data: { id_penduduk: id, ...data } });
    const kpsp = teks(fd.get("kpsp_hasil"));
    if (kpsp) await prisma.hasil_kpsp.create({ data: { id_balita: balita.id_balita, tanggal, hasil: kpsp } });
    if (fd.get("vitamin_a")) await prisma.riwayat_pemberian_vitamin_a.create({ data: { id_balita: balita.id_balita, tanggal } });
    if (fd.get("obat_cacing")) await prisma.riwayat_pemberian_obat_cacing.create({ data: { id_balita: balita.id_balita, tanggal } });
  } else if (tahap === "ibu hamil") {
    const h = (await prisma.ibu_hamil.findFirst({ where: { id_penduduk: id } })) ?? (await prisma.ibu_hamil.create({ data: { id_penduduk: id } }));
    const usia = angka(fd.get("usia_kehamilan_minggu"));
    if (usia != null) await prisma.ibu_hamil.update({ where: { id_ibu_hamil: h.id_ibu_hamil }, data: { usia_kehamilan_minggu: Math.round(usia) } });
    const keg = fd.getAll("kegiatan").map(String);
    const t = { id_ibu_hamil: h.id_ibu_hamil, tanggal };
    if (keg.includes("anc")) await prisma.riwayat_kunjungan_anc.create({ data: t });
    if (keg.includes("kelas")) await prisma.riwayat_kelas_bumil.create({ data: t });
    if (keg.includes("mt")) await prisma.riwayat_pemberian_mt.create({ data: t });
    if (keg.includes("gizi")) await prisma.riwayat_kunjungan_gizi.create({ data: t });
  } else if (tahap === "ibu nifas") {
    const tp = teks(fd.get("tanggal_persalinan"));
    const data = { tanggal_persalinan: tp ? new Date(tp) : null, menyusui: teks(fd.get("menyusui")) };
    const n = await prisma.ibu_pascapersalinan.findFirst({ where: { id_penduduk: id } });
    if (n) await prisma.ibu_pascapersalinan.update({ where: { id_ibu_pascapersalinan: n.id_ibu_pascapersalinan }, data });
    else await prisma.ibu_pascapersalinan.create({ data: { id_penduduk: id, ...data } });
  } else if (tahap === "dewasa") {
    if (!(await prisma.dewasa.findFirst({ where: { id_penduduk: id } }))) await prisma.dewasa.create({ data: { id_penduduk: id } });
  } else if (tahap === "lansia") {
    if (!(await prisma.lansia.findFirst({ where: { id_penduduk: id } }))) await prisma.lansia.create({ data: { id_penduduk: id } });
  }

  redirect("/");
}
