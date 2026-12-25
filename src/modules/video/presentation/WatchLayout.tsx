"use client";
import styled from "@emotion/styled";
import type { ReactNode } from "react";

/**
 * Tata letak watch pola YouTube, full-bleed:
 * desktop dua kolom (utama + rail 360-400px) dengan gutter 24px,
 * mobile satu kolom, player menyentuh tepi dan sticky di bawah header,
 * teks/aksi/komentar inset 12px, rail di bawah komentar.
 */
export function WatchLayout({ primary, rail }: { primary: ReactNode; rail: ReactNode }) {
  return (
    <Grid className="vs-bleed">
      <Primary>{primary}</Primary>
      <RailWrap>{rail}</RailWrap>
    </Grid>
  );
}
export function StickyPlayer({ children }: { children: ReactNode }) {
  return <Sticky>{children}</Sticky>;
}
export function WatchInset({ children }: { children: ReactNode }) {
  return <Inset>{children}</Inset>;
}
export function WatchTitle({ children }: { children: ReactNode }) {
  return <Title>{children}</Title>;
}

const Grid = styled.div`
  display: grid;
  grid-template-columns: minmax(0, 1fr) minmax(320px, 400px);
  gap: 28px;
  width: 100%;
  padding: 16px ${(p) => p.theme.layout.gutterDesktop} 0;
  @media (max-width: 1100px) {
    grid-template-columns: minmax(0, 1fr) 320px;
    gap: 20px;
    padding-inline: ${(p) => p.theme.layout.gutterTablet};
  }
  @media (max-width: 900px) {
    grid-template-columns: minmax(0, 1fr);
    gap: 8px;
    padding: 0;
  }
`;
const Primary = styled.div`
  min-width: 0;
`;
const RailWrap = styled.div`
  min-width: 0;
  @media (max-width: 900px) {
    padding: 20px ${(p) => p.theme.layout.gutterMobile} 0;
  }
`;
const Sticky = styled.div`
  @media (max-width: 900px) {
    position: sticky;
    top: 60px;
    z-index: 40;
    box-shadow: 0 10px 28px rgba(0, 0, 0, 0.35);
  }
`;
const Inset = styled.div`
  @media (max-width: 900px) {
    padding-inline: ${(p) => p.theme.layout.gutterMobile};
  }
`;
const Title = styled.h1`
  font-size: 20px;
  font-weight: 700;
  line-height: 1.35;
  letter-spacing: -0.2px;
  margin: 14px 0 2px;
  overflow-wrap: anywhere;
`;
