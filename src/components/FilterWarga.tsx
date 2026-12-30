"use client";
import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import DropdownRtRw from "@/components/DropdownRtRw";

type Props = {
  wilayahDb: string[];
  rtrwAwal: string;
  qAwal: string;
  tahap: string;
  urutAwal: string;
};

export default function FilterWarga({ wilayahDb, rtrwAwal, qAwal, tahap, urutAwal }: Props) {
  const router = useRouter();
  const [rtrw, setRtrw] = useState(rtrwAwal);
  const [q, setQ] = useState(qAwal);
  const [urut, setUrut] = useState(urutAwal);

  const terapkan = (next: { rtrw?: string; q?: string; urut?: string }) => {
    const r = next.rtrw ?? rtrw;
    const nama = next.q ?? q;
    const u = next.urut ?? urut;
    const params = new URLSearchParams();
    if (r) params.set("rtrw", r);
    if (nama.trim()) params.set("q", nama.trim());
    if (tahap) params.set("tahap", tahap);
    if (u && u !== "nama_asc") params.set("urut", u);
    const qs = params.toString();
    router.push(qs ? `/?${qs}` : "/");
  };

  return (
    <form
      className="card"
      onSubmit={(e) => {
        e.preventDefault();
        terapkan({ q });
      }}
    >
      <div className="grid">
        <DropdownRtRw
          wilayahDb={wilayahDb}
          defaultValue={rtrw}
          onChange={(val) => {
            setRtrw(val);
            terapkan({ rtrw: val });
          }}
        />
        <label>
          Cari nama
          <input
            type="text"
            name="q"
            value={q}
            onChange={(e) => setQ(e.target.value)}
          />
        </label>
        <label>
          Urutkan
          <select
            name="urut"
            value={urut}
            onChange={(e) => {
              const val = e.target.value;
              setUrut(val);
              terapkan({ urut: val });
            }}
          >
            <option value="nama_asc">Nama (A - Z)</option>
            <option value="nama_desc">Nama (Z - A)</option>
            <option value="terbaru">Terbaru (Daftar / Edit)</option>
            <option value="terlama">Terlama (Daftar / Edit)</option>
            <option value="kunjungan_desc">Kunjungan Terbaru</option>
            <option value="kunjungan_asc">Kunjungan Terlama</option>
          </select>
        </label>
      </div>
      <div className="chips" style={{ justifyContent: "space-between", alignItems: "center" }}>
        <button className="btn" type="submit">Cari</button>
        <Link className="btn alt" href="/warga/baru">+ Daftar warga baru</Link>
      </div>
    </form>
  );
}
