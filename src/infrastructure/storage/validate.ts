/**
 * Validasi upload storage (murni, bisa diuji unit).
 * Folder per user: videos/{userId}/..., thumbnails/{userId}/...,
 * avatars/{userId}/... Nama file acak aman dari server.
 */
export type StorageKind = "videos" | "thumbnails" | "avatars";

export const STORAGE_RULES: Record<
  StorageKind,
  { maxBytes: number; types: Record<string, string> }
> = {
  videos: {
    maxBytes: 500 * 1024 * 1024,
    types: {
      "video/mp4": "mp4",
      "video/webm": "webm",
      "video/quicktime": "mov",
    },
  },
  thumbnails: {
    maxBytes: 5 * 1024 * 1024,
    types: { "image/jpeg": "jpg", "image/png": "png", "image/webp": "webp" },
  },
  avatars: {
    maxBytes: 2 * 1024 * 1024,
    types: { "image/jpeg": "jpg", "image/png": "png", "image/webp": "webp" },
  },
};

export type PresignValidation =
  | { ok: true; kind: StorageKind; ext: string }
  | { ok: false; error: string };

export function validatePresignRequest(input: {
  kind: unknown;
  contentType: unknown;
  size: unknown;
}): PresignValidation {
  const kind = input.kind as StorageKind;
  if (kind !== "videos" && kind !== "thumbnails" && kind !== "avatars")
    return { ok: false, error: "Jenis berkas tidak dikenal." };
  const rule = STORAGE_RULES[kind];
  const ext = typeof input.contentType === "string" ? rule.types[input.contentType] : undefined;
  if (!ext) return { ok: false, error: "Tipe berkas tidak didukung untuk jenis ini." };
  const size = Number(input.size);
  if (!Number.isFinite(size) || size <= 0) return { ok: false, error: "Ukuran berkas tidak valid." };
  if (size > rule.maxBytes)
    return {
      ok: false,
      error: `Berkas melebihi batas ${Math.round(rule.maxBytes / 1024 / 1024)} MB.`,
    };
  return { ok: true, kind, ext };
}

/** Kunci objek R2/Supabase: {kind}/{userId}/{acak}.{ext} */
export function buildStorageKey(kind: StorageKind, userId: string, ext: string, random: string) {
  const safeRandom = random.replace(/[^a-zA-Z0-9-]/g, "").slice(0, 64) || "file";
  return `${kind}/${userId}/${safeRandom}.${ext}`;
}

/** Pastikan kunci milik user dan jenis yang benar (untuk hapus objek). */
export function isOwnedStorageKey(key: string, userId: string): boolean {
  return (
    (key.startsWith(`videos/${userId}/`) ||
      key.startsWith(`thumbnails/${userId}/`) ||
      key.startsWith(`avatars/${userId}/`)) &&
    !key.includes("..")
  );
}
