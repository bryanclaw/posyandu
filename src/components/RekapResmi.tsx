"use client";
import { Fragment, useEffect, useRef, useState } from "react";
import type { Rekap, BarisLP } from "@/server/rekap";

type HeaderForm = {
  posyandu: string;
  kelurahan: string;
  puskesmas: string;
  kecamatan: string;
  kota: string;
  bulanTahun: string;
};

type NilaiSel = Record<string, string>;

type DrafData = {
  header: HeaderForm;
  sel: NilaiSel;
  disimpanPada: string;
};

const NAMA_BULAN = [
  "Januari", "Februari", "Maret", "April", "Mei", "Juni",
  "Juli", "Agustus", "September", "Oktober", "November", "Desember",
];

function formatBulanTahun(ym: string) {
  const [y, m] = ym.split("-");
  const idx = Number(m) - 1;
  return `${NAMA_BULAN[idx] ?? m} ${y}`;
}

function turusVisual(n: number): string {
  if (n <= 0) return "0";
  const penuh = Math.floor(n / 5);
  const sisa = n % 5;
  const bagian: string[] = [];
  for (let i = 0; i < penuh; i++) bagian.push("||||");
  if (sisa > 0) bagian.push("|".repeat(sisa));
  return `${bagian.join(" ")} (${n})`;
}

function turusPdf(n: number): string {
  if (n <= 0) return "0";
  const penuh = Math.floor(n / 5);
  const sisa = n % 5;
  const bagian: string[] = [];
  for (let i = 0; i < penuh; i++) bagian.push("|||||");
  if (sisa > 0) bagian.push("|".repeat(sisa));
  return `${bagian.join(" ")} (${n})`;
}

function escCsv(val: string | number): string {
  const s = String(val ?? "");
  if (/[",\r\n]/.test(s)) return `"${s.replace(/"/g, '""')}"`;
  return s;
}

function parseCsvLine(line: string): string[] {
  const out: string[] = [];
  let cur = "";
  let inQ = false;
  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (inQ) {
      if (ch === '"' && line[i + 1] === '"') {
        cur += '"';
        i++;
      } else if (ch === '"') {
        inQ = false;
      } else {
        cur += ch;
      }
    } else if (ch === '"') {
      inQ = true;
    } else if (ch === ",") {
      out.push(cur.trim());
      cur = "";
    } else {
      cur += ch;
    }
  }
  out.push(cur.trim());
  return out;
}

function unduhFile(nama: string, isi: string, mime = "text/csv;charset=utf-8;") {
  const blob = new Blob(["\uFEFF" + isi], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = nama;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}

type DefinisiBaris = {
  no: number;
  label: string;
  umur: string;
  auto?: boolean;
  keyPrefix: string;
  onlyP?: boolean;
};

const BARIS_F5: DefinisiBaris[] = [
  { no: 1, label: "Jumlah WUS (Wanita Usia Subur 15–49 tahun)", umur: "-", keyPrefix: "b1", onlyP: true },
  { no: 2, label: "Jumlah PUS (Pasangan Usia Subur)", umur: "-", keyPrefix: "b2" },
  { no: 3, label: "Peserta KB Baru & Aktif MKET (IUD, Implan, MOW, MOP)", umur: "-", keyPrefix: "b3" },
  { no: 4, label: "Peserta KB Non-MKET (Suntik, Pil, Kondom)", umur: "-", keyPrefix: "b4" },
  { no: 5, label: "Jumlah Ibu Hamil terdaftar", umur: "-", auto: true, keyPrefix: "b5", onlyP: true },
  { no: 6, label: "Ibu Hamil mendapat Tablet Tambah Darah (TTD/Fe)", umur: "-", auto: true, keyPrefix: "b6", onlyP: true },
  { no: 7, label: "Ibu Hamil risiko tinggi / tanda bahaya", umur: "-", auto: true, keyPrefix: "b7", onlyP: true },
  { no: 8, label: "Ibu Hamil risiko tinggi dirujuk ke Puskesmas", umur: "-", auto: true, keyPrefix: "b8", onlyP: true },
  { no: 9, label: "Ibu Hamil dengan Anemia", umur: "-", keyPrefix: "b9", onlyP: true },
  { no: 10, label: "Ibu Hamil dengan KEK (LiLA < 23,5 cm)", umur: "-", auto: true, keyPrefix: "b10", onlyP: true },
  { no: 11, label: "Ibu Hamil mendapat Imunisasi TT1 / TT2", umur: "-", keyPrefix: "b11", onlyP: true },
  { no: 12, label: "Jumlah Kematian Bayi / Balita bulan ini", umur: "0–59 Bln", keyPrefix: "b12" },
  { no: 13, label: "Ibu Nifas diperiksa & mendapat Vitamin A", umur: "-", auto: true, keyPrefix: "b13", onlyP: true },
  { no: 14, label: "Jumlah Kelahiran Hidup bulan ini", umur: "Baru Lahir", keyPrefix: "b14" },
  { no: 15, label: "Jumlah Kematian Ibu (Hamil / Melahirkan / Nifas)", umur: "-", keyPrefix: "b15", onlyP: true },
  { no: 16, label: "Jumlah Semua Balita terdaftar (S)", umur: "0–11 Bln", auto: true, keyPrefix: "b16_0" },
  { no: 16, label: "", umur: "12–23 Bln", auto: true, keyPrefix: "b16_1" },
  { no: 16, label: "", umur: "24–59 Bln", auto: true, keyPrefix: "b16_2" },
  { no: 17, label: "Jumlah Balita memiliki Buku KIA / KMS (K)", umur: "0–11 Bln", auto: true, keyPrefix: "b17_0" },
  { no: 17, label: "", umur: "12–23 Bln", auto: true, keyPrefix: "b17_1" },
  { no: 17, label: "", umur: "24–59 Bln", auto: true, keyPrefix: "b17_2" },
  { no: 18, label: "Jumlah Balita ditimbang bulan ini (D)", umur: "0–11 Bln", auto: true, keyPrefix: "b18_0" },
  { no: 18, label: "", umur: "12–23 Bln", auto: true, keyPrefix: "b18_1" },
  { no: 18, label: "", umur: "24–59 Bln", auto: true, keyPrefix: "b18_2" },
  { no: 19, label: "Hasil Penimbangan Balita Naik (N)", umur: "0–11 Bln", auto: true, keyPrefix: "b19n_0" },
  { no: 19, label: "Hasil Penimbangan Balita Naik (N)", umur: "12–23 Bln", auto: true, keyPrefix: "b19n_1" },
  { no: 19, label: "Hasil Penimbangan Balita Naik (N)", umur: "24–59 Bln", auto: true, keyPrefix: "b19n_2" },
  { no: 19, label: "Hasil Penimbangan: T / O / B (Total 0–59 Bln)", umur: "0–59 Bln", auto: true, keyPrefix: "b19tob" },
  { no: 20, label: "Balita BGM (Bawah Garis Merah) Baru", umur: "0–59 Bln", keyPrefix: "b20" },
  { no: 21, label: "Balita BGM (Bawah Garis Merah) Lama", umur: "0–59 Bln", keyPrefix: "b21" },
  { no: 22, label: "Balita Gizi Buruk mendapat perawatan", umur: "0–59 Bln", keyPrefix: "b22" },
  { no: 23, label: "Balita Berat Badan Tidak Naik 2x berturut-turut (2T)", umur: "0–11 Bln", auto: true, keyPrefix: "b23_0" },
  { no: 23, label: "", umur: "12–23 Bln", auto: true, keyPrefix: "b23_1" },
  { no: 23, label: "", umur: "24–59 Bln", auto: true, keyPrefix: "b23_2" },
  { no: 24, label: "Balita dari Keluarga Miskin (Gakin) ditimbang", umur: "0–59 Bln", keyPrefix: "b24" },
  { no: 25, label: "Bayi mendapat Imunisasi BCG", umur: "0–11 Bln", keyPrefix: "b25" },
  { no: 26, label: "Bayi 6–11 bulan mendapat Vitamin A (Kapsul Biru)", umur: "6–11 Bln", auto: true, keyPrefix: "b26" },
  { no: 27, label: "Balita 12–59 bulan mendapat Vitamin A (Kapsul Merah)", umur: "12–59 Bln", auto: true, keyPrefix: "b27" },
  { no: 28, label: "Balita mendapat PMT Pemulihan", umur: "6–59 Bln", auto: true, keyPrefix: "b28" },
  { no: 29, label: "Bayi mendapat Imunisasi Campak / MR", umur: "9–11 Bln", keyPrefix: "b29" },
  { no: 30, label: "Balita Diare mendapat Oralit", umur: "0–59 Bln", keyPrefix: "b30" },
  { no: 31, label: "Bayi 0–6 bulan mendapat ASI Eksklusif", umur: "0–6 Bln", auto: true, keyPrefix: "b31" },
  { no: 32, label: "Bayi Berat Badan Lahir Rendah (BBLR < 2.500 gr)", umur: "Baru Lahir", keyPrefix: "b32" },
];

function buatSelOtomatis(r: Rekap): NilaiSel {
  const s: NilaiSel = {};
  const setLP = (prefix: string, lp: BarisLP) => {
    s[`${prefix}_L`] = String(lp.L);
    s[`${prefix}_P`] = String(lp.P);
  };
  s.b5_P = String(r.f5Auto.b5_bumil);
  s.b6_P = String(r.f5Auto.b6_bumil_ttd);
  s.b7_P = String(r.f5Auto.b7_bumil_resti);
  s.b8_P = String(r.f5Auto.b8_bumil_rujuk);
  s.b10_P = String(r.f5Auto.b10_bumil_kek);
  s.b13_P = String(r.f5Auto.b13_nifas_vita);
  for (let i = 0; i < 3; i++) {
    const f = r.format5[i];
    if (!f) continue;
    setLP(`b16_${i}`, f.S);
    setLP(`b17_${i}`, f.K);
    setLP(`b18_${i}`, f.D);
    setLP(`b19n_${i}`, f.N);
    setLP(`b23_${i}`, f.duaKaliT);
  }
  const tobL = r.format5.reduce((a, b) => a + b.T.L + b.O.L + b.B.L, 0);
  const tobP = r.format5.reduce((a, b) => a + b.T.P + b.O.P + b.B.P, 0);
  setLP("b19tob", { L: tobL, P: tobP });
  setLP("b26", r.f5Auto.b26_vita_6_11);
  setLP("b27", r.f5Auto.b27_vita_12_59);
  setLP("b28", r.f5Auto.b28_pmt_balita);
  setLP("b31", r.f5Auto.b31_asi_0_6);
  return s;
}

export default function RekapResmi({ rekap, bulan, rtrw }: { rekap: Rekap; bulan: string; rtrw: string }) {
  const draftKey = `posyandu_rekap_draft_${bulan}_${rtrw || "semua"}`;
  const [tampil, setTampil] = useState(true);
  const [header, setHeader] = useState<HeaderForm>({
    posyandu: "Posyandu Melati",
    kelurahan: "",
    puskesmas: "",
    kecamatan: "",
    kota: "",
    bulanTahun: formatBulanTahun(bulan),
  });
  const [sel, setSel] = useState<NilaiSel>(() => buatSelOtomatis(rekap));
  const [turusData, setTurusData] = useState(rekap.rincianUmur);
  const [editSet, setEditSet] = useState<Record<string, boolean>>({});
  const [pesan, setPesan] = useState("");
  const [dragAktif, setDragAktif] = useState(false);
  const [sorotDok, setSorotDok] = useState<"f5" | "turus" | null>(null);
  const [eksporPdfSibuk, setEksporPdfSibuk] = useState<"f5" | "turus" | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  const dok1Ref = useRef<HTMLDivElement>(null);
  const dok2Ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setTurusData(rekap.rincianUmur);
    const autoSel = buatSelOtomatis(rekap);
    try {
      const raw = window.localStorage.getItem(draftKey);
      if (raw) {
        const draf = JSON.parse(raw) as DrafData;
        if (draf.header) setHeader({ ...draf.header, bulanTahun: draf.header.bulanTahun || formatBulanTahun(bulan) });
        if (draf.sel) setSel({ ...autoSel, ...draf.sel });
        setPesan(`Draf tersimpan dimuat (${draf.disimpanPada}). Anda dapat langsung mengedit ulang.`);
        return;
      }
    } catch {
      // Abaikan jika localStorage tidak tersedia
    }
    setSel(autoSel);
    setHeader((h) => ({ ...h, bulanTahun: formatBulanTahun(bulan) }));
    setPesan("");
  }, [rekap, bulan, draftKey]);

  const sorotDokumen = (target: "f5" | "turus") => {
    setTampil(true);
    setSorotDok(target);
    window.setTimeout(() => {
      const el = target === "f5" ? dok1Ref.current : dok2Ref.current;
      el?.scrollIntoView({ behavior: "smooth", block: "start" });
    }, 80);
    window.setTimeout(() => setSorotDok((cur) => (cur === target ? null : cur)), 3500);
  };

  const isiOtomatisDariBulanIni = () => {
    setSel((prev) => ({ ...prev, ...buatSelOtomatis(rekap) }));
    setTurusData(rekap.rincianUmur);
    setEditSet({});
    setPesan("Formulir Format 5 dan Lembar Turus berhasil diisi otomatis dari data bulan ini.");
  };

  // ---- 1. Ekspor CSV Individual (Ringan di Browser) ----
  const eksporCsvFormat5 = () => {
    const baris: string[] = [
      `# jenis_dokumen=FORMAT_5;periode=${bulan};rt_rw=${rtrw || "semua"}`,
      `# posyandu=${header.posyandu};kelurahan=${header.kelurahan};puskesmas=${header.puskesmas};kecamatan=${header.kecamatan};kota=${header.kota};bulan_tahun=${header.bulanTahun}`,
      "jenis_dokumen,key_prefix,no_butir,indikator,kelompok_umur,L,P",
    ];
    for (const row of BARIS_F5) {
      const lVal = row.onlyP ? "" : (sel[`${row.keyPrefix}_L`] ?? "");
      const pVal = sel[`${row.keyPrefix}_P`] ?? "";
      baris.push(
        [
          "FORMAT_5",
          row.keyPrefix,
          row.no,
          row.label,
          row.umur,
          lVal,
          pVal,
        ].map(escCsv).join(",")
      );
    }
    unduhFile(`Format_5_Posyandu_${bulan}.csv`, baris.join("\n"));
  };

  const eksporCsvTurus = () => {
    const baris: string[] = [
      `# jenis_dokumen=LEMBAR_TURUS;periode=${bulan};rt_rw=${rtrw || "semua"}`,
      "jenis_dokumen,status,jk,0-5,6-11,12-23,24-35,36-59,total",
    ];
    for (const st of ["N", "T", "O", "B"] as const) {
      for (const jk of ["L", "P"] as const) {
        const vals = [0, 1, 2, 3, 4].map((i) => turusData[i]?.[st][jk] ?? 0);
        const total = vals.reduce((a, b) => a + b, 0);
        baris.push(["LEMBAR_TURUS", st, jk, ...vals, total].join(","));
      }
    }
    for (const jk of ["L", "P"] as const) {
      const vals = [0, 1, 2, 3, 4].map((i) => {
        const u = turusData[i];
        return u ? u.N[jk] + u.T[jk] + u.O[jk] + u.B[jk] : 0;
      });
      const total = vals.reduce((a, b) => a + b, 0);
      baris.push(["LEMBAR_TURUS", "JML", jk, ...vals, total].join(","));
    }
    unduhFile(`Lembar_Turus_NTOB_${bulan}.csv`, baris.join("\n"));
  };

  // ---- 2. Impor CSV Drag-and-Drop dengan Deteksi Otomatis Dokumen 1 vs 2 ----
  const handleImporCsv = async (file: File | null) => {
    if (!file) return;
    try {
      const teks = (await file.text()).replace(/^\uFEFF/, "");
      const semuaBaris = teks.split(/\r?\n/).filter((x) => x.trim());
      const komentar = semuaBaris.filter((x) => x.startsWith("#"));
      const dataBaris = semuaBaris.filter((x) => !x.startsWith("#"));
      if (dataBaris.length < 2) {
        setPesan("File CSV kosong atau tidak memiliki baris data.");
        return;
      }

      const headerLine = dataBaris[0].toLowerCase();
      const metaGabung = komentar.join(" ").toUpperCase();
      const isFormat5 =
        metaGabung.includes("JENIS_DOKUMEN=FORMAT_5") ||
        (headerLine.includes("no_butir") && headerLine.includes("key_prefix")) ||
        dataBaris.slice(1).some((l) => l.startsWith("FORMAT_5,"));
      const isTurus =
        metaGabung.includes("JENIS_DOKUMEN=LEMBAR_TURUS") ||
        (headerLine.includes("0-5") && headerLine.includes("6-11") && headerLine.includes("12-23") && headerLine.includes("24-35") && headerLine.includes("36-59")) ||
        dataBaris.slice(1).some((l) => l.startsWith("LEMBAR_TURUS,"));

      if (isFormat5) {
        const nextHeader = { ...header };
        for (const km of komentar) {
          if (km.includes("posyandu=")) {
            const pairs = km.replace(/^#\s*/, "").split(";");
            for (const pair of pairs) {
              const eq = pair.indexOf("=");
              if (eq < 0) continue;
              const k = pair.slice(0, eq).trim();
              const v = pair.slice(eq + 1).trim();
              if (k === "posyandu") nextHeader.posyandu = v;
              if (k === "kelurahan") nextHeader.kelurahan = v;
              if (k === "puskesmas") nextHeader.puskesmas = v;
              if (k === "kecamatan") nextHeader.kecamatan = v;
              if (k === "kota") nextHeader.kota = v;
              if (k === "bulan_tahun" && v) nextHeader.bulanTahun = v;
            }
          }
        }
        const nextSel: NilaiSel = { ...sel };
        let terbaca = 0;
        for (const line of dataBaris.slice(1)) {
          const cols = parseCsvLine(line);
          const keyPrefix = cols[1];
          const lStr = cols[5] ?? "";
          const pStr = cols[6] ?? "";
          if (keyPrefix && BARIS_F5.some((b) => b.keyPrefix === keyPrefix)) {
            if (lStr !== "") nextSel[`${keyPrefix}_L`] = lStr;
            if (pStr !== "") nextSel[`${keyPrefix}_P`] = pStr;
            terbaca++;
          }
        }
        setHeader(nextHeader);
        setSel(nextSel);
        if (terbaca > 0) {
          setPesan("Berhasil memuat data ke Dokumen 1: Format 5 Rekap Hasil Kegiatan Posyandu.");
          sorotDokumen("f5");
        } else {
          setPesan("File Format 5 terbaca tetapi tidak ada butir valid yang cocok.");
        }
        return;
      }

      if (isTurus) {
        const nextTurus = rekap.rincianUmur.map((u) => ({
          ...u,
          S: { ...u.S }, D: { ...u.D }, N: { ...u.N }, T: { ...u.T }, O: { ...u.O }, B: { ...u.B },
        }));
        let terbaca = 0;
        for (const line of dataBaris.slice(1)) {
          const cols = parseCsvLine(line);
          const offset = cols[0] === "LEMBAR_TURUS" ? 1 : 0;
          const st = cols[offset];
          const jk = cols[offset + 1];
          if ((st === "N" || st === "T" || st === "O" || st === "B") && (jk === "L" || jk === "P")) {
            for (let i = 0; i < 5; i++) {
              const val = Number(cols[offset + 2 + i] || 0);
              if (Number.isFinite(val) && nextTurus[i]) {
                nextTurus[i][st][jk] = Math.max(0, Math.floor(val));
              }
            }
            terbaca++;
          }
        }
        setTurusData(nextTurus);
        if (terbaca > 0) {
          setPesan("Berhasil memuat data ke Dokumen 2: Lembar Turus Bantu N-T-O-B.");
          sorotDokumen("turus");
        } else {
          setPesan("File Lembar Turus terbaca tetapi tidak ada baris N/T/O/B yang valid.");
        }
        return;
      }

      // Kompatibilitas mundur dengan CSV gabungan lama
      const nextSel: NilaiSel = { ...sel };
      const nextTurus = rekap.rincianUmur.map((u) => ({
        ...u,
        S: { ...u.S }, D: { ...u.D }, N: { ...u.N }, T: { ...u.T }, O: { ...u.O }, B: { ...u.B },
      }));
      let terbacaF5 = 0;
      let terbacaTurus = 0;
      for (const line of dataBaris.slice(1)) {
        const [bagian, kelompok, indikator, lStr, pStr] = parseCsvLine(line);
        const lVal = Number(lStr || 0);
        const pVal = Number(pStr || 0);
        if (bagian === "TURUS") {
          const idx = nextTurus.findIndex((u) => u.label === kelompok);
          if (idx >= 0 && (indikator === "S" || indikator === "D" || indikator === "N" || indikator === "T" || indikator === "O" || indikator === "B")) {
            nextTurus[idx][indikator] = { L: lVal, P: pVal };
            terbacaTurus++;
          }
        } else if (bagian === "FORMAT5") {
          const idx = kelompok.startsWith("0") ? 0 : kelompok.startsWith("12") ? 1 : 2;
          if (indikator === "S") { nextSel[`b16_${idx}_L`] = String(lVal); nextSel[`b16_${idx}_P`] = String(pVal); terbacaF5++; }
          if (indikator === "K") { nextSel[`b17_${idx}_L`] = String(lVal); nextSel[`b17_${idx}_P`] = String(pVal); terbacaF5++; }
          if (indikator === "D") { nextSel[`b18_${idx}_L`] = String(lVal); nextSel[`b18_${idx}_P`] = String(pVal); terbacaF5++; }
          if (indikator === "N") { nextSel[`b19n_${idx}_L`] = String(lVal); nextSel[`b19n_${idx}_P`] = String(pVal); terbacaF5++; }
          if (indikator === "duaKaliT") { nextSel[`b23_${idx}_L`] = String(lVal); nextSel[`b23_${idx}_P`] = String(pVal); terbacaF5++; }
        } else if (bagian === "F5_AUTO") {
          const map: Record<string, string> = {
            b5_bumil: "b5", b6_bumil_ttd: "b6", b7_bumil_resti: "b7", b8_bumil_rujuk: "b8",
            b10_bumil_kek: "b10", b13_nifas_vita: "b13", b26_vita_6_11: "b26",
            b27_vita_12_59: "b27", b28_pmt_balita: "b28", b31_asi_0_6: "b31",
          };
          const pref = map[indikator];
          if (pref) {
            if (lStr !== "") nextSel[`${pref}_L`] = String(lVal);
            if (pStr !== "") nextSel[`${pref}_P`] = String(pVal);
            terbacaF5++;
          }
        }
      }
      if (terbacaF5 > 0 || terbacaTurus > 0) {
        setSel(nextSel);
        setTurusData(nextTurus);
        setPesan(`Berhasil mengimpor ${terbacaF5 + terbacaTurus} baris data dari ${file.name}.`);
      } else {
        setPesan("Format CSV tidak dikenali. Gunakan file hasil Ekspor CSV Format 5 atau Ekspor CSV Lembar Turus.");
      }
    } catch {
      setPesan("Gagal membaca file CSV. Pastikan file tidak rusak.");
    } finally {
      if (fileRef.current) fileRef.current.value = "";
    }
  };

  // ---- 3. Ekspor PDF Individual Ringan (jsPDF + jspdf-autotable) ----
  const eksporPdfFormat5 = async () => {
    setEksporPdfSibuk("f5");
    try {
      const [{ jsPDF }, { default: autoTable }] = await Promise.all([
        import("jspdf"),
        import("jspdf-autotable"),
      ]);
      const doc = new jsPDF({ orientation: "portrait", unit: "mm", format: "a4" });
      doc.setFontSize(13);
      doc.setFont("helvetica", "bold");
      doc.text("FORMAT 5 REKAP HASIL KEGIATAN POSYANDU", 105, 14, { align: "center" });
      doc.setFontSize(9);
      doc.setFont("helvetica", "normal");
      doc.text("Laporan Bulanan Kegiatan Posyandu untuk Puskesmas", 105, 19, { align: "center" });

      doc.setFontSize(8.5);
      doc.text(`Posyandu   : ${header.posyandu || "-"}`, 14, 27);
      doc.text(`Kelurahan  : ${header.kelurahan || "-"}`, 14, 32);
      doc.text(`Puskesmas  : ${header.puskesmas || "-"}`, 14, 37);
      doc.text(`Kecamatan  : ${header.kecamatan || "-"}`, 110, 27);
      doc.text(`Kota / Kab.: ${header.kota || "-"}`, 110, 32);
      doc.text(`Bulan/Tahun: ${header.bulanTahun || formatBulanTahun(bulan)}`, 110, 37);

      const body = BARIS_F5.map((row) => [
        row.label ? String(row.no) : "",
        row.label,
        row.umur,
        row.onlyP ? "—" : (sel[`${row.keyPrefix}_L`] ?? ""),
        sel[`${row.keyPrefix}_P`] ?? "",
      ]);

      autoTable(doc, {
        startY: 42,
        head: [["NO", "JENIS KEGIATAN / INDIKATOR", "KELOMPOK UMUR", "L", "P"]],
        body,
        styles: { fontSize: 7.5, cellPadding: 1.5, lineColor: [184, 203, 211], lineWidth: 0.2 },
        headStyles: { fillColor: [10, 108, 116], textColor: 255, halign: "center", fontStyle: "bold" },
        columnStyles: {
          0: { halign: "center", cellWidth: 10 },
          2: { halign: "center", cellWidth: 26 },
          3: { halign: "center", cellWidth: 18 },
          4: { halign: "center", cellWidth: 18 },
        },
        margin: { left: 14, right: 14 },
      });

      doc.save(`Format_5_Posyandu_${bulan}.pdf`);
      setPesan(`PDF Format 5 berhasil diunduh: Format_5_Posyandu_${bulan}.pdf`);
    } catch {
      setPesan("Gagal membuat PDF Format 5. Silakan coba lagi.");
    } finally {
      setEksporPdfSibuk(null);
    }
  };

  const eksporPdfTurus = async () => {
    setEksporPdfSibuk("turus");
    try {
      const [{ jsPDF }, { default: autoTable }] = await Promise.all([
        import("jspdf"),
        import("jspdf-autotable"),
      ]);
      const doc = new jsPDF({ orientation: "landscape", unit: "mm", format: "a4" });
      doc.setFontSize(14);
      doc.setFont("helvetica", "bold");
      doc.text("LEMBAR TURUS BANTU N-T-O-B", 148.5, 16, { align: "center" });
      doc.setFontSize(9.5);
      doc.setFont("helvetica", "normal");
      doc.text(
        `${header.posyandu || "Posyandu"}  |  Periode: ${header.bulanTahun || formatBulanTahun(bulan)}  |  RT/RW: ${rtrw || "Semua"}`,
        148.5,
        22,
        { align: "center" }
      );

      const totalT = (st: "N" | "T" | "O" | "B", jk: "L" | "P") =>
        turusData.reduce((acc, u) => acc + u[st][jk], 0);
      const jmlK = (idx: number, jk: "L" | "P") => {
        const u = turusData[idx];
        return u ? u.N[jk] + u.T[jk] + u.O[jk] + u.B[jk] : 0;
      };
      const jmlAll = (jk: "L" | "P") =>
        turusData.reduce((acc, u) => acc + u.N[jk] + u.T[jk] + u.O[jk] + u.B[jk], 0);

      const body: (string | number)[][] = [];
      for (const [kode, ket] of [
        ["N", "Naik"],
        ["T", "Tidak Naik"],
        ["O", "Absen Lalu"],
        ["B", "Baru"],
      ] as const) {
        body.push([
          `${kode} (${ket})`,
          "L",
          ...turusData.map((u) => turusPdf(u[kode].L)),
          totalT(kode, "L"),
        ]);
        body.push([
          "",
          "P",
          ...turusData.map((u) => turusPdf(u[kode].P)),
          totalT(kode, "P"),
        ]);
      }
      body.push([
        "JML",
        "L",
        ...turusData.map((_, i) => jmlK(i, "L")),
        jmlAll("L"),
      ]);
      body.push([
        "",
        "P",
        ...turusData.map((_, i) => jmlK(i, "P")),
        jmlAll("P"),
      ]);

      autoTable(doc, {
        startY: 30,
        head: [["STATUS", "L/P", "0–5 Bln", "6–11 Bln", "12–23 Bln", "24–35 Bln", "36–59 Bln", "JUMLAH TOTAL"]],
        body,
        styles: { fontSize: 10, cellPadding: 4, halign: "center", lineColor: [184, 203, 211], lineWidth: 0.3 },
        headStyles: { fillColor: [0, 77, 86], textColor: 255, fontStyle: "bold" },
        columnStyles: {
          0: { fontStyle: "bold", cellWidth: 34 },
          1: { fontStyle: "bold", cellWidth: 14 },
          7: { fontStyle: "bold", fillColor: [215, 239, 238], cellWidth: 30 },
        },
        margin: { left: 14, right: 14 },
      });

      doc.save(`Lembar_Turus_NTOB_${bulan}.pdf`);
      setPesan(`PDF Lembar Turus berhasil diunduh: Lembar_Turus_NTOB_${bulan}.pdf`);
    } catch {
      setPesan("Gagal membuat PDF Lembar Turus. Silakan coba lagi.");
    } finally {
      setEksporPdfSibuk(null);
    }
  };

  const simpanDraf = () => {
    const waktu = new Date().toLocaleString("id-ID");
    const draf: DrafData = { header, sel, disimpanPada: waktu };
    try {
      window.localStorage.setItem(draftKey, JSON.stringify(draf));
      setPesan(`Draf bulan ini berhasil disimpan pada ${waktu}.`);
    } catch {
      setPesan("Tidak dapat menyimpan draf ke penyimpanan browser.");
    }
  };

  const ubahSel = (key: string, val: string) => setSel((prev) => ({ ...prev, [key]: val }));
  const toggleEdit = (key: string) => setEditSet((prev) => ({ ...prev, [key]: !prev[key] }));

  const renderSelInput = (key: string, isAuto?: boolean, disabled?: boolean) => {
    if (disabled) return <span style={{ color: "var(--mute)" }}>—</span>;
    const nilai = sel[key] ?? "";
    const editable = !isAuto || Boolean(editSet[key]);
    return (
      <div className="f5-cell">
        <input
          type="number"
          min={0}
          value={nilai}
          readOnly={!editable}
          className={`f5-inp${isAuto ? " auto" : ""}${editable ? " edit" : ""}`}
          onChange={(e) => ubahSel(key, e.target.value)}
        />
        {isAuto && (
          <button
            type="button"
            className="f5-pencil noprint"
            title={editable ? "Kunci kembali" : "Ubah nilai otomatis"}
            aria-label={editable ? "Kunci kembali" : "Ubah nilai otomatis"}
            onClick={() => toggleEdit(key)}
          >
            ✎
          </button>
        )}
      </div>
    );
  };

  const totalTurus = (st: "N" | "T" | "O" | "B", jk: "L" | "P") =>
    turusData.reduce((acc, u) => acc + u[st][jk], 0);
  const jmlKolom = (idx: number, jk: "L" | "P") => {
    const u = turusData[idx];
    return u ? u.N[jk] + u.T[jk] + u.O[jk] + u.B[jk] : 0;
  };
  const jmlTotal = (jk: "L" | "P") =>
    turusData.reduce((acc, u) => acc + u.N[jk] + u.T[jk] + u.O[jk] + u.B[jk], 0);

  return (
    <>
      {/* ZONA 2: Arsip CSV & Pengisian Otomatis Formulir */}
      <div className="card noprint">
        <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "space-between", alignItems: "flex-start", gap: 16 }}>
          <div style={{ flex: "1 1 280px" }}>
            <b className="judul">Arsip CSV &amp; Pengisian Otomatis Formulir</b>
            <div className="prev-hint" style={{ marginTop: 4 }}>
              Unduh masing-masing arsip CSV secara terpisah agar ringan, lalu seret-lepas ke kotak impor untuk mengisi otomatis dokumen yang sesuai.
            </div>
          </div>
          <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-end", gap: 6 }}>
            <div className="chips">
              <button type="button" className="btn alt" onClick={eksporCsvFormat5}>
                Ekspor CSV Format 5
              </button>
              <button type="button" className="btn alt" onClick={eksporCsvTurus}>
                Ekspor CSV Lembar Turus
              </button>
            </div>
            <button
              type="button"
              onClick={isiOtomatisDariBulanIni}
              style={{ border: 0, background: "transparent", color: "var(--teal)", fontSize: 14, fontWeight: 600, textDecoration: "underline", cursor: "pointer" }}
            >
              atau isi otomatis dari data bulan ini
            </button>
          </div>
        </div>

        {/* Kotak Drag-and-Drop Impor Laporan (CSV) */}
        <div
          role="button"
          tabIndex={0}
          className={`csv-dropzone${dragAktif ? " aktif" : ""}`}
          onClick={() => fileRef.current?.click()}
          onKeyDown={(e) => {
            if (e.key === "Enter" || e.key === " ") {
              e.preventDefault();
              fileRef.current?.click();
            }
          }}
          onDragOver={(e) => {
            e.preventDefault();
            if (!dragAktif) setDragAktif(true);
          }}
          onDragLeave={() => setDragAktif(false)}
          onDrop={(e) => {
            e.preventDefault();
            setDragAktif(false);
            const f = e.dataTransfer.files?.[0] ?? null;
            void handleImporCsv(f);
          }}
        >
          <input
            ref={fileRef}
            type="file"
            accept=".csv,text/csv"
            style={{ display: "none" }}
            onChange={(e) => void handleImporCsv(e.target.files?.[0] ?? null)}
          />
          <b style={{ fontSize: 17, color: "var(--dark)" }}>
            Impor Laporan (CSV) — klik atau seret file ke sini
          </b>
          <span className="prev-hint">
            Seret dan lepas file CSV Format 5 atau CSV Lembar Turus ke kotak ini — sistem otomatis mengenali jenis dokumennya.
          </span>
        </div>

        {pesan && <div className="status" style={{ fontSize: 15 }}>{pesan}</div>}
      </div>

      {/* ZONA 3: 2 Dokumen Resmi Puskesmas */}
      <div className="card noprint" style={{ padding: "16px 24px" }}>
        <div className="label-row">
          <b className="judul">Formulir Resmi Puskesmas (2 Dokumen)</b>
          <button type="button" className="chip-sm" onClick={() => setTampil((v) => !v)}>
            {tampil ? "Sembunyikan Formulir ▲" : "Tampilkan Formulir ▼"}
          </button>
        </div>
        {tampil && (
          <div className="legend-bar">
            <span className="legend-item">
              <span className="legend-box auto" /> Terisi otomatis &amp; akurat dari sistem (klik ikon pensil jika perlu ubah)
            </span>
            <span className="legend-item">
              <span className="legend-box" /> Isian manual kader (L / P)
            </span>
          </div>
        )}
      </div>

      {tampil && (
        <div className="print-area stack">
          {/* Dokumen 1: FORMAT 5 */}
          <div ref={dok1Ref} className={`card doc-sheet${sorotDok === "f5" ? " doc-highlight" : ""}`}>
            <div style={{ textAlign: "center" }}>
              <b className="judul" style={{ fontSize: 24, letterSpacing: 0.3 }}>FORMAT 5 REKAP HASIL KEGIATAN POSYANDU</b>
              <div className="prev-hint">Laporan Bulanan Kegiatan Posyandu untuk Puskesmas</div>
            </div>
            <div className="grid" style={{ gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: 12 }}>
              <label style={{ fontSize: 14 }}>Posyandu<input type="text" className="f5-hdr-inp" value={header.posyandu} onChange={(e) => setHeader({ ...header, posyandu: e.target.value })} /></label>
              <label style={{ fontSize: 14 }}>Kelurahan<input type="text" className="f5-hdr-inp" value={header.kelurahan} onChange={(e) => setHeader({ ...header, kelurahan: e.target.value })} /></label>
              <label style={{ fontSize: 14 }}>Puskesmas<input type="text" className="f5-hdr-inp" value={header.puskesmas} onChange={(e) => setHeader({ ...header, puskesmas: e.target.value })} /></label>
              <label style={{ fontSize: 14 }}>Kecamatan<input type="text" className="f5-hdr-inp" value={header.kecamatan} onChange={(e) => setHeader({ ...header, kecamatan: e.target.value })} /></label>
              <label style={{ fontSize: 14 }}>Kota / Kab.<input type="text" className="f5-hdr-inp" value={header.kota} onChange={(e) => setHeader({ ...header, kota: e.target.value })} /></label>
              <label style={{ fontSize: 14 }}>Bulan / Tahun<input type="text" className="f5-hdr-inp" value={header.bulanTahun} onChange={(e) => setHeader({ ...header, bulanTahun: e.target.value })} /></label>
            </div>
            <div style={{ overflowX: "auto" }}>
              <table className="f5-table">
                <thead>
                  <tr>
                    <th style={{ width: 44 }}>NO</th>
                    <th>JENIS KEGIATAN / INDIKATOR</th>
                    <th style={{ width: 110 }}>KELOMPOK UMUR</th>
                    <th style={{ width: 120 }}>L (Laki-laki)</th>
                    <th style={{ width: 120 }}>P (Perempuan)</th>
                  </tr>
                </thead>
                <tbody>
                  {BARIS_F5.map((row, idx) => (
                    <tr key={`${row.no}-${idx}`}>
                      <td style={{ textAlign: "center", fontWeight: 700 }}>{row.label ? row.no : ""}</td>
                      <td>{row.label}</td>
                      <td style={{ textAlign: "center", fontSize: 14 }}>{row.umur}</td>
                      <td>{renderSelInput(`${row.keyPrefix}_L`, row.auto, row.onlyP)}</td>
                      <td>{renderSelInput(`${row.keyPrefix}_P`, row.auto, false)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Dokumen 2: LEMBAR TURUS BANTU N-T-O-B */}
          <div ref={dok2Ref} className={`card doc-sheet${sorotDok === "turus" ? " doc-highlight" : ""}`}>
            <div style={{ textAlign: "center" }}>
              <b className="judul" style={{ fontSize: 22 }}>LEMBAR TURUS BANTU N-T-O-B</b>
              <div className="prev-hint">Matriks turus visual untuk mencocokkan hitungan setiap anak per kelompok umur dan jenis kelamin</div>
            </div>
            <div style={{ overflowX: "auto" }}>
              <table className="f5-table">
                <thead>
                  <tr>
                    <th rowSpan={2} style={{ width: 110 }}>STATUS</th>
                    <th rowSpan={2} style={{ width: 52 }}>L / P</th>
                    <th colSpan={5}>KELOMPOK UMUR (BULAN)</th>
                    <th rowSpan={2} style={{ width: 110 }}>JUMLAH TOTAL</th>
                  </tr>
                  <tr>
                    <th>0–5</th>
                    <th>6–11</th>
                    <th>12–23</th>
                    <th>24–35</th>
                    <th>36–59</th>
                  </tr>
                </thead>
                <tbody>
                  {(
                    [
                      ["N", "Naik"],
                      ["T", "Tidak Naik"],
                      ["O", "Absen Lalu"],
                      ["B", "Baru"],
                    ] as const
                  ).map(([kode, ket]) => (
                    <Fragment key={kode}>
                      <tr>
                        <td rowSpan={2} style={{ textAlign: "center", fontWeight: 700 }}>
                          <div style={{ fontSize: 20 }}>{kode}</div>
                          <div className="prev-hint">{ket}</div>
                        </td>
                        <td style={{ textAlign: "center", fontWeight: 700 }}>L</td>
                        {turusData.map((u) => (
                          <td key={`${kode}-L-${u.label}`} style={{ textAlign: "center", fontSize: 15 }}>{turusVisual(u[kode].L)}</td>
                        ))}
                        <td className="turus-total">{totalTurus(kode, "L")}</td>
                      </tr>
                      <tr>
                        <td style={{ textAlign: "center", fontWeight: 700 }}>P</td>
                        {turusData.map((u) => (
                          <td key={`${kode}-P-${u.label}`} style={{ textAlign: "center", fontSize: 15 }}>{turusVisual(u[kode].P)}</td>
                        ))}
                        <td className="turus-total">{totalTurus(kode, "P")}</td>
                      </tr>
                    </Fragment>
                  ))}
                  <tr>
                    <td rowSpan={2} style={{ textAlign: "center", fontWeight: 700, fontSize: 18 }}>JML</td>
                    <td style={{ textAlign: "center", fontWeight: 700 }}>L</td>
                    {turusData.map((u, i) => (
                      <td key={`jml-L-${u.label}`} style={{ textAlign: "center", fontWeight: 700 }}>{jmlKolom(i, "L")}</td>
                    ))}
                    <td className="turus-grand">{jmlTotal("L")}</td>
                  </tr>
                  <tr>
                    <td style={{ textAlign: "center", fontWeight: 700 }}>P</td>
                    {turusData.map((u, i) => (
                      <td key={`jml-P-${u.label}`} style={{ textAlign: "center", fontWeight: 700 }}>{jmlKolom(i, "P")}</td>
                    ))}
                    <td className="turus-grand">{jmlTotal("P")}</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>

          {/* Bar Aksi Bawah */}
          <div className="card noprint" style={{ padding: "16px 24px" }}>
            <div className="label-row" style={{ gap: 12 }}>
              <small className="prev-hint">Perubahan manual L / P dapat disimpan sebagai draf untuk bulan ini. File PDF langsung terunduh ringan ke folder Downloads.</small>
              <div className="chips">
                <button type="button" className="btn alt" onClick={simpanDraf}>Simpan Draf Bulan Ini</button>
                <button
                  type="button"
                  className="btn"
                  disabled={eksporPdfSibuk !== null}
                  onClick={() => void eksporPdfFormat5()}
                >
                  {eksporPdfSibuk === "f5" ? "Membuat PDF..." : "Ekspor PDF Format 5"}
                </button>
                <button
                  type="button"
                  className="btn"
                  disabled={eksporPdfSibuk !== null}
                  onClick={() => void eksporPdfTurus()}
                >
                  {eksporPdfSibuk === "turus" ? "Membuat PDF..." : "Ekspor PDF Lembar Turus"}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
