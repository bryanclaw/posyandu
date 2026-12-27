import Link from "next/link";
import { notFound } from "next/navigation";
import FormCatat from "@/components/FormCatat";
import { ambilWarga } from "@/server/warga";
import { riwayatTimbang } from "@/server/kunjungan";
import { cap } from "@/lib/tahap";

export const dynamic = "force-dynamic";

export default async function Catat({ params }: { params: Promise<{ id: string }> }) {
  const id = (await params).id;
  const w = await ambilWarga(id);
  if (!w) notFound();
  const riwayat = await riwayatTimbang(id);
  return (
    <>
      <Link href="/" className="back">← Kembali</Link>
      <header><h1>Catat kunjungan</h1><div className="sub">{w.nama_lengkap}, {cap(w.tahap)}, RT {w.nomor_rt} / RW {w.nomor_rw}</div></header>
      <FormCatat warga={{ id, jk: w.jenis_kelamin, tahap: w.tahap }} riwayat={riwayat} />
    </>
  );
}
