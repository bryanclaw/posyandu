"use client";
import { useState, type ReactNode } from "react";

type Props = {
  judul: string;
  petunjuk: ReactNode;
  children: ReactNode;
};

export default function KartuRekap({ judul, petunjuk, children }: Props) {
  const [buka, setBuka] = useState(false);

  return (
    <div className="card">
      <div className="label-row" style={{ alignItems: "center" }}>
        <b className="judul">{judul}</b>
        <button
          type="button"
          className={`chip-sm${buka ? " on" : ""}`}
          style={{ display: "inline-flex", alignItems: "center", gap: 6 }}
          aria-expanded={buka}
          onClick={() => setBuka((v) => !v)}
        >
          {buka ? (
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M17.94 17.94A10.94 10.94 0 0 1 12 20c-7 0-11-8-11-8a21.77 21.77 0 0 1 5.06-5.94" />
              <path d="M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a21.8 21.8 0 0 1-2.16 3.19" />
              <path d="M14.12 14.12a3 3 0 1 1-4.24-4.24" />
              <line x1="1" y1="1" x2="23" y2="23" />
            </svg>
          ) : (
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
              <circle cx="12" cy="12" r="3" />
            </svg>
          )}
          <span>{buka ? "Tutup petunjuk" : "Petunjuk"}</span>
        </button>
      </div>
      {buka && (
        <div className="status" style={{ fontSize: 16, lineHeight: 1.5 }}>
          {petunjuk}
        </div>
      )}
      {children}
    </div>
  );
}
