"use client";
import styled from "@emotion/styled";
import { Skeleton, SkeletonLine } from "@/shared/components/ui";
export default function Loading() {
  return (
    <div role="status" aria-label="Memuat dashboard">
      <SkeletonLine style={{ width: 220, minHeight: 30, margin: "8px 0 20px" }} />
      <Grid>
        {Array.from({ length: 4 }).map((_, i) => (
          <Skeleton key={i} style={{ minHeight: 118 }} />
        ))}
      </Grid>
      <Skeleton style={{ minHeight: 220, marginTop: 24 }} />
    </div>
  );
}
const Grid = styled.div`
  display: grid;
  gap: 16px;
  grid-template-columns: repeat(auto-fill, minmax(220px, 1fr));
`;
