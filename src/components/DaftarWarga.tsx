"use client";
import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { cap, type Tahap } from "@/lib/tahap";
import { tgl } from "@/lib/tanggal";

const ACTIVITY_KEY = "posyandu_warga_activity_v1";
const PER_HAL = 10;

export type WargaRingkas = {
  id_penduduk: string;
  nama_lengkap: string;
  tahap: Tahap;
  nomor_rt: string;
  nomor_rw: string;
  terakhir: string | null;
};

function daftarHalaman(aktif: number, total: number): (number | "...")[] {
  if (total <= 5) return Array.from({ length: total }, (_, i) => i + 1);
  const hasil: (number | "...")[] = [1];
  const mulai = Math.max(2, Math.min(aktif - 1, total - 3));
  const akhir = Math.min(total - 1, Math.max(aktif + 1, 4));
  if (mulai > 2) hasil.push("...");
  for (let i = mulai; i <= akhir; i++) hasil.push(i);
  if (akhir < total - 1) hasil.push("...");
  hasil.push(total);
  return hasil;
}

type Props = {
  wargaAwal: WargaRingkas[];
  urut: string;
  hal: number;
  rtrw: string;
  q: string;
  tahap: string;
};

function parseTanggalMs(s: string | null): number | null {
  if (!s) return null;
  const ms = Date.parse(s);
  return Number.isFinite(ms) ? ms : null;
}

export default function DaftarWarga({ wargaAwal, urut, hal, rtrw, q, tahap }: Props) {
  const [activity, setActivity] = useState<Record<string, number>>({});

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(ACTIVITY_KEY);
      if (!raw) return;
      const parsed = JSON.parse(raw) as unknown;
      if (parsed && typeof parsed === "object" && !Array.isArray(parsed)) {
        setActivity(parsed as Record<string, number>);
      }
    } catch {
      // Abaikan jika localStorage tidak tersedia
    }
  }, []);

  const terurut = useMemo(() => {
    const arr = [...wargaAwal];
    if (urut === "terbaru") {
      arr.sort((a, b) => {
        const ta = activity[a.id_penduduk] ?? 0;
        const tb = activity[b.id_penduduk] ?? 0;
        if (ta !== tb) return tb - ta;
        const da = parseTanggalMs(a.terakhir);
        const db = parseTanggalMs(b.terakhir);
        if (da !== db) {
          if (da == null) return 1;
          if (db == null) return -1;
          return db - da;
        }
        return a.nama_lengkap.localeCompare(b.nama_lengkap, "id");
      });
    } else if (urut === "terlama") {
      arr.sort((a, b) => {
        const ta = activity[a.id_penduduk] ?? 0;
        const tb = activity[b.id_penduduk] ?? 0;
        if (ta > 0 && tb === 0) return 1;
        if (tb > 0 && ta === 0) return -1;
        if (ta > 0 && tb > 0 && ta !== tb) return ta - tb;
        const da = parseTanggalMs(a.terakhir);
        const db = parseTanggalMs(b.terakhir);
        if (da !== db) {
          if (da == null) return 1;
          if (db == null) return -1;
          return da - db;
        }
        return a.nama_lengkap.localeCompare(b.nama_lengkap, "id");
      });
    } else if (urut === "kunjungan_desc") {
      arr.sort((a, b) => {
        const da = parseTanggalMs(a.terakhir);
        const db = parseTanggalMs(b.terakhir);
        if (da === db) return a.nama_lengkap.localeCompare(b.nama_lengkap, "id");
        if (da == null) return 1;
        if (db == null) return -1;
        return db - da;
      });
    } else if (urut === "kunjungan_asc") {
      arr.sort((a, b) => {
        const da = parseTanggalMs(a.terakhir);
        const db = parseTanggalMs(b.terakhir);
        if (da === db) return a.nama_lengkap.localeCompare(b.nama_lengkap, "id");
        if (da == null) return 1;
        if (db == null) return -1;
        return da - db;
      });
    }
    return arr;
  }, [wargaAwal, urut, activity]);

  const jumlahCocok = terurut.length;
  const totalHal = Math.max(1, Math.ceil(jumlahCocok / PER_HAL));
  const halAktif = Math.min(Math.max(1, hal), totalHal);
  const mulai = (halAktif - 1) * PER_HAL;
  const wargaTampil = terurut.slice(mulai, mulai + PER_HAL);
  const akhir = mulai + wargaTampil.length;

  const buatLink = (h: number) => {
    const u = new URLSearchParams();
    if (rtrw) u.set("rtrw", rtrw);
    if (q) u.set("q", q);
    if (tahap) u.set("tahap", tahap);
    if (urut && urut !== "nama_asc") u.set("urut", urut);
    if (h > 1) u.set("hal", String(h));
    const s = u.toString();
    return s ? `/?${s}` : "/";
  };

  return (
    <>
      {wargaTampil.map((p) => (
        <div className="row" key={p.id_penduduk}>
          <div className="info">
            <b>{p.nama_lengkap}</b>
            <small>{cap(p.tahap)}, RT {p.nomor_rt} / RW {p.nomor_rw}, kunjungan terakhir {tgl(p.terakhir)}</small>
          </div>
          <Link className="btn alt" href={`/warga/${p.id_penduduk}`}>Detail / Edit</Link>
          <Link className="btn" href={`/catat/${p.id_penduduk}`}>Catat</Link>
        </div>
      ))}
      {wargaTampil.length === 0 && <p>Tidak ada warga yang cocok.</p>}
      {jumlahCocok > 0 && (
        <div className="card" style={{ gap: 12 }}>
          <div className="prev-hint">
            Menampilkan {mulai + 1}–{akhir} dari {jumlahCocok} warga
          </div>
          {totalHal > 1 && (
            <div className="label-row" style={{ gap: 12 }}>
              <div className="chips" style={{ alignItems: "center" }}>
                {halAktif > 1 ? (
                  <Link href={buatLink(halAktif - 1)}>Sebelumnya</Link>
                ) : (
                  <span className="chip" style={{ opacity: 0.45, cursor: "not-allowed" }}>Sebelumnya</span>
                )}
                {daftarHalaman(halAktif, totalHal).map((item, idx) =>
                  item === "..." ? (
                    <span key={`el-${idx}`} style={{ padding: "0 6px", color: "var(--mute)", fontWeight: 700 }}>...</span>
                  ) : (
                    <Link key={item} href={buatLink(item)} className={item === halAktif ? "on" : ""}>{item}</Link>
                  )
                )}
                {halAktif < totalHal ? (
                  <Link href={buatLink(halAktif + 1)}>Berikutnya</Link>
                ) : (
                  <span className="chip" style={{ opacity: 0.45, cursor: "not-allowed" }}>Berikutnya</span>
                )}
              </div>
              <form method="get" style={{ display: "flex", alignItems: "center", gap: 8 }}>
                {rtrw && <input type="hidden" name="rtrw" value={rtrw} />}
                {q && <input type="hidden" name="q" value={q} />}
                {tahap && <input type="hidden" name="tahap" value={tahap} />}
                {urut && urut !== "nama_asc" && <input type="hidden" name="urut" value={urut} />}
                <label style={{ flexDirection: "row", alignItems: "center", gap: 8, fontSize: 15, fontWeight: 600 }}>
                  <span>Pergi ke halaman</span>
                  <input
                    type="number"
                    name="hal"
                    min={1}
                    max={totalHal}
                    defaultValue={halAktif}
                    style={{ width: 76, height: 42, padding: "0 8px", fontSize: 16, borderRadius: 10, border: "2px solid var(--line)" }}
                  />
                </label>
                <button type="submit" className="chip-sm on">Buka</button>
              </form>
            </div>
          )}
        </div>
      )}
    </>
  );
}
