"use client";
import styled from "@emotion/styled";
import { ChipRowSkeleton, Skeleton, SkeletonLine } from "@/shared/components/ui";
export default function Loading() {
  return (
    <div role="status" aria-label="Memuat admin">
      <SkeletonLine style={{ width: 200, minHeight: 30, margin: "8px 0 20px" }} />
      <ChipRowSkeleton count={4} />
      <Grid>
        {Array.from({ length: 3 }).map((_, i) => (
          <Skeleton key={i} style={{ minHeight: 118 }} />
        ))}
      </Grid>
    </div>
  );
}
const Grid = styled.div`
  display: grid;
  gap: 16px;
  grid-template-columns: repeat(auto-fill, minmax(220px, 1fr));
`;
