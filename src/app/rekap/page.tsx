import Link from "next/link";
import { hitungRekap, daftarRujukan } from "@/server/rekap";
import { opsiRtRw } from "@/server/warga";
import { bulanIni } from "@/lib/tanggal";

export const dynamic = "force-dynamic";
const Stat = ({ v, l }: { v: number; l: string }) => <div className="stat"><div className="big">{v}</div>{l}</div>;

export default async function Rekap({ searchParams }: { searchParams: Promise<{ bulan?: string; rtrw?: string }> }) {
  const sp = await searchParams;
  const bulan = sp.bulan || bulanIni(), rtrw = sp.rtrw ?? "";
  const [r, wilayah, rujukan] = await Promise.all([hitungRekap(bulan, rtrw), opsiRtRw(), daftarRujukan(rtrw)]);
  return (
    <>
      <header><h1>Rekap</h1><div className="sub">Dihitung otomatis dari catatan kunjungan</div></header>
      <form className="card" method="get">
        <div className="grid">
          <label>Periode<input type="month" name="bulan" defaultValue={bulan} /></label>
          <label>RT / RW
            <select name="rtrw" defaultValue={rtrw}>
              <option value="">Semua</option>
              {wilayah.map((w) => <option key={w} value={w}>RT {w.split("/")[0]} / RW {w.split("/")[1]}</option>)}
            </select>
          </label>
        </div>
        <button className="btn" type="submit">Tampilkan</button>
      </form>
      <div className="grid">
        <Stat v={r.S} l="S: semua balita" /><Stat v={r.K} l="K: punya nomor peserta (perkiraan)" /><Stat v={r.D} l="D: ditimbang" /><Stat v={r.N} l="N: berat naik" />
      </div>
      <div className="card"><b className="judul">N-T-O-B</b>
        <div className="grid"><Stat v={r.N} l="N: naik" /><Stat v={r.T} l="T: tidak naik" /><Stat v={r.O} l="O: bulan lalu tidak datang" /><Stat v={r.B} l="B: baru" /></div></div>
      <div className="card"><b className="judul">Menurut jenis kelamin (L/P)</b>
        <div>Ditimbang (D): <b>{r.L.D}</b> L, <b>{r.P.D}</b> P</div><div>Berat naik (N): <b>{r.L.N}</b> L, <b>{r.P.N}</b> P</div></div>
      <div><a className="btn" href={`/api/rekap/export?bulan=${bulan}&rtrw=${encodeURIComponent(rtrw)}`}>Ekspor Laporan</a></div>
      <div className="card">
        <b className="judul">Warga perlu rujukan</b>
        <small>Daftar ini hanya penanda dari data. Keputusan rujukan tetap di tenaga kesehatan.</small>
        {rujukan.length === 0 && <p>Tidak ada penanda.</p>}
        {rujukan.map((x) => (
          <div className="row" key={x.id}><div className="info"><b>{x.nama}</b><small>{x.alasan}</small></div><Link className="btn" href={`/rujukan/${x.id}`}>Buat Surat Rujukan</Link></div>
        ))}
      </div>
    </>
  );
}
