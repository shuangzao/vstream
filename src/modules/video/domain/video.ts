import type { Visibility } from "@/shared/types";
export interface CreatorSummary {
  id: string;
  username: string;
  displayName: string;
  avatarUrl: string | null;
}
export interface Video {
  id: string;
  userId: string;
  categoryId: string | null;
  title: string;
  slug: string;
  description: string;
  thumbnailUrl: string | null;
  playbackUrl: string | null;
  duration: number | null;
  viewsCount: number;
  visibility: Visibility;
  processingStatus: "pending" | "processing" | "ready" | "failed";
  createdAt: string;
  creator: CreatorSummary | null;
  categoryName: string | null;
  tags: string[];
}
export function isPubliclyVisible(v: Pick<Video, "visibility" | "processingStatus">): boolean {
  return v.visibility === "public" && v.processingStatus === "ready";
}
export interface VideoRepository {
  listPublished(opts: {
    limit?: number;
    offset?: number;
    categorySlug?: string;
    query?: string;
    sort?: "latest" | "trending";
    duration?: "short" | "medium" | "long";
    uploaded?: "today" | "week" | "month" | "year";
  }): Promise<Video[]>;
  getById(id: string): Promise<Video | null>;
  listRelated(video: Video, limit?: number): Promise<Video[]>;
  listByCreator(userId: string): Promise<Video[]>;
}
