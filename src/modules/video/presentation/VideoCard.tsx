"use client";
import styled from "@emotion/styled";
import Image from "next/image";
import Link from "next/link";
import { Play } from "lucide-react";
import type { Video } from "../domain/video";
import { Avatar } from "@/shared/components/ui";
import { formatDate, formatDuration, formatViews } from "@/lib/format";
export function VideoCard({ video }: { video: Video }) {
  return (
    <CardLink href={`/watch/${video.id}`}>
      <Thumb>
        {video.thumbnailUrl ? (
          <Image
            src={video.thumbnailUrl}
            alt={video.title}
            fill
            sizes="(max-width: 640px) 100vw, 360px"
            style={{ objectFit: "cover" }}
          />
        ) : (
          <ThumbFallback>
            <Play size={40} aria-hidden />
          </ThumbFallback>
        )}
        {video.duration ? <Duration>{formatDuration(video.duration)}</Duration> : null}
      </Thumb>
      <Meta>
        <Avatar name={video.creator?.displayName ?? "V"} src={video.creator?.avatarUrl} size={36} />
        <div>
          <Title>{video.title}</Title>
          <Sub>{video.creator?.displayName ?? "Kreator"}</Sub>
          <Sub>
            {formatViews(video.viewsCount)} x ditonton - {formatDate(video.createdAt)}
          </Sub>
        </div>
      </Meta>
    </CardLink>
  );
}
const CardLink = styled(Link)`
  display: block;
`;
const Thumb = styled.div`
  position: relative;
  aspect-ratio: 16 / 9;
  border-radius: ${(p) => p.theme.radius.md};
  overflow: hidden;
  background: ${(p) => p.theme.colors.surface2};
`;
const ThumbFallback = styled.div`
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  color: ${(p) => p.theme.colors.muted};
`;
const Duration = styled.span`
  position: absolute;
  right: 8px;
  bottom: 8px;
  background: rgba(0, 0, 0, 0.8);
  color: #fff;
  font-size: 12px;
  padding: 2px 6px;
  border-radius: 6px;
`;
const Meta = styled.div`
  display: flex;
  gap: 12px;
  margin-top: 12px;
`;
const Title = styled.div`
  font-weight: 500;
  line-height: 1.4;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
`;
const Sub = styled.div`
  color: ${(p) => p.theme.colors.muted};
  font-size: 14px;
  margin-top: 3px;
`;
export const VideoGrid = styled.div`
  display: grid;
  gap: 28px 18px;
  grid-template-columns: repeat(auto-fill, minmax(290px, 1fr));
  @media (max-width: 640px) {
    grid-template-columns: 1fr;
  }
`;
