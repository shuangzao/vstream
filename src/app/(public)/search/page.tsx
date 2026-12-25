import { searchCreators } from "@/modules/user/infrastructure/supabase-user-repository";
import { listVideos } from "@/modules/video/application/list-videos";
import { videoRepository } from "@/modules/video/infrastructure/supabase-video-repository";
import { VideoCard, VideoGrid } from "@/modules/video/presentation/VideoCard";
import {
  Avatar,
  EmptyState,
  LinkButton,
  PageTitle,
  SectionTitle,
  TabLink,
  Tabs,
} from "@/shared/components/ui";
import { SearchHints } from "./SearchHints";
export default async function Page({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; sort?: string; page?: string }>;
}) {
  const sp = await searchParams;
  const q = (sp.q ?? "").slice(0, 100);
  const sort = sp.sort === "trending" ? "trending" : "latest";
  const page = Math.max(1, Number(sp.page ?? 1) || 1);
  const [videos, creators] = await Promise.all([
    listVideos(videoRepository, {
      query: q || undefined,
      sort,
      limit: 24,
      offset: (page - 1) * 24,
    }),
    q ? searchCreators(q) : Promise.resolve([]),
  ]);
  const base = `/search?q=${encodeURIComponent(q)}&sort=${sort}`;
  return (
    <>
      <PageTitle>
        {q ? `Hasil untuk "${q}"` : sort === "trending" ? "Trending" : "Terbaru"}
      </PageTitle>
      <Tabs>
        <TabLink href={`/search?q=${encodeURIComponent(q)}&sort=latest`} active={sort === "latest"}>
          Terbaru
        </TabLink>
        <TabLink
          href={`/search?q=${encodeURIComponent(q)}&sort=trending`}
          active={sort === "trending"}
        >
          Trending
        </TabLink>
        {q || sort === "trending" ? <TabLink href="/search">Atur ulang filter</TabLink> : null}
      </Tabs>
      {!q ? <SearchHints /> : null}
      {creators.length ? (
        <>
          <SectionTitle>Kreator</SectionTitle>
          <div style={{ display: "flex", gap: 24, flexWrap: "wrap" }}>
            {creators.map((c) => (
              <div
                key={c.id}
                style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 8 }}
              >
                <Avatar name={c.display_name} src={c.avatar_url} size={64} />
                <span>{c.display_name}</span>
                <small>@{c.username}</small>
              </div>
            ))}
          </div>
        </>
      ) : null}
      <SectionTitle>Video</SectionTitle>
      {videos.length ? (
        <VideoGrid>
          {videos.map((v) => (
            <VideoCard key={v.id} video={v} />
          ))}
        </VideoGrid>
      ) : (
        <EmptyState
          title="Tidak ada hasil"
          description="Coba kata kunci yang lebih umum, periksa ejaan, atau jelajahi kategori."
        >
          <LinkButton href="/category">Jelajahi kategori</LinkButton>
          <LinkButton href="/search?sort=trending">Lihat trending</LinkButton>
        </EmptyState>
      )}
      <div style={{ display: "flex", gap: 12, justifyContent: "center", marginTop: 32 }}>
        {page > 1 ? <TabLink href={`${base}&page=${page - 1}`}>Sebelumnya</TabLink> : null}
        {videos.length === 24 ? (
          <TabLink href={`${base}&page=${page + 1}`}>Berikutnya</TabLink>
        ) : null}
      </div>
    </>
  );
}
