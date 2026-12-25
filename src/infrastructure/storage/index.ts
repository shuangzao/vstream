import { createClient } from "@/infrastructure/supabase/client";
import type { StorageKind } from "./validate";
export const BUCKETS = { videos: "videos", thumbnails: "thumbnails", avatars: "avatars" } as const;

/**
 * Upload berkas: coba Cloudflare R2 lewat presigned URL server
 * (/api/storage/presign). Bila R2 belum dikonfigurasi di server,
 * fallback jujur ke Supabase Storage. Mengembalikan URL publik +
 * kunci objek (storage_path).
 */
export async function uploadFile(
  kind: StorageKind,
  userId: string,
  file: File,
  onProgress?: (percent: number) => void,
): Promise<{ url: string; key: string; provider: "r2" | "supabase" }> {
  const res = await fetch("/api/storage/presign", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ kind, contentType: file.type, size: file.size }),
  });
  if (res.ok) {
    const data = (await res.json()) as {
      configured?: boolean;
      uploadUrl?: string;
      publicUrl?: string;
      key?: string;
    };
    if (data.configured && data.uploadUrl && data.publicUrl && data.key) {
      await putWithProgress(data.uploadUrl, file, onProgress);
      return { url: data.publicUrl, key: data.key, provider: "r2" };
    }
  }
  // Fallback Supabase Storage (perilaku lama, tetap jalan tanpa env R2).
  const supabase = createClient();
  if (!supabase) throw new Error("Supabase belum dikonfigurasi");
  const ext = file.name.split(".").pop()?.toLowerCase().replace(/[^a-z0-9]/g, "") || "bin";
  const path = `${userId}/${crypto.randomUUID()}.${ext}`;
  const { error } = await supabase.storage
    .from(BUCKETS[kind])
    .upload(path, file, { upsert: true, contentType: file.type });
  if (error) throw error;
  return {
    url: supabase.storage.from(BUCKETS[kind]).getPublicUrl(path).data.publicUrl,
    key: `${kind}/${path}`,
    provider: "supabase",
  };
}

/** Kompatibilitas lama: upload ke bucket Supabase, kembalikan URL publik. */
export async function uploadToBucket(bucket: keyof typeof BUCKETS, path: string, file: File) {
  const supabase = createClient();
  if (!supabase) throw new Error("Supabase belum dikonfigurasi");
  const { error } = await supabase.storage
    .from(BUCKETS[bucket])
    .upload(path, file, { upsert: true, contentType: file.type });
  if (error) throw error;
  return supabase.storage.from(BUCKETS[bucket]).getPublicUrl(path).data.publicUrl;
}

/** PUT dengan progress nyata lewat XMLHttpRequest. */
function putWithProgress(url: string, file: File, onProgress?: (percent: number) => void) {
  return new Promise<void>((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open("PUT", url);
    xhr.setRequestHeader("content-type", file.type);
    xhr.upload.onprogress = (e) => {
      if (e.lengthComputable && onProgress)
        onProgress(Math.round((e.loaded / e.total) * 100));
    };
    xhr.onload = () =>
      xhr.status >= 200 && xhr.status < 300
        ? resolve()
        : reject(new Error("Upload ke Cloudflare R2 gagal."));
    xhr.onerror = () => reject(new Error("Upload ke Cloudflare R2 gagal (jaringan)."));
    xhr.send(file);
  });
}
