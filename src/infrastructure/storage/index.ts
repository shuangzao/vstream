import { createClient } from "@/infrastructure/supabase/client";
export const BUCKETS = { videos: "videos", thumbnails: "thumbnails", avatars: "avatars" } as const;
export async function uploadToBucket(bucket: keyof typeof BUCKETS, path: string, file: File) {
  const supabase = createClient();
  if (!supabase) throw new Error("Supabase belum dikonfigurasi");
  const { error } = await supabase.storage
    .from(BUCKETS[bucket])
    .upload(path, file, { upsert: true, contentType: file.type });
  if (error) throw error;
  return supabase.storage.from(BUCKETS[bucket]).getPublicUrl(path).data.publicUrl;
}
