import { SKEMA } from "./skema";
import { label } from "@/lib/label";

type Nilai = string | number | null;

// Converts form values to column types. Unknown keys are ignored; NOT NULL columns
// left empty are simply absent (see `wajib`).
export function bersih(tabel: string, input: Record<string, unknown>): { data: Record<string, Nilai>; galat: string[] } {
  const s = SKEMA[tabel];
  const data: Record<string, Nilai> = {};
  const galat: string[] = [];
  for (const [k, v0] of Object.entries(input)) {
    const kol = s.cols[k];
    if (!kol || v0 === undefined) continue;
    const v = typeof v0 === "string" ? v0.trim() : v0;
    if (v === "" || v === null) { if (kol.n) data[k] = null; continue; }
    if (kol.t === "num" || kol.t === "int") {
      const n = Number(String(v).replace(",", "."));
      if (!Number.isFinite(n)) galat.push(`${label(k)} harus berupa angka.`);
      else if (kol.t === "int" && !Number.isInteger(n)) galat.push(`${label(k)} harus bilangan bulat.`);
      else if (Math.abs(n) > (kol.t === "int" ? 32767 : 999.99)) galat.push(`${label(k)} terlalu besar.`);
      else data[k] = n;
    } else if (kol.t === "bool") {
      data[k] = v === true || v === 1 || v === "1" || v === "true" || v === "on" ? 1 : 0;
    } else if (kol.t === "date") {
      if (/^\d{4}-\d{2}-\d{2}$/.test(String(v))) data[k] = String(v);
      else galat.push(`${label(k)} harus berupa tanggal.`);
    } else {
      const t = String(v);
      if (kol.len && t.length > kol.len) galat.push(`${label(k)} maksimal ${kol.len} karakter.`);
      else data[k] = t;
    }
  }
  return { data, galat };
}

export function wajib(tabel: string, data: Record<string, Nilai>, kecuali: string[]): string[] {
  return Object.entries(SKEMA[tabel].cols)
    .filter(([c, k]) => !k.n && !k.d && !kecuali.includes(c) && data[c] == null)
    .map(([c]) => `${label(c)} wajib diisi.`);
}
