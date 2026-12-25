import { notFound } from "next/navigation";
import { createClient } from "@/infrastructure/supabase/server";
import { videoRepository } from "@/modules/video/infrastructure/supabase-video-repository";
import { VideoCard } from "@/modules/video/presentation/VideoCard";
import { VideoPlayer } from "@/modules/video/presentation/VideoPlayer";
import { WatchInteractions } from "@/modules/video/presentation/WatchInteractions";
import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { Avatar, Badge, Muted } from "@/shared/components/ui";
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
      style={{ display: "grid", gridTemplateColumns: "minmax(0,1fr) 360px", gap: 28 }}
      className="watch-layout"
    >
      <div>
        <nav
          aria-label="Breadcrumb"
          style={{
            display: "flex",
            alignItems: "center",
            gap: 4,
            fontSize: 13,
            marginBottom: 10,
            flexWrap: "wrap",
          }}
        >
          <Link href="/">Beranda</Link>
          <ChevronRight size={14} aria-hidden />
          {video.categoryName ? (
            <>
              <Link href="/category">{video.categoryName}</Link>
              <ChevronRight size={14} aria-hidden />
            </>
          ) : null}
          <span aria-current="page">Tonton</span>
        </nav>
        <VideoPlayer
          src={video.playbackUrl}
          poster={video.thumbnailUrl}
          title={video.title}
          videoId={video.id}
          nextVideoId={related[0]?.id ?? null}
        />
        <h1 style={{ fontSize: 22, margin: "16px 0 8px" }}>{video.title}</h1>
        <Muted>
          {formatViews(video.viewsCount + 1)} x ditonton - {formatDate(video.createdAt)}
          {video.categoryName ? ` - ${video.categoryName}` : ""}
        </Muted>
        <div style={{ display: "flex", alignItems: "center", gap: 12, margin: "14px 0" }}>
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
        {video.tags.length ? (
          <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
            {video.tags.map((t) => (
              <Badge key={t}>{t}</Badge>
            ))}
          </div>
        ) : null}
        {video.description ? (
          <Muted style={{ whiteSpace: "pre-wrap" }}>{video.description}</Muted>
        ) : null}
        <WatchInteractions videoId={video.id} creatorId={video.userId} />
      </div>
      <aside>
        <h2 style={{ fontSize: 18 }}>Video terkait</h2>
        <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
          {related.map((v) => (
            <VideoCard key={v.id} video={v} />
          ))}
          {related.length === 0 ? <Muted>Belum ada video terkait.</Muted> : null}
        </div>
      </aside>
      <style>{`@media (max-width: 1000px) { .watch-layout { grid-template-columns: 1fr !important; } }`}</style>
    </div>
  );
}
