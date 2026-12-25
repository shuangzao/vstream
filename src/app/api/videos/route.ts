import { NextResponse, type NextRequest } from "next/server";
import { listVideos } from "@/modules/video/application/list-videos";
import { videoRepository } from "@/modules/video/infrastructure/supabase-video-repository";
import { checkRateLimit } from "@/infrastructure/services/rate-limit";
export async function GET(request: NextRequest) {
  const ip = request.headers.get("x-forwarded-for") ?? "local";
  if (!checkRateLimit(`api-videos:${ip}`, 60))
    return NextResponse.json({ error: "Terlalu banyak permintaan" }, { status: 429 });
  const sp = request.nextUrl.searchParams;
  const videos = await listVideos(videoRepository, {
    query: sp.get("q") ?? undefined,
    categorySlug: sp.get("category") ?? undefined,
    sort: sp.get("sort") === "trending" ? "trending" : "latest",
    limit: Math.min(60, Number(sp.get("limit") ?? 24) || 24),
    offset: Math.max(0, Number(sp.get("offset") ?? 0) || 0),
  });
  return NextResponse.json({ videos });
}
