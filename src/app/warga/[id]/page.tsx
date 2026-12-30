import Link from "next/link";
import { notFound } from "next/navigation";
import FormWarga from "@/components/FormWarga";
import TombolHapusKunjungan from "@/components/TombolHapusKunjungan";
import { ambilWarga } from "@/server/warga";
import { rows } from "@/server/db";
import { cap } from "@/lib/tahap";
import { tgl } from "@/lib/tanggal";

export const dynamic = "force-dynamic";
type Riw = { id_kunjungan: string; tanggal: string; hadir: string; berat: number | null; panjang: number | null; sis: number | null; dia: number | null; ntob: string | null };

function GrafikKms({ riwayat }: { riwayat: Riw[] }) {
  const titik = [...riwayat].filter((r) => r.berat != null).reverse();
  if (titik.length === 0) return null;

  const lebar = 640;
  const tinggi = 220;
  const padX = 48;
  const padTop = 28;
  const padBot = 58;
  const beratList = titik.map((t) => Number(t.berat));
  const minB = Math.floor(Math.min(...beratList) - 0.5);
  const maxB = Math.ceil(Math.max(...beratList) + 0.5);
  const rentangB = Math.max(maxB - minB, 1);

  const posX = (i: number) => (titik.length === 1 ? lebar / 2 : padX + (i * (lebar - padX * 2)) / (titik.length - 1));
  const posY = (b: number) => padTop + ((maxB - b) * (tinggi - padTop - padBot)) / rentangB;
  const pathD = titik.map((t, i) => `${i === 0 ? "M" : "L"} ${posX(i).toFixed(1)} ${posY(Number(t.berat)).toFixed(1)}`).join(" ");

  const terakhir = titik[titik.length - 1];
  const sebelumnya = titik.length >= 2 ? titik[titik.length - 2] : null;
  let ringkasan = `Penimbangan pertama tercatat ${Number(terakhir.berat).toFixed(1).replace(".", ",")} kg${terakhir.ntob ? ` (Status: ${terakhir.ntob})` : ""}.`;
  if (sebelumnya) {
    const selisih = Number(terakhir.berat) - Number(sebelumnya.berat);
    const angka = Math.abs(selisih).toFixed(1).replace(".", ",");
    const arah = selisih > 0 ? `naik +${angka} kg` : selisih < 0 ? `turun -${angka} kg` : "tetap (0,0 kg)";
    ringkasan = `Berat badan ${arah} dari kunjungan sebelumnya${terakhir.ntob ? ` (Status: ${terakhir.ntob})` : ""}.`;
  }

  return (
    <div className="card">
      <b className="judul">Grafik tren berat badan (gaya KMS)</b>
      <div className="status">{ringkasan}</div>
      <div style={{ overflowX: "auto" }}>
        <svg viewBox={`0 0 ${lebar} ${tinggi}`} style={{ width: "100%", maxWidth: lebar, height: "auto", display: "block" }} role="img" aria-label="Grafik tren berat badan balita">
          {[minB, minB + rentangB / 2, maxB].map((val) => {
            const y = posY(val);
            return (
              <g key={val}>
                <line x1={padX} y1={y} x2={lebar - padX} y2={y} stroke="#d3e3ea" strokeDasharray="4 4" />
                <text x={padX - 8} y={y + 5} textAnchor="end" fontSize="13" fill="#3d5864">{val.toFixed(1).replace(".", ",")}</text>
              </g>
            );
          })}
          {titik.length > 1 && <path d={pathD} fill="none" stroke="#0a6c74" strokeWidth="3.5" strokeLinejoin="round" strokeLinecap="round" />}
          {titik.map((t, i) => {
            const x = posX(i);
            const y = posY(Number(t.berat));
            const warnaBadge = t.ntob === "N" ? "#0a6c74" : t.ntob === "T" ? "#b26a00" : "#5b7783";
            return (
              <g key={t.id_kunjungan}>
                <circle cx={x} cy={y} r="7" fill="#0a6c74" stroke="#fff" strokeWidth="2.5" />
                <text x={x} y={y - 12} textAnchor="middle" fontSize="12" fontWeight="700" fill="#10303b">{Number(t.berat).toFixed(1).replace(".", ",")}</text>
                <text x={x} y={tinggi - 30} textAnchor="middle" fontSize="11" fill="#3d5864">{tgl(t.tanggal).slice(0, 6)}</text>
                {t.ntob && (
                  <>
                    <rect x={x - 11} y={tinggi - 22} width="22" height="18" rx="6" fill={warnaBadge} />
                    <text x={x} y={tinggi - 9} textAnchor="middle" fontSize="11" fontWeight="700" fill="#fff">{t.ntob}</text>
                  </>
                )}
              </g>
            );
          })}
        </svg>
      </div>
      <small style={{ color: "var(--mute)" }}>N = naik, T = tidak naik, O = bulan lalu tidak ditimbang, B = baru. Grafik ini bukan diagnosis klinis.</small>
    </div>
  );
}

export default async function Detail({ params }: { params: Promise<{ id: string }> }) {
  const id = (await params).id;
  const w = await ambilWarga(id);
  if (!w) notFound();
  const riwayat = await rows<Riw>(
    `SELECT kj.id_kunjungan AS id_kunjungan, kj.tanggal_kunjungan AS tanggal, kj.status_kehadiran AS hadir,
      COALESCE(b.berat_badan_kg, d.berat_badan, l.berat_badan) AS berat,
      COALESCE(b.panjang_tinggi_badan_cm, d.tinggi_badan, l.tinggi_badan) AS panjang,
      COALESCE(d.tensi_sistolik, l.tensi_sistolik) AS sis, COALESCE(d.tensi_diastolik, l.tensi_diastolik) AS dia,
      b.status_pertumbuhan_ntob AS ntob
     FROM kunjungan kj LEFT JOIN balita b ON b.id_kunjungan = kj.id_kunjungan
     LEFT JOIN dewasa d ON d.id_kunjungan = kj.id_kunjungan LEFT JOIN lansia l ON l.id_kunjungan = kj.id_kunjungan
     WHERE kj.id_penduduk = ? ORDER BY kj.tanggal_kunjungan DESC LIMIT 30`, [id]);
  const awal = Object.fromEntries(Object.entries(w).map(([k, x]) => [k, x == null ? "" : String(x)]));
  const teksTekanan = (r: Riw) => {
    if (r.sis != null && r.dia != null) return `${r.sis}/${r.dia}`;
    if (w.tahap === "balita") return "Balita tidak diukur tekanan darah";
    if (w.tahap === "ibu nifas") return "Ibu nifas tidak diukur tekanan darah";
    return "-";
  };
  return (
    <>
      <Link href="/" className="back">← Kembali</Link>
      <header><h1>Detail warga</h1><div className="sub">{w.nama_lengkap}, {cap(w.tahap)}, RT {w.nomor_rt} / RW {w.nomor_rw}</div></header>
      <FormWarga id={id} awal={awal} />
      {w.tahap === "balita" && <GrafikKms riwayat={riwayat} />}
      <div className="card">
        <b className="judul">Riwayat kunjungan</b>
        <div style={{ overflowX: "auto" }}>
          <table>
            <thead><tr><th>Tanggal</th><th>Kehadiran</th><th>Berat (kg)</th><th>Panjang/Tinggi (cm)</th><th>Tekanan darah</th><th>N-T-O-B</th><th>Aksi</th></tr></thead>
            <tbody>
              {riwayat.map((r) => (
                <tr key={r.id_kunjungan}>
                  <td>{tgl(r.tanggal)}</td>
                  <td>{r.hadir}</td>
                  <td>{r.berat ?? "-"}</td>
                  <td>{r.panjang ?? "-"}</td>
                  <td>{teksTekanan(r)}</td>
                  <td>{r.ntob ?? "-"}</td>
                  <td><TombolHapusKunjungan idKunjungan={r.id_kunjungan} tanggal={tgl(r.tanggal)} /></td>
                </tr>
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
