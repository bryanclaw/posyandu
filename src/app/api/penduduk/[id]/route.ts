import { jawab, baca } from "@/server/http";
import { simpanWarga } from "@/server/warga";

export const PUT = (req: Request, { params }: { params: Promise<{ id: string }> }) =>
  jawab(async () => ({ id: await simpanWarga((await baca(req)) as never, (await params).id) }));
