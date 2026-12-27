import Link from "next/link";
import { notFound } from "next/navigation";
import FormWarga from "@/components/FormWarga";
import { ambilWarga } from "@/server/warga";
import { rows } from "@/server/db";
import { cap } from "@/lib/tahap";
import { tgl } from "@/lib/tanggal";

export const dynamic = "force-dynamic";
type Riw = { tanggal: string; hadir: string; berat: number | null; panjang: number | null; sis: number | null; dia: number | null; ntob: string | null };

export default async function Detail({ params }: { params: Promise<{ id: string }> }) {
  const id = (await params).id;
  const w = await ambilWarga(id);
  if (!w) notFound();
  const riwayat = await rows<Riw>(
    `SELECT kj.tanggal_kunjungan AS tanggal, kj.status_kehadiran AS hadir,
      COALESCE(b.berat_badan_kg, d.berat_badan, l.berat_badan) AS berat,
      COALESCE(b.panjang_tinggi_badan_cm, d.tinggi_badan, l.tinggi_badan) AS panjang,
      COALESCE(d.tensi_sistolik, l.tensi_sistolik) AS sis, COALESCE(d.tensi_diastolik, l.tensi_diastolik) AS dia,
      b.status_pertumbuhan_ntob AS ntob
     FROM kunjungan kj LEFT JOIN balita b ON b.id_kunjungan = kj.id_kunjungan
     LEFT JOIN dewasa d ON d.id_kunjungan = kj.id_kunjungan LEFT JOIN lansia l ON l.id_kunjungan = kj.id_kunjungan
     WHERE kj.id_penduduk = ? ORDER BY kj.tanggal_kunjungan DESC LIMIT 30`, [id]);
  const awal = Object.fromEntries(Object.entries(w).map(([k, x]) => [k, x == null ? "" : String(x)]));
  return (
    <>
      <Link href="/" className="back">← Kembali</Link>
      <header><h1>Detail warga</h1><div className="sub">{w.nama_lengkap}, {cap(w.tahap)}, RT {w.nomor_rt} / RW {w.nomor_rw}</div></header>
      <FormWarga id={id} awal={awal} />
      <div className="card">
        <b className="judul">Riwayat kunjungan</b>
        <div style={{ overflowX: "auto" }}>
          <table>
            <thead><tr><th>Tanggal</th><th>Kehadiran</th><th>Berat (kg)</th><th>Panjang/Tinggi (cm)</th><th>Tekanan darah</th><th>N-T-O-B</th></tr></thead>
            <tbody>
              {riwayat.map((r, i) => (
                <tr key={i}><td>{tgl(r.tanggal)}</td><td>{r.hadir}</td><td>{r.berat ?? "-"}</td><td>{r.panjang ?? "-"}</td><td>{r.sis != null ? `${r.sis}/${r.dia}` : "-"}</td><td>{r.ntob ?? "-"}</td></tr>
              ))}
            </tbody>
          </table>
        </div>
        {riwayat.length === 0 && <p>Belum ada kunjungan.</p>}
        <div><Link className="btn" href={`/catat/${id}`}>Catat kunjungan baru</Link></div>
      </div>
    </>
  );
}
