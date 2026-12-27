"use client";
import { useState } from "react";
import { simpanKunjungan } from "@/app/actions";
import { ambilDariUcapan, periksa, statusNtob, type Ukur } from "@/lib/rules";

type F = [name: string, label: string, kind?: "date"];
const BALITA: F[] = [["berat_kg", "Berat badan (kg)"], ["panjang_cm", "Panjang badan (cm)"], ["lingkar_kepala_cm", "Lingkar kepala (cm)"], ["lila_cm", "LiLA (cm)"]];
const DEWASA: F[] = [["berat_kg", "Berat badan (kg)"], ["panjang_cm", "Tinggi badan (cm)"], ["lingkar_perut_cm", "Lingkar perut (cm)"], ["tekanan_darah", "Tekanan darah"], ["gula_darah", "Gula darah (mg/dL)"]];
// Fields per life stage. Replace with your attribute inventory.
const CFG: Record<string, { fields: F[]; contoh: string }> = {
  balita: { fields: BALITA, contoh: "berat 9,4 panjang 68 lingkar kepala 44" },
  "ibu hamil": { fields: [["usia_kehamilan_minggu", "Usia kehamilan (minggu)"], ["berat_kg", "Berat badan (kg)"], ["tekanan_darah", "Tekanan darah"], ["lila_cm", "LiLA (cm)"]], contoh: "usia kehamilan 28 berat 65 tekanan darah 150/95" },
  "ibu nifas": { fields: [["tanggal_persalinan", "Tanggal persalinan", "date"], ["tekanan_darah", "Tekanan darah"], ["berat_kg", "Berat badan (kg)"]], contoh: "tekanan darah 120/80 berat 58" },
  dewasa: { fields: DEWASA, contoh: "berat 68 tinggi 165 lingkar perut 85 tekanan darah 120/80" },
  lansia: { fields: DEWASA, contoh: "berat 52 tekanan darah 140/90 gula darah 120" },
};
const KET = { N: "berat naik dari bulan lalu", T: "berat tidak naik", O: "bulan lalu tidak ditimbang", B: "anak baru" };

// Minimal typing for the browser speech API (not in the default TS DOM lib).
type Rekaman = {
  lang: string; onstart: () => void; onend: () => void; onerror: () => void;
  onresult: (e: { results: { transcript: string }[][] }) => void; start: () => void;
};
type Ctor = new () => Rekaman;

const Pilih = ({ name, opts, type = "radio" }: { name: string; opts: [string, string][]; type?: "radio" | "checkbox" }) => (
  <div className="chips">
    {opts.map(([v, l]) => <label key={v}><input type={type} name={name} value={v} /><span>{l}</span></label>)}
  </div>
);

type Prev = { berat_kg: number | null; panjang_cm: number | null; tanggal: string } | null;

export default function FormCatat({ id, tahap, prev }: { id: number; tahap: string; prev: Prev }) {
  const cfg = CFG[tahap] ?? CFG.dewasa;
  const [nilai, setNilai] = useState<Record<string, string>>({});
  const [dengar, setDengar] = useState("");
  const [rekam, setRekam] = useState(false);
  const [pesan, setPesan] = useState("");

  const num = (k: string) => (nilai[k] ? parseFloat(nilai[k].replace(",", ".")) : undefined);
  const tensi = nilai.tekanan_darah?.match(/(\d+)\s*[/-]\s*(\d+)/);
  const ukur: Ukur = {
    berat_kg: num("berat_kg"), panjang_cm: num("panjang_cm"), lingkar_kepala_cm: num("lingkar_kepala_cm"), lila_cm: num("lila_cm"),
    lingkar_perut_cm: num("lingkar_perut_cm"), gula_darah: num("gula_darah"), usia_kehamilan_minggu: num("usia_kehamilan_minggu"),
    sistol: tensi ? Number(tensi[1]) : undefined, diastol: tensi ? Number(tensi[2]) : undefined,
  };
  const peringatan = periksa(ukur, tahap, prev);
  const st = tahap === "balita" && ukur.berat_kg != null && !Number.isNaN(ukur.berat_kg)
    ? statusNtob(new Date(), ukur.berat_kg, prev ? { tanggal: new Date(prev.tanggal), berat_kg: prev.berat_kg } : null)
    : null;

  function bicara() {
    const w = window as unknown as { SpeechRecognition?: Ctor; webkitSpeechRecognition?: Ctor };
    const SR = w.SpeechRecognition ?? w.webkitSpeechRecognition;
    if (!SR) { setPesan("Peramban ini belum mendukung suara. Ketik manual."); return; }
    const r = new SR();
    r.lang = "id-ID";
    r.onstart = () => setRekam(true);
    r.onend = () => setRekam(false);
    r.onerror = () => setPesan("Suara tidak terbaca. Coba lagi atau ketik manual.");
    r.onresult = (e) => {
      const teks = e.results[0][0].transcript;
      setDengar(teks);
      const h = ambilDariUcapan(teks);
      const ada = new Set(cfg.fields.map((f) => f[0]));
      const baru: Record<string, string> = {};
      for (const [k, v] of Object.entries(h)) if (v != null && ada.has(k)) baru[k] = String(v);
      if (h.sistol != null && h.diastol != null && ada.has("tekanan_darah")) baru.tekanan_darah = `${h.sistol}/${h.diastol}`;
      if (Object.keys(baru).length === 0) { setPesan("Angka tidak ditemukan. Ulangi atau ketik manual."); return; }
      setPesan("");
      setNilai((s) => ({ ...s, ...baru }));
    };
    r.start();
  }

  return (
    <form action={simpanKunjungan} className="stack">
      <input type="hidden" name="id_penduduk" value={id} />
      <input type="hidden" name="tahap" value={tahap} />
      <div className="card">
        <div style={{ display: "flex", flexWrap: "wrap", gap: 20, alignItems: "center" }}>
          <button type="button" className={`mic${rekam ? " on" : ""}`} onClick={bicara}>{rekam ? "Mendengar" : "Bicara"}</button>
          <div style={{ flex: "1 1 260px" }}>
            <small>Yang terdengar:</small>
            <div>{dengar || `Ucapkan, contoh: ${cfg.contoh}`}</div>
          </div>
        </div>
        {pesan && <div className="warn">{pesan}</div>}
      </div>

      <div className="card">
        <b className="judul">Pengukuran</b>
        <div className="grid">
          {cfg.fields.map(([k, label, kind]) => (
            <label key={k}>{label}
              <input type={kind === "date" ? "date" : "text"} inputMode={kind === "date" ? undefined : "decimal"} name={k}
                value={nilai[k] ?? ""} onChange={(e) => setNilai((s) => ({ ...s, [k]: e.target.value }))}
                required={tahap === "balita" && k === "berat_kg"} />
            </label>
          ))}
        </div>
        {st && <div className="status"><b>Status timbang (otomatis):</b> {st}, {KET[st]}</div>}
        {tahap === "balita" && (
          <>
            <b>Imunisasi dasar</b><Pilih name="imunisasi_dasar" opts={[["Lengkap", "Lengkap"], ["Belum lengkap", "Belum lengkap"]]} />
            <b>ASI eksklusif</b><Pilih name="asi_eksklusif" opts={[["Ya", "Ya"], ["Tidak", "Tidak"], ["Tidak berlaku", "Tidak berlaku"]]} />
          </>
        )}
        {tahap === "ibu hamil" && (
          <>
            <b>Kegiatan hari ini</b>
            <Pilih type="checkbox" name="kegiatan" opts={[["anc", "Kunjungan ANC"], ["kelas", "Kelas ibu hamil"], ["mt", "Makanan tambahan"], ["gizi", "Kunjungan gizi"]]} />
          </>
        )}
        {tahap === "ibu nifas" && (
          <>
            <b>Menyusui</b><Pilih name="menyusui" opts={[["Ya", "Ya"], ["Tidak", "Tidak"]]} />
          </>
        )}
        {peringatan.length > 0 && (
          <div className="warn" role="alert">
            <b>Cek nilai ini.</b>
            <ul>{peringatan.map((t) => <li key={t}>{t}</li>)}</ul>
            Ini bukan diagnosis.
          </div>
        )}
        {tahap !== "balita" && <button className="btn" type="submit">Simpan</button>}
      </div>

      {tahap === "balita" && (
        <div className="card">
          <div className="tabs">
            <b className="judul">Catatan singkat</b>
            <input type="radio" name="tab" id="t1" defaultChecked /><input type="radio" name="tab" id="t2" /><input type="radio" name="tab" id="t3" />
            <div className="tb"><label htmlFor="t1">KPSP</label><label htmlFor="t2">Vitamin A</label><label htmlFor="t3">Obat cacing</label></div>
            <div className="pn p1"><b>Hasil KPSP</b><Pilih name="kpsp_hasil" opts={[["Sesuai", "Sesuai"], ["Meragukan", "Meragukan"], ["Penyimpangan", "Penyimpangan"]]} /></div>
            <div className="pn p2"><label className="cek"><input type="checkbox" name="vitamin_a" /> Vitamin A diberikan hari ini</label></div>
            <div className="pn p3"><label className="cek"><input type="checkbox" name="obat_cacing" /> Obat cacing diberikan hari ini</label></div>
          </div>
          <button className="btn" type="submit">Simpan</button>
        </div>
      )}
    </form>
  );
}
