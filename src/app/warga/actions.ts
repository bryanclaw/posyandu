"use server";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/db";

const s = (fd: FormData, k: string) => String(fd.get(k) ?? "").trim();

function dataWarga(fd: FormData) {
  const tanggal_lahir = new Date(s(fd, "tanggal_lahir"));
  if (!s(fd, "nama") || Number.isNaN(tanggal_lahir.getTime())) throw new Error("Nama dan tanggal lahir wajib diisi.");
  return {
    nama: s(fd, "nama"), nik: s(fd, "nik") || null, tanggal_lahir,
    jenis_kelamin: s(fd, "jenis_kelamin"), hubungan_keluarga: s(fd, "hubungan_keluarga"),
    rt: s(fd, "rt"), rw: s(fd, "rw"), tahap: s(fd, "tahap"),
  };
}

async function simpanKeluarga(fd: FormData) {
  const no_kk = s(fd, "no_kk");
  const k = { nama_kepala_keluarga: s(fd, "nama_kepala_keluarga"), alamat: s(fd, "alamat") || null };
  await prisma.keluarga.upsert({ where: { no_kk }, update: k, create: { no_kk, ...k } });
  return no_kk;
}

export async function tambahWarga(fd: FormData) {
  const data = dataWarga(fd);
  const no_kk = await simpanKeluarga(fd);
  const p = await prisma.penduduk.create({ data: { no_kk, ...data } });
  if (p.tahap === "balita") await prisma.balita.create({ data: { id_penduduk: p.id_penduduk } });
  redirect("/");
}

export async function ubahWarga(id: number, fd: FormData) {
  const data = dataWarga(fd);
  await simpanKeluarga(fd);
  await prisma.penduduk.update({ where: { id_penduduk: id }, data });
  redirect(`/warga/${id}`);
}
