"use client";
import styled from "@emotion/styled";
import { useState } from "react";
import { glassCss } from "@/styles/glass";

/** Kotak deskripsi kaca pola YouTube: ringkas, klik untuk expand. */
export function DescriptionBox({
  meta,
  description,
  tags,
}: {
  meta: string;
  description: string;
  tags: string[];
}) {
  const [open, setOpen] = useState(false);
  const long = description.length > 180;
  return (
    <Box
      type="button"
      onClick={() => long && setOpen((v) => !v)}
      aria-expanded={long ? open : undefined}
      aria-label={long ? (open ? "Tutup deskripsi" : "Buka deskripsi lengkap") : undefined}
    >
      <Meta>{meta}</Meta>
      {description ? (
        <Text open={open}>{description}</Text>
      ) : (
        <Text open>Tidak ada deskripsi.</Text>
      )}
      {tags.length ? <Tags>{tags.map((t) => `#${t.replace(/\s+/g, "")}`).join(" ")}</Tags> : null}
      {long ? <Toggle>{open ? "Tampilkan lebih sedikit" : "...selengkapnya"}</Toggle> : null}
    </Box>
  );
}
const Box = styled.button`
  display: block;
  width: 100%;
  text-align: left;
  font: inherit;
  color: ${(p) => p.theme.colors.text};
  border-radius: 16px;
  padding: 14px 16px;
  margin: 16px 0;
  cursor: pointer;
  ${(p) => glassCss(p.theme, false, false)}
  transition: background ${(p) => p.theme.transition}, transform ${(p) => p.theme.transition};
  &:hover {
    background: ${(p) => p.theme.colors.surfaceHover};
  }
  &:active {
    transform: scale(0.995);
  }
  &:focus-visible {
    outline: 2px solid ${(p) => p.theme.colors.focusRing};
    outline-offset: 2px;
  }
`;
const Meta = styled.div`
  font-size: 14px;
  font-weight: 600;
  margin-bottom: 6px;
`;
const Text = styled.p<{ open?: boolean }>`
  margin: 0;
  font-size: 14px;
  line-height: 1.55;
  white-space: pre-wrap;
  display: -webkit-box;
  -webkit-line-clamp: ${(p) => (p.open ? "unset" : 2)};
  -webkit-box-orient: vertical;
  overflow: hidden;
`;
const Tags = styled.div`
  margin-top: 8px;
  font-size: 14px;
  color: ${(p) => p.theme.colors.focusRing};
  filter: saturate(2);
`;
const Toggle = styled.div`
  margin-top: 6px;
  font-size: 14px;
  font-weight: 600;
`;
