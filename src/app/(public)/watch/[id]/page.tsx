import { notFound } from "next/navigation";
import { createClient } from "@/infrastructure/supabase/server";
import { videoRepository } from "@/modules/video/infrastructure/supabase-video-repository";
import { RelatedCard } from "@/modules/video/presentation/VideoCard";
import { DescriptionBox } from "@/modules/video/presentation/DescriptionBox";
import { VideoPlayer } from "@/modules/video/presentation/VideoPlayer";
import { WatchInteractions } from "@/modules/video/presentation/WatchInteractions";
import { Avatar, Muted } from "@/shared/components/ui";
import { formatDate, formatViews } from "@/lib/format";
export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const video = await videoRepository.getById(id);
  if (!video) notFound();
  const supabase = await createClient();
  if (supabase) await supabase.rpc("increment_video_views", { p_video_id: id });
  const related = await videoRepository.listRelated(video);
  return (
    <div
      style={{ display: "grid", gridTemplateColumns: "minmax(0,1fr) 360px", gap: 24 }}
      className="watch-layout"
    >
      <div>
        <VideoPlayer
          src={video.playbackUrl}
          poster={video.thumbnailUrl}
          title={video.title}
          videoId={video.id}
          nextVideoId={related[0]?.id ?? null}
        />
        <h1 style={{ fontSize: 20, fontWeight: 700, lineHeight: 1.35, margin: "14px 0 10px" }}>{video.title}</h1>
        <div style={{ display: "flex", alignItems: "center", gap: 12, margin: "4px 0 0" }}>
          <Avatar
            name={video.creator?.displayName ?? "V"}
            src={video.creator?.avatarUrl}
            size={44}
          />
          <div>
            <strong>{video.creator?.displayName ?? "Kreator"}</strong>
            <div>
              <small>@{video.creator?.username ?? "-"}</small>
            </div>
          </div>
        </div>
        <DescriptionBox
          meta={`${formatViews(video.viewsCount + 1)} x ditonton • ${formatDate(video.createdAt)}${video.categoryName ? ` • ${video.categoryName}` : ""}`}
          description={video.description ?? ""}
          tags={video.tags}
        />
        <WatchInteractions videoId={video.id} creatorId={video.userId} />
      </div>
      <aside>
        <h2 style={{ fontSize: 16, margin: "4px 0 14px" }}>Video terkait</h2>
        <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
          {related.map((v) => (
            <RelatedCard key={v.id} video={v} />
          ))}
          {related.length === 0 ? <Muted>Belum ada video terkait.</Muted> : null}
        </div>
      </aside>
      <style>{`@media (max-width: 1000px) { .watch-layout { grid-template-columns: 1fr !important; } }`}</style>
    </div>
  );
}
