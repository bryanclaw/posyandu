import { SKEMA } from "@/server/skema";

export const TAHAP = ["balita", "ibu hamil", "ibu nifas", "dewasa", "lansia"] as const;
export type Tahap = (typeof TAHAP)[number];
export const cap = (t: string) => t[0].toUpperCase() + t.slice(1);

export const TABEL: Record<Tahap, string> = {
  balita: "balita", "ibu hamil": "ibu_hamil", "ibu nifas": "ibu_pascapersalinan", dewasa: "dewasa", lansia: "lansia",
};
// Fields shown first. The remaining columns of the table appear under "Isian lainnya".
export const UTAMA: Record<Tahap, string[]> = {
  balita: ["panjang_tinggi_badan_cm", "berat_badan_kg", "lingkar_kepala_cm", "lingkar_lengan_atas_cm", "status_imunisasi_dasar_lengkap", "status_asi_eksklusif"],
  "ibu hamil": ["kehamilan_ke", "jumlah_anak_hidup", "hpht", "tgl_perkiraan_lahir", "tensi_sistolik", "tensi_diastolik", "status_gula_darah", "is_ada_tanda_bahaya"],
  "ibu nifas": ["status_kunjungan_kf1", "status_kunjungan_kf2", "status_kunjungan_kf3", "status_kunjungan_kf4", "status_pemantauan_tanda_bahaya_nifas"],
  dewasa: ["berat_badan", "tinggi_badan", "tensi_sistolik", "tensi_diastolik", "lingkar_perut", "gula_darah_sewaktu", "kolesterol_total", "asam_urat"],
  lansia: ["berat_badan", "tinggi_badan", "tensi_sistolik", "tensi_diastolik", "lingkar_perut", "gula_darah_sewaktu", "skor_adl", "skor_amt", "skor_gds", "keluhan_utama_lansia"],
};
export const OTOMATIS = new Set(["status_pertumbuhan_ntob", "indeks_massa_tubuh"]);
export const KUNCI = new Set(["id_penduduk", "id_kunjungan"]);

// All columns the cadre may fill for a stage (computed and key columns excluded).
export function kolomBoleh(t: Tahap): string[] {
  const s = SKEMA[TABEL[t]];
  return Object.keys(s.cols).filter((c) => c !== s.pk && !KUNCI.has(c) && !OTOMATIS.has(c));
}
export const kolomLain = (t: Tahap) => kolomBoleh(t).filter((c) => !UTAMA[t].includes(c));
export const bolehTahap = (t: Tahap, jk: string) => (t === "ibu hamil" || t === "ibu nifas" ? jk === "Perempuan" : true);
