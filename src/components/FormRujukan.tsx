"use client";
import { useState } from "react";

export default function FormRujukan({ id, alasan, tujuan }: { id: string; alasan: string; tujuan: string }) {
  const [a, setA] = useState(alasan), [p, setP] = useState(tujuan), [pesan, setPesan] = useState("");
  async function simpan() {
    const r = await fetch(`/api/rujukan/${id}`, { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ teks: `Dirujuk ke ${p}: ${a}` }) });
    setPesan(r.ok ? "Tersimpan di catatan kunjungan terakhir." : ((await r.json()).galat ?? ["Gagal menyimpan."]).join(" "));
  }
  return (
    <div className="card">
      <div className="grid">
        <label>Alasan (dari penanda, bisa diubah)<input type="text" value={a} onChange={(e) => setA(e.target.value)} /></label>
        <label>Dirujuk ke (Puskesmas)<input type="text" value={p} onChange={(e) => setP(e.target.value)} /></label>
      </div>
      <small>Keputusan rujukan ada pada tenaga kesehatan.</small>
      {pesan && <div className="status noprint">{pesan}</div>}
      <div className="chips noprint"><button type="button" className="btn alt" onClick={simpan}>Simpan ke catatan kunjungan</button><button type="button" className="btn" onClick={() => window.print()}>Cetak surat</button></div>
    </div>
  );
}
