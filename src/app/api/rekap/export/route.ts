import { NextRequest } from "next/server";
import { hitungRekap } from "@/server/rekap";
import { bulanIni } from "@/lib/tanggal";

export async function GET(req: NextRequest) {
  const bulan = req.nextUrl.searchParams.get("bulan") || bulanIni(), rtrw = req.nextUrl.searchParams.get("rtrw") || "";
  const r = await hitungRekap(bulan, rtrw);
  const baris: string[] = [
    "bagian,kelompok,indikator,L,P,total",
    `SKDN,semua,S,${r.L.S},${r.P.S},${r.S}`,
    `SKDN,semua,K,,,${r.K}`,
    `SKDN,semua,D,${r.L.D},${r.P.D},${r.D}`,
    `SKDN,semua,N,${r.L.N},${r.P.N},${r.N}`,
    `NTOB,semua,T,,,${r.T}`,
    `NTOB,semua,O,,,${r.O}`,
    `NTOB,semua,B,,,${r.B}`,
    `SIKLUS_LAIN,semua,ibu_hamil,,,${r.siklusLain.ibuHamil}`,
    `SIKLUS_LAIN,semua,ibu_nifas,,,${r.siklusLain.ibuNifas}`,
    `SIKLUS_LAIN,semua,dewasa,,,${r.siklusLain.dewasa}`,
    `SIKLUS_LAIN,semua,lansia,,,${r.siklusLain.lansia}`,
    `SUPLEMEN,semua,vitamin_a,,,${r.suplemen.vitaminA}`,
    `SUPLEMEN,semua,obat_cacing,,,${r.suplemen.obatCacing}`,
    `SUPLEMEN,semua,asi_eksklusif,,,${r.suplemen.asiEksklusif}`,
  ];
  for (const u of r.rincianUmur) {
    for (const k of ["S", "D", "N", "T", "O", "B"] as const) {
      baris.push(`TURUS,${u.label},${k},${u[k].L},${u[k].P},${u[k].L + u[k].P}`);
    }
  }
  for (const f of r.format5) {
    for (const k of ["S", "K", "D", "N", "T", "O", "B", "duaKaliT"] as const) {
      baris.push(`FORMAT5,${f.label},${k},${f[k].L},${f[k].P},${f[k].L + f[k].P}`);
    }
  }
  const f5 = r.f5Auto;
  baris.push(
    `F5_AUTO,semua,b5_bumil,0,${f5.b5_bumil},${f5.b5_bumil}`,
    `F5_AUTO,semua,b6_bumil_ttd,0,${f5.b6_bumil_ttd},${f5.b6_bumil_ttd}`,
    `F5_AUTO,semua,b7_bumil_resti,0,${f5.b7_bumil_resti},${f5.b7_bumil_resti}`,
    `F5_AUTO,semua,b8_bumil_rujuk,0,${f5.b8_bumil_rujuk},${f5.b8_bumil_rujuk}`,
    `F5_AUTO,semua,b10_bumil_kek,0,${f5.b10_bumil_kek},${f5.b10_bumil_kek}`,
    `F5_AUTO,semua,b13_nifas_vita,0,${f5.b13_nifas_vita},${f5.b13_nifas_vita}`,
    `F5_AUTO,6-11 bln,b26_vita_6_11,${f5.b26_vita_6_11.L},${f5.b26_vita_6_11.P},${f5.b26_vita_6_11.L + f5.b26_vita_6_11.P}`,
    `F5_AUTO,12-59 bln,b27_vita_12_59,${f5.b27_vita_12_59.L},${f5.b27_vita_12_59.P},${f5.b27_vita_12_59.L + f5.b27_vita_12_59.P}`,
    `F5_AUTO,6-59 bln,b28_pmt_balita,${f5.b28_pmt_balita.L},${f5.b28_pmt_balita.P},${f5.b28_pmt_balita.L + f5.b28_pmt_balita.P}`,
    `F5_AUTO,0-6 bln,b31_asi_0_6,${f5.b31_asi_0_6.L},${f5.b31_asi_0_6.P},${f5.b31_asi_0_6.L + f5.b31_asi_0_6.P}`
  );
  const csv = [`# periode=${bulan};rt_rw=${rtrw || "semua"}`, ...baris].join("\n");
  return new Response(csv, { headers: { "Content-Type": "text/csv; charset=utf-8", "Content-Disposition": `attachment; filename="rekap-${bulan}.csv"` } });
}
