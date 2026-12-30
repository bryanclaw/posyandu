import { kataKeAngka, parseSuara } from "../src/server/suara";
let gagal = 0;
const sama = (a: unknown, b: unknown, n: string) => { const ok = JSON.stringify(a) === JSON.stringify(b); if (!ok) { gagal++; console.log("GAGAL", n, JSON.stringify(a), "!=", JSON.stringify(b)); } };
sama(kataKeAngka("sembilan koma empat"), "9.4", "koma");
sama(kataKeAngka("enam puluh delapan"), "68", "puluh");
sama(kataKeAngka("seratus enam puluh lima"), "165", "seratus");
sama(kataKeAngka("dua belas"), "12", "belas");
sama(kataKeAngka("sebelas koma dua lima"), "11.25", "koma panjang");
sama(parseSuara("balita", "Berat sembilan koma empat kilo, panjang enam puluh delapan, lingkar kepala 44").fields,
  { panjang_tinggi_badan_cm: "68", berat_badan_kg: "9.4", lingkar_kepala_cm: "44" }, "balita");
sama(parseSuara("dewasa", "berat 68 tinggi seratus enam puluh lima tekanan darah seratus dua puluh per delapan puluh").fields,
  { berat_badan: "68", tinggi_badan: "165", tensi_sistolik: "120", tensi_diastolik: "80" }, "dewasa");
sama(parseSuara("balita", "berat badan anak ini").ambigu, ["berat_badan_kg"], "ambigu");
// 1. Ekstraksi pilihan kategori di seluruh tahap kehidupan
sama(parseSuara("balita", "imunisasi lengkap asi eksklusif").fields,
  { imunisasi_dasar_lengkap: "Ya", asi_eksklusif: "Ya" }, "kategori balita ya");
sama(parseSuara("balita", "imunisasi dasar lengkap asi sedang berjalan").fields,
  { imunisasi_dasar_lengkap: "Ya", asi_eksklusif: "Sedang Berjalan" }, "kategori balita sedang berjalan");
sama(parseSuara("balita", "belum imunisasi tidak asi eksklusif").fields,
  { imunisasi_dasar_lengkap: "Tidak", asi_eksklusif: "Tidak" }, "kategori balita tidak");
sama(parseSuara("balita", "imunisasi ya masih asi").fields,
  { imunisasi_dasar_lengkap: "Ya", asi_eksklusif: "Sedang Berjalan" }, "kategori balita alias");
sama(parseSuara("balita", "semua lengkap asia").fields,
  { imunisasi_dasar_lengkap: "Ya", asi_eksklusif: "Ya" }, "kategori balita homofon asia semua lengkap");
sama(parseSuara("balita", "asi ya").fields,
  { asi_eksklusif: "Ya" }, "kategori balita asi ya");
// 4. Pembersihan filler words & toleransi imbuhan -nya
sama(parseSuara("balita", "eh anu beratnya eh bentar sembilan koma empat sih terus panjang kayaknya enam puluh delapan").fields,
  { panjang_tinggi_badan_cm: "68", berat_badan_kg: "9.4" }, "filler words berat panjang");
sama(parseSuara("balita", "imunisasi lengkapnya tidak, nah asinya sedang berjalan gitu").fields,
  { imunisasi_dasar_lengkap: "Tidak", asi_eksklusif: "Sedang Berjalan" }, "imbuhan nya tidak & sedang berjalan");
sama(parseSuara("balita", "emm imunisasinya lengkap terus asinya ya dong").fields,
  { imunisasi_dasar_lengkap: "Ya", asi_eksklusif: "Ya" }, "imbuhan nya lengkap & asi ya");
sama(parseSuara("balita", "kira-kira berat sekitar 10 apa ya").fields,
  { berat_badan_kg: "10" }, "filler multi-kata apa ya & kira-kira");
sama(parseSuara("balita", "nilainya 15 deh").fields,
  { lila_cm: "15" }, "homofon nilainya -> lila_cm");
sama(parseSuara("balita", "lilanya 14").fields,
  { lila_cm: "14" }, "homofon lilanya -> lila_cm");
sama(parseSuara("balita", "berat badannya kalau nggak salah 20").fields,
  { berat_badan_kg: "20" }, "filler kalau nggak salah");
sama(parseSuara("balita", "ASI eksklusifnya sedang berjalan").fields,
  { asi_eksklusif: "Sedang Berjalan" }, "asi eksklusifnya sedang berjalan");
sama(parseSuara("ibu hamil", "tidak ada tanda bahaya janin aktif").fields,
  { is_ada_tanda_bahaya: "Tidak", is_janin_aktif: "Ya" }, "kategori ibu hamil");
sama(parseSuara("ibu nifas", "kf 1 sudah kf 2 belum tidak ada tanda bahaya nifas").fields,
  { status_kunjungan_kf1: "Ya", status_kunjungan_kf2: "Tidak", status_pemantauan_tanda_bahaya_nifas: "Tidak" }, "kategori ibu nifas");
sama(parseSuara("ibu nifas", "edukasi perawatan bayi ya, kunjungan nifas selesai, catatan bersalin diisi kalau ada keluhan").fields,
  { status_edukasi_perawatan_bayi: "Ya", status_tindak_lanjut_kunjungan_nifas: "Selesai", catatan_tindak_lanjut_bersalin: "diisi kalau ada keluhan" }, "ibu nifas isian lainnya");
sama(parseSuara("dewasa", "tidak merokok").fields,
  { perilaku_merokok: "Tidak" }, "kategori dewasa");
sama(parseSuara("dewasa", "riwayat ptm sendiri hipertensi, pola diet ggl tinggi garam").fields,
  { riwayat_ptm_sendiri: "hipertensi", pola_diet_ggl: "tinggi garam" }, "dewasa isian lainnya");
sama(parseSuara("lansia", "keluhan pusing").fields,
  { keluhan_utama_lansia: "pusing" }, "kategori lansia");
sama(parseSuara("lansia", "tensi 130 80 perut 88 kolestrol 210 asam urat enam koma lima").fields,
  { lingkar_perut: "88", kolesterol_total: "210", asam_urat: "6.5", tensi_sistolik: "130", tensi_diastolik: "80" }, "lansia lengkap");
sama(parseSuara("lansia", "sistolik 140 diastolik 90 skor adl 18 skor amt 9 skor depresi 4").fields,
  { skor_adl: "18", skor_amt: "9", skor_gds: "4", tensi_sistolik: "140", tensi_diastolik: "90" }, "lansia tensi terpisah & skor");
sama(parseSuara("lansia", "keluhan utama pusing dan pegal").fields,
  { keluhan_utama_lansia: "pusing dan pegal" }, "lansia keluhan bebas");
sama(parseSuara("lansia", "keluhan utamanya batuk").fields,
  { keluhan_utama_lansia: "batuk" }, "lansia keluhan utamanya");
sama(parseSuara("lansia", "keluhannya utama pusing").fields,
  { keluhan_utama_lansia: "pusing" }, "lansia keluhannya utama");
sama(parseSuara("lansia", "adel 18 amd 9 gps 3").fields,
  { skor_adl: "18", skor_amt: "9", skor_gds: "3" }, "lansia homofon skor");
sama(parseSuara("ibu hamil", "hpht 12 mei 2026 gula darah tinggi kepatuhan ttd patuh").fields,
  { status_gula_darah: "Tinggi", status_kepatuhan_konsumsi_ttd: "Patuh", hpht: "2026-05-12" }, "ibu hamil utama & kategori");
sama(parseSuara("ibu hamil", "kunjungan anc sesuai jadwal, kelas ibu hamil aktif").fields,
  { status_kunjungan_anc: "Sesuai Jadwal", status_keikutsertaan_kelas_ibu_hamil: "Aktif", kegiatan_ibu_hamil: "anc,kelas" }, "ibu hamil anc & kegiatan");
sama(parseSuara("ibu hamil", "risiko 4t terlalu muda").fields,
  { status_deteksi_risiko_4t: "Ya", risiko_4t: "terlalu muda" }, "ibu hamil risiko 4t teks");
sama(parseSuara("ibu hamil", "empat te aman").fields,
  { status_deteksi_risiko_4t: "Tidak" }, "ibu hamil empat te aman");
sama(parseSuara("ibu hamil", "tb aman batuk 2 minggu bumil kek dapat mt").fields,
  { status_skrining_tbc: "Negatif", is_gejala_batuk_lama: "Ya", status_ibu_hamil_kek: "Ya", status_pemberian_mt_ibu_hamil: "Ya" }, "ibu hamil bahasa sehari-hari");
sama(parseSuara("ibu hamil", "jumlah hadir 4 kali, catatan pemantauan ibu hamil rutin minum vitamin").fields,
  { jumlah_kehadiran_kelas_ibu_hamil: "4", status_pemantauan_ibu_hamil: "Ya", catatan_pemantauan_ibu_hamil: "rutin minum vitamin" }, "ibu hamil jumlah hadir & pemantauan");
sama(parseSuara("ibu hamil", "hubungan pendamping ttd ibu").fields,
  { hubungan_pendamping_ttd: "ibu" }, "ibu hamil hubungan pendamping tanpa overlap nama");
sama(parseSuara("ibu hamil", "catatan pemantauan diisi kalau ada keluhan").fields,
  { catatan_pemantauan_ibu_hamil: "diisi kalau ada keluhan" }, "ibu hamil pertahankan kata kalau");
sama(parseSuara("lansia", "riwayat hipertensi ya tidak ada diabetes mandiri").fields,
  { riwayat_hipertensi: "Ya", riwayat_diabetes: "Tidak", status_kemandirian: "Mandiri" }, "lansia kategori");
// 2. Toleransi salah dengar (homofon Web Speech API)
sama(parseSuara("balita", "ialah empat belas koma lima").fields,
  { lila_cm: "14.5" }, "homofon ialah");
sama(parseSuara("balita", "lyla empat belas koma lima").fields,
  { lila_cm: "14.5" }, "homofon lyla");
sama(parseSuara("ibu hamil", "lingkar lengan 24").fields,
  { lila_cm: "24" }, "homofon lingkar lengan");
// 3. Cegah false-positive pada LiLA
sama(parseSuara("balita", "kalau kepalanya 44").fields,
  {}, "lila tanpa false positive");
sama(parseSuara("balita", "lila tiga belas koma dua").fields,
  { lila_cm: "13.2" }, "lila valid");
sama(parseSuara("balita", "lingkar lengan atas 15").fields,
  { lila_cm: "15" }, "lingkar lengan atas valid");
console.log(gagal ? `${gagal} gagal` : "semua lolos");
process.exit(gagal ? 1 : 0);
