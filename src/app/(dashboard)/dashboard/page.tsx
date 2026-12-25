import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient, getCurrentProfile } from "@/infrastructure/supabase/server";
import { logoutAction } from "@/modules/auth/application/auth-actions";
import { videoRepository } from "@/modules/video/infrastructure/supabase-video-repository";
import { VideoCard, VideoGrid } from "@/modules/video/presentation/VideoCard";
import { Button, Card, EmptyState, LinkButton, Muted, SectionTitle } from "@/shared/components/ui";
import { formatViews } from "@/lib/format";
import { PageHeader } from "@/shared/components/PageHeader";
export default async function Page() {
  const profile = await getCurrentProfile();
  if (!profile) redirect("/login?next=/dashboard");
  const supabase = await createClient();
  const [videos, subs, history] = await Promise.all([
    videoRepository.listByCreator(profile.id),
    supabase
      ? supabase
          .from("subscriptions")
          .select("id", { count: "exact", head: true })
          .eq("creator_id", profile.id)
      : Promise.resolve({ count: 0 }),
    supabase
      ? supabase
          .from("watch_history")
          .select("video_id,watched_at")
          .eq("user_id", profile.id)
          .order("watched_at", { ascending: false })
          .limit(8)
      : Promise.resolve({ data: [] }),
  ]);
  const totalViews = videos.reduce((sum, v) => sum + v.viewsCount, 0);
  const commentCount = supabase
    ? (
        await supabase
          .from("comments")
          .select("id,videos!inner(user_id)", { count: "exact", head: true })
          .eq("videos.user_id", profile.id)
      ).count ?? 0
    : 0;
  const topVideos = [...videos].sort((a, b) => b.viewsCount - a.viewsCount).slice(0, 6);
  const maxViews = Math.max(1, ...topVideos.map((v) => v.viewsCount));
  return (
    <>
      <PageHeader title="Dasbor" crumbs={[{ label: "Beranda", href: "/" }, { label: "Dasbor" }]} />
      <Muted>
        Halo, {profile.display_name} (@{profile.username}) - peran: {profile.role}
      </Muted>
      <div
        style={{
          display: "grid",
          gap: 16,
          gridTemplateColumns: "repeat(auto-fit,minmax(180px,1fr))",
          margin: "24px 0",
        }}
      >
        <Card>
          <Muted>Total penayangan</Muted>
          <strong style={{ fontSize: 28 }}>{formatViews(totalViews)}</strong>
        </Card>
        <Card>
          <Muted>Total video</Muted>
          <strong style={{ fontSize: 28 }}>{videos.length}</strong>
        </Card>
        <Card>
          <Muted>Pelanggan</Muted>
          <strong style={{ fontSize: 28 }}>{subs.count ?? 0}</strong>
        </Card>
        <Card>
          <Muted>Komentar masuk</Muted>
          <strong style={{ fontSize: 28 }}>{commentCount}</strong>
        </Card>
        <Card>
          <Muted>Riwayat terakhir</Muted>
          <strong style={{ fontSize: 28 }}>{(history.data ?? []).length}</strong>
        </Card>
      </div>
      <div style={{ display: "flex", gap: 12, flexWrap: "wrap" }}>
        <LinkButton href="/upload">Unggah video</LinkButton>
        <LinkButton href="/videos">Kelola video</LinkButton>
        <LinkButton href="/dashboard/playlists">Playlist saya</LinkButton>
        <LinkButton href="/dashboard/history">Riwayat tontonan</LinkButton>
        <LinkButton href="/dashboard/notifications">Notifikasi</LinkButton>
        <LinkButton href="/settings">Pengaturan profil</LinkButton>
        <form action={logoutAction}>
          <Button variant="ghost" type="submit">
            Keluar
          </Button>
        </form>
      </div>
      {topVideos.length ? (
        <>
          <SectionTitle>Penayangan per video</SectionTitle>
          <Card>
            <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
              {topVideos.map((v) => (
                <div key={v.id}>
                  <div
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      gap: 12,
                      fontSize: 14,
                    }}
                  >
                    <Link
                      href={`/watch/${v.id}`}
                      style={{
                        overflow: "hidden",
                        textOverflow: "ellipsis",
                        whiteSpace: "nowrap",
                      }}
                    >
                      {v.title}
                    </Link>
                    <strong>{formatViews(v.viewsCount)}</strong>
                  </div>
                  <div
                    role="img"
                    aria-label={`${v.title}: ${v.viewsCount} penayangan`}
                    style={{
                      height: 10,
                      borderRadius: 999,
                      background: "var(--vs-border)",
                      marginTop: 6,
                      overflow: "hidden",
                    }}
                  >
                    <div
                      style={{
                        width: `${Math.max(2, Math.round((v.viewsCount / maxViews) * 100))}%`,
                        height: "100%",
                        borderRadius: 999,
                        background: "var(--vs-accent)",
                      }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </Card>
        </>
      ) : null}
      <SectionTitle>Video terbaru saya</SectionTitle>
      {videos.length ? (
        <VideoGrid className="vs-bleed">
          {videos.map((v) => (
            <VideoCard key={v.id} video={v} />
          ))}
        </VideoGrid>
      ) : (
        <EmptyState title="Belum ada video" description="Unggah video pertamamu.">
          <Link href="/upload">Unggah sekarang</Link>
        </EmptyState>
      )}
    </>
  );
}
