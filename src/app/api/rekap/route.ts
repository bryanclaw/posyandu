import { NextRequest } from "next/server";
import { jawab } from "@/server/http";
import { hitungRekap, daftarRujukan } from "@/server/rekap";
import { bulanIni } from "@/lib/tanggal";

export const GET = (req: NextRequest) =>
  jawab(async () => {
    const bulan = req.nextUrl.searchParams.get("bulan") || bulanIni(), rtrw = req.nextUrl.searchParams.get("rtrw") || "";
    return { bulan, rtrw, rekap: await hitungRekap(bulan, rtrw), rujukan: await daftarRujukan(rtrw) };
  });
