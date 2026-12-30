"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import DropdownRtRw from "@/components/DropdownRtRw";

type V = Record<string, string>;
const HUB = ["Kepala Keluarga", "Istri", "Suami", "Anak", "Orang Tua", "Lainnya"];
const NIKAH = ["Belum Kawin", "Kawin", "Cerai Hidup", "Cerai Mati"];

export default function FormWarga({ id, awal, wilayahDb }: { id?: string; awal?: V; wilayahDb?: string[] }) {
  const router = useRouter();
  const [v, setV] = useState<V>(awal ?? { hubungan_keluarga: "Anak", status_pernikahan: "Belum Kawin" });
  const [galat, setGalat] = useState<string[]>([]);
  const [ok, setOk] = useState(false);
  const [kirim, setKirim] = useState(false);
  const set = (k: string, x: string) => { setV((s) => ({ ...s, [k]: x })); setOk(false); };
  const teks = (k: string, nama: string, o: { ro?: boolean; req?: boolean; max?: number } = {}) => (
    <label>{nama}<input type="text" value={v[k] ?? ""} readOnly={o.ro} required={o.req} maxLength={o.max} onChange={(e) => set(k, e.target.value)} /></label>
  );
  const pilih = (k: string, nama: string, opsi: string[], kosong = false) => (
    <label>{nama}
      <select value={v[k] ?? ""} onChange={(e) => set(k, e.target.value)}>
        {kosong && <option value="">-</option>}
        {opsi.map((o) => <option key={o}>{o}</option>)}
      </select>
    </label>
  );

  async function simpan(e: React.FormEvent) {
    e.preventDefault();
    setKirim(true); setGalat([]);
    const keluarga = { no_kk: v.no_kk, nama_kepala_keluarga: v.nama_kepala_keluarga, nomor_rt: v.nomor_rt, nomor_rw: v.nomor_rw, alamat_lengkap: v.alamat_lengkap };
    const penduduk = { nik: v.nik, nama_lengkap: v.nama_lengkap, tanggal_lahir: v.tanggal_lahir, jenis_kelamin: v.jenis_kelamin, golongan_darah: v.golongan_darah, telepon: v.telepon, hubungan_keluarga: v.hubungan_keluarga, no_peserta_posyandu: v.no_peserta_posyandu, status_pernikahan: v.status_pernikahan };
    const r = await fetch(id ? `/api/penduduk/${id}` : "/api/penduduk", { method: id ? "PUT" : "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ keluarga, penduduk }) });
    const j = (await r.json()) as { id?: string; galat?: string[] };
    setKirim(false);
    if (!r.ok) { setGalat(j.galat ?? ["Gagal menyimpan."]); return; }
    const idAktif = id ?? j.id;
    if (idAktif) {
      try {
        const key = "posyandu_warga_activity_v1";
        const raw = window.localStorage.getItem(key);
        const map = raw ? (JSON.parse(raw) as Record<string, number>) : {};
        map[idAktif] = Date.now();
        window.localStorage.setItem(key, JSON.stringify(map));
      } catch {
        // Abaikan jika localStorage tidak tersedia
      }
    }
    if (id) { setOk(true); router.refresh(); } else router.push("/");
  }

  return (
    <form onSubmit={simpan} className="card">
      <b className="judul">Keluarga</b>
      <div className="grid">
        {teks("no_kk", "Nomor KK (16 digit)", { ro: !!id, req: true, max: 16 })}
        {teks("nama_kepala_keluarga", "Nama kepala keluarga", { req: true })}
        {!id && wilayahDb && (
          <DropdownRtRw
            wilayahDb={wilayahDb}
            name=""
            label="Pilih RT / RW (sinkron daftar)"
            defaultValue={v.nomor_rt && v.nomor_rw ? `${v.nomor_rt.padStart(3, "0")}/${v.nomor_rw.padStart(3, "0")}` : ""}
            onChange={(val) => {
              if (!val) return;
              const [rt, rw] = val.split("/");
              setV((s) => ({ ...s, nomor_rt: rt, nomor_rw: rw }));
              setOk(false);
            }}
          />
        )}
        {teks("nomor_rt", "RT", { req: true, max: 3 })}
        {teks("nomor_rw", "RW", { req: true, max: 3 })}
        {teks("alamat_lengkap", "Alamat lengkap", { req: true })}
      </div>
      <b className="judul">Warga</b>
      <div className="grid">
        {teks("nama_lengkap", "Nama lengkap", { req: true })}
        {teks("nik", "NIK (16 digit)", { req: true, max: 16 })}
        <label>Tanggal lahir<input type="date" value={v.tanggal_lahir ?? ""} required onChange={(e) => set("tanggal_lahir", e.target.value)} /></label>
        {pilih("hubungan_keluarga", "Hubungan keluarga", HUB)}
        {pilih("golongan_darah", "Golongan darah", ["A", "B", "AB", "O"], true)}
        {pilih("status_pernikahan", "Status pernikahan", NIKAH)}
        {teks("telepon", "Telepon")}
        {teks("no_peserta_posyandu", "No. peserta Posyandu")}
      </div>
      <b>Jenis kelamin</b>
      <div className="chips">
        {["Laki-laki", "Perempuan"].map((o) => <button type="button" key={o} className={`chip${v.jenis_kelamin === o ? " on" : ""}`} onClick={() => set("jenis_kelamin", o)}>{o}</button>)}
      </div>
      {galat.length > 0 && <div className="warn" role="alert"><ul>{galat.map((g) => <li key={g}>{g}</li>)}</ul></div>}
      {ok && <div className="status">Perubahan tersimpan.</div>}
      <button className="btn" type="submit" disabled={kirim}>Simpan</button>
    </form>
  );
}
