"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";

export default function TombolHapusKunjungan({ idKunjungan, tanggal }: { idKunjungan: string; tanggal: string }) {
  const router = useRouter();
  const [hapus, setHapus] = useState(false);

  async function onHapus() {
    const ok = window.confirm(`Yakin ingin menghapus catatan kunjungan tanggal ini (${tanggal})?`);
    if (!ok) return;
    setHapus(true);
    try {
      const res = await fetch(`/api/kunjungan/${encodeURIComponent(idKunjungan)}`, { method: "DELETE" });
      if (!res.ok) {
        const j = (await res.json().catch(() => ({}))) as { galat?: string[] };
        window.alert(j.galat?.[0] ?? "Gagal menghapus catatan kunjungan.");
        return;
      }
      router.refresh();
    } finally {
      setHapus(false);
    }
  }

  return (
    <button
      type="button"
      className="chip-sm"
      style={{ color: "#9b1c1c", borderColor: "#e5a3a3" }}
      disabled={hapus}
      onClick={onHapus}
    >
      {hapus ? "Menghapus..." : "Hapus"}
    </button>
  );
}
