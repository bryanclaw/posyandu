import { jawab, baca } from "@/server/http";
import { simpanWarga } from "@/server/warga";

export const POST = (req: Request) => jawab(async () => ({ id: await simpanWarga((await baca(req)) as never) }));
