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
  for (let i = 0; i < t.length; ) {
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
  { col: "lingkar_lengan_atas_cm", kata: "(?:lila|lingkar lengan(?: atas)?)", tahap: ["balita"] },
  { col: "berat_badan", kata: "berat(?: badan)?", tahap: ["dewasa", "lansia"] },
  { col: "tinggi_badan", kata: "tinggi(?: badan)?", tahap: ["dewasa", "lansia"] },
  { col: "lingkar_perut", kata: "lingkar perut", tahap: ["dewasa", "lansia"] },
  { col: "gula_darah_sewaktu", kata: "gula(?: darah)?(?: sewaktu)?", tahap: ["dewasa", "lansia"] },
  { col: "kolesterol_total", kata: "kolesterol(?: total)?", tahap: ["dewasa", "lansia"] },
  { col: "asam_urat", kata: "asam urat", tahap: ["dewasa", "lansia"] },
  { col: "skor_adl", kata: "(?:skor )?adl", tahap: ["lansia"] },
  { col: "skor_amt", kata: "(?:skor )?amt", tahap: ["lansia"] },
  { col: "skor_gds", kata: "(?:skor )?gds", tahap: ["lansia"] },
  { col: "kehamilan_ke", kata: "kehamilan ke", tahap: ["ibu hamil"] },
  { col: "jumlah_anak_hidup", kata: "(?:jumlah )?anak hidup", tahap: ["ibu hamil"] },
];
const TENSI_KATA = "(?:tekanan darah|tekanan|tensi)";
const TENSI = new RegExp(`${TENSI_KATA}[^\\d]{0,15}?(\\d+)\\s*(?:per|/|garis miring|dan|-)\\s*(\\d+)`);

export type HasilParse = { fields: Record<string, string>; ambigu: string[]; teksAngka: string };

export function parseSuara(tahap: Tahap, transkrip: string): HasilParse {
  if (!TAHAP.includes(tahap)) throw new Error("Tahap tidak dikenal.");
  const t = kataKeAngka(transkrip);
  const fields: Record<string, string> = {};
  const ambigu: string[] = [];
  for (const p of POLA.filter((x) => x.tahap.includes(tahap))) {
    const m = t.match(new RegExp(`${p.kata}[^\\d]{0,15}?(\\d+(?:\\.\\d+)?)`));
    if (m) fields[p.col] = m[1];
    else if (new RegExp(p.kata).test(t)) ambigu.push(p.col); // keyword heard, number missing
  }
  if (["ibu hamil", "dewasa", "lansia"].includes(tahap)) {
    const b = t.match(TENSI);
    if (b) { fields.tensi_sistolik = b[1]; fields.tensi_diastolik = b[2]; }
    else if (new RegExp(TENSI_KATA).test(t)) ambigu.push("tensi_sistolik");
  }
  return { fields, ambigu, teksAngka: t };
}
