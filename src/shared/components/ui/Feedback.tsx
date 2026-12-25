"use client";
/** Komponen loading & umpan balik: skeleton shimmer, spinner, progress, empty state. */
import styled from "@emotion/styled";
import type { CSSProperties, ReactNode } from "react";
import { Inbox } from "lucide-react";
import { SpinIcon } from "./Button";
import { Muted } from "./Surface";

export function Spinner({ size = 22, label = "Memuat" }: { size?: number; label?: string }) {
  return (
    <SpinnerWrap role="status" aria-label={label}>
      <SpinIcon size={size} aria-hidden />
    </SpinnerWrap>
  );
}
const SpinnerWrap = styled.span`
  display: inline-flex;
  color: ${(p) => p.theme.colors.accent};
`;

/** Bar progres: determinate bila value 0-100 diberikan, selain itu indeterminate. */
export function ProgressBar({ value, label = "Memuat" }: { value?: number; label?: string }) {
  const determinate = value !== undefined;
  return (
    <ProgressTrack
      role="progressbar"
      aria-label={label}
      aria-valuemin={determinate ? 0 : undefined}
      aria-valuemax={determinate ? 100 : undefined}
      aria-valuenow={determinate ? Math.round(value) : undefined}
    >
      {determinate ? (
        <ProgressFill style={{ width: `${Math.min(100, Math.max(0, value))}%` }} />
      ) : (
        <ProgressIndeterminate />
      )}
    </ProgressTrack>
  );
}
const ProgressTrack = styled.div`
  position: relative;
  height: 6px;
  border-radius: 999px;
  background: ${(p) => p.theme.colors.surfaceHover};
  overflow: hidden;
`;
const ProgressFill = styled.div`
  height: 100%;
  border-radius: 999px;
  background: ${(p) => p.theme.colors.accent};
  transition: width ${(p) => p.theme.transition};
`;
const ProgressIndeterminate = styled.div`
  position: absolute;
  top: 0;
  bottom: 0;
  width: 40%;
  border-radius: 999px;
  background: ${(p) => p.theme.colors.accent};
  animation: vstream-progress-slide 1.2s ease-in-out infinite;
  @keyframes vstream-progress-slide {
    0% {
      left: -40%;
    }
    100% {
      left: 100%;
    }
  }
`;

/** Skeleton shimmer generik; atur ukuran lewat style/className. */
export const Skeleton = styled.div`
  border-radius: ${(p) => p.theme.radius.md};
  min-height: 160px;
  background: linear-gradient(
    100deg,
    ${(p) => p.theme.colors.skeleton} 40%,
    ${(p) => p.theme.colors.skeletonShine} 50%,
    ${(p) => p.theme.colors.skeleton} 60%
  );
  background-size: 200% 100%;
  animation: vstream-shimmer 1.5s ease-in-out infinite;
  @keyframes vstream-shimmer {
    from {
      background-position: 120% 0;
    }
    to {
      background-position: -80% 0;
    }
  }
`;

export function SkeletonLine({ style }: { style?: CSSProperties }) {
  return <Skeleton style={{ minHeight: 14, borderRadius: 7, ...style }} aria-hidden />;
}

/** Skeleton satu kartu video: thumbnail 16:9 + avatar + dua baris teks. */
export function VideoCardSkeleton() {
  return (
    <div aria-hidden>
      <Skeleton style={{ minHeight: 0, aspectRatio: "16 / 9" }} />
      <SkeletonMeta>
        <Skeleton style={{ minHeight: 36, width: 36, borderRadius: "50%", flex: "none" }} />
        <div style={{ flex: 1, display: "flex", flexDirection: "column", gap: 8 }}>
          <SkeletonLine style={{ width: "88%" }} />
          <SkeletonLine style={{ width: "55%" }} />
        </div>
      </SkeletonMeta>
    </div>
  );
}
const SkeletonMeta = styled.div`
  display: flex;
  gap: 12px;
  margin-top: 12px;
`;

export function VideoGridSkeleton({ count = 8 }: { count?: number }) {
  return (
    <SkeletonGrid className="vs-bleed" role="status" aria-label="Memuat video">
      {Array.from({ length: count }).map((_, i) => (
        <VideoCardSkeleton key={i} />
      ))}
    </SkeletonGrid>
  );
}
const SkeletonGrid = styled.div`
  display: grid;
  gap: 32px 16px;
  grid-template-columns: repeat(auto-fill, minmax(290px, 1fr));
  width: 100%;
  padding-inline: ${(p) => p.theme.layout.gutterDesktop};
  @media (max-width: 1100px) {
    padding-inline: ${(p) => p.theme.layout.gutterTablet};
  }
  @media (max-width: 640px) {
    grid-template-columns: 1fr;
    gap: 28px 0;
    padding-inline: 0;
  }
`;

/** Skeleton baris chip filter. */
export function ChipRowSkeleton({ count = 7 }: { count?: number }) {
  return (
    <ChipRow aria-hidden>
      {Array.from({ length: count }).map((_, i) => (
        <Skeleton
          key={i}
          style={{ minHeight: 36, width: 84 + (i % 3) * 26, borderRadius: 999, flex: "none" }}
        />
      ))}
    </ChipRow>
  );
}
const ChipRow = styled.div`
  display: flex;
  gap: 8px;
  overflow: hidden;
  padding: 4px ${(p) => p.theme.layout.gutterDesktop} 12px;
  @media (max-width: 700px) {
    padding-inline: ${(p) => p.theme.layout.gutterMobile};
  }
`;

export function EmptyState({
  title,
  description,
  children,
}: {
  title: string;
  description?: string;
  children?: ReactNode;
}) {
  return (
    <EmptyBox>
      <EmptyIcon>
        <Inbox size={40} aria-hidden />
      </EmptyIcon>
      <strong>{title}</strong>
      {description ? <Muted>{description}</Muted> : null}
      {children}
    </EmptyBox>
  );
}
const EmptyBox = styled.div`
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 12px;
  text-align: center;
  padding: 48px 24px;
  color: ${(p) => p.theme.colors.muted};
  border: 1px dashed ${(p) => p.theme.colors.borderStrong};
  border-radius: ${(p) => p.theme.radius.lg};
  background: ${(p) => p.theme.colors.surface};
  strong {
    color: ${(p) => p.theme.colors.text};
    font-size: 17px;
  }
  p {
    max-width: 460px;
    margin: 0;
  }
`;
const EmptyIcon = styled.span`
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 76px;
  height: 76px;
  border-radius: 50%;
  background: ${(p) => p.theme.colors.accentSoft};
  color: ${(p) => p.theme.colors.accent};
`;
