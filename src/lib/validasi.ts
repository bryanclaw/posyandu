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
    ? { berat_badan_kg: [2, 25], panjang_tinggi_badan_cm: [40, 125], ...UMUM, lingkar_lengan_atas_cm: [8, 30] }
    : t === "lansia"
      ? { ...UMUM, berat_badan: [30, 200], tinggi_badan: [120, 200], lingkar_perut: [50, 150], kolesterol_total: [80, 600], tensi_sistolik: [70, 250], tensi_diastolik: [40, 150], gula_darah_sewaktu: [40, 600], skor_adl: [0, 20], skor_amt: [0, 10], skor_gds: [0, 15] }
      : t === "ibu hamil"
        ? { ...UMUM, kehamilan_ke: [1, 15], jumlah_anak_hidup: [0, 15], tensi_sistolik: [70, 250], tensi_diastolik: [40, 150] }
        : { ...UMUM, berat_badan: [30, 250], tinggi_badan: [120, 220], tensi_sistolik: [70, 250], tensi_diastolik: [40, 150], lingkar_perut: [50, 160], gula_darah_sewaktu: [40, 600], kolesterol_total: [80, 400], asam_urat: [1, 20] };

export const angka = (s?: string | null) => {
  if (s == null || s === "") return null;
  const n = Number(String(s).replace(",", "."));
  return Number.isFinite(n) ? n : null;
};

export function cekAnomali(tahap: Tahap, data: Record<string, string>, asal: Record<string, Asal>, prevPanjang?: number | null): Anomali[] {
  const alasanMap = new Map<string, string[]>();
  const tambahAlasan = (field: string, teks: string) => {
    const arr = alasanMap.get(field) ?? [];
    arr.push(teks);
    alasanMap.set(field, arr);
  };

  for (const [col, [min, max]] of Object.entries(batas(tahap))) {
    const v = angka(data[col]);
    if (v != null && (v < min || v > max)) {
      if (col === "panjang_tinggi_badan_cm" && v < min) {
        tambahAlasan(col, `terlalu pendek untuk ukuran balita (minimal ${min} cm)`);
      } else if (col === "panjang_tinggi_badan_cm" && v > max) {
        tambahAlasan(col, `terlalu tinggi untuk ukuran balita (maksimal ${max} cm)`);
      } else if (col === "lingkar_lengan_atas_cm" && tahap === "balita" && v > max) {
        tambahAlasan(col, `di atas batas wajar balita (maksimal ${max} cm)`);
      } else if (tahap === "lansia" && col === "berat_badan" && v < min) {
        tambahAlasan(col, "kg terlalu ringan untuk ukuran lansia (umumnya di atas 30 kg)");
      } else if (tahap === "lansia" && col === "tinggi_badan" && v < min) {
        tambahAlasan(col, "cm terlalu pendek untuk ukuran lansia (umumnya 120–200 cm)");
      } else if (tahap === "lansia" && col === "lingkar_perut" && v < min) {
        tambahAlasan(col, "cm terlalu kecil untuk ukuran lansia (umumnya 50–150 cm)");
      } else if (tahap === "lansia" && col === "kolesterol_total" && v < min) {
        tambahAlasan(col, "terlalu rendah untuk ukuran normal (umumnya 100–350 mg/dL)");
      } else if (tahap === "lansia" && col === "tensi_sistolik") {
        tambahAlasan(col, "di luar batas wajar manusiawi (sistolik umumnya 70–250 mmHg)");
      } else if (tahap === "lansia" && col === "tensi_diastolik") {
        tambahAlasan(col, "di luar batas wajar manusiawi (diastolik umumnya 40–150 mmHg)");
      } else if (tahap === "lansia" && col === "skor_adl") {
        tambahAlasan(col, "di luar rentang instrumen Barthel (0–20). Silakan cek ulang skor aktivitas harian lansia");
      } else if (tahap === "lansia" && col === "skor_amt") {
        tambahAlasan(col, "di luar rentang tes ingatan (0–10). Silakan cek ulang angkanya");
      } else if (tahap === "lansia" && col === "skor_gds") {
        tambahAlasan(col, "di luar rentang skala depresi lansia (0–15). Silakan cek ulang angkanya");
      } else if (tahap === "lansia" && col === "gula_darah_sewaktu") {
        tambahAlasan(col, "di luar rentang alat ukur gula darah umumnya (40–600 mg/dL)");
      } else if (tahap === "ibu hamil" && col === "kehamilan_ke") {
        tambahAlasan(col, "terlihat tidak biasa untuk urutan kehamilan (umumnya 1–15)");
      } else if (tahap === "ibu hamil" && col === "jumlah_anak_hidup") {
        tambahAlasan(col, "terlihat tidak biasa untuk jumlah anak hidup (umumnya 0–15)");
      } else if (tahap === "ibu hamil" && col === "tensi_sistolik") {
        tambahAlasan(col, "di luar batas wajar manusiawi (sistolik umumnya 70–250 mmHg)");
      } else if (tahap === "ibu hamil" && col === "tensi_diastolik") {
        tambahAlasan(col, "di luar batas wajar manusiawi (diastolik umumnya 40–150 mmHg)");
      } else {
        tambahAlasan(col, `di luar batas wajar (${min}–${max})`);
      }
    }
  }
  const s = angka(data.tensi_sistolik), d = angka(data.tensi_diastolik);
  if (s != null && d != null && s <= d) {
    tambahAlasan("tensi_sistolik", "lebih rendah atau sama dengan tekanan diastolik");
  }
  const p = angka(data.panjang_tinggi_badan_cm);
  if (tahap === "balita" && p != null && prevPanjang != null && p < prevPanjang) {
    tambahAlasan("panjang_tinggi_badan_cm", `lebih rendah dari catatan kunjungan lalu (${prevPanjang} cm)`);
  }

  const out: Anomali[] = [];
  for (const [field, alasan] of alasanMap.entries()) {
    const suara = asal[field] === "voice";
    const nilai = data[field];
    const gabung = alasan.length > 1 ? `${alasan.slice(0, -1).join(", ")} dan ${alasan[alasan.length - 1]}` : alasan[0];
    const saran = suara
      ? "Silakan ucapkan ulang lewat tombol bicara atau ubah langsung di kotak bawah."
      : "Mohon periksa lagi ya, mungkin ada salah ketik.";
    out.push({
      field,
      tingkat: suara ? "ketat" : "lembut",
      pesan: `${label(field)} ${nilai} ${gabung}. ${saran}`,
    });
  }
  return out;
}
