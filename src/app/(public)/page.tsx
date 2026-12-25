import Link from "next/link";
import { isSupabaseConfigured } from "@/config/env";
import { createClient, getCurrentUser } from "@/infrastructure/supabase/server";
import { listCategories } from "@/modules/category/infrastructure/supabase-category-repository";
import { listPopularCreators } from "@/modules/user/infrastructure/supabase-user-repository";
import { listVideos } from "@/modules/video/application/list-videos";
import { videoRepository } from "@/modules/video/infrastructure/supabase-video-repository";
import { VideoCard, VideoGrid } from "@/modules/video/presentation/VideoCard";
import {
  Avatar,
  EmptyState,
  LinkButton,
  SectionTitle,
  TabLink,
  Tabs,
} from "@/shared/components/ui";
export default async function HomePage() {
  const user = await getCurrentUser();
  const supabase = await createClient();
  let forYou: Awaited<ReturnType<typeof listVideos>> = [];
  if (user && supabase) {
    const { data: subs } = await supabase
      .from("subscriptions")
      .select("creator_id")
      .eq("subscriber_id", user.id);
    const creatorIds = new Set((subs ?? []).map((s) => s.creator_id));
    if (creatorIds.size) {
      const pool = await listVideos(videoRepository, { sort: "latest", limit: 48 });
      forYou = pool.filter((v) => creatorIds.has(v.userId)).slice(0, 12);
    }
  }
  const [categories, trending, latest, creators] = await Promise.all([
    listCategories(),
    listVideos(videoRepository, { sort: "trending", limit: 8 }),
    listVideos(videoRepository, { sort: "latest", limit: 24 }),
    listPopularCreators(),
  ]);
  return (
    <>
      {categories.length ? (
        <Tabs aria-label="Kategori">
          <TabLink href="/" active>
            Semua
          </TabLink>
          {categories.map((c) => (
            <TabLink key={c.id} href={`/category/${c.slug}`}>
              {c.name}
            </TabLink>
          ))}
        </Tabs>
      ) : null}
      {!isSupabaseConfigured ? (
        <EmptyState
          title="Supabase belum dikonfigurasi"
          description="Isi NEXT_PUBLIC_SUPABASE_URL dan NEXT_PUBLIC_SUPABASE_ANON_KEY di .env.local, jalankan supabase/schema.sql, lalu video akan tampil di sini."
        >
          <LinkButton href="/register">Buat akun</LinkButton>
        </EmptyState>
      ) : latest.length === 0 ? (
        <EmptyState
          title="Belum ada video"
          description="Jadilah kreator pertama yang mengunggah video di VStream."
        >
          <LinkButton href="/upload">Unggah video</LinkButton>
        </EmptyState>
      ) : (
        <>
          {forYou.length ? (
            <>
              <SectionTitle>Untuk kamu</SectionTitle>
              <VideoGrid className="vs-bleed">
                {forYou.map((v) => (
                  <VideoCard key={v.id} video={v} />
                ))}
              </VideoGrid>
            </>
          ) : null}
          {trending.length ? (
            <>
              <SectionTitle>Trending</SectionTitle>
              <VideoGrid className="vs-bleed">
                {trending.map((v) => (
                  <VideoCard key={v.id} video={v} />
                ))}
              </VideoGrid>
            </>
          ) : null}
          <SectionTitle>Terbaru</SectionTitle>
          <VideoGrid className="vs-bleed">
            {latest.map((v) => (
              <VideoCard key={v.id} video={v} />
            ))}
          </VideoGrid>
          {creators.length ? (
            <>
              <SectionTitle>Kreator</SectionTitle>
              <div style={{ display: "flex", gap: 24, flexWrap: "wrap" }}>
                {creators.map((c) => (
                  <Link
                    key={c.id}
                    href={`/channel/${c.username}`}
                    style={{
                      display: "flex",
                      flexDirection: "column",
                      alignItems: "center",
                      gap: 8,
                    }}
                  >
                    <Avatar name={c.display_name} src={c.avatar_url} size={64} />
                    <span>{c.display_name}</span>
                    <small>@{c.username}</small>
                  </Link>
                ))}
              </div>
            </>
          ) : null}
        </>
      )}
    </>
  );
}
