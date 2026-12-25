"use client";
import styled from "@emotion/styled";
import { Skeleton } from "@/shared/components/ui";
export default function Loading() {
  return (
    <Grid>
      {Array.from({ length: 8 }).map((_, i) => (
        <Skeleton key={i} />
      ))}
    </Grid>
  );
}
const Grid = styled.div`
  display: grid;
  gap: 20px;
  grid-template-columns: repeat(auto-fill, minmax(290px, 1fr));
`;
