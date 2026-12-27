import Link from "next/link";
import { notFound } from "next/navigation";
import FormRujukan from "@/components/FormRujukan";
import { ambilWarga } from "@/server/warga";
import { dataRujukan, daftarRujukan } from "@/server/rekap";
import { tgl } from "@/lib/tanggal";

export const dynamic = "force-dynamic";
const Baca = ({ l, v }: { l: string; v: string | number | null | undefined }) => <label>{l}<input type="text" defaultValue={v ?? ""} readOnly /></label>;

export default async function Surat({ params }: { params: Promise<{ id: string }> }) {
  const id = (await params).id;
  const w = await ambilWarga(id);
  if (!w) notFound();
  const { terakhir, ukur } = await dataRujukan(id);
  const alasan = (await daftarRujukan("")).find((x) => x.id === id)?.alasan ?? "";
  return (
    <>
      <Link href="/rekap" className="back noprint">← Kembali</Link>
      <header><h1>Surat rujukan</h1><div className="sub">Terisi otomatis dari database</div></header>
      <div className="card">
        <div className="grid">
          <Baca l="Nama" v={w.nama_lengkap} /><Baca l="Nomor KK" v={w.no_kk} /><Baca l="Tanggal lahir" v={tgl(w.tanggal_lahir)} />
          <Baca l="Jenis kelamin" v={w.jenis_kelamin} /><Baca l="RT / RW" v={`${w.nomor_rt} / ${w.nomor_rw}`} /><Baca l="Alamat" v={w.alamat_lengkap} />
          <Baca l="Kunjungan terakhir" v={terakhir ? tgl(terakhir.tanggal) : "belum ada"} /><Baca l="Berat badan (kg)" v={ukur?.berat} /><Baca l="Panjang badan (cm)" v={ukur?.panjang} />
        </div>
      </div>
      <FormRujukan id={id} alasan={alasan} tujuan="" />
    </>
  );
}
