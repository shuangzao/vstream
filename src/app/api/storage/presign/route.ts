import { NextResponse } from "next/server";
import { getCurrentUser } from "@/infrastructure/supabase/server";
import { isR2Configured, presignR2Put } from "@/infrastructure/storage/r2";
import { buildStorageKey, validatePresignRequest } from "@/infrastructure/storage/validate";

/**
 * Buat presigned PUT URL Cloudflare R2 untuk user login.
 * Browser tidak pernah memegang secret R2. Tanpa env R2, balas
 * { configured: false } supaya klien fallback ke Supabase Storage.
 */
export async function POST(request: Request) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Belum login." }, { status: 401 });
  if (!isR2Configured) return NextResponse.json({ configured: false });
  let body: { kind?: unknown; contentType?: unknown; size?: unknown };
  try {
    body = (await request.json()) as typeof body;
  } catch {
    return NextResponse.json({ error: "Body tidak valid." }, { status: 400 });
  }
  const valid = validatePresignRequest({
    kind: body.kind,
    contentType: body.contentType,
    size: body.size,
  });
  if (!valid.ok) return NextResponse.json({ error: valid.error }, { status: 400 });
  const key = buildStorageKey(valid.kind, user.id, valid.ext, crypto.randomUUID());
  const { uploadUrl, publicUrl } = await presignR2Put(key, String(body.contentType));
  return NextResponse.json({ configured: true, uploadUrl, publicUrl, key });
}
