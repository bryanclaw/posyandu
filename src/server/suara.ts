import { TAHAP, type Tahap } from "@/lib/tahap";

// ---- Indonesian number words -> digits ("sembilan koma empat" -> "9.4") ----
const SATUAN: Record<string, number> = { nol: 0, satu: 1, dua: 2, tiga: 3, empat: 4, lima: 5, enam: 6, tujuh: 7, delapan: 8, sembilan: 9 };
const ANGKA = /^\d+(?:[.,]\d+)?$/;

function frasa(t: string[], i: number): [string, number] | null {
  let total = 0, tunggu = 0, ada = false, j = i;
  for (; j < t.length; j++) {
    const k = t[j];
    if (k in SATUAN) { tunggu = SATUAN[k]; ada = true; }
    else if (k === "sepuluh") { total += 10; ada = true; }
    else if (k === "sebelas") { total += 11; ada = true; }
    else if (k === "seratus") { total += 100; ada = true; }
    else if (k === "belas" && ada) { total += tunggu + 10; tunggu = 0; }
    else if (k === "puluh" && ada) { total += tunggu * 10; tunggu = 0; }
    else if (k === "ratus" && ada) { total += (tunggu || 1) * 100; tunggu = 0; }
    else break;
  }
  if (!ada) return null;
  let hasil = String(total + tunggu);
  if (t[j] === "koma" && t[j + 1] in SATUAN) {
    hasil += ".";
    j++;
    while (j < t.length && t[j] in SATUAN) hasil += SATUAN[t[j++]];
  }
  return [hasil, j];
}

export function kataKeAngka(teks: string): string {
  const t = teks.toLowerCase().split(/\s+/).filter(Boolean).map((x) => (ANGKA.test(x) ? x : x.replace(/[,.;:!?]+$/, "")));
  const out: string[] = [];
  for (let i = 0; i < t.length;) {
    const f = frasa(t, i);
    if (f) { out.push(f[0]); i = f[1]; } else { out.push(t[i].replace(/(\d),(\d)/g, "$1.$2")); i++; }
  }
  return out.join(" ");
}

// ---- Text -> schema fields (deterministic keyword rules) ----
const POLA: { col: string; kata: string; tahap: Tahap[] }[] = [
  { col: "panjang_tinggi_badan_cm", kata: "(?:panjang|tinggi)(?: badan)?", tahap: ["balita"] },
  { col: "berat_badan_kg", kata: "berat(?: badan)?", tahap: ["balita"] },
  { col: "lingkar_kepala_cm", kata: "lingkar kepala", tahap: ["balita"] },
  { col: "lila_cm", kata: "(?:\\blila(?:nya)?\\b|\\blyla\\b|\\bialah\\b|\\bnilai(?:nya)?\\b|\\blingkar lengan(?: atas)?\\b)", tahap: ["balita", "ibu hamil"] },
  { col: "berat_badan", kata: "berat(?: badan)?", tahap: ["dewasa", "lansia"] },
  { col: "tinggi_badan", kata: "tinggi(?: badan)?", tahap: ["dewasa", "lansia"] },
  { col: "lingkar_perut", kata: "(?:lingkar perut|perut)", tahap: ["dewasa", "lansia"] },
  { col: "gula_darah_sewaktu", kata: "(?:gula(?: darah)?(?: sewaktu)?|(?<!skor )\\bgds\\b)", tahap: ["dewasa", "lansia"] },
  { col: "kolesterol_total", kata: "(?:kolesterol(?: total)?|kolestrol)", tahap: ["dewasa", "lansia"] },
  { col: "asam_urat", kata: "asam urat", tahap: ["dewasa", "lansia"] },
  { col: "skor_adl", kata: "(?:skor )?\\b(?:adl|adel|ader|aktivitas)\\b", tahap: ["lansia"] },
  { col: "skor_amt", kata: "(?:skor )?\\b(?:amt|amd|mt|ingatan)\\b", tahap: ["lansia"] },
  { col: "skor_gds", kata: "(?:skor )?\\b(?:gds|gps|depresi)\\b", tahap: ["lansia"] },
  { col: "kehamilan_ke", kata: "(?:kehamilan ke|hamil ke|kehamilan)", tahap: ["ibu hamil"] },
  { col: "jumlah_anak_hidup", kata: "(?:jumlah )?anak(?: hidup)?", tahap: ["ibu hamil"] },
  { col: "jumlah_kehadiran_kelas_ibu_hamil", kata: "(?:jumlah kehadiran kelas|jumlah kehadiran|jumlah kelas|jumlah hadir|kehadiran kelas|hadir kelas|ikut kelas|kelas ibu hamil)", tahap: ["ibu hamil"] },
];
const TENSI_KATA = "(?:tekanan darah|tekanan|tensi)";
const TENSI = new RegExp(`${TENSI_KATA}[^\\d]{0,15}?(\\d+)\\s*(?:per|/|garis miring|dan|-|\\s)\\s*(\\d+)`, "i");
const SISTOLIK = /(?:tekanan )?sistolik[^\d]{0,10}?(\d+)/i;
const DIASTOLIK = /(?:tekanan )?diastolik[^\d]{0,10}?(\d+)/i;
const POLA_KELUHAN = /\b(?:keluhannya|keluhan|mengeluh)\s+([^,.;]+)/i;

export type HasilParse = { fields: Record<string, string>; ambigu: string[]; teksAngka: string };

const FILLER_REGEX = /\b(?:apa\s+ya|nggak\s+salah|gak\s+salah|enggak\s+salah|kurang\s+lebih|kira[-\s]?kira|eh+|em+|anu|bentar|sebentar|kayaknya|kayak|sekitar|sih|deh|dong|nih|tuh|gitu|terus|trus|nah|jadi|kalau|kalo)\b/gi;

export function bersihkanFiller(teks: string): string {
  return teks.replace(FILLER_REGEX, " ").replace(/\s+/g, " ").trim();
}

const BULAN_ID: Record<string, string> = {
  januari: "01", feb: "02", februari: "02", mar: "03", maret: "03", apr: "04", april: "04",
  mei: "05", jun: "06", juni: "06", jul: "07", juli: "07", agu: "08", agustus: "08",
  sep: "09", september: "09", okt: "10", oktober: "10", nov: "11", november: "11", des: "12", desember: "12",
};

function parseTanggalIndo(seg: string): string | null {
  const iso = seg.match(/(\d{4})-(\d{1,2})-(\d{1,2})/);
  if (iso) return `${iso[1]}-${iso[2].padStart(2, "0")}-${iso[3].padStart(2, "0")}`;
  const dmy = seg.match(/(\d{1,2})[/\-](\d{1,2})[/\-](\d{4})/);
  if (dmy) return `${dmy[3]}-${dmy[2].padStart(2, "0")}-${dmy[1].padStart(2, "0")}`;
  const kata = seg.match(/(\d{1,2})\s+([a-z]+)\s+(\d{4})/i);
  if (kata) {
    const bln = BULAN_ID[kata[2].toLowerCase()];
    if (bln) return `${kata[3]}-${bln}-${kata[1].padStart(2, "0")}`;
  }
  return null;
}

const yaTidak = (col: string, frasa: string, tahap: Tahap[]): { col: string; pola: RegExp; nilai: string; tahap: Tahap[] }[] => [
  { col, pola: new RegExp(`\\b(?:tidak(?: ada)? ${frasa}|belum(?: ada)? ${frasa}|${frasa} tidak|${frasa} belum|bukan ${frasa})\\b`, "i"), nilai: "Tidak", tahap },
  { col, pola: new RegExp(`\\b(?:${frasa} ya|${frasa} ada|ada ${frasa}|${frasa})\\b`, "i"), nilai: "Ya", tahap },
];

const TEKS_BUMIL: [string, string][] = [
  ["catatan_pemantauan_ibu_hamil", "(?:catatan pemantauan|catatan pantau|pemantauan)"],
  ["catatan_pendampingan_ibu_hamil", "(?:catatan pendampingan|catatan damping|pendampingan)"],
  ["hasil_tindak_lanjut_skrining_tbc", "(?:hasil tindak lanjut skrining tbc|tindak lanjut tbc)"],
  ["catatan_kunjungan_rumah_gizi", "(?:catatan kunjungan rumah gizi|kunjungan rumah gizi)"],
  ["nama_pendamping_ttd", "(?:nama pendamping ttd|nama pendamping)"],
  ["hubungan_pendamping_ttd", "(?:hubungan pendamping ttd|hubungan pendamping)"],
  ["riwayat_penyakit_ibu", "riwayat penyakit"],
  ["risiko_4t", "risiko 4t"],
];

const TEKS_NIFAS: [string, string][] = [
  ["status_tindak_lanjut_kunjungan_bersalin", "(?:tindak lanjut kunjungan bersalin|tindak lanjut bersalin)"],
  ["catatan_tindak_lanjut_bersalin", "(?:catatan tindak lanjut bersalin|catatan bersalin)"],
  ["catatan_pemantauan_kondisi_nifas", "(?:catatan pemantauan kondisi nifas|catatan kondisi nifas)"],
  ["catatan_tanda_bahaya_nifas", "(?:catatan tanda bahaya nifas|catatan bahaya nifas)"],
  ["catatan_tindak_lanjut_nifas", "(?:catatan tindak lanjut nifas|tindak lanjut nifas)"],
];

const TEKS_DEWASA: [string, string][] = [
  ["riwayat_ptm_sendiri", "(?:riwayat ptm sendiri|ptm sendiri|riwayat penyakit sendiri)"],
  ["riwayat_ptm_keluarga", "(?:riwayat ptm keluarga|ptm keluarga|riwayat penyakit keluarga)"],
  ["perilaku_merokok", "(?:perilaku merokok|kebiasaan merokok|merokok)"],
  ["pola_diet_ggl", "(?:pola diet ggl|diet ggl|pola makan|diet)"],
];

const POLA_KATEGORI: { col: string; pola: RegExp; nilai: string; tahap: Tahap[] }[] = [
  // Balita (prioritaskan deteksi asi_eksklusif & imunisasi_dasar_lengkap, tahan imbuhan -nya)
  { col: "imunisasi_dasar_lengkap", pola: /\b(?:belum imunisasi(?:nya)?|imunisasi(?:nya)?(?: dasar)?(?: lengkap(?:nya)?)? (?:tidak|belum)|imunisasi(?:nya)? tidak)\b/i, nilai: "Tidak", tahap: ["balita"] },
  { col: "imunisasi_dasar_lengkap", pola: /\b(?:imunisasi(?:nya)? dasar lengkap(?:nya)?|imunisasi(?:nya)? lengkap(?:nya)?|semua lengkap(?:nya)?|imunisasi(?:nya)? ya)\b/i, nilai: "Ya", tahap: ["balita"] },
  { col: "asi_eksklusif", pola: /\b(?:asi(?:nya)?(?: eksklusif(?:nya)?)? sedang berjalan|masih asi(?:nya)?)\b/i, nilai: "Sedang Berjalan", tahap: ["balita"] },
  { col: "asi_eksklusif", pola: /\b(?:tidak asi(?:nya)? eksklusif(?:nya)?|asi(?:nya)?(?: eksklusif(?:nya)?)? tidak)\b/i, nilai: "Tidak", tahap: ["balita"] },
  { col: "asi_eksklusif", pola: /\b(?:asi(?:nya)? eksklusif(?:nya)? ya|asi(?:nya)? eksklusif(?:nya)?|asi(?:nya)? ya|asia)\b/i, nilai: "Ya", tahap: ["balita"] },
  // Ibu Hamil - Utama & Kategori lengkap
  { col: "status_gula_darah", pola: /\bgula darah tinggi\b/i, nilai: "Tinggi", tahap: ["ibu hamil"] },
  { col: "status_gula_darah", pola: /\bgula darah normal\b/i, nilai: "Normal", tahap: ["ibu hamil"] },
  { col: "is_ada_tanda_bahaya", pola: /\b(?:tidak ada tanda bahaya|tanda bahaya tidak)\b/i, nilai: "Tidak", tahap: ["ibu hamil"] },
  { col: "is_ada_tanda_bahaya", pola: /\b(?:ada tanda bahaya ya|ada tanda bahaya|tanda bahaya ada|tanda bahaya ya)\b/i, nilai: "Ya", tahap: ["ibu hamil"] },
  { col: "status_kunjungan_anc", pola: /\b(?:kunjungan anc sesuai jadwal|anc sesuai|anc tepat waktu|sesuai jadwal)\b/i, nilai: "Sesuai Jadwal", tahap: ["ibu hamil"] },
  { col: "status_kunjungan_anc", pola: /\b(?:kunjungan anc terlambat|anc terlambat|anc telat|terlambat)\b/i, nilai: "Terlambat", tahap: ["ibu hamil"] },
  { col: "status_kunjungan_anc", pola: /\b(?:kunjungan anc rujukan|anc rujukan|anc dirujuk)\b/i, nilai: "Rujukan", tahap: ["ibu hamil"] },
  { col: "status_keikutsertaan_kelas_ibu_hamil", pola: /\b(?:kelas ibu hamil tidak aktif|kelas ibu tidak aktif|nggak ikut kelas|tidak aktif)\b/i, nilai: "Tidak Aktif", tahap: ["ibu hamil"] },
  { col: "status_keikutsertaan_kelas_ibu_hamil", pola: /\b(?:kelas ibu hamil aktif|kelas ibu aktif|kelas bumil aktif|ikut kelas)\b/i, nilai: "Aktif", tahap: ["ibu hamil"] },
  { col: "rencana_metode_kb", pola: /\b(?:rencana(?: metode)? kb )?belum memilih\b/i, nilai: "Belum Memilih", tahap: ["ibu hamil"] },
  { col: "rencana_metode_kb", pola: /\b(?:rencana(?: metode)? kb )?implan\b/i, nilai: "Implan", tahap: ["ibu hamil"] },
  { col: "rencana_metode_kb", pola: /\b(?:rencana(?: metode)? kb )?pil\b/i, nilai: "Pil", tahap: ["ibu hamil"] },
  { col: "status_skrining_tbc", pola: /\b(?:skrining tbc suspek|tbc suspek|tb suspek|terduga tbc|suspek tbc)\b/i, nilai: "Suspek", tahap: ["ibu hamil"] },
  { col: "status_skrining_tbc", pola: /\b(?:skrining tbc negatif|tbc negatif|tb negatif|tb aman|negatif tbc)\b/i, nilai: "Negatif", tahap: ["ibu hamil"] },
  { col: "status_skrining_tbc", pola: /\b(?:belum skrining tbc|skrining tbc belum|tbc belum)\b/i, nilai: "Belum", tahap: ["ibu hamil"] },
  { col: "status_kepatuhan_konsumsi_ttd", pola: /\b(?:kepatuhan|konsumsi) ttd tidak patuh\b|\bttd tidak patuh\b/i, nilai: "Tidak Patuh", tahap: ["ibu hamil"] },
  { col: "status_kepatuhan_konsumsi_ttd", pola: /\b(?:kepatuhan|konsumsi) ttd patuh\b|\bttd patuh\b/i, nilai: "Patuh", tahap: ["ibu hamil"] },
  { col: "status_rujukan_faskes", pola: /\brujukan faskes dirujuk\b|\bdirujuk\b/i, nilai: "Dirujuk", tahap: ["ibu hamil"] },
  { col: "status_rujukan_faskes", pola: /\brujukan faskes tidak\b/i, nilai: "Tidak", tahap: ["ibu hamil"] },
  ...yaTidak("is_riwayat_keguguran", "(?:riwayat keguguran|pernah keguguran)", ["ibu hamil"]),
  ...yaTidak("status_pendataan_ibu_hamil", "pendataan(?: ibu hamil)?", ["ibu hamil"]),
  ...yaTidak("status_pemantauan_ibu_hamil", "pemantauan ibu hamil", ["ibu hamil"]),
  ...yaTidak("status_pendampingan_ibu_hamil", "pendampingan ibu hamil", ["ibu hamil"]),
  ...yaTidak("status_konseling_kb_kehamilan", "konseling kb(?: kehamilan)?", ["ibu hamil"]),
  { col: "is_gejala_batuk_lama", pola: /\b(?:tidak batuk lama|nggak batuk lama|tidak ada gejala batuk lama|batuk lama tidak)\b/i, nilai: "Tidak", tahap: ["ibu hamil"] },
  { col: "is_gejala_batuk_lama", pola: /\b(?:batuk lama ya|ada batuk lama|batuk 2 minggu|gejala batuk lama)\b/i, nilai: "Ya", tahap: ["ibu hamil"] },
  { col: "is_kontak_serumah_tbc", pola: /\b(?:tidak kontak serumah|nggak kontak tbc|kontak serumah tidak|kontak tb tidak)\b/i, nilai: "Tidak", tahap: ["ibu hamil"] },
  { col: "is_kontak_serumah_tbc", pola: /\b(?:kontak serumah ya|serumah tbc|kontak tb ya|kontak serumah tbc)\b/i, nilai: "Ya", tahap: ["ibu hamil"] },
  { col: "status_ibu_hamil_kek", pola: /\b(?:tidak kek|nggak kek|bukan kek|ibu kek tidak)\b/i, nilai: "Tidak", tahap: ["ibu hamil"] },
  { col: "status_ibu_hamil_kek", pola: /\b(?:bumil kek|ibu kek|kek ya|kurang energi kronis|ibu hamil kek|hamil kek)\b/i, nilai: "Ya", tahap: ["ibu hamil"] },
  ...yaTidak("status_kekurangan_berat_badan_ibu", "kekurangan berat badan(?: ibu)?", ["ibu hamil"]),
  { col: "status_pemberian_mt_ibu_hamil", pola: /\b(?:tidak dapat mt|nggak dikasih mt|pemberian mt tidak|mt bumil tidak)\b/i, nilai: "Tidak", tahap: ["ibu hamil"] },
  { col: "status_pemberian_mt_ibu_hamil", pola: /\b(?:pemberian mt ya|dapat mt|dikasih mt|mt bumil ya)\b/i, nilai: "Ya", tahap: ["ibu hamil"] },
  ...yaTidak("status_kunjungan_rumah_gizi", "kunjungan rumah gizi", ["ibu hamil"]),
  ...yaTidak("is_terindikasi_cemas", "(?:terindikasi )?cemas", ["ibu hamil"]),
  ...yaTidak("status_kesiapan_persalinan", "kesiapan persalinan", ["ibu hamil"]),
  ...yaTidak("is_ada_tabungan_bersalin", "tabungan bersalin", ["ibu hamil"]),
  ...yaTidak("is_ada_jkn", "(?:punya |ada )?jkn", ["ibu hamil"]),
  ...yaTidak("is_dokumen_siap", "dokumen siap", ["ibu hamil"]),
  ...yaTidak("status_kesiapan_calon_pendonor", "(?:kesiapan )?calon pendonor", ["ibu hamil"]),
  ...yaTidak("is_kendaraan_siap", "kendaraan siap", ["ibu hamil"]),
  ...yaTidak("is_stiker_p4k_tertempel", "stiker p4k(?: tertempel)?", ["ibu hamil"]),
  ...yaTidak("is_janin_aktif", "janin aktif", ["ibu hamil"]),
  { col: "status_edukasi_tanda_bahaya_kehamilan", pola: /\b(?:belum edukasi tanda bahaya|edukasi tanda bahaya tidak)\b/i, nilai: "Tidak", tahap: ["ibu hamil"] },
  { col: "status_edukasi_tanda_bahaya_kehamilan", pola: /\b(?:edukasi tanda bahaya ya|sudah edukasi bahaya|edukasi tanda bahaya kehamilan)\b/i, nilai: "Ya", tahap: ["ibu hamil"] },
  ...yaTidak("status_edukasi_kunjungan_rumah", "edukasi kunjungan rumah", ["ibu hamil"]),
  ...yaTidak("status_evaluasi_kunjungan_rumah", "evaluasi kunjungan rumah", ["ibu hamil"]),
  ...yaTidak("status_pencatatan_kunjungan_rumah", "pencatatan kunjungan rumah", ["ibu hamil"]),
  ...yaTidak("status_pelaporan_layanan_luar_gedung", "pelaporan layanan luar gedung", ["ibu hamil"]),
  // Ibu Nifas
  { col: "status_kunjungan_kf1", pola: /\b(?:kf\s*1 belum|belum kf\s*1|kf\s*1 tidak)\b/i, nilai: "Tidak", tahap: ["ibu nifas"] },
  { col: "status_kunjungan_kf1", pola: /\b(?:kf\s*1 sudah|sudah kf\s*1|kf\s*1 ya)\b/i, nilai: "Ya", tahap: ["ibu nifas"] },
  { col: "status_kunjungan_kf2", pola: /\b(?:kf\s*2 belum|belum kf\s*2|kf\s*2 tidak)\b/i, nilai: "Tidak", tahap: ["ibu nifas"] },
  { col: "status_kunjungan_kf2", pola: /\b(?:kf\s*2 sudah|sudah kf\s*2|kf\s*2 ya)\b/i, nilai: "Ya", tahap: ["ibu nifas"] },
  { col: "status_kunjungan_kf3", pola: /\b(?:kf\s*3 belum|belum kf\s*3|kf\s*3 tidak)\b/i, nilai: "Tidak", tahap: ["ibu nifas"] },
  { col: "status_kunjungan_kf3", pola: /\b(?:kf\s*3 sudah|sudah kf\s*3|kf\s*3 ya)\b/i, nilai: "Ya", tahap: ["ibu nifas"] },
  { col: "status_kunjungan_kf4", pola: /\b(?:kf\s*4 belum|belum kf\s*4|kf\s*4 tidak)\b/i, nilai: "Tidak", tahap: ["ibu nifas"] },
  { col: "status_kunjungan_kf4", pola: /\b(?:kf\s*4 sudah|sudah kf\s*4|kf\s*4 ya)\b/i, nilai: "Ya", tahap: ["ibu nifas"] },
  { col: "status_pemantauan_tanda_bahaya_nifas", pola: /\b(?:tidak ada tanda bahaya nifas|tanda bahaya nifas tidak)\b/i, nilai: "Tidak", tahap: ["ibu nifas"] },
  { col: "status_pemantauan_tanda_bahaya_nifas", pola: /\b(?:ada tanda bahaya nifas|tanda bahaya nifas ya)\b/i, nilai: "Ya", tahap: ["ibu nifas"] },
  ...yaTidak("status_belum_mendapat_pelayanan_bersalin", "(?:belum mendapat pelayanan bersalin|belum pelayanan bersalin)", ["ibu nifas"]),
  ...yaTidak("status_pendataan_ibu_nifas", "(?:pendataan ibu nifas|pendataan nifas)", ["ibu nifas"]),
  ...yaTidak("status_belum_mendapat_pelayanan_nifas", "(?:belum mendapat pelayanan nifas|belum pelayanan nifas)", ["ibu nifas"]),
  ...yaTidak("status_pemantauan_kondisi_umum_nifas", "(?:pemantauan kondisi umum nifas|kondisi umum nifas)", ["ibu nifas"]),
  ...yaTidak("status_pemantauan_risiko_penularan", "(?:pemantauan risiko penularan|risiko penularan)", ["ibu nifas"]),
  ...yaTidak("status_edukasi_perawatan_bayi", "(?:edukasi perawatan bayi|perawatan bayi)", ["ibu nifas"]),
  ...yaTidak("status_edukasi_asi_eksklusif_nifas", "(?:edukasi asi eksklusif nifas|edukasi asi eksklusif|edukasi asi)", ["ibu nifas"]),
  ...yaTidak("status_edukasi_kb_pascapersalinan", "(?:edukasi kb pascapersalinan|edukasi kb)", ["ibu nifas"]),
  { col: "status_tindak_lanjut_kunjungan_nifas", pola: /\b(?:tindak lanjut kunjungan nifas selesai|kunjungan nifas selesai)\b/i, nilai: "Selesai", tahap: ["ibu nifas"] },
  { col: "status_tindak_lanjut_kunjungan_nifas", pola: /\b(?:tindak lanjut kunjungan nifas terjadwal|kunjungan nifas terjadwal)\b/i, nilai: "Terjadwal", tahap: ["ibu nifas"] },
  // Dewasa
  { col: "perilaku_merokok", pola: /\b(?:tidak merokok|bukan perokok)\b/i, nilai: "Tidak", tahap: ["dewasa"] },
  { col: "perilaku_merokok", pola: /\b(?:merokok|perokok)\b/i, nilai: "Ya", tahap: ["dewasa"] },
  // Lansia
  { col: "riwayat_hipertensi", pola: /\b(?:tidak(?: ada)?(?: riwayat)? hipertensi|hipertensi tidak)\b/i, nilai: "Tidak", tahap: ["lansia"] },
  { col: "riwayat_hipertensi", pola: /\b(?:(?:ada )?riwayat hipertensi|hipertensi ya)\b/i, nilai: "Ya", tahap: ["lansia"] },
  { col: "riwayat_diabetes", pola: /\b(?:tidak(?: ada)?(?: riwayat)? diabetes|diabetes tidak)\b/i, nilai: "Tidak", tahap: ["lansia"] },
  { col: "riwayat_diabetes", pola: /\b(?:(?:ada )?riwayat diabetes|diabetes ya)\b/i, nilai: "Ya", tahap: ["lansia"] },
  { col: "status_kemandirian", pola: /\bketergantungan total\b/i, nilai: "Ketergantungan Total", tahap: ["lansia"] },
  { col: "status_kemandirian", pola: /\bketergantungan berat\b/i, nilai: "Ketergantungan Berat", tahap: ["lansia"] },
  { col: "status_kemandirian", pola: /\bketergantungan sedang\b/i, nilai: "Ketergantungan Sedang", tahap: ["lansia"] },
  { col: "status_kemandirian", pola: /\bketergantungan ringan\b/i, nilai: "Ketergantungan Ringan", tahap: ["lansia"] },
  { col: "status_kemandirian", pola: /\bmandiri\b/i, nilai: "Mandiri", tahap: ["lansia"] },
  { col: "keluhan_utama_lansia", pola: /\b(?:keluhan pusing|pusing)\b/i, nilai: "Pusing", tahap: ["lansia"] },
  { col: "keluhan_utama_lansia", pola: /\b(?:nyeri sendi|sakit sendi)\b/i, nilai: "Nyeri Sendi", tahap: ["lansia"] },
  { col: "keluhan_utama_lansia", pola: /\b(?:lemas|lemah)\b/i, nilai: "Lemas", tahap: ["lansia"] },
];

export function parseSuara(tahap: Tahap, transkrip: string): HasilParse {
  if (!TAHAP.includes(tahap)) throw new Error("Tahap tidak dikenal.");
  const tRaw = kataKeAngka(transkrip);
  const t = bersihkanFiller(tRaw);
  const fields: Record<string, string> = {};
  const ambigu: string[] = [];
  for (const p of POLA.filter((x) => x.tahap.includes(tahap))) {
    const m = t.match(new RegExp(`${p.kata}[^\\d]{0,15}?(\\d+(?:\\.\\d+)?)`, "i"));
    if (m) fields[p.col] = m[1];
    else if (new RegExp(p.kata, "i").test(t)) ambigu.push(p.col); // keyword heard, number missing
  }
  for (const p of POLA_KATEGORI.filter((x) => x.tahap.includes(tahap))) {
    if (!(p.col in fields) && p.pola.test(t)) fields[p.col] = p.nilai;
  }
  if (tahap === "ibu hamil") {
    const r4t = t.match(/\b(?:deteksi )?(?:risiko (?:4\s*t|4\s*te|empat te)|4\s*t|4\s*te|empat te)\s+([^,.;]+)/i);
    if (r4t) {
      const sisa = r4t[1].trim();
      if (/^(?:tidak|bukan|aman|nggak)\b/i.test(sisa)) {
        fields.status_deteksi_risiko_4t = "Tidak";
      } else if (/^(?:ya|iya|ada)\b/i.test(sisa)) {
        fields.status_deteksi_risiko_4t = "Ya";
      } else if (sisa) {
        fields.status_deteksi_risiko_4t = "Ya";
        fields.risiko_4t = sisa;
      }
    }
    const hphtM = t.match(/\b(?:hpht|haid terakhir)\s+([^,.;]+)/i);
    if (hphtM) {
      const tgl = parseTanggalIndo(hphtM[1]);
      if (tgl) fields.hpht = tgl;
    }
    const hplM = t.match(/\b(?:perkiraan tanggal lahir|perkiraan lahir|hpl)\s+([^,.;]+)/i);
    if (hplM) {
      const tgl = parseTanggalIndo(hplM[1]);
      if (tgl) fields.tgl_perkiraan_lahir = tgl;
    }
    for (const [col, kata] of TEKS_BUMIL) {
      const m = tRaw.match(new RegExp(`\\b${kata}\\s+([^,.;]+)`, "i"));
      if (m) {
        let isi = m[1].trim();
        if (col === "catatan_pemantauan_ibu_hamil" || col === "catatan_pendampingan_ibu_hamil") {
          const toks = isi.split(/\s+/);
          const hasil: string[] = [];
          for (let i = 0; i < toks.length; i++) {
            const w = toks[i].toLowerCase();
            if (i < 4 && w === "ibu" && toks[i + 1]?.toLowerCase() === "hamil") { i++; continue; }
            if (i < 4 && (w === "bumil" || w === "nya")) continue;
            hasil.push(toks[i]);
          }
          isi = hasil.join(" ").trim();
        }
        if (isi) fields[col] = isi;
      }
    }
    const keg: string[] = [];
    if (/\bkunjungan anc\b/i.test(t)) keg.push("anc");
    if (/\bkelas ibu hamil\b/i.test(t)) keg.push("kelas");
    if (/\bmakanan tambahan\b/i.test(t)) keg.push("mt");
    if (/\bkunjungan rumah gizi\b/i.test(t)) keg.push("gizi");
    if (keg.length > 0) fields.kegiatan_ibu_hamil = keg.join(",");
  }
  if (tahap === "ibu nifas") {
    for (const [col, kata] of TEKS_NIFAS) {
      const m = tRaw.match(new RegExp(`\\b${kata}\\s+([^,.;]+)`, "i"));
      if (m) fields[col] = m[1].trim();
    }
  }
  if (tahap === "dewasa") {
    const semuaKata = TEKS_DEWASA.map(([, k]) => k).join("|");
    for (const [col, kata] of TEKS_DEWASA) {
      const m = tRaw.match(new RegExp(`\\b${kata}\\s+(.+?)(?=\\s+(?:${semuaKata})\\b|[,.;]|$)`, "i"));
      if (m) fields[col] = m[1].trim();
    }
  }
  if (tahap === "lansia") {
    const kel = tRaw.match(POLA_KELUHAN);
    if (kel) {
      const kata = kel[1].trim().split(/\s+/);
      const bersih = kata.filter((w, i) => !(i < 4 && /^(?:utama|utamanya)$/i.test(w))).join(" ").trim();
      if (bersih) fields.keluhan_utama_lansia = bersih;
    }
  }
  if (["ibu hamil", "dewasa", "lansia"].includes(tahap)) {
    const b = t.match(TENSI);
    if (b) { fields.tensi_sistolik = b[1]; fields.tensi_diastolik = b[2]; }
    else {
      const sis = t.match(SISTOLIK);
      const dia = t.match(DIASTOLIK);
      if (sis) fields.tensi_sistolik = sis[1];
      if (dia) fields.tensi_diastolik = dia[1];
      if (!sis && !dia && new RegExp(TENSI_KATA, "i").test(t)) ambigu.push("tensi_sistolik");
    }
  }
  return { fields, ambigu, teksAngka: t };
}
