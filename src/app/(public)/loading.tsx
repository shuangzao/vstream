"use client";
import { ChipRowSkeleton, VideoGridSkeleton } from "@/shared/components/ui";
export default function Loading() {
  return (
    <>
      <ChipRowSkeleton />
      <VideoGridSkeleton count={8} />
    </>
  );
}
