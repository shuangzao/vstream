"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { Clock, Search, X } from "lucide-react";

/** Riwayat pencarian lokal + saran saat belum ada kata kunci. */
export function SearchHints() {
  const [history, setHistory] = useState<string[]>([]);
  useEffect(() => {
    try {
      // Riwayat dari localStorage (sistem eksternal) dimuat saat tampil.
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setHistory(JSON.parse(localStorage.getItem("vstream-search-history") ?? "[]") as string[]);
    } catch {
      setHistory([]);
    }
  }, []);
  if (!history.length) return null;
  return (
    <div style={{ margin: "4px 0 18px" }}>
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: 8,
          fontSize: 13,
          fontWeight: 600,
          marginBottom: 8,
        }}
      >
        <Clock size={15} aria-hidden /> Pencarian terakhir
        <button
          type="button"
          aria-label="Hapus riwayat pencarian"
          onClick={() => {
            localStorage.removeItem("vstream-search-history");
            setHistory([]);
          }}
          style={{
            display: "inline-flex",
            border: "none",
            background: "transparent",
            cursor: "pointer",
            color: "inherit",
            padding: 4,
          }}
        >
          <X size={15} aria-hidden />
        </button>
      </div>
      <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
        {history.map((term) => (
          <Link
            key={term}
            href={`/search?q=${encodeURIComponent(term)}`}
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: 6,
              padding: "7px 14px",
              borderRadius: 999,
              border: "1px solid currentColor",
              fontSize: 14,
            }}
          >
            <Search size={14} aria-hidden /> {term}
          </Link>
        ))}
      </div>
    </div>
  );
}
