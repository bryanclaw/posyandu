import type { keluarga, penduduk } from "@prisma/client";

const HUBUNGAN = ["Kepala keluarga", "Istri", "Suami", "Anak", "Orang tua", "Lainnya"];
const TAHAP = ["balita", "ibu hamil", "ibu nifas", "dewasa", "lansia"];

export default function WargaForm({ w, action }: { w: (penduduk & { keluarga: keluarga }) | null; action: (fd: FormData) => Promise<void> }) {
  return (
    <form action={action} className="card">
      <b>Keluarga</b>
      <div className="grid">
        <label>Nomor KK<input type="text" name="no_kk" defaultValue={w?.no_kk} readOnly={!!w} required /></label>
        <label>Nama kepala keluarga<input type="text" name="nama_kepala_keluarga" defaultValue={w?.keluarga.nama_kepala_keluarga} required /></label>
        <label>Alamat<input type="text" name="alamat" defaultValue={w?.keluarga.alamat ?? ""} /></label>
        <label>RT<input type="text" name="rt" defaultValue={w?.rt} required /></label>
        <label>RW<input type="text" name="rw" defaultValue={w?.rw} required /></label>
      </div>
      <b>Warga</b>
      <div className="grid">
        <label>Nama lengkap<input type="text" name="nama" defaultValue={w?.nama} required /></label>
        <label>NIK<input type="text" name="nik" defaultValue={w?.nik ?? ""} inputMode="numeric" /></label>
        <label>Tanggal lahir<input type="date" name="tanggal_lahir" defaultValue={w?.tanggal_lahir.toISOString().slice(0, 10)} required /></label>
        <label>Hubungan keluarga
          <select name="hubungan_keluarga" defaultValue={w?.hubungan_keluarga ?? "Anak"}>{HUBUNGAN.map((h) => <option key={h}>{h}</option>)}</select>
        </label>
      </div>
      <b>Jenis kelamin</b>
      <div className="chips">
        {[["L", "Laki-laki"], ["P", "Perempuan"]].map(([v, l]) => (
          <label key={v}><input type="radio" name="jenis_kelamin" value={v} defaultChecked={w?.jenis_kelamin === v} required /><span>{l}</span></label>
        ))}
      </div>
      <b>Tahap kehidupan</b>
      <div className="chips">
        {TAHAP.map((t) => (
          <label key={t}><input type="radio" name="tahap" value={t} defaultChecked={w?.tahap === t} required /><span>{t}</span></label>
        ))}
      </div>
      <button className="btn" type="submit">Simpan</button>
    </form>
  );
}
