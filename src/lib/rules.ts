// Deterministic checks and speech parsing. No clinical decisions are made here.
export type Ukur = {
  berat_kg?: number | null; panjang_cm?: number | null; lingkar_kepala_cm?: number | null; lila_cm?: number | null;
  lingkar_perut_cm?: number | null; gula_darah?: number | null; sistol?: number | null; diastol?: number | null;
  usia_kehamilan_minggu?: number | null;
};

type R = [number, number, string];
const UMUM: Record<string, R> = {
  lingkar_kepala_cm: [30, 55, "Lingkar kepala"], lila_cm: [8, 50, "LiLA"], lingkar_perut_cm: [40, 200, "Lingkar perut"],
  gula_darah: [20, 600, "Gula darah"], sistol: [60, 250, "Tekanan sistol"], diastol: [30, 150, "Tekanan diastol"],
  usia_kehamilan_minggu: [1, 45, "Usia kehamilan"],
};
// Configured plausibility ranges. Adjust with your supervisor.
const batasTahap = (t: string): Record<string, R> =>
  t === "balita"
    ? { berat_kg: [2, 25, "Berat badan"], panjang_cm: [40, 125, "Panjang badan"], ...UMUM }
    : { berat_kg: [25, 250, "Berat badan"], panjang_cm: [120, 220, "Tinggi badan"], ...UMUM };
const BP_ATAS = { sistol: 140, diastol: 90 }; // configured limit for "check again", not a diagnosis

export function periksa(v: Ukur, tahap: string, prev?: Ukur | null): string[] {
  const out: string[] = [];
  for (const [k, [min, max, label]] of Object.entries(batasTahap(tahap))) {
    const x = v[k as keyof Ukur];
    if (x == null || Number.isNaN(x)) continue;
    if (x < min || x > max) out.push(`${label} ${x} di luar batas ${min}-${max}. Ukur ulang atau betulkan.`);
  }
  if (v.sistol != null && v.diastol != null && (v.sistol > BP_ATAS.sistol || v.diastol > BP_ATAS.diastol)) {
    out.push(`Tekanan darah ${v.sistol}/${v.diastol} di atas batas yang diatur. Ukur ulang atau betulkan.`);
  }
  if (tahap === "balita" && v.panjang_cm != null && prev?.panjang_cm != null && v.panjang_cm < prev.panjang_cm) {
    out.push(`Panjang badan lebih rendah dari catatan sebelumnya (${prev.panjang_cm} cm). Ukur ulang atau betulkan.`);
  }
  return out;
}

// Reads digits from a transcript, e.g. "berat 9,4 panjang 68". Spoken number
// words ("sembilan koma empat") are not converted yet.
const NUM = "(\\d+(?:[.,]\\d+)?)";
const sebelum = (kata: string) => new RegExp(`${kata}[^\\d]{0,15}?${NUM}`);
const POLA: Record<string, RegExp> = {
  berat_kg: sebelum("berat(?: badan)?"),
  panjang_cm: sebelum("(?:panjang|tinggi)(?: badan)?"),
  lingkar_kepala_cm: sebelum("lingkar kepala"),
  lila_cm: sebelum("(?:lila|lingkar lengan(?: atas)?)"),
  lingkar_perut_cm: sebelum("lingkar perut"),
  gula_darah: sebelum("gula(?: darah)?"),
  usia_kehamilan_minggu: sebelum("(?:usia )?kehamilan"),
};
const TENSI = /tekanan(?: darah)?[^\d]{0,15}?(\d+)\s*(?:per|\/|-|garis miring)\s*(\d+)/;

export function ambilDariUcapan(teks: string): Ukur {
  const t = teks.toLowerCase();
  const hasil: Ukur = {};
  for (const [k, re] of Object.entries(POLA)) {
    const m = t.match(re);
    if (m) (hasil as Record<string, number>)[k] = parseFloat(m[1].replace(",", "."));
  }
  const b = t.match(TENSI);
  if (b) { hasil.sistol = Number(b[1]); hasil.diastol = Number(b[2]); }
  return hasil;
}

// N up, T not up, O not weighed last month, B new.
export function statusNtob(
  tanggal: Date,
  berat: number,
  prev: { tanggal: Date; berat_kg: number | null } | null,
): "N" | "T" | "O" | "B" {
  if (!prev) return "B";
  const lalu = new Date(tanggal.getFullYear(), tanggal.getMonth() - 1, 1);
  const bulanLalu = prev.tanggal.getFullYear() === lalu.getFullYear() && prev.tanggal.getMonth() === lalu.getMonth();
  if (!bulanLalu) return "O";
  return prev.berat_kg != null && berat > prev.berat_kg ? "N" : "T";
}
