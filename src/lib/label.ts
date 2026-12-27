const KHUSUS: Record<string, string> = {
  panjang_tinggi_badan_cm: "Panjang/tinggi badan (cm)", berat_badan_kg: "Berat badan (kg)",
  lingkar_kepala_cm: "Lingkar kepala (cm)", lingkar_lengan_atas_cm: "LiLA (cm)",
  status_imunisasi_dasar_lengkap: "Imunisasi dasar lengkap", status_asi_eksklusif: "ASI eksklusif",
  berat_badan: "Berat badan (kg)", tinggi_badan: "Tinggi badan (cm)", indeks_massa_tubuh: "IMT",
  tensi_sistolik: "Tekanan sistolik", tensi_diastolik: "Tekanan diastolik", lingkar_perut: "Lingkar perut (cm)",
  gula_darah_sewaktu: "Gula darah sewaktu", kolesterol_total: "Kolesterol total", asam_urat: "Asam urat",
  kehamilan_ke: "Kehamilan ke-", jumlah_anak_hidup: "Jumlah anak hidup", hpht: "HPHT",
  tgl_perkiraan_lahir: "Perkiraan tanggal lahir", skor_adl: "Skor ADL", skor_amt: "Skor AMT", skor_gds: "Skor GDS",
  keluhan_utama_lansia: "Keluhan utama", status_pernikahan: "Status pernikahan", nomor_rt: "RT", nomor_rw: "RW",
};
const SINGKAT = new Set(["anc", "tbc", "ttd", "kb", "kek", "jkn", "p4k", "mt", "kf1", "kf2", "kf3", "kf4", "4t", "ptm", "adl", "amt", "gds", "kia", "kpsp"]);

export function label(col: string): string {
  if (KHUSUS[col]) return KHUSUS[col];
  const t = col.replace(/^(status|is)_/, "").split("_").map((k) => (SINGKAT.has(k) ? k.toUpperCase() : k)).join(" ");
  return t[0].toUpperCase() + t.slice(1);
}

// Choice lists for text columns. Taken from the values in the sample data; edit to match your forms.
export const OPSI: Record<string, string[]> = {
  status_asi_eksklusif: ["Ya", "Tidak", "Sedang Berjalan"],
  status_kunjungan_anc: ["Sesuai Jadwal", "Terlambat", "Rujukan"],
  status_gula_darah: ["Normal", "Tinggi"],
  status_rujukan_faskes: ["Dirujuk", "Tidak"],
  status_kepatuhan_konsumsi_ttd: ["Patuh", "Tidak Patuh"],
  rencana_metode_kb: ["Belum Memilih", "Implan", "Pil"],
  status_skrining_tbc: ["Belum", "Negatif", "Suspek"],
  status_keikutsertaan_kelas_ibu_hamil: ["Aktif", "Tidak Aktif"],
  status_tindak_lanjut_kunjungan_nifas: ["Selesai", "Terjadwal"],
};
