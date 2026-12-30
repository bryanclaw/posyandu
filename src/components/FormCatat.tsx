"use client";
import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { SKEMA } from "@/server/skema";
import { label, OPSI } from "@/lib/label";
import { TAHAP, TABEL, UTAMA, kolomLain, bolehTahap, cap, type Tahap } from "@/lib/tahap";
import { cekAnomali, angka, type Asal } from "@/lib/validasi";
import { statusNtob } from "@/lib/ntob";
import { ymd } from "@/lib/tanggal";

type Props = { warga: { id: string; jk: string; tahap: Tahap }; riwayat: { tanggal: string; berat: number | null; panjang: number | null }[] };
// Minimal typing for the browser speech API (not in the default TS DOM lib).
type HasilSpeech = { isFinal?: boolean; 0: { transcript: string; confidence: number } };
type Rekaman = {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  onstart: () => void;
  onend: () => void;
  onerror: () => void;
  onresult: (e: { results: ArrayLike<HasilSpeech> }) => void;
  start: () => void;
  stop: () => void;
};
type Ctor = new () => Rekaman;
type ModeRekam = "idle" | "rekam" | "jeda";
const ALIAS_SUARA: Record<string, string> = {
  imunisasi_dasar_lengkap: "status_imunisasi_dasar_lengkap",
  asi_eksklusif: "status_asi_eksklusif",
  lila_cm: "lingkar_lengan_atas_cm",
  lingkar_perut_cm: "lingkar_perut",
  keluhan_utama: "keluhan_utama_lansia",
  perkiraan_tanggal_lahir: "tgl_perkiraan_lahir",
  hpl: "tgl_perkiraan_lahir",
  gula_darah: "status_gula_darah",
  ada_tanda_bahaya: "is_ada_tanda_bahaya",
};
const KET = { N: "berat naik dari bulan lalu", T: "berat tidak naik", O: "bulan lalu tidak ditimbang", B: "penimbangan pertama" };
const KEGIATAN: [string, string][] = [["anc", "Kunjungan ANC"], ["kelas", "Kelas ibu hamil"], ["mt", "Makanan tambahan"], ["gizi", "Kunjungan rumah gizi"]];
const CHIP_PMT = ["Bubur kacang hijau", "Telur rebus", "Biskuit PMT"];
const CHIP_TOPIK = ["ASI eksklusif & MP-ASI", "Gizi seimbang", "Pencegahan stunting"];
const PETUNJUK_BUMIL: Record<string, string> = {
  kehamilan_ke: "Isi urutan kehamilan ibu saat ini (misal: 1 untuk hamil pertama).",
  jumlah_anak_hidup: "Isi jumlah anak yang lahir dan hidup sampai sekarang (isi 0 jika belum ada).",
  hpht: "Pilih tanggal hari pertama haid terakhir ibu (bisa dilihat di halaman depan Buku KIA).",
  tgl_perkiraan_lahir: "Pilih taksiran tanggal persalinan (HPL) yang tertulis di Buku KIA.",
  tensi_sistolik: "Isi angka tensi atas (sistolik) hasil pengukuran hari ini.",
  tensi_diastolik: "Isi angka tensi bawah (diastolik) hasil pengukuran hari ini.",
  status_gula_darah: "Pilih 'Tinggi' kalau hasil cek gula darah ibu di atas batas normal, atau 'Normal' jika aman.",
  is_ada_tanda_bahaya: "Pilih 'Ya' kalau ibu mengeluh tanda bahaya (pusing berat, perdarahan, bengkak, demam tinggi) agar segera dirujuk.",
  is_riwayat_keguguran: "Pilih 'Ya' kalau ibu pernah mengalami keguguran sebelumnya.",
  status_pendataan_ibu_hamil: "Pilih 'Ya' kalau data kehamilan ibu sudah dicatat lengkap.",
  status_deteksi_risiko_4t: "Pilih 'Ya' kalau usia ibu < 20 thn, > 35 thn, jarak anak < 2 thn, atau jumlah anak > 3.",
  status_pemantauan_ibu_hamil: "Pilih 'Ya' kalau ibu sudah dipantau kondisinya pada kunjungan ini.",
  catatan_pemantauan_ibu_hamil: "Diisi kalau ada catatan singkat hasil pemantauan ibu hari ini.",
  status_pendampingan_ibu_hamil: "Pilih 'Ya' kalau ibu mendapat pendampingan dari kader atau keluarga.",
  catatan_pendampingan_ibu_hamil: "Diisi kalau ada hal penting selama pendampingan ibu.",
  status_kunjungan_anc: "Pilih 'Sesuai Jadwal' kalau ibu periksa rutin tepat waktu di bidan/puskesmas.",
  status_keikutsertaan_kelas_ibu_hamil: "Pilih 'Aktif' kalau ibu rutin mengikuti kelas ibu hamil.",
  jumlah_kehadiran_kelas_ibu_hamil: "Diisi jumlah pertemuan kelas ibu hamil yang sudah diikuti.",
  status_konseling_kb_kehamilan: "Pilih 'Ya' kalau ibu sudah mendapat penjelasan tentang KB pascapersalinan.",
  rencana_metode_kb: "Pilih metode KB yang direncanakan ibu setelah melahirkan.",
  status_skrining_tbc: "Pilih hasil skrining gejala TBC pada ibu hamil.",
  is_gejala_batuk_lama: "Pilih 'Ya' kalau ibu mengalami batuk lebih dari 2 minggu.",
  is_kontak_serumah_tbc: "Pilih 'Ya' kalau ada anggota rumah tangga yang sedang atau pernah sakit TBC.",
  hasil_tindak_lanjut_skrining_tbc: "Diisi kalau ada rujukan atau tindak lanjut dari hasil skrining TBC.",
  status_ibu_hamil_kek: "Pilih 'Ya' kalau lingkar lengan atas (LiLA) ibu di bawah 23,5 cm.",
  status_kekurangan_berat_badan_ibu: "Pilih 'Ya' kalau berat badan ibu kurang dari kenaikan normal kehamilan.",
  status_pemberian_mt_ibu_hamil: "Pilih 'Ya' kalau ibu mendapatkan makanan tambahan (PMT) pemulihan hari ini.",
  status_kunjungan_rumah_gizi: "Pilih 'Ya' kalau kader sudah melakukan kunjungan rumah terkait gizi ibu.",
  catatan_kunjungan_rumah_gizi: "Diisi kalau ada catatan hasil kunjungan rumah gizi.",
  status_kepatuhan_konsumsi_ttd: "Pilih 'Patuh' kalau ibu rutin minum Tablet Tambah Darah sesuai anjuran.",
  nama_pendamping_ttd: "Diisi nama anggota keluarga yang mengingatkan ibu minum TTD.",
  hubungan_pendamping_ttd: "Diisi hubungan pendamping dengan ibu (misal: Suami, Ibu).",
  is_terindikasi_cemas: "Pilih 'Ya' kalau ibu tampak atau mengeluh cemas berlebihan selama hamil.",
  status_kesiapan_persalinan: "Pilih 'Ya' kalau ibu dan keluarga sudah menyiapkannya.",
  is_ada_tabungan_bersalin: "Pilih 'Ya' kalau ibu dan keluarga sudah menyiapkannya.",
  is_ada_jkn: "Pilih 'Ya' kalau ibu dan keluarga sudah menyiapkannya.",
  is_dokumen_siap: "Pilih 'Ya' kalau ibu dan keluarga sudah menyiapkannya.",
  status_kesiapan_calon_pendonor: "Pilih 'Ya' kalau ibu dan keluarga sudah menyiapkannya.",
  is_kendaraan_siap: "Pilih 'Ya' kalau ibu dan keluarga sudah menyiapkannya.",
  is_stiker_p4k_tertempel: "Pilih 'Ya' kalau stiker Program Perencanaan Persalinan & Pencegahan Komplikasi sudah ditempel di rumah ibu.",
  is_janin_aktif: "Pilih 'Ya' kalau ibu merasakan gerakan janin aktif setiap hari.",
  status_edukasi_tanda_bahaya_kehamilan: "Pilih 'Ya' kalau ibu sudah diberi penjelasan tentang tanda bahaya kehamilan.",
  status_edukasi_kunjungan_rumah: "Pilih 'Ya' kalau ibu sudah mendapat edukasi saat kunjungan rumah.",
  status_rujukan_faskes: "Pilih 'Dirujuk' kalau ibu dirujuk ke puskesmas atau rumah sakit.",
  status_evaluasi_kunjungan_rumah: "Pilih 'Ya' kalau hasil kunjungan rumah sudah dievaluasi.",
  status_pencatatan_kunjungan_rumah: "Pilih 'Ya' kalau hasil kunjungan rumah sudah dicatat di buku kader.",
  status_pelaporan_layanan_luar_gedung: "Pilih 'Ya' kalau laporan layanan luar gedung sudah diserahkan.",
};
const PETUNJUK_NIFAS: Record<string, string> = {
  status_kunjungan_kf1: "KF1: kunjungan nifas 6–48 jam pascamelahirkan. Pilih 'Ya' kalau sudah dilakukan.",
  status_kunjungan_kf2: "KF2: kunjungan nifas hari ke-3 s.d. ke-7 pascamelahirkan. Pilih 'Ya' kalau sudah dilakukan.",
  status_kunjungan_kf3: "KF3: kunjungan nifas hari ke-8 s.d. ke-28 pascamelahirkan. Pilih 'Ya' kalau sudah dilakukan.",
  status_kunjungan_kf4: "KF4: kunjungan nifas hari ke-29 s.d. ke-42 pascamelahirkan. Pilih 'Ya' kalau sudah dilakukan.",
  status_pemantauan_tanda_bahaya_nifas: "Pilih 'Ya' kalau ibu mengalami keluhan bahaya pascamelahirkan.",
  status_belum_mendapat_pelayanan_bersalin: "Pilih 'Ya' kalau ibu belum mendapat pelayanan persalinan dari tenaga kesehatan.",
  status_tindak_lanjut_kunjungan_bersalin: "Diisi kalau ada tindak lanjut kunjungan bersalin.",
  catatan_tindak_lanjut_bersalin: "Diisi kalau ada catatan tindak lanjut bersalin.",
  status_pendataan_ibu_nifas: "Pilih 'Ya' kalau data ibu nifas sudah dicatat lengkap.",
  status_belum_mendapat_pelayanan_nifas: "Pilih 'Ya' kalau ibu belum mendapat pelayanan masa nifas.",
  status_pemantauan_kondisi_umum_nifas: "Pilih 'Ya' kalau kondisi umum ibu nifas sudah dipantau.",
  catatan_pemantauan_kondisi_nifas: "Diisi kalau ada catatan hasil pemantauan kondisi umum ibu nifas.",
  catatan_tanda_bahaya_nifas: "Diisi kalau ada catatan tanda bahaya atau keluhan ibu nifas.",
  status_pemantauan_risiko_penularan: "Pilih 'Ya' kalau pemantauan risiko penularan penyakit sudah dilakukan.",
  status_edukasi_perawatan_bayi: "Pilih 'Ya' kalau ibu sudah mendapat edukasi perawatan bayi baru lahir.",
  status_edukasi_asi_eksklusif_nifas: "Pilih 'Ya' kalau ibu sudah mendapat edukasi ASI eksklusif.",
  status_edukasi_kb_pascapersalinan: "Pilih 'Ya' kalau ibu sudah mendapat edukasi KB pascapersalinan.",
  status_tindak_lanjut_kunjungan_nifas: "Pilih 'Selesai' atau 'Terjadwal' sesuai status tindak lanjut kunjungan nifas.",
  catatan_tindak_lanjut_nifas: "Diisi kalau ada catatan tindak lanjut kunjungan nifas.",
};
const PETUNJUK_DEWASA: Record<string, string> = {
  riwayat_ptm_sendiri: "Isi kalau warga punya riwayat Penyakit Tidak Menular (seperti darah tinggi, kencing manis/diabetes, jantung, atau asma).",
  riwayat_ptm_keluarga: "Isi kalau ada anggota keluarga kandung yang punya riwayat darah tinggi, diabetes, atau jantung.",
  perilaku_merokok: "Isi kebiasaan merokok warga saat ini.",
  pola_diet_ggl: "Isi pola konsumsi Gula, Garam, dan Lemak (GGL) harian warga.",
};
const CHIPS_DEWASA: Record<string, string[]> = {
  riwayat_ptm_sendiri: ["Tidak ada", "Hipertensi", "Diabetes"],
  riwayat_ptm_keluarga: ["Tidak ada", "Hipertensi", "Diabetes"],
  perilaku_merokok: ["Tidak merokok", "Merokok aktif", "Perokok pasif"],
  pola_diet_ggl: ["GGL seimbang", "Tinggi gula", "Tinggi garam", "Tinggi lemak"],
};
const KPSP_KEY = "posyandu_kpsp_labels_v1";
const KPSP_DEFAULT: string[] = [
  "Mampu mengangkat kepala / menegakkan tubuh sesuai usia",
  "Merespons suara / menoleh saat dipanggil",
  "Tersenyum / menatap wajah saat diajak bicara",
  "Meraih atau memegang benda kecil dengan tangan",
  "Duduk / berguling / merangkak tanpa bantuan",
  "Berdiri berpegangan atau berjalan sesuai tahapan usia",
  "Mengucapkan suku kata atau kata sederhana yang bermakna",
  "Menunjuk benda atau memahami perintah sederhana",
  "Makan atau minum sendiri dengan bantuan minimal",
  "Bermain atau berinteraksi aktif dengan orang sekitar",
];

export default function FormCatat({ warga, riwayat }: Props) {
  const router = useRouter();
  const hariIni = ymd();
  const [tahap, setTahap] = useState<Tahap>(warga.tahap);
  const [tgl, setTgl] = useState(hariIni);
  const [data, setData] = useState<Record<string, string>>({});
  const [asal, setAsal] = useState<Record<string, Asal>>({});
  const [verif, setVerif] = useState<string[]>([]);
  const [pmt, setPmt] = useState(""), [topik, setTopik] = useState("");
  const [kpsp, setKpsp] = useState<Record<number, string>>({});
  const [kpspLabels, setKpspLabels] = useState<string[]>(KPSP_DEFAULT);
  const [vitA, setVitA] = useState(false), [dosis, setDosis] = useState("");
  const [cacing, setCacing] = useState(false), [catCacing, setCatCacing] = useState("");
  const [keg, setKeg] = useState<string[]>([]), [penyakit, setPenyakit] = useState(""), [risiko, setRisiko] = useState("");
  const [dengar, setDengar] = useState(""), [modeRekam, setModeRekam] = useState<ModeRekam>("idle"), [pesan, setPesan] = useState("");
  const [tinjau, setTinjau] = useState(false), [kirim, setKirim] = useState(false), [galat, setGalat] = useState<string[]>([]);
  const [bukaLain, setBukaLain] = useState(false);
  const [tampilFloat, setTampilFloat] = useState(false);
  const suaraCardRef = useRef<HTMLDivElement>(null);
  const srRef = useRef<Rekaman | null>(null);
  const transkripRef = useRef("");
  const segFinalRef = useRef("");
  const aksiRef = useRef<"idle" | "jeda" | "selesai">("idle");
  const confidenceRef = useRef<number>(1);

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(KPSP_KEY);
      if (!raw) return;
      const parsed = JSON.parse(raw) as unknown;
      if (Array.isArray(parsed) && parsed.length === 10 && parsed.every((x) => typeof x === "string")) {
        setKpspLabels(parsed);
      }
    } catch {
      // Abaikan jika localStorage tidak tersedia atau datanya rusak
    }
  }, []);

  useEffect(() => {
    const el = suaraCardRef.current;
    if (!el || typeof IntersectionObserver === "undefined") return;
    const obs = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (entry) setTampilFloat(!entry.isIntersecting);
      },
      { threshold: 0.1 }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, [tinjau]);

  const ubahLabelKpsp = (idx: number, teks: string) => {
    setKpspLabels((prev) => {
      const next = prev.map((x, i) => (i === idx ? teks : x));
      try { window.localStorage.setItem(KPSP_KEY, JSON.stringify(next)); } catch { }
      return next;
    });
  };

  const resetLabelKpsp = () => {
    setKpspLabels(KPSP_DEFAULT);
    try { window.localStorage.removeItem(KPSP_KEY); } catch { }
  };

  const isi = (col: string, v: string, dari: Asal) => {
    setData((s) => ({ ...s, [col]: v }));
    setAsal((s) => ({ ...s, [col]: dari }));
    setVerif((s) => s.filter((x) => x !== col)); // a changed value must be checked again
  };

  const adaPerubahan = () =>
    Object.values(data).some((v) => v !== "") ||
    dengar.trim() !== "" ||
    pmt.trim() !== "" ||
    topik.trim() !== "";

  const gantiTahap = (t: Tahap) => {
    if (t === tahap) return;
    if (adaPerubahan()) {
      const ok = window.confirm("Perubahan yang belum disimpan akan terhapus jika Anda pindah tahap kehidupan. Lanjutkan?");
      if (!ok) return;
    }
    aksiRef.current = "idle";
    srRef.current?.stop();
    srRef.current = null;
    transkripRef.current = "";
    segFinalRef.current = "";
    setModeRekam("idle");
    setDengar("");
    setPesan("");
    setTahap(t);
    setData({});
    setAsal({});
    setVerif([]);
    setPmt("");
    setTopik("");
    setTinjau(false);
  };

  // Anomalies: strict for values that came from voice, gentle for typed values.
  const prevRiwayat = tahap === "balita" ? riwayat.find((r) => r.tanggal < tgl && (r.panjang != null || r.berat != null)) ?? null : null;
  const prevPanjang = tahap === "balita" ? riwayat.find((r) => r.tanggal < tgl && r.panjang != null)?.panjang ?? null : null;
  const prevBerat = tahap === "balita" ? riwayat.find((r) => r.tanggal < tgl && r.berat != null)?.berat ?? null : null;
  const anomali = cekAnomali(tahap, data, asal, prevPanjang);
  const anomaliSet = new Set(anomali.map((a) => a.field));
  const ketat = anomali.filter((a) => a.tingkat === "ketat");
  const lembut = anomali.filter((a) => a.tingkat === "lembut");
  const belum = ketat.filter((a) => !verif.includes(a.field));
  void prevRiwayat;

  const berat = angka(data.berat_badan_kg);
  const prevBulan = riwayat.find((r) => r.berat != null && r.tanggal < `${tgl.slice(0, 7)}-01`);
  const st = tahap === "balita" && berat != null ? statusNtob(tgl, berat, prevBulan ? { tanggal: prevBulan.tanggal, berat: prevBulan.berat! } : null) : null;

  async function prosesTranskrip(teks: string) {
    const bersih = teks.trim();
    if (!bersih) { setPesan("Belum ada suara yang terdengar. Tekan Bicara lalu sebutkan hasil ukur."); return; }
    if (confidenceRef.current > 0 && confidenceRef.current < 0.5) {
      setPesan("Suara kurang jelas. Rekam ulang atau ketik manual.");
      return;
    }
    const res = await fetch("/api/suara/parse", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ tahap, transkrip: bersih }) });
    const j = (await res.json()) as { fields?: Record<string, string>; ambigu?: string[] };
    const colsTahap = SKEMA[TABEL[tahap]].cols;
    const f = Object.entries(j.fields ?? {});
    const lainSet = new Set(kolomLain(tahap));
    if (
      (tahap === "lansia" && f.some(([k]) => k === "kolesterol_total" || k === "asam_urat")) ||
      ((tahap === "ibu hamil" || tahap === "ibu nifas" || tahap === "dewasa") && f.some(([k]) => lainSet.has(ALIAS_SUARA[k] ?? k)))
    ) {
      setBukaLain(true);
    }
    f.forEach(([k, v]) => {
      if (k === "catatan_pmt") { setPmt(v); return; }
      if (k === "kegiatan_ibu_hamil") {
        const baru = v.split(",").filter(Boolean);
        setKeg((prev) => [...new Set([...prev, ...baru])]);
        return;
      }
      if (k === "riwayat_penyakit_ibu") { setPenyakit(v); return; }
      if (k === "risiko_4t") { setRisiko(v); return; }
      const alias = ALIAS_SUARA[k];
      const col = alias && colsTahap[alias] ? alias : k;
      const def = colsTahap[col];
      if (!def) return;
      const nilai = def.t === "bool" ? (v === "Ya" || v === "1" ? "1" : v === "Tidak" || v === "0" ? "0" : v) : v;
      isi(col, nilai, "voice");
    });
    const m: string[] = [];
    if (f.length === 0) m.push("Tidak ada isian yang dikenali.");
    if (j.ambigu?.length) {
      const namaAmbigu = j.ambigu.map((k) => label(ALIAS_SUARA[k] && colsTahap[ALIAS_SUARA[k]] ? ALIAS_SUARA[k] : k));
      m.push(`Angka untuk ${namaAmbigu.join(", ")} tidak terdengar jelas. Ulangi atau ketik manual.`);
    }
    setPesan(m.join(" "));
  }

  function mulaiRekam(resetSebelumnya: boolean) {
    const w = window as unknown as { SpeechRecognition?: Ctor; webkitSpeechRecognition?: Ctor };
    const SR = w.SpeechRecognition ?? w.webkitSpeechRecognition;
    if (!SR) { setPesan("Peramban ini belum mendukung suara. Gunakan Chrome atau Edge, atau ketik manual."); return; }
    if (resetSebelumnya) {
      transkripRef.current = "";
      segFinalRef.current = "";
      confidenceRef.current = 1;
      setDengar("");
      setPesan("");
    } else {
      segFinalRef.current = "";
    }
    const r = new SR();
    // Kunci bahasa Indonesia agar tidak auto-translate ke bahasa Inggris
    r.lang = "id-ID";
    r.continuous = true;
    r.interimResults = true;
    aksiRef.current = "idle";
    srRef.current = r;
    r.onstart = () => setModeRekam("rekam");
    r.onerror = () => {
      setPesan("Suara tidak terbaca. Rekam ulang atau ketik manual.");
      setModeRekam("idle");
      srRef.current = null;
    };
    r.onresult = (e) => {
      let finalSeg = "";
      let interimSeg = "";
      for (let i = 0; i < e.results.length; i++) {
        const res = e.results[i];
        const alt = res[0];
        if (!alt) continue;
        if (alt.confidence > 0) confidenceRef.current = alt.confidence;
        if (res.isFinal) finalSeg += (finalSeg ? " " : "") + alt.transcript.trim();
        else interimSeg += (interimSeg ? " " : "") + alt.transcript.trim();
      }
      segFinalRef.current = finalSeg;
      const gabungan = [transkripRef.current, finalSeg, interimSeg].filter(Boolean).join(" ");
      setDengar(gabungan);
    };
    r.onend = () => {
      if (segFinalRef.current) {
        transkripRef.current = [transkripRef.current, segFinalRef.current].filter(Boolean).join(" ");
        segFinalRef.current = "";
      }
      srRef.current = null;
      const aksi = aksiRef.current;
      aksiRef.current = "idle";
      if (aksi === "jeda") {
        setModeRekam("jeda");
        setDengar(transkripRef.current);
      } else if (aksi === "selesai") {
        setModeRekam("idle");
        void prosesTranskrip(transkripRef.current);
      } else {
        setModeRekam("jeda");
        setDengar(transkripRef.current);
      }
    };
    r.start();
  }

  function jeda() {
    aksiRef.current = "jeda";
    setModeRekam("jeda");
    srRef.current?.stop();
  }

  function selesai() {
    if (srRef.current) {
      aksiRef.current = "selesai";
      setModeRekam("idle");
      srRef.current.stop();
    } else {
      setModeRekam("idle");
      void prosesTranskrip(transkripRef.current || dengar);
    }
  }

  const prevHint = (col: string) => {
    if (tahap !== "balita") return null;
    if (col === "panjang_tinggi_badan_cm" && prevPanjang != null) return `Kunjungan lalu: ${prevPanjang} cm`;
    if (col === "berat_badan_kg" && prevBerat != null) return `Kunjungan lalu: ${prevBerat} kg`;
    return null;
  };

  // Renders one column according to its database type. A plain function, not a component, so inputs keep focus.
  const isian = (col: string) => {
    const k = SKEMA[TABEL[tahap]].cols[col];
    if (!k) return null;
    const v = data[col] ?? "";
    const tag = asal[col] === "voice" ? <small className="tag">Terisi dari suara</small> : null;
    const ubah = (x: string) => isi(col, x, "manual");
    const opsi = OPSI[col] ?? (k.t === "bool" ? ["Ya", "Tidak"] : null);
    const petunjuk = tahap === "ibu hamil" ? PETUNJUK_BUMIL[col] : tahap === "ibu nifas" ? PETUNJUK_NIFAS[col] : tahap === "dewasa" ? PETUNJUK_DEWASA[col] : null;
    const quickChips = tahap === "dewasa" ? CHIPS_DEWASA[col] : null;
    if (opsi) {
      return (
        <div className="kelompok" key={col}>
          <div className="label-row"><b>{label(col)}</b>{tag}</div>
          {petunjuk && <small className="prev-hint">{petunjuk}</small>}
          <div className="chips">
            {opsi.map((o) => {
              const nilai = k.t === "bool" ? (o === "Ya" ? "1" : "0") : o;
              return <button type="button" key={o} className={`chip${v === nilai ? " on" : ""}`} onClick={() => ubah(v === nilai ? "" : nilai)}>{o}</button>;
            })}
          </div>
        </div>
      );
    }
    const hint = prevHint(col);
    const hasWarn = anomaliSet.has(col);
    return (
      <label key={col}><span className="label-row"><span>{label(col)}</span>{tag}</span>
        {k.t === "text" ? <textarea value={v} onChange={(e) => ubah(e.target.value)} />
          : <input type={k.t === "date" ? "date" : "text"} className={hasWarn ? "inp-warn" : undefined} inputMode={k.t === "num" || k.t === "int" ? "decimal" : undefined} maxLength={k.len} value={v} onChange={(e) => ubah(e.target.value)} />}
        {petunjuk && <small className="prev-hint">{petunjuk}</small>}
        {quickChips && (
          <div className="chips" style={{ marginTop: 4 }}>
            {quickChips.map((c) => (
              <button type="button" key={c} className={`chip-sm${v === c ? " on" : ""}`} onClick={() => ubah(c)}>{c}</button>
            ))}
          </div>
        )}
        {hint && <small className="prev-hint">{hint}</small>}
      </label>
    );
  };
  const toggle = (arr: string[], set: (a: string[]) => void, x: string) => set(arr.includes(x) ? arr.filter((y) => y !== x) : [...arr, x]);

  async function simpan() {
    setKirim(true); setGalat([]);
    const baris = (t: string) => t.split("\n");
    const r = await fetch("/api/kunjungan", {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        id_penduduk: warga.id, tahap, tanggal_kunjungan: tgl, kunjungan: { catatan_pmt: pmt, topik_penyuluhan: topik },
        data, asal, verifikasi: verif, dikonfirmasi: true,
        anak: { kpsp: Object.entries(kpsp).map(([n, j]) => ({ nomor: Number(n), jawaban: j })), vitamin_a: vitA, dosis_vitamin_a: dosis, obat_cacing: cacing, catatan_obat_cacing: catCacing, kegiatan: keg, penyakit: baris(penyakit), risiko4t: baris(risiko) },
      }),
    });
    const j = await r.json();
    setKirim(false);
    if (!r.ok) { setGalat(j.galat ?? ["Gagal menyimpan."]); setTinjau(false); return; }
    router.push("/"); router.refresh();
  }

  const isiRingkas = Object.entries(data).filter(([, v]) => v !== "");
  const tampil = (c: string, v: string) => (SKEMA[TABEL[tahap]].cols[c]?.t === "bool" ? (v === "1" ? "Ya" : "Tidak") : v);

  if (tinjau) {
    return (
      <div className="stack">
        <div className="card">
          <b className="judul">Tinjau sebelum disimpan</b>
          <div>Tanggal kunjungan: <b>{tgl}</b>, tahap: <b>{cap(tahap)}</b></div>
          {isiRingkas.length === 0 ? <p>Belum ada isian pengukuran.</p> : (
            <table><tbody>{isiRingkas.map(([c, v]) => <tr key={c}><td>{label(c)}</td><td><b>{tampil(c, v)}</b>{asal[c] === "voice" && <small className="tag"> dari suara</small>}</td></tr>)}</tbody></table>
          )}
          {st && <div className="status"><b>Status timbang (otomatis):</b> {st}, {KET[st]}</div>}
          {anomali.length > 0 && <div className="warn" role="alert"><b>Perlu dicek:</b><ul>{anomali.map((a) => <li key={a.field}>{a.pesan}{a.tingkat === "ketat" && " (sudah Anda verifikasi)"}</li>)}</ul>Ini bukan diagnosis.</div>}
          {galat.length > 0 && <div className="warn" role="alert"><ul>{galat.map((g) => <li key={g}>{g}</li>)}</ul></div>}
          <div className="chips">
            <button type="button" className="btn alt" onClick={() => setTinjau(false)}>Kembali mengedit</button>
            <button type="button" className="btn" disabled={kirim} onClick={simpan}>Konfirmasi dan simpan</button>
          </div>
        </div>
      </div>
    );
  }

  const tahapBoleh = TAHAP.filter((t) => bolehTahap(t, warga.jk));
  return (
    <div className="stack">
      <div className="card">
        <div className="grid">
          <label>Tanggal kunjungan
            <input type="date" value={tgl} max={hariIni} required onChange={(e) => setTgl(e.target.value)} />
          </label>
          <div className="kelompok"><b>&nbsp;</b><div><button type="button" className="btn alt" disabled={tgl === hariIni} onClick={() => setTgl(hariIni)}>Hari ini</button></div></div>
        </div>
        <div className="kelompok">
          <b>Tahap kehidupan</b>
          <div className="chips">{tahapBoleh.map((t) => <button type="button" key={t} className={`chip${t === tahap ? " on" : ""}`} onClick={() => gantiTahap(t)}>{cap(t)}</button>)}</div>
        </div>
      </div>

      {tampilFloat && (
        <div className="floating-voice-bar" role="region" aria-label="Kontrol suara melayang">
          <div className="chips" style={{ gap: 8, alignItems: "center" }}>
            {modeRekam === "idle" && (
              <button type="button" className="btn" style={{ minHeight: 44, padding: "0 16px", fontSize: 16 }} onClick={() => mulaiRekam(true)}>
                <span aria-hidden="true" style={{ marginRight: 6 }}>🎤</span>Tekan untuk Bicara
              </button>
            )}
            {modeRekam === "rekam" && (
              <>
                <button type="button" className="chip-sm" style={{ background: "#b26a00", borderColor: "#b26a00", color: "#fff" }} onClick={jeda}>Jeda</button>
                <button type="button" className="chip-sm on" onClick={selesai}>Selesai</button>
              </>
            )}
            {modeRekam === "jeda" && (
              <>
                <button type="button" className="chip-sm" onClick={() => mulaiRekam(false)}>Lanjutkan</button>
                <button type="button" className="chip-sm on" onClick={selesai}>Selesai</button>
              </>
            )}
          </div>
          <div className="floating-voice-hint">
            {modeRekam === "rekam"
              ? "Jeda untuk berpikir, Selesai untuk mengisi kotak"
              : modeRekam === "jeda"
                ? "Lanjutkan bicara atau tekan Selesai"
                : "Tekan untuk mulai mendikte ke kotak di bawah"}
          </div>
        </div>
      )}

      <div className="card" ref={suaraCardRef}>
        <div className="label-row">
          <b className="judul">Catat Pakai Suara</b>
          <span className="badge-siap">
            {modeRekam === "rekam" ? "Merekam" : modeRekam === "jeda" ? "Dijeda" : "Siap"}
          </span>
        </div>
        <div className="suara-grid">
          <div className="mic-box">
            {modeRekam === "idle" && (
              <button type="button" className="mic-big" onClick={() => mulaiRekam(true)}>
                <span aria-hidden="true">🎤</span>
                <span>Tekan untuk Bicara</span>
              </button>
            )}
            {modeRekam === "rekam" && (
              <>
                <button type="button" className="mic-big on" onClick={jeda}>
                  <span aria-hidden="true">⏸</span>
                  <span>Jeda</span>
                </button>
                <button type="button" className="btn" onClick={selesai}>Selesai</button>
              </>
            )}
            {modeRekam === "jeda" && (
              <>
                <button type="button" className="btn alt" onClick={() => mulaiRekam(false)}>Lanjutkan</button>
                <button type="button" className="btn" onClick={selesai}>Selesai</button>
              </>
            )}
          </div>
          <div className="dengar-box">
            <small style={{ color: "var(--mute)", fontWeight: 600 }}>Yang terdengar:</small>
            <div>
              {dengar || (modeRekam === "rekam"
                ? "Sedang mendengarkan... Sebutkan hasil ukur."
                : modeRekam === "jeda"
                  ? "Dijeda. Tekan Lanjutkan untuk menyambung atau Selesai untuk memproses."
                  : "Ucapkan hasil ukur, contoh: berat sembilan koma empat kilo, panjang enam puluh delapan.")}
            </div>
          </div>
        </div>
        <small style={{ color: "var(--mute)" }}>
          Suara hanya mengisi kolom pada bagian Pengukuran. Tekan Jeda jika butuh waktu berpikir/melihat buku KIA, lalu tekan Selesai untuk mengisi kotak-kotak di bawah.
        </small>
        {pesan && <div className="warn">{pesan}</div>}
      </div>

      {ketat.length > 0 && (
        <div className="ketat" role="alert">
          <b>Cek lagi hasil ukur dari suara, ya</b>
          {ketat.map((a) => (
            <div key={a.field}>
              <div>{a.pesan}</div>
            </div>
          ))}
          <small style={{ color: "var(--ink)" }}>
            Peringatan ini bersifat pengingat saja. Silakan ubah langsung angka di kotak bawah atau tekan tombol bicara jika tadi salah dengar.
          </small>
        </div>
      )}

      <div className="card">
        <b className="judul">Pengukuran</b>
        <div className="grid">{UTAMA[tahap].filter((c) => SKEMA[TABEL[tahap]].cols[c]?.t !== "bool" && !OPSI[c]).map(isian)}</div>
        {UTAMA[tahap].filter((c) => SKEMA[TABEL[tahap]].cols[c]?.t === "bool" || OPSI[c]).map(isian)}
        {st && <div className="status"><b>Status timbang (otomatis):</b> {st}, {KET[st]}</div>}
        {lembut.length > 0 && <div className="warn" role="alert"><b>Mohon dicek lagi:</b><ul>{lembut.map((a) => <li key={a.field}>{a.pesan}</li>)}</ul>Ini bukan diagnosis. Anda tetap bisa lanjut setelah memeriksa.</div>}
        {kolomLain(tahap).length > 0 && (
          <details open={bukaLain} onToggle={(e) => setBukaLain(e.currentTarget.open)}><summary>Isian lainnya ({kolomLain(tahap).length})</summary>
            <div className="stack" style={{ marginTop: 16 }}><div className="grid">{kolomLain(tahap).filter((c) => SKEMA[TABEL[tahap]].cols[c].t !== "bool" && !OPSI[c]).map(isian)}</div>
              {kolomLain(tahap).filter((c) => SKEMA[TABEL[tahap]].cols[c].t === "bool" || OPSI[c]).map(isian)}</div>
          </details>
        )}
      </div>

      {tahap === "balita" && (
        <div className="card">
          <div>
            <b className="judul">Ceklis Perkembangan (Buku KIA) &amp; Suplemen</b>
            <div className="prev-hint" style={{ marginTop: 4 }}>
              Centang jika Vitamin A atau Obat Cacing diberikan hari ini, lalu sesuaikan ceklis perkembangan anak bersama ibu.
            </div>
          </div>
          <div className="sup-grid">
            <div className="sup-card">
              <label className="cek"><input type="checkbox" checked={vitA} onChange={() => setVitA(!vitA)} /> Vitamin A</label>
              {vitA && (
                <>
                  <div className="chips">
                    {["100.000 IU (Biru)", "200.000 IU (Merah)"].map((o) => (
                      <button type="button" key={o} className={`chip-sm${dosis === o ? " on" : ""}`} onClick={() => setDosis(o)}>{o}</button>
                    ))}
                  </div>
                  <small className="prev-hint">Pilih Biru untuk bayi 6–11 bulan, Merah untuk balita 1–5 tahun.</small>
                  <label>
                    <span style={{ fontSize: 15 }}>Catatan / dosis lain</span>
                    <input
                      type="text"
                      placeholder="Contoh: 100.000 IU (Biru) - diberikan di posyandu"
                      value={dosis}
                      onChange={(e) => setDosis(e.target.value)}
                    />
                  </label>
                </>
              )}
            </div>
            <div className="sup-card">
              <label className="cek"><input type="checkbox" checked={cacing} onChange={() => setCacing(!cacing)} /> Obat cacing</label>
              {cacing && (
                <label>
                  <span style={{ fontSize: 15 }}>Isi dosis/keterangan jika diberikan (misal: 200 mg untuk usia 1–2 thn, 400 mg untuk &gt;2 thn)</span>
                  <input
                    type="text"
                    placeholder="Contoh: Albendazole 200 mg, sudah diminum"
                    value={catCacing}
                    onChange={(e) => setCatCacing(e.target.value)}
                  />
                </label>
              )}
            </div>
          </div>
          <div className="kpsp-head">
            <div>
              <b>Ceklis KPSP (Butir 1–10)</b>
              <div className="prev-hint">{Object.values(kpsp).filter((j) => j === "Ya").length} dari 10 terisi &apos;Ya&apos;</div>
            </div>
            <div className="chips">
              <button
                type="button"
                className="chip-sm on"
                onClick={() => setKpsp(Object.fromEntries(Array.from({ length: 10 }, (_, i) => [i + 1, "Ya"])))}
              >
                Semua &apos;Ya&apos;
              </button>
              <button type="button" className="chip-sm" onClick={resetLabelKpsp}>Reset Teks</button>
              <button type="button" className="chip-sm" onClick={() => setKpsp({})}>Reset</button>
            </div>
          </div>
          <small style={{ color: "var(--mute)" }}>
            Tanyakan ke ibu apakah ceklis perkembangan di Buku KIA sudah diisi. Klik Semua &apos;Ya&apos; jika anak sudah bisa melakukan semua penanda di usianya.
            <br />Ketuk teks untuk mengubah pertanyaan (berlaku untuk semua warga).
          </small>
          <div className="stack" style={{ gap: 10 }}>
            {Array.from({ length: 10 }, (_, i) => i + 1).map((n) => (
              <div className="kpsp-row" key={n}>
                <div className="kpsp-text-wrap">
                  <span style={{ fontWeight: 700, fontSize: 15, color: "var(--mute)", minWidth: 24 }}>{n}.</span>
                  <input
                    type="text"
                    className="kpsp-edit"
                    aria-label={`Pertanyaan KPSP butir ${n}`}
                    value={kpspLabels[n - 1] ?? KPSP_DEFAULT[n - 1]}
                    onChange={(e) => ubahLabelKpsp(n - 1, e.target.value)}
                  />
                </div>
                <div className="chips" style={{ justifyContent: "flex-end" }}>
                  {["Ya", "Tidak"].map((j) => (
                    <button
                      type="button"
                      key={j}
                      className={`chip-sm${kpsp[n] === j ? " on" : ""}`}
                      onClick={() => setKpsp((s) => { const x = { ...s }; if (x[n] === j) delete x[n]; else x[n] = j; return x; })}
                    >
                      {j}
                    </button>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {tahap === "ibu hamil" && (
        <div className="card">
          <div>
            <b className="judul">Kegiatan hari ini</b>
            <div className="prev-hint" style={{ marginTop: 4 }}>Ketuk kegiatan yang diikuti atau diterima ibu hamil pada kunjungan hari ini.</div>
          </div>
          <div className="chips">{KEGIATAN.map(([k, n]) => <button type="button" key={k} className={`chip${keg.includes(k) ? " on" : ""}`} onClick={() => toggle(keg, setKeg, k)}>{n}</button>)}</div>
          <label>Riwayat penyakit ibu (satu per baris)<textarea value={penyakit} onChange={(e) => setPenyakit(e.target.value)} /><small className="prev-hint">Diisi kalau ibu punya riwayat penyakit tertentu (misal: anemia, hipertensi, asma).</small></label>
          <label>Risiko 4T (satu per baris)<textarea value={risiko} onChange={(e) => setRisiko(e.target.value)} /><small className="prev-hint">Diisi kalau ibu termasuk risiko 4T (Terlalu muda, Terlalu tua, Terlalu dekat, Terlalu banyak).</small></label>
          <small>Untuk ibu yang sudah punya catatan kehamilan, isian yang dikosongkan tidak mengubah data lama.</small>
        </div>
      )}

      <div className="card">
        <div>
          <b className="judul">Catatan kunjungan</b>
          <div className="prev-hint" style={{ marginTop: 4 }}>
            Bagian ini diisi manual lewat ketikan atau tombol pilihan cepat di bawah (tidak menggunakan suara).
          </div>
        </div>
        <div className="grid">
          <div className="kelompok">
            <label>Catatan PMT<input type="text" placeholder="Ketik atau pilih di bawah" value={pmt} onChange={(e) => setPmt(e.target.value)} /></label>
            <div className="chips">
              {CHIP_PMT.map((c) => (
                <button type="button" key={c} className={`chip-sm${pmt === c ? " on" : ""}`} onClick={() => setPmt(c)}>{c}</button>
              ))}
            </div>
          </div>
          <div className="kelompok">
            <label>Topik penyuluhan<input type="text" placeholder="Ketik atau pilih di bawah" value={topik} onChange={(e) => setTopik(e.target.value)} /></label>
            <div className="chips">
              {CHIP_TOPIK.map((c) => (
                <button type="button" key={c} className={`chip-sm${topik === c ? " on" : ""}`} onClick={() => setTopik(c)}>{c}</button>
              ))}
            </div>
          </div>
        </div>
        {galat.length > 0 && <div className="warn" role="alert"><ul>{galat.map((g) => <li key={g}>{g}</li>)}</ul></div>}
        <div className="chips"><button type="button" className="btn" onClick={() => setTinjau(true)}>Tinjau dan simpan</button></div>
      </div>
    </div>
  );
}
