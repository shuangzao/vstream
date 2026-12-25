"use client";
import styled from "@emotion/styled";
import { useEffect, useMemo, useState } from "react";
import type { Video } from "../domain/video";
import { RelatedCard } from "./VideoCard";
import { Muted, Switch } from "@/shared/components/ui";

type Filter = "semua" | "channel" | "kategori";

/**
 * Rail video terkait pola YouTube: chip filter (Semua / Dari channel ini /
 * Kategori terkait), toggle putar berikutnya otomatis, kartu horizontal.
 * Filter hanya tampil bila datanya benar-benar ada.
 */
export function RelatedRail({
  videos,
  creatorId,
  categoryName,
}: {
  videos: Video[];
  creatorId: string;
  categoryName: string | null;
}) {
  const [filter, setFilter] = useState<Filter>("semua");
  const [autoplay, setAutoplay] = useState(true);
  useEffect(() => {
    try {
      const saved = localStorage.getItem("vstream-autoplay-next");
      // eslint-disable-next-line react-hooks/set-state-in-effect
      if (saved !== null) setAutoplay(saved === "1");
    } catch {
      /* abaikan */
    }
  }, []);
  const fromChannel = useMemo(() => videos.filter((v) => v.userId === creatorId), [videos, creatorId]);
  const fromCategory = useMemo(
    () => (categoryName ? videos.filter((v) => v.categoryName === categoryName) : []),
    [videos, categoryName],
  );
  const shown =
    filter === "channel" ? fromChannel : filter === "kategori" ? fromCategory : videos;
  return (
    <Rail aria-label="Video terkait">
      <RailHead>
        <h2>Video terkait</h2>
        <Switch
          isSelected={autoplay}
          ariaLabel="Putar berikutnya otomatis"
          onChange={(v) => {
            setAutoplay(v);
            try {
              localStorage.setItem("vstream-autoplay-next", v ? "1" : "0");
            } catch {
              /* abaikan */
            }
          }}
        >
          Putar otomatis
        </Switch>
      </RailHead>
      <ChipRow role="group" aria-label="Filter video terkait">
        <Chip type="button" active={filter === "semua"} aria-pressed={filter === "semua"} onClick={() => setFilter("semua")}>
          Semua
        </Chip>
        {fromChannel.length ? (
          <Chip type="button" active={filter === "channel"} aria-pressed={filter === "channel"} onClick={() => setFilter("channel")}>
            Dari channel ini
          </Chip>
        ) : null}
        {fromCategory.length ? (
          <Chip type="button" active={filter === "kategori"} aria-pressed={filter === "kategori"} onClick={() => setFilter("kategori")}>
            {categoryName}
          </Chip>
        ) : null}
      </ChipRow>
      <List>
        {shown.map((v) => (
          <RelatedCard key={v.id} video={v} />
        ))}
        {shown.length === 0 ? <Muted>Belum ada video terkait.</Muted> : null}
      </List>
    </Rail>
  );
}
const Rail = styled.aside`
  min-width: 0;
`;
const RailHead = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  flex-wrap: wrap;
  h2 {
    font-size: 17px;
    margin: 0;
  }
`;
const ChipRow = styled.div`
  display: flex;
  gap: 8px;
  flex-wrap: nowrap;
  overflow-x: auto;
  scrollbar-width: none;
  padding: 12px 2px;
  &::-webkit-scrollbar {
    display: none;
  }
`;
const Chip = styled.button<{ active?: boolean }>`
  flex: none;
  min-height: 36px;
  padding: 0 14px;
  border-radius: 999px;
  font: inherit;
  font-size: 14px;
  font-weight: ${(p) => (p.active ? 600 : 500)};
  cursor: pointer;
  border: 1px solid ${(p) => (p.active ? "transparent" : p.theme.colors.border)};
  background: ${(p) => (p.active ? p.theme.colors.chipActiveBg : p.theme.colors.chipBg)};
  color: ${(p) => (p.active ? p.theme.colors.chipActiveText : p.theme.colors.text)};
  box-shadow: inset 0 1px 1px ${(p) => p.theme.colors.glassHighlight};
  transition:
    background ${(p) => p.theme.transition},
    transform ${(p) => p.theme.spring};
  &:hover {
    background: ${(p) => (p.active ? p.theme.colors.chipActiveBg : p.theme.colors.surfaceHover)};
    transform: translateY(-1px);
  }
  &:active {
    transform: scale(0.94);
  }
  &:focus-visible {
    outline: 2px solid ${(p) => p.theme.colors.accent};
    outline-offset: 2px;
  }
`;
const List = styled.div`
  display: flex;
  flex-direction: column;
  gap: 16px;
`;
