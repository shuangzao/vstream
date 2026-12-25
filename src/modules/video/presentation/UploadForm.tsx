"use client";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { UploadCloud } from "lucide-react";
import { createClient } from "@/infrastructure/supabase/client";
import { uploadToBucket } from "@/infrastructure/storage";
import {
  Card,
  FieldError,
  Input,
  Label,
  Muted,
  PageTitle,
  Select,
  SpinnerButton,
  Textarea,
} from "@/shared/components/ui";
import { slugify } from "@/lib/format";
const schema = z.object({
  title: z.string().trim().min(3, "Judul minimal 3 karakter").max(120),
  description: z.string().max(5000).optional(),
  categoryId: z.string().optional(),
  visibility: z.enum(["public", "unlisted", "private"]),
  tags: z.string().optional(),
});
type Values = z.infer<typeof schema>;
const MAX_VIDEO = 500 * 1024 * 1024;
const MAX_THUMB = 5 * 1024 * 1024;
export function UploadForm({ categories }: { categories: { id: string; name: string }[] }) {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<Values>({ resolver: zodResolver(schema), defaultValues: { visibility: "public" } });
  async function onSubmit(values: Values) {
    setError(null);
    const videoFile = (document.getElementById("videoFile") as HTMLInputElement)?.files?.[0];
    const thumbFile = (document.getElementById("thumbFile") as HTMLInputElement)?.files?.[0];
    if (!videoFile) {
      setError("Pilih berkas video dulu.");
      return;
    }
    if (!videoFile.type.startsWith("video/")) {
      setError("Berkas harus berupa video.");
      return;
    }
    if (videoFile.size > MAX_VIDEO) {
      setError("Video maksimal 500 MB.");
      return;
    }
    if (thumbFile && (thumbFile.size > MAX_THUMB || !thumbFile.type.startsWith("image/"))) {
      setError("Thumbnail harus gambar maksimal 5 MB.");
      return;
    }
    const supabase = createClient();
    if (!supabase) {
      setError("Supabase belum dikonfigurasi.");
      return;
    }
    setBusy(true);
    try {
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (!user) {
        router.push("/login?next=/upload");
        return;
      }
      const stamp = crypto.randomUUID().slice(0, 8);
      const videoPath = `${user.id}/${stamp}-${videoFile.name.replace(/[^a-zA-Z0-9._-]/g, "_")}`;
      const playbackUrl = await uploadToBucket("videos", videoPath, videoFile);
      let thumbnailUrl: string | null = null;
      if (thumbFile)
        thumbnailUrl = await uploadToBucket(
          "thumbnails",
          `${user.id}/${stamp}-${thumbFile.name.replace(/[^a-zA-Z0-9._-]/g, "_")}`,
          thumbFile,
        );
      const { data: video, error: insertError } = await supabase
        .from("videos")
        .insert({
          user_id: user.id,
          category_id: values.categoryId || null,
          title: values.title,
          slug: `${slugify(values.title)}-${stamp}`,
          description: values.description ?? "",
          thumbnail_url: thumbnailUrl,
          playback_url: playbackUrl,
          storage_path: videoPath,
          visibility: values.visibility,
          processing_status: "ready",
        })
        .select("id")
        .single();
      if (insertError || !video) throw insertError ?? new Error("Gagal menyimpan video");
      const tagNames = (values.tags ?? "")
        .split(",")
        .map((t) => t.trim())
        .filter(Boolean)
        .slice(0, 10);
      for (const name of tagNames) {
        const slug = slugify(name);
        const { data: tag } = await supabase
          .from("tags")
          .upsert({ name, slug }, { onConflict: "slug" })
          .select("id")
          .single();
        if (tag) await supabase.from("video_tags").insert({ video_id: video.id, tag_id: tag.id });
      }
      router.push(`/watch/${video.id}`);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Unggahan gagal.");
    } finally {
      setBusy(false);
    }
  }
  return (
    <div style={{ maxWidth: 720, margin: "0 auto" }}>
      <PageTitle>Unggah video</PageTitle>
      <Muted>
        Video MP4/WebM langsung bisa diputar. Untuk HLS adaptif, worker pemrosesan eksternal mengisi
        playback_url .m3u8 (lihat README).
      </Muted>
      <Card>
        <form onSubmit={handleSubmit(onSubmit)}>
          <Label htmlFor="videoFile">Berkas video</Label>
          <Input
            id="videoFile"
            type="file"
            accept="video/mp4,video/webm,video/quicktime"
            required
          />
          <Label htmlFor="thumbFile">Thumbnail (opsional)</Label>
          <Input id="thumbFile" type="file" accept="image/*" />
          <Label htmlFor="title">Judul</Label>
          <Input id="title" {...register("title")} />
          {errors.title ? <FieldError>{errors.title.message}</FieldError> : null}
          <Label htmlFor="description">Deskripsi</Label>
          <Textarea id="description" {...register("description")} />
          <Label htmlFor="categoryId">Kategori</Label>
          <Select id="categoryId" {...register("categoryId")}>
            <option value="">Tanpa kategori</option>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </Select>
          <Label htmlFor="tags">Tag (pisahkan koma)</Label>
          <Input id="tags" {...register("tags")} placeholder="musik, tutorial, vlog" />
          <Label htmlFor="visibility">Visibilitas</Label>
          <Select id="visibility" {...register("visibility")}>
            <option value="public">Publik</option>
            <option value="unlisted">Tidak terdaftar</option>
            <option value="private">Pribadi</option>
          </Select>
          {error ? <FieldError role="alert">{error}</FieldError> : null}
          <SpinnerButton loading={busy} type="submit" style={{ marginTop: 22 }}>
            <UploadCloud size={18} aria-hidden />
            Unggah
          </SpinnerButton>
        </form>
      </Card>
    </div>
  );
}
