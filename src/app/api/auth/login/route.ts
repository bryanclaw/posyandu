import { NextRequest, NextResponse } from "next/server";
import { tokenKader } from "@/lib/sesi";

export async function POST(req: NextRequest) {
  const fd = await req.formData();
  const ok = !!process.env.KADER_USER && fd.get("user") === process.env.KADER_USER && fd.get("sandi") === process.env.KADER_PASSWORD;
  const res = NextResponse.redirect(new URL(ok ? "/" : "/login?salah=1", req.url), 303);
  if (ok) res.cookies.set("kader", await tokenKader(), { httpOnly: true, sameSite: "lax", path: "/" });
  return res;
}
