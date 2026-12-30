import Link from "next/link";
import FilterWarga from "@/components/FilterWarga";
import DaftarWarga from "@/components/DaftarWarga";
import { daftarWarga, opsiRtRw, hitungTotalWarga } from "@/server/warga";
import { TAHAP, cap } from "@/lib/tahap";

export const dynamic = "force-dynamic";

export default async function Warga({ searchParams }: { searchParams: Promise<{ rtrw?: string; q?: string; tahap?: string; urut?: string; hal?: string }> }) {
  const { rtrw = "", q = "", tahap = "", urut = "nama_asc", hal = "1" } = await searchParams;
  const [semuaCocok, wilayah, totalSemua] = await Promise.all([daftarWarga({ rtrw, q, tahap, urut }), opsiRtRw(), hitungTotalWarga()]);
  const adaFilter = Boolean(rtrw || q || tahap);
  const jumlahCocok = semuaCocok.length;
  const halRaw = Number.parseInt(hal, 10);
  const halAktif = Number.isFinite(halRaw) && halRaw > 0 ? halRaw : 1;

  const buatLink = (t: string) => {
    const u = new URLSearchParams();
    if (rtrw) u.set("rtrw", rtrw);
    if (q) u.set("q", q);
    if (t) u.set("tahap", t);
    if (urut && urut !== "nama_asc") u.set("urut", urut);
    const s = u.toString();
    return s ? `/?${s}` : "/";
  };

  return (
    <>
      <header>
        <h1>Siapa yang datang?</h1>
        <div className="sub">Pilih RT/RW, cari nama, atau urutkan daftar warga, lalu ketuk Catat untuk mulai menimbang.</div>
      </header>
      <FilterWarga wilayahDb={wilayah} rtrwAwal={rtrw} qAwal={q} tahap={tahap} urutAwal={urut} />
      <div className="label-row">
        <div className="chips">
          {["", ...TAHAP].map((t) => <Link key={t} href={buatLink(t)} className={tahap === t ? "on" : ""}>{t ? cap(t) : "Semua"}</Link>)}
        </div>
        <span className="badge-siap">
          {adaFilter ? `Ditemukan ${jumlahCocok} dari ${totalSemua} warga` : `Total ${totalSemua} warga`}
        </span>
      </div>
      <DaftarWarga wargaAwal={semuaCocok} urut={urut} hal={halAktif} rtrw={rtrw} q={q} tahap={tahap} />
    </>
  );
}
