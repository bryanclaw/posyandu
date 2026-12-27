import type { Metadata } from "next";
import Link from "next/link";
import { cookies } from "next/headers";
import { tokenKader } from "@/lib/sesi";
import "./globals.css";

export const metadata: Metadata = { title: "Posyandu ILP" };

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const masuk = (await cookies()).get("kader")?.value === (await tokenKader());
  return (
    <html lang="id">
      <body>
        <nav className="bar">
          <span className="logo"><img src="/logo.png" alt="Posyandu" /></span>
          {masuk && (
            <>
              <Link href="/">Warga</Link>
              <Link href="/rekap">Rekap</Link>
              <form action="/api/auth/logout" method="post"><button type="submit">Keluar</button></form>
            </>
          )}
        </nav>
        <main>{children}</main>
      </body>
    </html>
  );
}
