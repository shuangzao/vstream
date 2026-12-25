"use client";
import { ChipRowSkeleton, SkeletonLine } from "@/shared/components/ui";
export default function Loading() {
  return (
    <>
      <SkeletonLine style={{ width: 180, minHeight: 30, margin: "8px 0 20px" }} />
      <ChipRowSkeleton count={10} />
    </>
  );
}
