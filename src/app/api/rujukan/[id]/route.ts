import { jawab, baca } from "@/server/http";
import { GalatInput } from "@/server/db";
import { dataRujukan, simpanRujukan } from "@/server/rekap";

type P = { params: Promise<{ id: string }> };
export const GET = (_: Request, { params }: P) => jawab(async () => dataRujukan((await params).id));
export const PUT = (req: Request, { params }: P) =>
  jawab(async () => {
    if (!(await simpanRujukan((await params).id, String((await baca(req)).teks ?? "")))) throw new GalatInput(["Belum ada kunjungan untuk menyimpan catatan rujukan."], 404);
    return { ok: true };
  });
