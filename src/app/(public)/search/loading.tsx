"use client";
import { ChipRowSkeleton, SkeletonLine, VideoGridSkeleton } from "@/shared/components/ui";
export default function Loading() {
  return (
    <>
      <SkeletonLine style={{ width: 260, minHeight: 30, margin: "8px 0 20px" }} />
      <ChipRowSkeleton count={2} />
      <VideoGridSkeleton count={8} />
    </>
  );
}
