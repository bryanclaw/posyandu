import { rows, satu, sisip, ubah, transaksi, GalatInput } from "./db";
import { bersih, wajib } from "./bersih";
import type { Tahap } from "@/lib/tahap";

export type Warga = {
  id_penduduk: string; no_kk: string; nik: string | null; nama_lengkap: string; tanggal_lahir: string; jenis_kelamin: string;
  golongan_darah: string | null; telepon: string | null; hubungan_keluarga: string | null; no_peserta_posyandu: string | null;
  status_pernikahan: string | null; nomor_rt: string; nomor_rw: string; nama_kepala_keluarga: string; alamat_lengkap: string | null;
  tahap: Tahap; terakhir: string | null;
};

// Life stage is not stored. Placeholder rule (define it with your supervisor): pregnant if a
// pregnancy row exists and the due date is not long past; postpartum if a postpartum row exists;
// otherwise by age (under 60 months toddler, 60 years and over elderly).
const DASAR = `SELECT p.*, k.nomor_rt, k.nomor_rw, k.nama_kepala_keluarga, k.alamat_lengkap,
 (CASE
   WHEN EXISTS (SELECT 1 FROM ibu_hamil h WHERE h.id_penduduk = p.id_penduduk AND h.tgl_perkiraan_lahir >= CURDATE() - INTERVAL 14 DAY) THEN 'ibu hamil'
   WHEN EXISTS (SELECT 1 FROM ibu_pascapersalinan n WHERE n.id_penduduk = p.id_penduduk) THEN 'ibu nifas'
   WHEN TIMESTAMPDIFF(MONTH, p.tanggal_lahir, CURDATE()) < 60 THEN 'balita'
   WHEN TIMESTAMPDIFF(YEAR, p.tanggal_lahir, CURDATE()) >= 60 THEN 'lansia'
   ELSE 'dewasa' END) AS tahap,
 (SELECT MAX(tanggal_kunjungan) FROM kunjungan WHERE id_penduduk = p.id_penduduk) AS terakhir
 FROM penduduk p JOIN keluarga k ON k.no_kk = p.no_kk`;

export async function daftarWarga(f: { rtrw?: string; q?: string; tahap?: string; urut?: string }) {
  const w: string[] = [], p: unknown[] = [];
  if (f.rtrw) { const [rt, rw] = f.rtrw.split("/"); w.push("x.nomor_rt = ? AND x.nomor_rw = ?"); p.push(rt, rw); }
  if (f.q) { w.push("x.nama_lengkap LIKE ?"); p.push(`%${f.q}%`); }
  if (f.tahap) { w.push("x.tahap = ?"); p.push(f.tahap); }
  const order =
    f.urut === "nama_desc"
      ? "x.nama_lengkap DESC"
      : f.urut === "terbaru"
        ? "x.id_penduduk DESC"
        : f.urut === "terlama"
          ? "x.id_penduduk ASC"
          : f.urut === "kunjungan_desc"
            ? "x.terakhir IS NULL ASC, x.terakhir DESC, x.nama_lengkap ASC"
            : f.urut === "kunjungan_asc"
              ? "x.terakhir IS NULL DESC, x.terakhir ASC, x.nama_lengkap ASC"
              : "x.nama_lengkap ASC";
  return rows<Warga>(`SELECT * FROM (${DASAR}) x ${w.length ? "WHERE " + w.join(" AND ") : ""} ORDER BY ${order}`, p);
}
export const ambilWarga = (id: string) => satu<Warga>(`SELECT * FROM (${DASAR}) x WHERE x.id_penduduk = ?`, [id]);
export async function opsiRtRw() {
  const r = await rows<{ nomor_rt: string; nomor_rw: string }>("SELECT DISTINCT nomor_rt, nomor_rw FROM keluarga ORDER BY nomor_rw, nomor_rt");
  return r.map((x) => `${x.nomor_rt}/${x.nomor_rw}`);
}
export async function hitungTotalWarga() {
  const r = await satu<{ n: number }>("SELECT COUNT(*) AS n FROM penduduk");
  return Number(r?.n ?? 0);
}

const rtrw = (v: unknown) => String(v ?? "").trim().replace(/^(\d{1,3})$/, (m) => m.padStart(3, "0"));

// Create (id undefined) or edit a resident together with the family record.
export async function simpanWarga(body: { keluarga?: Record<string, unknown>; penduduk?: Record<string, unknown> }, id?: string) {
  const kel: Record<string, unknown> = { ...(body.keluarga ?? {}), nomor_rt: rtrw(body.keluarga?.nomor_rt), nomor_rw: rtrw(body.keluarga?.nomor_rw) };
  const pen = { ...(body.penduduk ?? {}) };
  const galat: string[] = [];
  if (!/^\d{16}$/.test(String(kel.no_kk ?? ""))) galat.push("Nomor KK harus 16 digit.");
  if (pen.nik && !/^\d{16}$/.test(String(pen.nik))) galat.push("NIK harus 16 digit.");
  if (!/^\d{3}$/.test(String(kel.nomor_rt)) || !/^\d{3}$/.test(String(kel.nomor_rw))) galat.push("RT dan RW harus berupa angka (maksimal 3 digit).");
  if (!["Laki-laki", "Perempuan"].includes(String(pen.jenis_kelamin))) galat.push("Pilih jenis kelamin.");
  const k = bersih("keluarga", kel), p = bersih("penduduk", { ...pen, no_kk: kel.no_kk });
  galat.push(...k.galat, ...p.galat, ...wajib("keluarga", k.data, []), ...wajib("penduduk", p.data, ["id_penduduk"]));
  if (galat.length) throw new GalatInput([...new Set(galat)], 422);

  try {
    return await transaksi(async (c) => {
      const ada = await satu("SELECT no_kk FROM keluarga WHERE no_kk = ?", [kel.no_kk], c);
      if (!ada) await sisip("keluarga", k.data, c);
      else if (id) { const { no_kk, ...sisa } = k.data; await ubah("keluarga", String(no_kk), sisa, c); }
      if (id) { const { no_kk: _x, ...sisa } = p.data; void _x; await ubah("penduduk", id, sisa, c); return id; }
      return sisip("penduduk", p.data, c);
    });
  } catch (e) {
    if ((e as { code?: string }).code === "ER_DUP_ENTRY") throw new GalatInput(["NIK sudah terdaftar."], 409);
    throw e;
  }
}
