import { notFound } from "next/navigation";
import { getCategoryBySlug, listCategories } from "@/modules/category/infrastructure/supabase-category-repository";
import { listVideos } from "@/modules/video/application/list-videos";
import { videoRepository } from "@/modules/video/infrastructure/supabase-video-repository";
import { VideoCard, VideoGrid } from "@/modules/video/presentation/VideoCard";
import { EmptyState, LinkButton, Muted, PageTitle, TabLink, Tabs } from "@/shared/components/ui";
export default async function Page({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ sort?: string }>;
}) {
  const { slug } = await params;
  const sort = (await searchParams).sort === "trending" ? "trending" : "latest";
  const categories = await listCategories();
  const category = await getCategoryBySlug(slug);
  if (!category) notFound();
  const videos = await listVideos(videoRepository, { categorySlug: slug, sort, limit: 24 });
  return (
    <>
      <PageTitle>{category.name}</PageTitle>
      {category.description ? <Muted>{category.description}</Muted> : null}
      <Tabs aria-label="Kategori">
        <TabLink href="/category">Semua kategori</TabLink>
        {categories.map((c) => (
          <TabLink key={c.id} href={`/category/${c.slug}`} active={c.slug === slug}>
            {c.name}
          </TabLink>
        ))}
      </Tabs>
      <Tabs aria-label="Urutkan">
        <TabLink href={`/category/${slug}`} active={sort === "latest"}>
          Terbaru
        </TabLink>
        <TabLink href={`/category/${slug}?sort=trending`} active={sort === "trending"}>
          Trending
        </TabLink>
      </Tabs>
      {videos.length ? (
        <VideoGrid className="vs-bleed">
          {videos.map((v) => (
            <VideoCard key={v.id} video={v} />
          ))}
        </VideoGrid>
      ) : (
        <EmptyState title="Belum ada video di kategori ini" description="Jadilah yang pertama mengunggah di kategori ini.">
          <LinkButton href="/upload">Unggah video</LinkButton>
        </EmptyState>
      )}
    </>
  );
}
