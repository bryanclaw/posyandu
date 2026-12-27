import { jawab, baca } from "@/server/http";
import { simpanKunjungan, type Badan } from "@/server/kunjungan";

export const POST = (req: Request) => jawab(async () => ({ ok: true, ...(await simpanKunjungan((await baca(req)) as unknown as Badan)) }));
