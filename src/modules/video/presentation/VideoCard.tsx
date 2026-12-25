"use client";
import styled from "@emotion/styled";
import Image from "next/image";
import Link from "next/link";
import { MoreVertical, Play } from "lucide-react";
import type { Video } from "../domain/video";
import { Avatar, Dropdown } from "@/shared/components/ui";
import { formatDate, formatDuration, formatViews } from "@/lib/format";
export function VideoCard({ video }: { video: Video }) {
  return (
    <CardLink href={`/watch/${video.id}`}>
      <Thumb className="vstream-thumb">
        {video.thumbnailUrl ? (
          <ThumbImage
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
        <PlayOverlay className="vstream-play" aria-hidden>
          <Play size={22} aria-hidden />
        </PlayOverlay>
        {video.duration ? <Duration>{formatDuration(video.duration)}</Duration> : null}
      </Thumb>
      <Meta>
        <Avatar name={video.creator?.displayName ?? "V"} src={video.creator?.avatarUrl} size={36} />
        <MetaText>
          <Title className="vstream-title">{video.title}</Title>
          <Sub>{video.creator?.displayName ?? "Kreator"}</Sub>
          <Sub>
            {formatViews(video.viewsCount)} x ditonton • {formatDate(video.createdAt)}
          </Sub>
        </MetaText>
        <span
          onClick={(e) => {
            e.preventDefault();
            e.stopPropagation();
          }}
        >
          <Dropdown
            hideChevron
            ariaLabel="Menu video"
            label={<MoreVertical size={20} aria-hidden />}
            items={[
              {
                id: "copy",
                label: "Salin tautan",
                onAction: () =>
                  void navigator.clipboard.writeText(
                    `${window.location.origin}/watch/${video.id}`,
                  ),
              },
            ]}
          />
        </span>
      </Meta>
    </CardLink>
  );
}
const CardLink = styled(Link)`
  display: block;
  border-radius: ${(p) => p.theme.radius.lg};
  transition: transform ${(p) => p.theme.transition};
  &:hover {
    transform: translateY(-4px);
  }
  &:active {
    transform: translateY(-1px) scale(0.995);
  }
  &:hover .vstream-thumb {
    box-shadow: ${(p) => p.theme.shadow};
  }
  &:hover .vstream-thumb img {
    transform: scale(1.06);
  }
  &:hover .vstream-play {
    opacity: 1;
    transform: translate(-50%, -50%) scale(1);
  }
  &:hover .vstream-title {
    color: ${(p) => p.theme.colors.text};
  }
`;
const ThumbImage = styled(Image)`
  transition: transform 420ms cubic-bezier(0.2, 0, 0, 1);
`;
const Thumb = styled.div`
  position: relative;
  aspect-ratio: 16 / 9;
  border-radius: 12px;
  @media (max-width: 640px) {
    border-radius: 0;
    border-left: none;
    border-right: none;
  }
  overflow: hidden;
  background: ${(p) => p.theme.colors.thumbBg};
  border: 1px solid ${(p) => p.theme.colors.border};
  transition: box-shadow ${(p) => p.theme.transition};
`;
const PlayOverlay = styled.span`
  position: absolute;
  left: 50%;
  top: 50%;
  transform: translate(-50%, -50%) scale(0.8);
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 52px;
  height: 52px;
  border-radius: 50%;
  background: rgba(0, 0, 0, 0.62);
  color: #fff;
  opacity: 0;
  pointer-events: none;
  transition:
    opacity ${(p) => p.theme.transition},
    transform ${(p) => p.theme.transition};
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
  @media (max-width: 640px) {
    padding-inline: 12px;
  }
`;
const MetaText = styled.div`
  flex: 1;
  min-width: 0;
`;
const Title = styled.div`
  font-size: 16px;
  font-weight: 500;
  transition: color ${(p) => p.theme.transition};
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

/** Kartu ringkas horizontal untuk rail video terkait (pola YouTube). */
export function RelatedCard({ video }: { video: Video }) {
  return (
    <RelatedLink href={`/watch/${video.id}`}>
      <RelatedThumb>
        {video.thumbnailUrl ? (
          <ThumbImage
            src={video.thumbnailUrl}
            alt={video.title}
            fill
            sizes="168px"
            style={{ objectFit: "cover" }}
          />
        ) : (
          <ThumbFallback>
            <Play size={26} aria-hidden />
          </ThumbFallback>
        )}
        {video.duration ? <Duration>{formatDuration(video.duration)}</Duration> : null}
      </RelatedThumb>
      <RelatedMeta>
        <RelatedTitle>{video.title}</RelatedTitle>
        <Sub>{video.creator?.displayName ?? "Kreator"}</Sub>
        <Sub>
          {formatViews(video.viewsCount)} x ditonton • {formatDate(video.createdAt)}
        </Sub>
      </RelatedMeta>
    </RelatedLink>
  );
}
const RelatedLink = styled(Link)`
  display: flex;
  gap: 10px;
  border-radius: 12px;
  transition: transform ${(p) => p.theme.transition};
  &:hover {
    transform: translateY(-2px);
  }
  &:active {
    transform: scale(0.99);
  }
`;
const RelatedThumb = styled.div`
  position: relative;
  flex: none;
  width: 168px;
  aspect-ratio: 16 / 9;
  border-radius: 12px;
  overflow: hidden;
  background: ${(p) => p.theme.colors.thumbBg};
  border: 1px solid ${(p) => p.theme.colors.border};
  @media (max-width: 480px) {
    width: 140px;
  }
`;
const RelatedMeta = styled.div`
  flex: 1;
  min-width: 0;
  padding-top: 2px;
`;
const RelatedTitle = styled.div`
  font-size: 14px;
  font-weight: 500;
  line-height: 1.4;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
  margin-bottom: 4px;
`;
