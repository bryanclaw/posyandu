import { NextResponse } from "next/server";
import { GalatInput } from "./db";

// Wraps a handler: input errors become 4xx JSON, anything else a plain 500.
export async function jawab(fn: () => Promise<unknown>) {
  try {
    return NextResponse.json(await fn());
  } catch (e) {
    if (e instanceof GalatInput) return NextResponse.json({ galat: e.daftar, anomali: (e as { anomali?: unknown }).anomali }, { status: e.status });
    console.error(e);
    return NextResponse.json({ galat: ["Terjadi kesalahan di server."] }, { status: 500 });
  }
}
export const baca = async (req: Request) => {
  try { return (await req.json()) as Record<string, unknown>; } catch { throw new GalatInput(["Permintaan tidak valid."]); }
};
