import Link from "next/link";
import { daftarWarga, opsiRtRw } from "@/server/warga";
import { TAHAP, cap } from "@/lib/tahap";
import { tgl } from "@/lib/tanggal";

export const dynamic = "force-dynamic";

export default async function Warga({ searchParams }: { searchParams: Promise<{ rtrw?: string; q?: string; tahap?: string }> }) {
  const { rtrw = "", q = "", tahap = "" } = await searchParams;
  const [warga, wilayah] = await Promise.all([daftarWarga({ rtrw, q, tahap }), opsiRtRw()]);
  const link = (t: string) => {
    const u = new URLSearchParams();
    if (rtrw) u.set("rtrw", rtrw);
    if (q) u.set("q", q);
    if (t) u.set("tahap", t);
    const s = u.toString();
    return s ? `/?${s}` : "/";
  };
  return (
    <>
      <header><h1>Siapa yang datang?</h1><div className="sub">Pilih RT/RW dan kategori, lalu ketuk Catat</div></header>
      <form className="card" method="get">
        <input type="hidden" name="tahap" value={tahap} />
        <div className="grid">
          <label>RT / RW
            <select name="rtrw" defaultValue={rtrw}>
              <option value="">Semua</option>
              {wilayah.map((w) => <option key={w} value={w}>RT {w.split("/")[0]} / RW {w.split("/")[1]}</option>)}
            </select>
          </label>
          <label>Cari nama<input type="text" name="q" defaultValue={q} /></label>
        </div>
        <button className="btn" type="submit">Cari</button>
      </form>
      <div className="chips">
        {["", ...TAHAP].map((t) => <Link key={t} href={link(t)} className={tahap === t ? "on" : ""}>{t ? cap(t) : "Semua"}</Link>)}
      </div>
      {warga.map((p) => (
        <div className="row" key={p.id_penduduk}>
          <div className="info">
            <b>{p.nama_lengkap}</b>
            <small>{cap(p.tahap)}, RT {p.nomor_rt} / RW {p.nomor_rw}, kunjungan terakhir {tgl(p.terakhir)}</small>
          </div>
          <Link className="btn alt" href={`/warga/${p.id_penduduk}`}>Detail / Edit</Link>
          <Link className="btn" href={`/catat/${p.id_penduduk}`}>Catat</Link>
        </div>
      ))}
      {warga.length === 0 && <p>Tidak ada warga yang cocok.</p>}
      <div><Link className="btn alt" href="/warga/baru">+ Daftar warga baru</Link></div>
    </>
  );
}
