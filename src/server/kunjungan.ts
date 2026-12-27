import { rows, satu, sisip, ubah, transaksi, GalatInput } from "./db";
import { bersih, wajib } from "./bersih";
import { ambilWarga } from "./warga";
import { cekAnomali, type Anomali, type Asal } from "@/lib/validasi";
import { statusNtob, hitungImt } from "@/lib/ntob";
import { SKEMA } from "./skema";
import { TAHAP, TABEL, kolomBoleh, bolehTahap, type Tahap } from "@/lib/tahap";
import { ymd } from "@/lib/tanggal";

export type Anak = {
  kpsp?: { nomor: number; jawaban: string }[]; vitamin_a?: boolean; dosis_vitamin_a?: string;
  obat_cacing?: boolean; catatan_obat_cacing?: string;
  kegiatan?: string[]; penyakit?: string[]; risiko4t?: string[];
};
export type Badan = {
  id_penduduk: string; tahap: Tahap; tanggal_kunjungan: string;
  kunjungan?: { catatan_pmt?: string; topik_penyuluhan?: string };
  data: Record<string, string>; asal: Record<string, Asal>; verifikasi: string[]; anak?: Anak; dikonfirmasi: boolean;
};

export type Timbangan = { tanggal: string; berat: number | null; panjang: number | null };
export const riwayatTimbang = (id: string) =>
  rows<Timbangan>(
    `SELECT kj.tanggal_kunjungan AS tanggal, b.berat_badan_kg AS berat, b.panjang_tinggi_badan_cm AS panjang
     FROM balita b JOIN kunjungan kj ON kj.id_kunjungan = b.id_kunjungan WHERE b.id_penduduk = ?
     ORDER BY kj.tanggal_kunjungan DESC LIMIT 24`, [id]);

// Dry run used by /api/validasi and again by the save step. Never changes values.
export async function periksaAnomali(id: string, tahap: Tahap, tgl: string, data: Record<string, string>, asal: Record<string, Asal>): Promise<Anomali[]> {
  let prevPanjang: number | null = null;
  if (tahap === "balita") {
    prevPanjang = (await satu<{ panjang: number }>(
      `SELECT b.panjang_tinggi_badan_cm AS panjang FROM balita b JOIN kunjungan kj ON kj.id_kunjungan = b.id_kunjungan
       WHERE b.id_penduduk = ? AND kj.tanggal_kunjungan < ? ORDER BY kj.tanggal_kunjungan DESC LIMIT 1`, [id, tgl]))?.panjang ?? null;
  }
  return cekAnomali(tahap, data, asal, prevPanjang);
}

const garis = (v?: string[]) => (v ?? []).map((x) => x.trim()).filter(Boolean);

export async function simpanKunjungan(b: Badan) {
  if (!b.dikonfirmasi) throw new GalatInput(["Data harus ditinjau dan dikonfirmasi kader sebelum disimpan."]);
  if (!TAHAP.includes(b.tahap)) throw new GalatInput(["Tahap kehidupan tidak dikenal."]);
  const w = await ambilWarga(b.id_penduduk);
  if (!w) throw new GalatInput(["Warga tidak ditemukan."], 404);
  if (!bolehTahap(b.tahap, w.jenis_kelamin)) throw new GalatInput(["Tahap ini hanya untuk perempuan."]);
  const tgl = b.tanggal_kunjungan;
  if (!/^\d{4}-\d{2}-\d{2}$/.test(tgl)) throw new GalatInput(["Tanggal kunjungan tidak valid."]);
  if (tgl > ymd()) throw new GalatInput(["Tanggal kunjungan tidak boleh di masa depan."]);

  // Strict prompt rule: anomalies in voice-entered values must be explicitly verified.
  const anomali = await periksaAnomali(b.id_penduduk, b.tahap, tgl, b.data, b.asal);
  const belum = anomali.filter((a) => a.tingkat === "ketat" && !b.verifikasi.includes(a.field));
  if (belum.length) throw Object.assign(new GalatInput(["Ada nilai dari suara yang belum diverifikasi."], 422), { anomali: belum });

  const tabel = TABEL[b.tahap];
  const boleh = new Set(kolomBoleh(b.tahap));
  const { data, galat } = bersih(tabel, Object.fromEntries(Object.entries(b.data).filter(([k]) => boleh.has(k))));

  if (b.tahap === "balita" && typeof data.berat_badan_kg === "number") {
    const prev = await satu<{ tanggal: string; berat: number }>(
      `SELECT kj.tanggal_kunjungan AS tanggal, b.berat_badan_kg AS berat FROM balita b JOIN kunjungan kj ON kj.id_kunjungan = b.id_kunjungan
       WHERE b.id_penduduk = ? AND kj.tanggal_kunjungan < ? ORDER BY kj.tanggal_kunjungan DESC LIMIT 1`, [b.id_penduduk, `${tgl.slice(0, 7)}-01`]);
    data.status_pertumbuhan_ntob = statusNtob(tgl, data.berat_badan_kg, prev);
  }
  if ((b.tahap === "dewasa" || b.tahap === "lansia") && typeof data.berat_badan === "number" && typeof data.tinggi_badan === "number") {
    data.indeks_massa_tubuh = hitungImt(data.berat_badan, data.tinggi_badan);
  }

  const berulang = b.tahap === "balita" || b.tahap === "dewasa" || b.tahap === "lansia"; // one row per visit
  const pk = berulang ? null : await satu<Record<string, string>>(
    b.tahap === "ibu hamil" ? "SELECT id_ibu_hamil AS id FROM ibu_hamil WHERE id_penduduk = ? ORDER BY hpht DESC LIMIT 1" : "SELECT id_ibu_pascapersalinan AS id FROM ibu_pascapersalinan WHERE id_penduduk = ? LIMIT 1",
    [b.id_penduduk]);
  const baris = !berulang && pk;
  if (!baris) galat.push(...wajib(tabel, data, ["id_penduduk", "id_kunjungan", SKEMA[tabel].pk]));
  if (galat.length) throw new GalatInput([...new Set(galat)], 422);

  const a = b.anak ?? {};
  return transaksi(async (c) => {
    const idK = await sisip("kunjungan", {
      id_penduduk: b.id_penduduk, tanggal_kunjungan: tgl, status_kehadiran: "Hadir",
      catatan_pmt: b.kunjungan?.catatan_pmt?.trim() || null, topik_penyuluhan: b.kunjungan?.topik_penyuluhan?.trim() || null,
    }, c);
    const anak = async (t: string, d: Record<string, unknown>) => {
      const r = bersih(t, d);
      if (r.galat.length) throw new GalatInput(r.galat, 422);
      await sisip(t, r.data, c);
    };
    let idT: string;
    if (berulang) idT = await sisip(tabel, { ...data, id_penduduk: b.id_penduduk, id_kunjungan: idK }, c);
    else if (pk) { idT = pk.id; await ubah(tabel, idT, data, c); }
    else idT = await sisip(tabel, { ...data, id_penduduk: b.id_penduduk }, c);

    if (b.tahap === "balita") {
      for (const k of a.kpsp ?? []) if (["Ya", "Tidak"].includes(k.jawaban)) await anak("hasil_kpsp", { id_balita: idT, tanggal_pemeriksaan: tgl, nomor_butir: k.nomor, jawaban: k.jawaban });
      if (a.vitamin_a) await anak("riwayat_pemberian_vitamin_a", { id_balita: idT, tanggal_pemberian: tgl, dosis: a.dosis_vitamin_a });
      if (a.obat_cacing) await anak("riwayat_pemberian_obat_cacing", { id_balita: idT, tanggal_pemberian: tgl, catatan: a.catatan_obat_cacing });
    }
    if (b.tahap === "ibu hamil") {
      const keg = a.kegiatan ?? [];
      if (keg.includes("anc")) await anak("riwayat_kunjungan_anc", { id_ibu_hamil: idT, tanggal_kunjungan_anc: tgl });
      if (keg.includes("kelas")) await anak("riwayat_kelas_bumil", { id_ibu_hamil: idT, tgl_kelas_bumil: tgl });
      if (keg.includes("mt")) await anak("riwayat_pemberian_mt", { id_ibu_hamil: idT, tanggal_pemberian_mt: tgl });
      if (keg.includes("gizi")) await anak("riwayat_kunjungan_gizi", { id_ibu_hamil: idT, tanggal_kunjungan_rumah_gizi: tgl });
      for (const n of garis(a.penyakit)) await anak("riwayat_penyakit_ibu", { id_ibu_hamil: idT, nama_penyakit: n });
      for (const n of garis(a.risiko4t)) await anak("detail_risiko_4t", { id_ibu_hamil: idT, jenis_risiko_4t: n });
    }
    return { id_kunjungan: idK, status_ntob: data.status_pertumbuhan_ntob ?? null };
  });
}
