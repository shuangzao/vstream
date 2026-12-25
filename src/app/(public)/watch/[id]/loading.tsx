"use client";
import styled from "@emotion/styled";
import { Skeleton, SkeletonLine, VideoCardSkeleton } from "@/shared/components/ui";
export default function Loading() {
  return (
    <Wrap className="vs-bleed" role="status" aria-label="Memuat video">
      <Main>
        <Skeleton style={{ minHeight: 0, aspectRatio: "16 / 9", borderRadius: 12 }} />
        <SkeletonLine style={{ width: "72%", minHeight: 22, marginTop: 18 }} />
        <SkeletonLine style={{ width: "42%", marginTop: 12 }} />
        <SkeletonLine style={{ width: "100%", minHeight: 72, marginTop: 18 }} />
      </Main>
      <Rail>
        {Array.from({ length: 5 }).map((_, i) => (
          <VideoCardSkeleton key={i} />
        ))}
      </Rail>
    </Wrap>
  );
}
const Wrap = styled.div`
  display: grid;
  grid-template-columns: minmax(0, 1fr) minmax(320px, 400px);
  gap: 28px;
  width: 100%;
  padding: 16px ${(p) => p.theme.layout.gutterDesktop} 0;
  @media (max-width: 1100px) {
    grid-template-columns: minmax(0, 1fr) 320px;
    padding-inline: ${(p) => p.theme.layout.gutterTablet};
  }
  @media (max-width: 900px) {
    grid-template-columns: 1fr;
    padding: 0;
    > div:first-of-type > div:first-of-type {
      border-radius: 0 !important;
    }
  }
`;
const Main = styled.div`
  min-width: 0;
  @media (max-width: 900px) {
    > *:not(:first-of-type) {
      margin-inline: ${(p) => p.theme.layout.gutterMobile};
    }
  }
`;
const Rail = styled.div`
  display: flex;
  flex-direction: column;
  gap: 20px;
  @media (max-width: 900px) {
    padding-inline: ${(p) => p.theme.layout.gutterMobile};
  }
`;
