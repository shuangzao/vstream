import { notFound } from "next/navigation";
import { createClient } from "@/infrastructure/supabase/server";
import { videoRepository } from "@/modules/video/infrastructure/supabase-video-repository";
import { RelatedRail } from "@/modules/video/presentation/RelatedRail";
import { VideoPlayer } from "@/modules/video/presentation/VideoPlayer";
import { WatchInteractions } from "@/modules/video/presentation/WatchInteractions";
import { StickyPlayer, WatchInset, WatchLayout, WatchTitle } from "@/modules/video/presentation/WatchLayout";
import { formatDate, formatViews } from "@/lib/format";

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const video = await videoRepository.getById(id);
  if (!video) notFound();
  const supabase = await createClient();
  if (supabase) await supabase.rpc("increment_video_views", { p_video_id: id });
  const related = await videoRepository.listRelated(video);
  return (
    <WatchLayout
      primary={
        <>
          <StickyPlayer>
            <VideoPlayer
              src={video.playbackUrl}
              poster={video.thumbnailUrl}
              title={video.title}
              videoId={video.id}
              nextVideoId={related[0]?.id ?? null}
            />
          </StickyPlayer>
          <WatchInset>
            <WatchTitle>{video.title}</WatchTitle>
            <WatchInteractions
              videoId={video.id}
              creatorId={video.userId}
              creator={{
                displayName: video.creator?.displayName ?? "Kreator",
                username: video.creator?.username ?? "-",
                avatarUrl: video.creator?.avatarUrl ?? null,
              }}
              descriptionMeta={`${formatViews(video.viewsCount + 1)} x ditonton • ${formatDate(video.createdAt)}${video.categoryName ? ` • ${video.categoryName}` : ""}`}
              description={video.description ?? ""}
              tags={video.tags}
            />
          </WatchInset>
        </>
      }
      rail={
        <RelatedRail videos={related} creatorId={video.userId} categoryName={video.categoryName} />
      }
    />
  );
}
