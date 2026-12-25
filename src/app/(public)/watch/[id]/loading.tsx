"use client";
import styled from "@emotion/styled";
import { Skeleton, SkeletonLine, VideoCardSkeleton } from "@/shared/components/ui";
export default function Loading() {
  return (
    <Wrap role="status" aria-label="Memuat video">
      <Main>
        <Skeleton style={{ minHeight: 0, aspectRatio: "16 / 9", borderRadius: 16 }} />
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
  grid-template-columns: minmax(0, 1fr) 360px;
  gap: 28px;
  @media (max-width: 1000px) {
    grid-template-columns: 1fr;
  }
`;
const Main = styled.div`
  min-width: 0;
`;
const Rail = styled.div`
  display: flex;
  flex-direction: column;
  gap: 20px;
`;
