import { notFound } from "next/navigation";
import { createClient } from "@/infrastructure/supabase/server";
import { videoRepository } from "@/modules/video/infrastructure/supabase-video-repository";
import { VideoCard, VideoGrid } from "@/modules/video/presentation/VideoCard";
import { SubscribeButton } from "@/modules/user/presentation/SubscribeButton";
import {
  Avatar,
  Card,
  EmptyState,
  LinkButton,
  Muted,
  TabLink,
  Tabs,
} from "@/shared/components/ui";
import { formatDate, formatViews } from "@/lib/format";

export default async function Page({
  params,
  searchParams,
}: {
  params: Promise<{ username: string }>;
  searchParams: Promise<{ tab?: string }>;
}) {
  const { username } = await params;
  const tab = (await searchParams).tab ?? "video";
  const supabase = await createClient();
  if (!supabase) notFound();
  const { data: profile } = await supabase
    .from("profiles")
    .select("*")
    .eq("username", username.toLowerCase())
    .maybeSingle();
  if (!profile) notFound();
  const [allVideos, subs, playlists] = await Promise.all([
    videoRepository.listByCreator(profile.id),
    supabase
      .from("subscriptions")
      .select("id", { count: "exact", head: true })
      .eq("creator_id", profile.id),
    supabase
      .from("playlists")
      .select("id,name,description,visibility")
      .eq("user_id", profile.id)
      .eq("visibility", "public"),
  ]);
  const videos = allVideos.filter(
    (v) => v.visibility === "public" && v.processingStatus === "ready",
  );
  const totalViews = videos.reduce((s, v) => s + v.viewsCount, 0);
  const base = `/channel/${profile.username}`;
  return (
    <>
      <div
        className="vs-bleed"
        style={{
          height: 140,
          background:
            "linear-gradient(120deg, var(--vs-accent-soft), var(--vs-surface-hover) 55%, var(--vs-accent-soft))",
          borderBottom: "1px solid var(--vs-border)",
        }}
        aria-hidden
      />
      <div
        style={{
          display: "flex",
          gap: 18,
          alignItems: "center",
          flexWrap: "wrap",
          marginTop: -44,
        }}
      >
        <Avatar name={profile.display_name} src={profile.avatar_url} size={104} />
        <div style={{ flex: 1, minWidth: 220 }}>
          <h1 style={{ margin: "44px 0 2px", fontSize: 28 }}>{profile.display_name}</h1>
          <Muted>
            @{profile.username} • {formatViews(subs.count ?? 0)} pelanggan • {videos.length} video
            • {formatViews(totalViews)} x ditonton
          </Muted>
          {profile.bio ? <Muted>{profile.bio}</Muted> : null}
        </div>
        <SubscribeButton creatorId={profile.id} nextPath={base} />
      </div>
      <Tabs aria-label="Tab channel">
        <TabLink href={base} active={tab === "video"}>
          Video
        </TabLink>
        <TabLink href={`${base}?tab=playlist`} active={tab === "playlist"}>
          Playlist
        </TabLink>
        <TabLink href={`${base}?tab=tentang`} active={tab === "tentang"}>
          Tentang
        </TabLink>
      </Tabs>
      {tab === "playlist" ? (
        (playlists.data ?? []).length ? (
          <div
            style={{
              display: "grid",
              gap: 16,
              gridTemplateColumns: "repeat(auto-fill,minmax(260px,1fr))",
            }}
          >
            {(playlists.data ?? []).map((p) => (
              <Card key={p.id}>
                <strong>{p.name}</strong>
                <Muted>{p.description || "Tanpa deskripsi"}</Muted>
              </Card>
            ))}
          </div>
        ) : (
          <EmptyState title="Belum ada playlist publik" />
        )
      ) : tab === "tentang" ? (
        <Card>
          <p>{profile.bio || "Kreator ini belum menulis bio."}</p>
          <Muted>
            Bergabung {formatDate(profile.created_at)} • {videos.length} video publik •{" "}
            {formatViews(totalViews)} x ditonton
          </Muted>
        </Card>
      ) : videos.length ? (
        <VideoGrid className="vs-bleed">
          {videos.map((v) => (
            <VideoCard key={v.id} video={v} />
          ))}
        </VideoGrid>
      ) : (
        <EmptyState
          title="Belum ada video publik"
          description="Video publik dari channel ini akan muncul di sini."
        >
          <LinkButton href="/">Jelajahi beranda</LinkButton>
        </EmptyState>
      )}
    </>
  );
}
