"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { SKEMA } from "@/server/skema";
import { label, OPSI } from "@/lib/label";
import { TAHAP, TABEL, UTAMA, kolomLain, bolehTahap, cap, type Tahap } from "@/lib/tahap";
import { cekAnomali, angka, type Asal } from "@/lib/validasi";
import { statusNtob } from "@/lib/ntob";
import { ymd } from "@/lib/tanggal";

type Props = { warga: { id: string; jk: string; tahap: Tahap }; riwayat: { tanggal: string; berat: number | null; panjang: number | null }[] };
// Minimal typing for the browser speech API (not in the default TS DOM lib).
type Rekaman = { lang: string; onstart: () => void; onend: () => void; onerror: () => void; onresult: (e: { results: { transcript: string; confidence: number }[][] }) => void; start: () => void };
type Ctor = new () => Rekaman;
const KET = { N: "berat naik dari bulan lalu", T: "berat tidak naik", O: "bulan lalu tidak ditimbang", B: "penimbangan pertama" };
const KEGIATAN: [string, string][] = [["anc", "Kunjungan ANC"], ["kelas", "Kelas ibu hamil"], ["mt", "Makanan tambahan"], ["gizi", "Kunjungan rumah gizi"]];

export default function FormCatat({ warga, riwayat }: Props) {
  const router = useRouter();
  const hariIni = ymd();
  const [tahap, setTahap] = useState<Tahap>(warga.tahap);
  const [tgl, setTgl] = useState(hariIni);
  const [data, setData] = useState<Record<string, string>>({});
  const [asal, setAsal] = useState<Record<string, Asal>>({});
  const [verif, setVerif] = useState<string[]>([]);
  const [pmt, setPmt] = useState(""), [topik, setTopik] = useState("");
  const [tab, setTab] = useState("kpsp");
  const [kpsp, setKpsp] = useState<Record<number, string>>({});
  const [vitA, setVitA] = useState(false), [dosis, setDosis] = useState("");
  const [cacing, setCacing] = useState(false), [catCacing, setCatCacing] = useState("");
  const [keg, setKeg] = useState<string[]>([]), [penyakit, setPenyakit] = useState(""), [risiko, setRisiko] = useState("");
  const [dengar, setDengar] = useState(""), [rekam, setRekam] = useState(false), [pesan, setPesan] = useState("");
  const [tinjau, setTinjau] = useState(false), [kirim, setKirim] = useState(false), [galat, setGalat] = useState<string[]>([]);

  const isi = (col: string, v: string, dari: Asal) => {
    setData((s) => ({ ...s, [col]: v }));
    setAsal((s) => ({ ...s, [col]: dari }));
    setVerif((s) => s.filter((x) => x !== col)); // a changed value must be checked again
  };
  const gantiTahap = (t: Tahap) => { setTahap(t); setData({}); setAsal({}); setVerif([]); setTinjau(false); };

  // Anomalies: strict for values that came from voice, gentle for typed values.
  const prevPanjang = tahap === "balita" ? riwayat.find((r) => r.tanggal < tgl && r.panjang != null)?.panjang ?? null : null;
  const anomali = cekAnomali(tahap, data, asal, prevPanjang);
  const ketat = anomali.filter((a) => a.tingkat === "ketat");
  const lembut = anomali.filter((a) => a.tingkat === "lembut");
  const belum = ketat.filter((a) => !verif.includes(a.field));

  const berat = angka(data.berat_badan_kg);
  const prevBulan = riwayat.find((r) => r.berat != null && r.tanggal < `${tgl.slice(0, 7)}-01`);
  const st = tahap === "balita" && berat != null ? statusNtob(tgl, berat, prevBulan ? { tanggal: prevBulan.tanggal, berat: prevBulan.berat! } : null) : null;

  async function bicara() {
    const w = window as unknown as { SpeechRecognition?: Ctor; webkitSpeechRecognition?: Ctor };
    const SR = w.SpeechRecognition ?? w.webkitSpeechRecognition;
    if (!SR) { setPesan("Peramban ini belum mendukung suara. Gunakan Chrome atau Edge, atau ketik manual."); return; }
    const r = new SR();
    r.lang = "id-ID";
    r.onstart = () => setRekam(true);
    r.onend = () => setRekam(false);
    r.onerror = () => setPesan("Suara tidak terbaca. Rekam ulang atau ketik manual.");
    r.onresult = async (e) => {
      const alt = e.results[0][0];
      setDengar(alt.transcript);
      if (alt.confidence > 0 && alt.confidence < 0.5) { setPesan("Suara kurang jelas. Rekam ulang atau ketik manual."); return; }
      const res = await fetch("/api/suara/parse", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ tahap, transkrip: alt.transcript }) });
      const j = (await res.json()) as { fields?: Record<string, string>; ambigu?: string[] };
      const f = Object.entries(j.fields ?? {});
      f.forEach(([k, v]) => isi(k, v, "voice"));
      const m: string[] = [];
      if (f.length === 0) m.push("Tidak ada isian yang dikenali.");
      if (j.ambigu?.length) m.push(`Angka untuk ${j.ambigu.map(label).join(", ")} tidak terdengar jelas. Ulangi atau ketik manual.`);
      setPesan(m.join(" "));
    };
    r.start();
  }

  // Renders one column according to its database type. A plain function, not a component, so inputs keep focus.
  const isian = (col: string) => {
    const k = SKEMA[TABEL[tahap]].cols[col];
    if (!k) return null;
    const v = data[col] ?? "";
    const tag = asal[col] === "voice" ? <small className="tag"> dari suara</small> : null;
    const ubah = (x: string) => isi(col, x, "manual");
    const opsi = OPSI[col] ?? (k.t === "bool" ? ["Ya", "Tidak"] : null);
    if (opsi) {
      return (
        <div className="kelompok" key={col}>
          <b>{label(col)}</b>
          <div className="chips">
            {opsi.map((o) => {
              const nilai = k.t === "bool" ? (o === "Ya" ? "1" : "0") : o;
              return <button type="button" key={o} className={`chip${v === nilai ? " on" : ""}`} onClick={() => ubah(v === nilai ? "" : nilai)}>{o}</button>;
            })}
          </div>
        </div>
      );
    }
    return (
      <label key={col}><span>{label(col)}{tag}</span>
        {k.t === "text" ? <textarea value={v} onChange={(e) => ubah(e.target.value)} />
          : <input type={k.t === "date" ? "date" : "text"} inputMode={k.t === "num" || k.t === "int" ? "decimal" : undefined} maxLength={k.len} value={v} onChange={(e) => ubah(e.target.value)} />}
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

      <div className="card">
        <div style={{ display: "flex", flexWrap: "wrap", gap: 20, alignItems: "center" }}>
          <button type="button" className={`mic${rekam ? " on" : ""}`} onClick={bicara}>{rekam ? "Mendengar" : "Bicara"}</button>
          <div style={{ flex: "1 1 260px" }}><small>Yang terdengar:</small><div>{dengar || "Ucapkan nilai pengukuran, contoh: berat sembilan koma empat, panjang enam puluh delapan"}</div></div>
        </div>
        {pesan && <div className="warn">{pesan}</div>}
      </div>

      {ketat.length > 0 && (
        <div className="ketat" role="alert">
          <b>Periksa dulu nilai dari suara. Simpan baru bisa dilanjutkan setelah semuanya diverifikasi.</b>
          {ketat.map((a) => (
            <div key={a.field}>
              <div>{a.pesan}</div>
              <label className="cek"><input type="checkbox" checked={verif.includes(a.field)} onChange={() => toggle(verif, setVerif, a.field)} /> Sudah saya periksa, nilai ini benar</label>
            </div>
          ))}
          <div className="chips"><button type="button" className="btn alt" onClick={bicara}>Rekam ulang</button></div>
        </div>
      )}

      <div className="card">
        <b className="judul">Pengukuran</b>
        <div className="grid">{UTAMA[tahap].filter((c) => SKEMA[TABEL[tahap]].cols[c]?.t !== "bool" && !OPSI[c]).map(isian)}</div>
        {UTAMA[tahap].filter((c) => SKEMA[TABEL[tahap]].cols[c]?.t === "bool" || OPSI[c]).map(isian)}
        {st && <div className="status"><b>Status timbang (otomatis):</b> {st}, {KET[st]}</div>}
        {lembut.length > 0 && <div className="warn" role="alert"><b>Mohon dicek lagi:</b><ul>{lembut.map((a) => <li key={a.field}>{a.pesan}</li>)}</ul>Ini bukan diagnosis. Anda tetap bisa lanjut setelah memeriksa.</div>}
        {kolomLain(tahap).length > 0 && (
          <details><summary>Isian lainnya ({kolomLain(tahap).length})</summary>
            <div className="stack" style={{ marginTop: 16 }}><div className="grid">{kolomLain(tahap).filter((c) => SKEMA[TABEL[tahap]].cols[c].t !== "bool" && !OPSI[c]).map(isian)}</div>
              {kolomLain(tahap).filter((c) => SKEMA[TABEL[tahap]].cols[c].t === "bool" || OPSI[c]).map(isian)}</div>
          </details>
        )}
      </div>

      {tahap === "balita" && (
        <div className="card">
          <b className="judul">Catatan singkat</b>
          <div className="chips">{[["kpsp", "KPSP"], ["vita", "Vitamin A"], ["cacing", "Obat cacing"]].map(([k, n]) => <button type="button" key={k} className={`chip${tab === k ? " on" : ""}`} onClick={() => setTab(k)}>{n}</button>)}</div>
          {tab === "kpsp" && <div className="stack">{Array.from({ length: 10 }, (_, i) => i + 1).map((n) => (
            <div className="kelompok" key={n}><b>Butir {n}</b><div className="chips">{["Ya", "Tidak"].map((j) => <button type="button" key={j} className={`chip${kpsp[n] === j ? " on" : ""}`} onClick={() => setKpsp((s) => { const x = { ...s }; if (x[n] === j) delete x[n]; else x[n] = j; return x; })}>{j}</button>)}</div></div>
          ))}</div>}
          {tab === "vita" && <div className="stack"><label className="cek"><input type="checkbox" checked={vitA} onChange={() => setVitA(!vitA)} /> Vitamin A diberikan pada kunjungan ini</label>
            {vitA && <div className="chips">{["100.000 IU (Biru)", "200.000 IU (Merah)"].map((o) => <button type="button" key={o} className={`chip${dosis === o ? " on" : ""}`} onClick={() => setDosis(o)}>{o}</button>)}</div>}</div>}
          {tab === "cacing" && <div className="stack"><label className="cek"><input type="checkbox" checked={cacing} onChange={() => setCacing(!cacing)} /> Obat cacing diberikan pada kunjungan ini</label>
            {cacing && <label>Catatan<input type="text" value={catCacing} onChange={(e) => setCatCacing(e.target.value)} /></label>}</div>}
        </div>
      )}

      {tahap === "ibu hamil" && (
        <div className="card">
          <b className="judul">Kegiatan hari ini</b>
          <div className="chips">{KEGIATAN.map(([k, n]) => <button type="button" key={k} className={`chip${keg.includes(k) ? " on" : ""}`} onClick={() => toggle(keg, setKeg, k)}>{n}</button>)}</div>
          <label>Riwayat penyakit ibu (satu per baris)<textarea value={penyakit} onChange={(e) => setPenyakit(e.target.value)} /></label>
          <label>Risiko 4T (satu per baris)<textarea value={risiko} onChange={(e) => setRisiko(e.target.value)} /></label>
          <small>Untuk ibu yang sudah punya catatan kehamilan, isian yang dikosongkan tidak mengubah data lama.</small>
        </div>
      )}

      <div className="card">
        <b className="judul">Catatan kunjungan</b>
        <div className="grid">
          <label>Catatan PMT<input type="text" value={pmt} onChange={(e) => setPmt(e.target.value)} /></label>
          <label>Topik penyuluhan<input type="text" value={topik} onChange={(e) => setTopik(e.target.value)} /></label>
        </div>
        {galat.length > 0 && <div className="warn" role="alert"><ul>{galat.map((g) => <li key={g}>{g}</li>)}</ul></div>}
        <div className="chips"><button type="button" className="btn" disabled={belum.length > 0} onClick={() => setTinjau(true)}>Tinjau dan simpan</button></div>
        {belum.length > 0 && <small>Verifikasi dulu nilai dari suara yang ditandai di atas.</small>}
      </div>
    </div>
  );
}
