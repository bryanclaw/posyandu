import { hitungRekap } from "@/lib/rekap";

export async function GET(req: Request) {
  const u = new URL(req.url);
  const bulan = u.searchParams.get("bulan") ?? new Date().toISOString().slice(0, 7);
  const rtrw = u.searchParams.get("rtrw") ?? "";
  const r = await hitungRekap(bulan, rtrw);
  const csv = [
    "periode,rt_rw,S,K,D,N,T,O,B,D_L,D_P,N_L,N_P",
    [bulan, rtrw || "semua", r.S, r.K, r.D, r.N, r.T, r.O, r.B, r.L.D, r.P.D, r.L.N, r.P.N].join(","),
  ].join("\n");
  return new Response(csv, {
    headers: { "Content-Type": "text/csv; charset=utf-8", "Content-Disposition": `attachment; filename="rekap-${bulan}.csv"` },
  });
}
