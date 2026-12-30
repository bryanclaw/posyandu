import { rows, satu } from "./db";

export type BarisLP = { L: number; P: number };
export type RincianUmur = {
  label: string;
  S: BarisLP; D: BarisLP; N: BarisLP; T: BarisLP; O: BarisLP; B: BarisLP;
};
export type BarisFormat5 = {
  label: string;
  S: BarisLP; K: BarisLP; D: BarisLP; N: BarisLP; T: BarisLP; O: BarisLP; B: BarisLP; duaKaliT: BarisLP;
};
export type Format5Auto = {
  b5_bumil: number;
  b6_bumil_ttd: number;
  b7_bumil_resti: number;
  b8_bumil_rujuk: number;
  b10_bumil_kek: number;
  b13_nifas_vita: number;
  b26_vita_6_11: BarisLP;
  b27_vita_12_59: BarisLP;
  b28_pmt_balita: BarisLP;
  b31_asi_0_6: BarisLP;
};
export type Rekap = {
  S: number; K: number; D: number; N: number; T: number; O: number; B: number;
  L: { S: number; D: number; N: number }; P: { S: number; D: number; N: number };
  rincianUmur: RincianUmur[];
  format5: BarisFormat5[];
  siklusLain: { ibuHamil: number; ibuNifas: number; dewasa: number; lansia: number };
  suplemen: { vitaminA: number; obatCacing: number; asiEksklusif: number };
  f5Auto: Format5Auto;
};
const wilayah = (rtrw: string, a = "k") => (rtrw ? { sql: ` AND ${a}.nomor_rt = ? AND ${a}.nomor_rw = ?`, p: rtrw.split("/") } : { sql: "", p: [] as string[] });

const lpKosong = (): BarisLP => ({ L: 0, P: 0 });
const rincianKosong = (label: string): RincianUmur => ({ label, S: lpKosong(), D: lpKosong(), N: lpKosong(), T: lpKosong(), O: lpKosong(), B: lpKosong() });
const f5Kosong = (label: string): BarisFormat5 => ({ label, S: lpKosong(), K: lpKosong(), D: lpKosong(), N: lpKosong(), T: lpKosong(), O: lpKosong(), B: lpKosong(), duaKaliT: lpKosong() });
const idxUmur5 = (bln: number) => (bln <= 5 ? 0 : bln <= 11 ? 1 : bln <= 23 ? 2 : bln <= 35 ? 3 : 4);
const idxFormat5 = (bln: number) => (bln <= 11 ? 0 : bln <= 23 ? 1 : 2);

// bulan = "2026-12", rtrw = "003/005" or "" for all. Everything is counted from saved records.
export async function hitungRekap(bulan: string, rtrw: string): Promise<Rekap> {
  const awal = `${bulan}-01`, w = wilayah(rtrw);
  const rincianUmur: RincianUmur[] = [
    rincianKosong("0–5 bln"),
    rincianKosong("6–11 bln"),
    rincianKosong("12–23 bln"),
    rincianKosong("24–35 bln"),
    rincianKosong("36–59 bln"),
  ];
  const format5: BarisFormat5[] = [
    f5Kosong("0–11 bln"),
    f5Kosong("12–23 bln"),
    f5Kosong("24–59 bln"),
  ];

  // S: toddlers (under 60 months) in the area. K: of those, with a Posyandu participant number.
  // The schema has no column for "has KIA/KMS", so K is an approximation.
  const daftarBalita = await rows<{ id: string; jk: string; bln: number; punyaK: number }>(
    `SELECT p.id_penduduk AS id, p.jenis_kelamin AS jk,
      TIMESTAMPDIFF(MONTH, p.tanggal_lahir, LAST_DAY(?)) AS bln,
      (p.no_peserta_posyandu IS NOT NULL) AS punyaK
     FROM penduduk p JOIN keluarga k ON k.no_kk = p.no_kk
     WHERE TIMESTAMPDIFF(MONTH, p.tanggal_lahir, LAST_DAY(?)) BETWEEN 0 AND 59${w.sql}`, [awal, awal, ...w.p]);
  const infoBalita = new Map<string, { jk: "L" | "P"; bln: number }>();
  let S = 0, K = 0;
  for (const b of daftarBalita) {
    const jkKey: "L" | "P" = b.jk === "Laki-laki" ? "L" : "P";
    const bln = Number(b.bln);
    infoBalita.set(b.id, { jk: jkKey, bln });
    S++;
    rincianUmur[idxUmur5(bln)].S[jkKey]++;
    format5[idxFormat5(bln)].S[jkKey]++;
    if (b.punyaK) {
      K++;
      format5[idxFormat5(bln)].K[jkKey]++;
    }
  }

  const t = await rows<{ id: string; st: string; jk: string; asi: string | null; bln: number }>(
    `SELECT p.id_penduduk AS id, b.status_pertumbuhan_ntob AS st, p.jenis_kelamin AS jk,
      b.status_asi_eksklusif AS asi,
      TIMESTAMPDIFF(MONTH, p.tanggal_lahir, LAST_DAY(?)) AS bln
     FROM balita b JOIN kunjungan kj ON kj.id_kunjungan = b.id_kunjungan
     JOIN penduduk p ON p.id_penduduk = b.id_penduduk JOIN keluarga k ON k.no_kk = p.no_kk
     WHERE kj.tanggal_kunjungan >= ? AND kj.tanggal_kunjungan < DATE_ADD(?, INTERVAL 1 MONTH)${w.sql}
     ORDER BY kj.tanggal_kunjungan DESC`, [awal, awal, awal, ...w.p]);
  const r: Rekap = {
    S, K, D: 0, N: 0, T: 0, O: 0, B: 0,
    L: { S: format5.reduce((a, b) => a + b.S.L, 0), D: 0, N: 0 },
    P: { S: format5.reduce((a, b) => a + b.S.P, 0), D: 0, N: 0 },
    rincianUmur,
    format5,
    siklusLain: { ibuHamil: 0, ibuNifas: 0, dewasa: 0, lansia: 0 },
    suplemen: { vitaminA: 0, obatCacing: 0, asiEksklusif: 0 },
    f5Auto: {
      b5_bumil: 0,
      b6_bumil_ttd: 0,
      b7_bumil_resti: 0,
      b8_bumil_rujuk: 0,
      b10_bumil_kek: 0,
      b13_nifas_vita: 0,
      b26_vita_6_11: lpKosong(),
      b27_vita_12_59: lpKosong(),
      b28_pmt_balita: lpKosong(),
      b31_asi_0_6: lpKosong(),
    },
  };
  const sudah = new Set<string>(); // one weighing per child per month: the latest
  for (const x of t) {
    if (sudah.has(x.id)) continue;
    sudah.add(x.id);
    r.D++;
    const jkKey: "L" | "P" = x.jk === "Laki-laki" ? "L" : "P";
    const jk = jkKey === "L" ? r.L : r.P;
    jk.D++;
    const bln = Number(x.bln);
    const inRange = bln >= 0 && bln <= 59;
    if (inRange) {
      rincianUmur[idxUmur5(bln)].D[jkKey]++;
      format5[idxFormat5(bln)].D[jkKey]++;
    }
    if (x.st === "N" || x.st === "T" || x.st === "O" || x.st === "B") {
      r[x.st]++;
      if (inRange) {
        rincianUmur[idxUmur5(bln)][x.st][jkKey]++;
        format5[idxFormat5(bln)][x.st][jkKey]++;
      }
    }
    if (x.st === "N") jk.N++;
    if (x.asi === "Ya" || x.asi === "Sedang Berjalan") {
      r.suplemen.asiEksklusif++;
      if (bln <= 6) r.f5Auto.b31_asi_0_6[jkKey]++;
    }
  }

  // 2x Tidak Naik berturut-turut sampai akhir bulan periode
  const riwT = await rows<{ id: string; st: string; jk: string; bln: number }>(
    `SELECT p.id_penduduk AS id, b.status_pertumbuhan_ntob AS st, p.jenis_kelamin AS jk,
      TIMESTAMPDIFF(MONTH, p.tanggal_lahir, LAST_DAY(?)) AS bln
     FROM balita b JOIN kunjungan kj ON kj.id_kunjungan = b.id_kunjungan
     JOIN penduduk p ON p.id_penduduk = b.id_penduduk JOIN keluarga k ON k.no_kk = p.no_kk
     WHERE kj.tanggal_kunjungan < DATE_ADD(?, INTERVAL 1 MONTH)
       AND TIMESTAMPDIFF(MONTH, p.tanggal_lahir, LAST_DAY(?)) BETWEEN 0 AND 59${w.sql}
     ORDER BY kj.tanggal_kunjungan DESC`, [awal, awal, awal, ...w.p]);
  const perT = new Map<string, { jk: "L" | "P"; bln: number; st: string[] }>();
  for (const x of riwT) {
    const e = perT.get(x.id) ?? { jk: x.jk === "Laki-laki" ? "L" : "P", bln: Number(x.bln), st: [] };
    if (e.st.length < 2) e.st.push(x.st);
    perT.set(x.id, e);
  }
  for (const e of perT.values()) {
    if (e.st.length === 2 && e.st.every((st) => st === "T")) {
      format5[idxFormat5(e.bln)].duaKaliT[e.jk]++;
    }
  }

  // Ringkasan kunjungan siklus hidup lain pada bulan ini
  const siklus = await satu<{ dewasa: number; lansia: number; ibuHamil: number; ibuNifas: number }>(
    `SELECT
      (SELECT COUNT(DISTINCT d.id_penduduk) FROM dewasa d JOIN kunjungan kj ON kj.id_kunjungan = d.id_kunjungan
        JOIN penduduk p ON p.id_penduduk = d.id_penduduk JOIN keluarga k ON k.no_kk = p.no_kk
        WHERE kj.tanggal_kunjungan >= ? AND kj.tanggal_kunjungan < DATE_ADD(?, INTERVAL 1 MONTH)${w.sql}) AS dewasa,
      (SELECT COUNT(DISTINCT l.id_penduduk) FROM lansia l JOIN kunjungan kj ON kj.id_kunjungan = l.id_kunjungan
        JOIN penduduk p ON p.id_penduduk = l.id_penduduk JOIN keluarga k ON k.no_kk = p.no_kk
        WHERE kj.tanggal_kunjungan >= ? AND kj.tanggal_kunjungan < DATE_ADD(?, INTERVAL 1 MONTH)${w.sql}) AS lansia,
      (SELECT COUNT(DISTINCT kj.id_penduduk) FROM kunjungan kj
        JOIN ibu_hamil h ON h.id_penduduk = kj.id_penduduk
        JOIN penduduk p ON p.id_penduduk = kj.id_penduduk JOIN keluarga k ON k.no_kk = p.no_kk
        WHERE kj.tanggal_kunjungan >= ? AND kj.tanggal_kunjungan < DATE_ADD(?, INTERVAL 1 MONTH)${w.sql}) AS ibuHamil,
      (SELECT COUNT(DISTINCT kj.id_penduduk) FROM kunjungan kj
        JOIN ibu_pascapersalinan n ON n.id_penduduk = kj.id_penduduk
        JOIN penduduk p ON p.id_penduduk = kj.id_penduduk JOIN keluarga k ON k.no_kk = p.no_kk
        WHERE kj.tanggal_kunjungan >= ? AND kj.tanggal_kunjungan < DATE_ADD(?, INTERVAL 1 MONTH)${w.sql}) AS ibuNifas`,
    [awal, awal, ...w.p, awal, awal, ...w.p, awal, awal, ...w.p, awal, awal, ...w.p]
  );
  if (siklus) {
    r.siklusLain = {
      ibuHamil: Number(siklus.ibuHamil ?? 0),
      ibuNifas: Number(siklus.ibuNifas ?? 0),
      dewasa: Number(siklus.dewasa ?? 0),
      lansia: Number(siklus.lansia ?? 0),
    };
  }

  // Ringkasan pemberian Vitamin A & Obat Cacing pada bulan ini
  const sup = await satu<{ vitaminA: number; obatCacing: number }>(
    `SELECT
      (SELECT COUNT(*) FROM riwayat_pemberian_vitamin_a v
        JOIN balita b ON b.id_balita = v.id_balita
        JOIN penduduk p ON p.id_penduduk = b.id_penduduk JOIN keluarga k ON k.no_kk = p.no_kk
        WHERE v.tanggal_pemberian >= ? AND v.tanggal_pemberian < DATE_ADD(?, INTERVAL 1 MONTH)${w.sql}) AS vitaminA,
      (SELECT COUNT(*) FROM riwayat_pemberian_obat_cacing o
        JOIN balita b ON b.id_balita = o.id_balita
        JOIN penduduk p ON p.id_penduduk = b.id_penduduk JOIN keluarga k ON k.no_kk = p.no_kk
        WHERE o.tanggal_pemberian >= ? AND o.tanggal_pemberian < DATE_ADD(?, INTERVAL 1 MONTH)${w.sql}) AS obatCacing`,
    [awal, awal, ...w.p, awal, awal, ...w.p]
  );
  if (sup) {
    r.suplemen.vitaminA = Number(sup.vitaminA ?? 0);
    r.suplemen.obatCacing = Number(sup.obatCacing ?? 0);
  }

  // Indikator tambahan otomatis untuk Format 5 (Ibu Hamil, Ibu Nifas, Vit A per usia, PMT balita)
  const bumilStats = await satu<{ total: number; ttd: number; resti: number; rujuk: number; kek: number }>(
    `SELECT
      COUNT(DISTINCT h.id_penduduk) AS total,
      COUNT(DISTINCT CASE WHEN h.status_kepatuhan_konsumsi_ttd = 'Patuh' THEN h.id_penduduk END) AS ttd,
      COUNT(DISTINCT CASE WHEN h.status_deteksi_risiko_4t = 1 OR h.is_ada_tanda_bahaya = 1 THEN h.id_penduduk END) AS resti,
      COUNT(DISTINCT CASE WHEN h.status_rujukan_faskes = 'Dirujuk' THEN h.id_penduduk END) AS rujuk,
      COUNT(DISTINCT CASE WHEN h.status_ibu_hamil_kek = 1 THEN h.id_penduduk END) AS kek
     FROM ibu_hamil h
     JOIN penduduk p ON p.id_penduduk = h.id_penduduk
     JOIN keluarga k ON k.no_kk = p.no_kk
     WHERE 1=1${w.sql}`,
    w.p
  );
  if (bumilStats) {
    r.f5Auto.b5_bumil = Number(bumilStats.total ?? 0);
    r.f5Auto.b6_bumil_ttd = Number(bumilStats.ttd ?? 0);
    r.f5Auto.b7_bumil_resti = Number(bumilStats.resti ?? 0);
    r.f5Auto.b8_bumil_rujuk = Number(bumilStats.rujuk ?? 0);
    r.f5Auto.b10_bumil_kek = Number(bumilStats.kek ?? 0);
  }
  r.f5Auto.b13_nifas_vita = r.siklusLain.ibuNifas;

  const vitaRows = await rows<{ jk: string; bln: number }>(
    `SELECT p.jenis_kelamin AS jk, TIMESTAMPDIFF(MONTH, p.tanggal_lahir, LAST_DAY(?)) AS bln
     FROM riwayat_pemberian_vitamin_a v
     JOIN balita b ON b.id_balita = v.id_balita
     JOIN penduduk p ON p.id_penduduk = b.id_penduduk
     JOIN keluarga k ON k.no_kk = p.no_kk
     WHERE v.tanggal_pemberian >= ? AND v.tanggal_pemberian < DATE_ADD(?, INTERVAL 1 MONTH)${w.sql}`,
    [awal, awal, awal, ...w.p]
  );
  for (const v of vitaRows) {
    const jkKey: "L" | "P" = v.jk === "Laki-laki" ? "L" : "P";
    const bln = Number(v.bln);
    if (bln >= 6 && bln <= 11) r.f5Auto.b26_vita_6_11[jkKey]++;
    else if (bln >= 12 && bln <= 59) r.f5Auto.b27_vita_12_59[jkKey]++;
  }

  const pmtRows = await rows<{ jk: string }>(
    `SELECT p.jenis_kelamin AS jk
     FROM kunjungan kj
     JOIN balita b ON b.id_kunjungan = kj.id_kunjungan
     JOIN penduduk p ON p.id_penduduk = kj.id_penduduk
     JOIN keluarga k ON k.no_kk = p.no_kk
     WHERE kj.catatan_pmt IS NOT NULL AND TRIM(kj.catatan_pmt) <> ''
       AND kj.tanggal_kunjungan >= ? AND kj.tanggal_kunjungan < DATE_ADD(?, INTERVAL 1 MONTH)${w.sql}`,
    [awal, awal, ...w.p]
  );
  for (const pm of pmtRows) {
    const jkKey: "L" | "P" = pm.jk === "Laki-laki" ? "L" : "P";
    r.f5Auto.b28_pmt_balita[jkKey]++;
  }

  return r;
}

export const ALASAN_TT = "Berat tidak naik (T) dua bulan berturut-turut";

// A marker from saved data only. The referral decision stays with a health professional.
export async function daftarRujukan(rtrw: string) {
  const w = wilayah(rtrw);
  const t = await rows<{ id: string; nama: string; st: string }>(
    `SELECT p.id_penduduk AS id, p.nama_lengkap AS nama, b.status_pertumbuhan_ntob AS st
     FROM balita b JOIN kunjungan kj ON kj.id_kunjungan = b.id_kunjungan
     JOIN penduduk p ON p.id_penduduk = b.id_penduduk JOIN keluarga k ON k.no_kk = p.no_kk
     WHERE 1=1${w.sql} ORDER BY kj.tanggal_kunjungan DESC`, w.p);
  const per = new Map<string, { nama: string; st: string[] }>();
  for (const x of t) {
    const e = per.get(x.id) ?? { nama: x.nama, st: [] };
    if (e.st.length < 2) e.st.push(x.st);
    per.set(x.id, e);
  }
  return [...per].filter(([, e]) => e.st.length === 2 && e.st.every((s) => s === "T")).map(([id, e]) => ({ id, nama: e.nama, alasan: ALASAN_TT }));
}

// Data for the referral letter, filled from relations. Saved text goes to kunjungan.rujukan_puskesmas.
export async function dataRujukan(id: string) {
  const terakhir = await satu<{ id_kunjungan: string; tanggal: string; rujukan: string | null }>(
    "SELECT id_kunjungan, tanggal_kunjungan AS tanggal, rujukan_puskesmas AS rujukan FROM kunjungan WHERE id_penduduk = ? ORDER BY tanggal_kunjungan DESC LIMIT 1", [id]);
  const ukur = await satu<{ berat: number; panjang: number; ntob: string }>(
    `SELECT b.berat_badan_kg AS berat, b.panjang_tinggi_badan_cm AS panjang, b.status_pertumbuhan_ntob AS ntob
     FROM balita b JOIN kunjungan kj ON kj.id_kunjungan = b.id_kunjungan WHERE b.id_penduduk = ? ORDER BY kj.tanggal_kunjungan DESC LIMIT 1`, [id]);
  return { terakhir, ukur };
}
export async function simpanRujukan(id: string, teks: string) {
  const { terakhir } = await dataRujukan(id);
  if (!terakhir) return false;
  await (await import("./db")).ubah("kunjungan", terakhir.id_kunjungan, { rujukan_puskesmas: teks.trim() || null });
  return true;
}
