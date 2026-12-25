import Link from "next/link";
import { ChevronRight } from "lucide-react";
import type { ReactNode } from "react";
import { Muted, PageTitle } from "./ui";

/** Judul halaman + breadcrumb sederhana agar user tahu posisi. */
export function PageHeader({
  title,
  crumbs = [],
  description,
  children,
}: {
  title: string;
  crumbs?: { label: string; href?: string }[];
  description?: string;
  children?: ReactNode;
}) {
  return (
    <div style={{ marginBottom: 20 }}>
      {crumbs.length ? (
        <nav
          aria-label="Breadcrumb"
          style={{
            display: "flex",
            alignItems: "center",
            gap: 4,
            flexWrap: "wrap",
            fontSize: 13,
            marginBottom: 6,
          }}
        >
          {crumbs.map((c, i) => (
            <span key={i} style={{ display: "inline-flex", alignItems: "center", gap: 4 }}>
              {i > 0 ? <ChevronRight size={14} aria-hidden /> : null}
              {c.href ? (
                <Link href={c.href}>{c.label}</Link>
              ) : (
                <span aria-current="page">{c.label}</span>
              )}
            </span>
          ))}
        </nav>
      ) : null}
      <PageTitle>{title}</PageTitle>
      {description ? <Muted>{description}</Muted> : null}
      {children}
    </div>
  );
}
