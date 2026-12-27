// N up, T not up, O not weighed last month, B new. `prev` must be the latest weighing
// BEFORE the first day of the visit's month, so visits in the same month never count.
export function statusNtob(tanggal: string, berat: number, prev: { tanggal: string; berat: number } | null): "N" | "T" | "O" | "B" {
  if (!prev) return "B";
  const [y, m] = tanggal.split("-").map(Number);
  const lalu = m === 1 ? `${y - 1}-12` : `${y}-${String(m - 1).padStart(2, "0")}`;
  if (prev.tanggal.slice(0, 7) !== lalu) return "O";
  return berat > prev.berat ? "N" : "T";
}
export const hitungImt = (berat: number, tinggiCm: number) => Math.round((berat / (tinggiCm / 100) ** 2) * 100) / 100;
