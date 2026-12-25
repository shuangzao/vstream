import { notFound } from "next/navigation";
import { getCategoryBySlug } from "@/modules/category/infrastructure/supabase-category-repository";
import { listVideos } from "@/modules/video/application/list-videos";
import { videoRepository } from "@/modules/video/infrastructure/supabase-video-repository";
import { VideoCard, VideoGrid } from "@/modules/video/presentation/VideoCard";
import { EmptyState, Muted, PageTitle } from "@/shared/components/ui";
export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const category = await getCategoryBySlug(slug);
  if (!category) notFound();
  const videos = await listVideos(videoRepository, { categorySlug: slug, limit: 24 });
  return (
    <>
      <PageTitle>{category.name}</PageTitle>
      {category.description ? <Muted>{category.description}</Muted> : null}
      {videos.length ? (
        <VideoGrid>
          {videos.map((v) => (
            <VideoCard key={v.id} video={v} />
          ))}
        </VideoGrid>
      ) : (
        <EmptyState title="Belum ada video di kategori ini" />
      )}
    </>
  );
}
