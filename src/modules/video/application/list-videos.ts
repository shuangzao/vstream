import { z } from "zod";
import type { VideoRepository } from "../domain/video";
export const listVideosInput = z.object({
  limit: z.number().int().min(1).max(60).default(24),
  offset: z.number().int().min(0).default(0),
  categorySlug: z.string().max(80).optional(),
  query: z.string().trim().max(100).optional(),
  sort: z.enum(["latest", "trending"]).default("latest"),
  duration: z.enum(["short", "medium", "long"]).optional(),
  uploaded: z.enum(["today", "week", "month", "year"]).optional(),
});
export async function listVideos(repo: VideoRepository, raw: unknown) {
  const input = listVideosInput.parse(raw ?? {});
  return repo.listPublished(input);
}
