import { jawab, baca } from "@/server/http";
import { periksaAnomali } from "@/server/kunjungan";
import type { Tahap } from "@/lib/tahap";
import type { Asal } from "@/lib/validasi";

export const POST = (req: Request) =>
  jawab(async () => {
    const b = await baca(req);
    return { anomali: await periksaAnomali(String(b.id_penduduk), b.tahap as Tahap, String(b.tanggal_kunjungan), (b.data ?? {}) as Record<string, string>, (b.asal ?? {}) as Record<string, Asal>) };
  });
