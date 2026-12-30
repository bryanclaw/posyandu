"use client";
import { useEffect, useRef, useState } from "react";

const STORAGE_KEY = "posyandu_custom_rtrw_v1";

const pad3 = (s: string) => s.trim().replace(/\D/g, "").slice(0, 3).padStart(3, "0");
const formatLabel = (kode: string) => {
  const [rt = "000", rw = "000"] = kode.split("/");
  return `RT ${rt} / RW ${rw}`;
};

type Props = {
  wilayahDb: string[];
  defaultValue?: string;
  name?: string;
  label?: string;
  onChange?: (val: string) => void;
};

export default function DropdownRtRw({ wilayahDb, defaultValue = "", name = "rtrw", label = "RT / RW", onChange }: Props) {
  const [buka, setBuka] = useState(false);
  const [nilai, setNilai] = useState(defaultValue);
  const [customList, setCustomList] = useState<string[]>([]);
  const [tambahBuka, setTambahBuka] = useState(false);
  const [rtBaru, setRtBaru] = useState("");
  const [rwBaru, setRwBaru] = useState("");
  const [pesan, setPesan] = useState("");
  const wrapRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (!raw) return;
      const parsed = JSON.parse(raw) as unknown;
      if (Array.isArray(parsed)) {
        setCustomList(parsed.filter((x): x is string => typeof x === "string" && /^\d{3}\/\d{3}$/.test(x)));
      }
    } catch {
      // Abaikan jika localStorage tidak tersedia
    }
  }, []);

  useEffect(() => {
    const onDocClick = (e: MouseEvent) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target as Node)) {
        setBuka(false);
        setPesan("");
      }
    };
    document.addEventListener("mousedown", onDocClick);
    return () => document.removeEventListener("mousedown", onDocClick);
  }, []);

  const dbSet = new Set(wilayahDb);
  const semuaOpsi = [...new Set([...wilayahDb, ...customList])].sort();

  const pilih = (v: string) => {
    setNilai(v);
    setPesan("");
    setBuka(false);
    onChange?.(v);
  };

  const simpanBaru = () => {
    const rtNum = rtBaru.replace(/\D/g, "");
    const rwNum = rwBaru.replace(/\D/g, "");
    if (!rtNum || !rwNum) {
      setPesan("Mohon isi nomor RT dan RW terlebih dahulu.");
      return;
    }
    const kode = `${pad3(rtNum)}/${pad3(rwNum)}`;
    if (!semuaOpsi.includes(kode)) {
      const next = [...customList, kode];
      setCustomList(next);
      try { window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next)); } catch {}
    }
    setNilai(kode);
    onChange?.(kode);
    setRtBaru("");
    setRwBaru("");
    setTambahBuka(false);
    setPesan("");
  };

  const hapusOpsi = (kode: string) => {
    const ok = window.confirm(`Yakin ingin menghapus ${formatLabel(kode)} dari daftar pilihan?`);
    if (!ok) return;
    if (dbSet.has(kode)) {
      setPesan("Tidak bisa dihapus karena masih ada warga terdaftar di RT/RW ini.");
      return;
    }
    const next = customList.filter((x) => x !== kode);
    setCustomList(next);
    try { window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next)); } catch {}
    if (nilai === kode) {
      setNilai("");
      onChange?.("");
    }
    setPesan("");
  };

  return (
    <div className="rtrw-wrap" ref={wrapRef}>
      <span className="rtrw-label">{label}</span>
      {name && <input type="hidden" name={name} value={nilai} />}
      <button
        type="button"
        className="rtrw-trigger"
        aria-haspopup="listbox"
        aria-expanded={buka}
        onClick={() => { setBuka((x) => !x); setPesan(""); }}
      >
        <span>{nilai ? formatLabel(nilai) : "Semua"}</span>
        <span aria-hidden="true" style={{ fontSize: 14, color: "var(--mute)" }}>{buka ? "▲" : "▼"}</span>
      </button>

      {buka && (
        <div className="rtrw-menu" role="listbox">
          <button
            type="button"
            className={`rtrw-item${nilai === "" ? " on" : ""}`}
            onClick={() => pilih("")}
          >
            <span>Semua</span>
          </button>

          {semuaOpsi.map((kode) => (
            <div key={kode} className={`rtrw-row${nilai === kode ? " on" : ""}`}>
              <button type="button" className="rtrw-opt" onClick={() => pilih(kode)}>
                {formatLabel(kode)}
              </button>
              <button
                type="button"
                className="rtrw-del"
                onClick={(e) => { e.stopPropagation(); hapusOpsi(kode); }}
              >
                Hapus
              </button>
            </div>
          ))}

          {pesan && (
            <div className="warn" style={{ margin: "6px 8px", padding: "8px 10px", fontSize: 14 }}>
              {pesan}
            </div>
          )}

          <div className="rtrw-footer">
            {!tambahBuka ? (
              <button
                type="button"
                className="rtrw-add-btn"
                onClick={() => { setTambahBuka(true); setPesan(""); }}
              >
                + Tambah RT / RW baru
              </button>
            ) : (
              <div className="rtrw-add-box">
                <small style={{ color: "var(--mute)", fontWeight: 600 }}>Masukkan nomor RT &amp; RW baru</small>
                <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
                  <input
                    type="text"
                    inputMode="numeric"
                    maxLength={3}
                    placeholder="RT"
                    aria-label="Nomor RT baru"
                    value={rtBaru}
                    onChange={(e) => setRtBaru(e.target.value.replace(/\D/g, ""))}
                    style={{ height: 42, fontSize: 16, padding: "0 10px" }}
                  />
                  <span style={{ fontWeight: 700, color: "var(--mute)" }}>/</span>
                  <input
                    type="text"
                    inputMode="numeric"
                    maxLength={3}
                    placeholder="RW"
                    aria-label="Nomor RW baru"
                    value={rwBaru}
                    onChange={(e) => setRwBaru(e.target.value.replace(/\D/g, ""))}
                    style={{ height: 42, fontSize: 16, padding: "0 10px" }}
                  />
                  <button type="button" className="chip-sm on" onClick={simpanBaru}>Simpan</button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
