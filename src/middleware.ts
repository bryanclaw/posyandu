import { NextRequest, NextResponse } from "next/server";
import { tokenKader } from "@/lib/sesi";

export async function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;
  if (pathname === "/login" || pathname === "/api/auth/login") return NextResponse.next();
  if (req.cookies.get("kader")?.value === (await tokenKader())) return NextResponse.next();
  if (pathname.startsWith("/api/")) return NextResponse.json({ galat: "Belum masuk." }, { status: 401 });
  return NextResponse.redirect(new URL("/login", req.url));
}
export const config = { matcher: ["/((?!_next|logo.png|favicon.ico).*)"] };
