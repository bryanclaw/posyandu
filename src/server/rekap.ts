import { rows, satu } from "./db";

export type Rekap = { S: number; K: number; D: number; N: number; T: number; O: number; B: number; L: { D: number; N: number }; P: { D: number; N: number } };
const wilayah = (rtrw: string, a = "k") => (rtrw ? { sql: ` AND ${a}.nomor_rt = ? AND ${a}.nomor_rw = ?`, p: rtrw.split("/") } : { sql: "", p: [] as string[] });

// bulan = "2026-12", rtrw = "003/005" or "" for all. Everything is counted from saved records.
export async function hitungRekap(bulan: string, rtrw: string): Promise<Rekap> {
  const awal = `${bulan}-01`, w = wilayah(rtrw);
  // S: toddlers (under 60 months) in the area. K: of those, with a Posyandu participant number.
  // The schema has no column for "has KIA/KMS", so K is an approximation.
  const s = await satu<{ S: number; K: number }>(
    `SELECT COUNT(*) AS S, COALESCE(SUM(p.no_peserta_posyandu IS NOT NULL), 0) AS K
     FROM penduduk p JOIN keluarga k ON k.no_kk = p.no_kk
     WHERE TIMESTAMPDIFF(MONTH, p.tanggal_lahir, LAST_DAY(?)) BETWEEN 0 AND 59${w.sql}`, [awal, ...w.p]);
  const t = await rows<{ id: string; st: string; jk: string }>(
    `SELECT p.id_penduduk AS id, b.status_pertumbuhan_ntob AS st, p.jenis_kelamin AS jk
     FROM balita b JOIN kunjungan kj ON kj.id_kunjungan = b.id_kunjungan
     JOIN penduduk p ON p.id_penduduk = b.id_penduduk JOIN keluarga k ON k.no_kk = p.no_kk
     WHERE kj.tanggal_kunjungan >= ? AND kj.tanggal_kunjungan < DATE_ADD(?, INTERVAL 1 MONTH)${w.sql}
     ORDER BY kj.tanggal_kunjungan DESC`, [awal, awal, ...w.p]);
  const r: Rekap = { S: Number(s?.S ?? 0), K: Number(s?.K ?? 0), D: 0, N: 0, T: 0, O: 0, B: 0, L: { D: 0, N: 0 }, P: { D: 0, N: 0 } };
  const sudah = new Set<string>(); // one weighing per child per month: the latest
  for (const x of t) {
    if (sudah.has(x.id)) continue;
    sudah.add(x.id);
    r.D++;
    const jk = x.jk === "Laki-laki" ? r.L : r.P;
    jk.D++;
    if (x.st === "N" || x.st === "T" || x.st === "O" || x.st === "B") r[x.st]++;
    if (x.st === "N") jk.N++;
  }
  return r;
}

export const ALASAN_TT = "Berat tidak naik (T) dua bulan berturut-turut";

// A marker from saved data only. The referral decision stays with a health professional.
export async function daftarRujukan(rtrw: string) {
  const w = wilayah(rtrw);
  const t = await rows<{ id: string; nama: string; st: string }>(
    `SELECT p.id_penduduk AS id, p.nama_lengkap AS nama, b.status_pertumbuhan_ntob AS st
     FROM balita b JOIN kunjungan kj ON kj.id_kunjungan = b.id_kunjungan
     JOIN penduduk p ON p.id_penduduk = b.id_penduduk JOIN keluarga k ON k.no_kk = p.no_kk
     WHERE 1=1${w.sql} ORDER BY kj.tanggal_kunjungan DESC`, w.p);
  const per = new Map<string, { nama: string; st: string[] }>();
  for (const x of t) {
    const e = per.get(x.id) ?? { nama: x.nama, st: [] };
    if (e.st.length < 2) e.st.push(x.st);
    per.set(x.id, e);
  }
  return [...per].filter(([, e]) => e.st.length === 2 && e.st.every((s) => s === "T")).map(([id, e]) => ({ id, nama: e.nama, alasan: ALASAN_TT }));
}

// Data for the referral letter, filled from relations. Saved text goes to kunjungan.rujukan_puskesmas.
export async function dataRujukan(id: string) {
  const terakhir = await satu<{ id_kunjungan: string; tanggal: string; rujukan: string | null }>(
    "SELECT id_kunjungan, tanggal_kunjungan AS tanggal, rujukan_puskesmas AS rujukan FROM kunjungan WHERE id_penduduk = ? ORDER BY tanggal_kunjungan DESC LIMIT 1", [id]);
  const ukur = await satu<{ berat: number; panjang: number; ntob: string }>(
    `SELECT b.berat_badan_kg AS berat, b.panjang_tinggi_badan_cm AS panjang, b.status_pertumbuhan_ntob AS ntob
     FROM balita b JOIN kunjungan kj ON kj.id_kunjungan = b.id_kunjungan WHERE b.id_penduduk = ? ORDER BY kj.tanggal_kunjungan DESC LIMIT 1`, [id]);
  return { terakhir, ukur };
}
export async function simpanRujukan(id: string, teks: string) {
  const { terakhir } = await dataRujukan(id);
  if (!terakhir) return false;
  await (await import("./db")).ubah("kunjungan", terakhir.id_kunjungan, { rujukan_puskesmas: teks.trim() || null });
  return true;
}
