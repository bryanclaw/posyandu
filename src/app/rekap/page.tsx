import Link from "next/link";
import KartuRekap from "@/components/KartuRekap";
import RekapResmi from "@/components/RekapResmi";
import { hitungRekap, daftarRujukan } from "@/server/rekap";
import { opsiRtRw } from "@/server/warga";
import { bulanIni } from "@/lib/tanggal";

export const dynamic = "force-dynamic";
const Stat = ({ v, l }: { v: number; l: string }) => <div className="stat"><div className="big">{v}</div>{l}</div>;

export default async function Rekap({ searchParams }: { searchParams: Promise<{ bulan?: string; rtrw?: string }> }) {
  const sp = await searchParams;
  const bulan = sp.bulan || bulanIni(), rtrw = sp.rtrw ?? "";
  const [r, wilayah, rujukan] = await Promise.all([hitungRekap(bulan, rtrw), opsiRtRw(), daftarRujukan(rtrw)]);
  return (
    <>
      <header className="noprint">
        <h1>Rekap</h1>
        <div className="sub">Dihitung otomatis dari catatan kunjungan</div>
      </header>
      <form className="card noprint" method="get">
        <div className="grid">
          <label>Periode<input type="month" name="bulan" defaultValue={bulan} /></label>
          <label>RT / RW
            <select name="rtrw" defaultValue={rtrw}>
              <option value="">Semua</option>
              {wilayah.map((w) => <option key={w} value={w}>RT {w.split("/")[0]} / RW {w.split("/")[1]}</option>)}
            </select>
          </label>
        </div>
        <button className="btn" type="submit">Tampilkan</button>
      </form>

      {/* ZONA 1: Ringkasan Atas Tanpa Tabel Ganda */}
      <div className="noprint stack">
        <KartuRekap
          judul="Ringkasan SKDN Balita"
          petunjuk={
            <>
              <b>Arti singkat:</b> <b>S</b> adalah semua balita terdaftar, <b>K</b> balita yang punya buku KIA (diperkirakan dari nomor peserta), <b>D</b> balita yang ditimbang bulan ini, dan <b>N</b> balita yang berat badannya naik.
              <br />
              <b>Contoh:</b> Jika S = 11 dan D = 2, artinya dari 11 balita terdaftar, ada 2 balita yang datang ditimbang bulan ini.
            </>
          }
        >
          <div className="grid">
            <Stat v={r.S} l="S: Semua balita terdaftar" />
            <Stat v={r.K} l="K: Balita punya buku KIA" />
            <Stat v={r.D} l="D: Balita ditimbang bulan ini" />
            <Stat v={r.N} l="N: Balita berat badannya naik" />
          </div>
        </KartuRekap>

        <div className="grid">
          <KartuRekap
            judul="Rincian Status Timbang (N-T-O-B)"
            petunjuk={
              <>
                Status ini dihitung otomatis dengan membandingkan berat badan bulan ini dan bulan sebelumnya.
                <br />
                <b>Contoh:</b> Bulan lalu 14,5 kg dan bulan ini 15,2 kg → masuk hitungan <b>N (Naik)</b>.
              </>
            }
          >
            <div className="grid" style={{ gridTemplateColumns: "repeat(auto-fit, minmax(120px, 1fr))", gap: 12 }}>
              <Stat v={r.N} l="N: Naik" />
              <Stat v={r.T} l="T: Tidak naik" />
              <Stat v={r.O} l="O: Bulan lalu absen" />
              <Stat v={r.B} l="B: Baru" />
            </div>
          </KartuRekap>

          <KartuRekap
            judul="Layanan Non-Balita & Suplemen"
            petunjuk={
              <>
                Angka di samping dihitung otomatis dari catatan kunjungan bulan terpilih untuk memudahkan laporan bulanan Puskesmas.
                <br />
                <b>Contoh:</b> Jika Lansia diperiksa = 15, artinya ada 15 warga lansia berbeda yang tercatat berkunjung bulan ini.
              </>
            }
          >
            <div className="grid" style={{ gridTemplateColumns: "repeat(auto-fit, minmax(120px, 1fr))", gap: 12 }}>
              <Stat v={r.siklusLain.ibuHamil} l="Ibu Hamil diperiksa" />
              <Stat v={r.siklusLain.ibuNifas} l="Ibu Nifas diperiksa" />
              <Stat v={r.siklusLain.dewasa} l="Warga Dewasa diperiksa" />
              <Stat v={r.siklusLain.lansia} l="Lansia diperiksa" />
            </div>
            <div className="chips" style={{ fontSize: 15 }}>
              <span className="badge-siap">Balita dapat Vitamin A: {r.suplemen.vitaminA}</span>
              <span className="badge-siap">Balita dapat Obat Cacing: {r.suplemen.obatCacing}</span>
              <span className="badge-siap">Bayi ASI Eksklusif: {r.suplemen.asiEksklusif}</span>
            </div>
          </KartuRekap>
        </div>

        <KartuRekap
          judul={`Warga Perlu Dirujuk ke Puskesmas (${rujukan.length} Warga)`}
          petunjuk={
            <>
              Sistem menandai warga berikut berdasarkan data kunjungan (misalnya berat badan tidak naik 2 kali berturut-turut) karena membutuhkan pemeriksaan lanjutan oleh bidan atau dokter Puskesmas. Keputusan rujukan tetap di tenaga kesehatan.
            </>
          }
        >
          {rujukan.length === 0 ? (
            <p style={{ margin: 0 }}>Belum ada warga yang memenuhi kriteria perlu rujukan pada periode ini.</p>
          ) : (
            <div className="grid" style={{ gap: 12 }}>
              {rujukan.map((x) => (
                <div className="row" key={x.id} style={{ border: "1px solid #f0c36d", background: "#fffaf0" }}>
                  <div className="info">
                    <b>{x.nama}</b>
                    <small>{x.alasan}</small>
                  </div>
                  <Link className="btn" href={`/rujukan/${x.id}`}>Buat Surat Rujukan</Link>
                </div>
              ))}
            </div>
          )}
        </KartuRekap>
      </div>

      {/* ZONA 2 & ZONA 3: Arsip CSV + 2 Dokumen Resmi Puskesmas */}
      <RekapResmi rekap={r} bulan={bulan} rtrw={rtrw} />
    </>
  );
}
