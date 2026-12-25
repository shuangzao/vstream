import { createClient } from "@/infrastructure/supabase/server";
import type { Video, VideoRepository } from "../domain/video";
type Row = Record<string, unknown> & {
  profiles?: {
    id: string;
    username: string;
    display_name: string;
    avatar_url: string | null;
  } | null;
  categories?: { name: string; slug: string } | null;
  video_tags?: { tags: { name: string } | null }[] | null;
};
function mapVideo(r: Row): Video {
  return {
    id: String(r.id),
    userId: String(r.user_id),
    categoryId: (r.category_id as string) ?? null,
    title: String(r.title),
    slug: String(r.slug),
    description: String(r.description ?? ""),
    thumbnailUrl: (r.thumbnail_url as string) ?? null,
    playbackUrl: (r.playback_url as string) ?? null,
    duration: (r.duration as number) ?? null,
    viewsCount: Number(r.views_count ?? 0),
    visibility: r.visibility as Video["visibility"],
    processingStatus: r.processing_status as Video["processingStatus"],
    createdAt: String(r.created_at),
    creator: r.profiles
      ? {
          id: r.profiles.id,
          username: r.profiles.username,
          displayName: r.profiles.display_name,
          avatarUrl: r.profiles.avatar_url,
        }
      : null,
    categoryName: r.categories?.name ?? null,
    tags: (r.video_tags ?? []).map((t) => t.tags?.name).filter((x): x is string => Boolean(x)),
  };
}
const SELECT =
  "*, profiles!videos_user_id_fkey(id,username,display_name,avatar_url), categories(name,slug), video_tags(tags(name))";
export class SupabaseVideoRepository implements VideoRepository {
  async listPublished(
    opts: {
      limit?: number;
      offset?: number;
      categorySlug?: string;
      query?: string;
      sort?: "latest" | "trending";
      duration?: "short" | "medium" | "long";
      uploaded?: "today" | "week" | "month" | "year";
    } = {},
  ) {
    const supabase = await createClient();
    if (!supabase) return [];
    let categoryId: string | null = null;
    if (opts.categorySlug) {
      const { data } = await supabase
        .from("categories")
        .select("id")
        .eq("slug", opts.categorySlug)
        .maybeSingle();
      if (!data) return [];
      categoryId = data.id;
    }
    let q = supabase
      .from("videos")
      .select(SELECT)
      .eq("visibility", "public")
      .eq("processing_status", "ready");
    if (categoryId) q = q.eq("category_id", categoryId);
    if (opts.query)
      q = q.textSearch("search_vector", opts.query, { type: "websearch", config: "simple" });
    if (opts.duration === "short") q = q.lte("duration", 240);
    if (opts.duration === "medium") q = q.gt("duration", 240).lte("duration", 1200);
    if (opts.duration === "long") q = q.gt("duration", 1200);
    if (opts.uploaded) {
      const days = { today: 1, week: 7, month: 30, year: 365 }[opts.uploaded];
      q = q.gte("created_at", new Date(Date.now() - days * 86400000).toISOString());
    }
    q =
      opts.sort === "trending"
        ? q.order("views_count", { ascending: false })
        : q.order("created_at", { ascending: false });
    const limit = opts.limit ?? 24,
      offset = opts.offset ?? 0;
    const { data, error } = await q.range(offset, offset + limit - 1);
    if (error || !data) return [];
    return (data as unknown as Row[]).map(mapVideo);
  }
  async getById(id: string) {
    const supabase = await createClient();
    if (!supabase) return null;
    const { data } = await supabase.from("videos").select(SELECT).eq("id", id).maybeSingle();
    return data ? mapVideo(data as unknown as Row) : null;
  }
  async listRelated(video: Video, limit = 12) {
    const all = await this.listPublished({ limit: 48 });
    const others = all.filter((v) => v.id !== video.id);
    const sameChannel = others.filter((v) => v.userId === video.userId);
    const sameCategory = others.filter(
      (v) => v.userId !== video.userId && video.categoryName && v.categoryName === video.categoryName,
    );
    const rest = others.filter((v) => !sameChannel.includes(v) && !sameCategory.includes(v));
    return [...sameChannel, ...sameCategory, ...rest].slice(0, limit);
  }
  async listByCreator(userId: string) {
    const supabase = await createClient();
    if (!supabase) return [];
    const { data } = await supabase
      .from("videos")
      .select(SELECT)
      .eq("user_id", userId)
      .order("created_at", { ascending: false });
    return ((data ?? []) as unknown as Row[]).map(mapVideo);
  }
}
export const videoRepository = new SupabaseVideoRepository();
