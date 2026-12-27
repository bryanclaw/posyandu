import { jawab, baca } from "@/server/http";
import { parseSuara } from "@/server/suara";
import type { Tahap } from "@/lib/tahap";

// Text in, schema fields out. Nothing is stored here.
export const POST = (req: Request) =>
  jawab(async () => { const b = await baca(req); return parseSuara(b.tahap as Tahap, String(b.transkrip ?? "")); });
