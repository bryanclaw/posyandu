import { label } from "./label";
import type { Tahap } from "./tahap";

export type Asal = "voice" | "manual";
// ketat = voice input (blocking, must verify or re-record); lembut = manual input (reminder).
export type Anomali = { field: string; pesan: string; tingkat: "ketat" | "lembut" };
type R = [number, number];

// Configured plausibility limits. Not clinical thresholds: adjust with your supervisor.
const UMUM: Record<string, R> = {
  lingkar_kepala_cm: [30, 55], lingkar_lengan_atas_cm: [8, 50], lingkar_perut: [40, 200],
  tensi_sistolik: [60, 250], tensi_diastolik: [30, 150], gula_darah_sewaktu: [20, 600],
  kolesterol_total: [50, 600], asam_urat: [1, 20], kehamilan_ke: [1, 20], jumlah_anak_hidup: [0, 20],
};
const batas = (t: Tahap): Record<string, R> =>
  t === "balita"
    ? { berat_badan_kg: [2, 25], panjang_tinggi_badan_cm: [40, 125], ...UMUM }
    : { berat_badan: [25, 250], tinggi_badan: [120, 220], ...UMUM };

export const angka = (s?: string | null) => {
  if (s == null || s === "") return null;
  const n = Number(String(s).replace(",", "."));
  return Number.isFinite(n) ? n : null;
};

export function cekAnomali(tahap: Tahap, data: Record<string, string>, asal: Record<string, Asal>, prevPanjang?: number | null): Anomali[] {
  const out: Anomali[] = [];
  const tambah = (field: string, inti: string) => {
    const suara = asal[field] === "voice";
    out.push({ field, tingkat: suara ? "ketat" : "lembut", pesan: `${inti} ${suara ? "Mungkin salah dengar. Periksa nilainya atau rekam ulang." : "Periksa lagi, mungkin salah ketik."}` });
  };
  for (const [col, [min, max]] of Object.entries(batas(tahap))) {
    const v = angka(data[col]);
    if (v != null && (v < min || v > max)) tambah(col, `${label(col)} ${v} di luar batas wajar (${min}-${max}).`);
  }
  const s = angka(data.tensi_sistolik), d = angka(data.tensi_diastolik);
  if (s != null && d != null && s <= d) tambah("tensi_sistolik", "Tekanan sistolik tidak lebih tinggi dari diastolik.");
  const p = angka(data.panjang_tinggi_badan_cm);
  if (tahap === "balita" && p != null && prevPanjang != null && p < prevPanjang) {
    tambah("panjang_tinggi_badan_cm", `Panjang badan ${p} cm lebih rendah dari catatan sebelumnya (${prevPanjang} cm).`);
  }
  return out;
}
