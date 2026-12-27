import { prisma } from "@/lib/db";

export type Rekap = {
  S: number; K: number; D: number; N: number; T: number; O: number; B: number;
  L: { D: number; N: number }; P: { D: number; N: number };
};

// bulan = "2026-12", rtrw = "03/05" or "" for all areas. Counted from saved records.
export async function hitungRekap(bulan: string, rtrw: string): Promise<Rekap> {
  const [y, m] = bulan.split("-").map(Number);
  const dari = new Date(y, m - 1, 1);
  const sampai = new Date(y, m, 1);
  const [rt, rw] = rtrw ? rtrw.split("/") : [undefined, undefined];
  const wilayah = rt ? { rt, rw } : {};

  const S = await prisma.penduduk.count({ where: { tahap: "balita", ...wilayah } });
  const K = await prisma.balita.count({ where: { punya_kia: true, penduduk: wilayah } });
  const kunjungan = await prisma.kunjungan.findMany({
    where: { tanggal: { gte: dari, lt: sampai }, berat_kg: { not: null }, penduduk: { tahap: "balita", ...wilayah } },
    orderBy: { tanggal: "desc" },
    include: { penduduk: { select: { jenis_kelamin: true } } },
  });

  const r: Rekap = { S, K, D: 0, N: 0, T: 0, O: 0, B: 0, L: { D: 0, N: 0 }, P: { D: 0, N: 0 } };
  const sudah = new Set<number>(); // one weighing per child per month
  for (const k of kunjungan) {
    if (sudah.has(k.id_penduduk)) continue;
    sudah.add(k.id_penduduk);
    r.D++;
    const jk = k.penduduk.jenis_kelamin === "L" ? r.L : r.P;
    jk.D++;
    if (k.status_ntob === "N" || k.status_ntob === "T" || k.status_ntob === "O" || k.status_ntob === "B") r[k.status_ntob]++;
    if (k.status_ntob === "N") jk.N++;
  }
  return r;
}

export const ALASAN_TT = "Berat tidak naik (T) dua bulan berturut-turut";

// A marker from saved data only: the last two weighings were both T.
// The referral decision stays with a health professional.
export async function daftarRujukan(rtrw: string) {
  const [rt, rw] = rtrw ? rtrw.split("/") : [undefined, undefined];
  const k = await prisma.kunjungan.findMany({
    where: { berat_kg: { not: null }, penduduk: { tahap: "balita", ...(rt ? { rt, rw } : {}) } },
    orderBy: { tanggal: "desc" },
    include: { penduduk: { select: { nama: true } } },
  });
  const per = new Map<number, { nama: string; status: (string | null)[] }>();
  for (const x of k) {
    const e: { nama: string; status: (string | null)[] } = per.get(x.id_penduduk) ?? { nama: x.penduduk.nama, status: [] };
    if (e.status.length < 2) e.status.push(x.status_ntob);
    per.set(x.id_penduduk, e);
  }
  return [...per.entries()]
    .filter(([, e]) => e.status.length === 2 && e.status.every((st) => st === "T"))
    .map(([id, e]) => ({ id, nama: e.nama, alasan: ALASAN_TT }));
}
