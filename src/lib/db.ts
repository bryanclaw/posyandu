import { PrismaClient } from "@prisma/client";

const g = globalThis as unknown as { prisma?: PrismaClient };
export const prisma = g.prisma ?? new PrismaClient();
if (process.env.NODE_ENV !== "production") g.prisma = prisma;

// RT/RW pairs that exist in the data, for the filter dropdowns.
export async function daftarWilayah(): Promise<string[]> {
  const rows = await prisma.penduduk.findMany({
    distinct: ["rt", "rw"],
    select: { rt: true, rw: true },
    orderBy: [{ rt: "asc" }, { rw: "asc" }],
  });
  return rows.map((r) => `${r.rt}/${r.rw}`);
}
