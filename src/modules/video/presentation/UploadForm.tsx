"use client";
import { useRouter } from "next/navigation";
import { useRef, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { ImagePlus, UploadCloud } from "lucide-react";
import { createClient } from "@/infrastructure/supabase/client";
import { uploadFile } from "@/infrastructure/storage";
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
  const [progress, setProgress] = useState<number | null>(null);
  const [dragOver, setDragOver] = useState(false);
  const [videoName, setVideoName] = useState("");
  const [thumbPreview, setThumbPreview] = useState<string | null>(null);
  const videoInputRef = useRef<HTMLInputElement>(null);
  const thumbInputRef = useRef<HTMLInputElement>(null);
  const frameVideoRef = useRef<HTMLVideoElement>(null);

  function pickVideo(file: File | undefined) {
    if (!file) return;
    setVideoName(file.name);
    const input = videoInputRef.current;
    if (input) {
      const dt = new DataTransfer();
      dt.items.add(file);
      input.files = dt.files;
    }
    const preview = frameVideoRef.current;
    if (preview) preview.src = URL.createObjectURL(file);
  }
  function pickThumb(file: File | undefined) {
    if (!file) return;
    setThumbPreview(URL.createObjectURL(file));
  }
  async function captureFrame() {
    const video = frameVideoRef.current;
    if (!video || !video.videoWidth) {
      setError("Pilih berkas video dulu untuk mengambil frame thumbnail.");
      return;
    }
    const canvas = document.createElement("canvas");
    canvas.width = Math.min(1280, video.videoWidth);
    canvas.height = Math.round((canvas.width / video.videoWidth) * video.videoHeight);
    canvas.getContext("2d")?.drawImage(video, 0, 0, canvas.width, canvas.height);
    const blob = await new Promise<Blob | null>((resolve) =>
      canvas.toBlob(resolve, "image/jpeg", 0.85),
    );
    if (!blob) return;
    const file = new File([blob], "thumbnail.jpg", { type: "image/jpeg" });
    const input = thumbInputRef.current;
    if (input) {
      const dt = new DataTransfer();
      dt.items.add(file);
      input.files = dt.files;
    }
    setThumbPreview(URL.createObjectURL(file));
  }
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
      setProgress(0);
      const uploaded = await uploadFile("videos", user.id, videoFile, setProgress);
      const playbackUrl = uploaded.url;
      const videoPath = uploaded.key;
      let thumbnailUrl: string | null = null;
      if (thumbFile) thumbnailUrl = (await uploadFile("thumbnails", user.id, thumbFile)).url;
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
      setProgress(null);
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
          <div
            role="button"
            tabIndex={0}
            aria-label="Seret dan letakkan berkas video, atau klik untuk memilih"
            onClick={() => videoInputRef.current?.click()}
            onKeyDown={(e) => {
              if (e.key === "Enter" || e.key === " ") videoInputRef.current?.click();
            }}
            onDragOver={(e) => {
              e.preventDefault();
              setDragOver(true);
            }}
            onDragLeave={() => setDragOver(false)}
            onDrop={(e) => {
              e.preventDefault();
              setDragOver(false);
              pickVideo(e.dataTransfer.files?.[0]);
            }}
            style={{
              border: `2px dashed ${dragOver ? "var(--vs-accent)" : "var(--vs-border-strong)"}`,
              borderRadius: 16,
              padding: 28,
              textAlign: "center",
              cursor: "pointer",
              background: dragOver ? "var(--vs-accent-soft)" : "var(--vs-surface)",
              transition: "background 200ms ease, border-color 200ms ease",
            }}
          >
            <UploadCloud size={36} aria-hidden />
            <div>
              {videoName || "Seret video ke sini atau klik untuk memilih (MP4/WebM, maks 500 MB)"}
            </div>
          </div>
          <input
            ref={videoInputRef}
            id="videoFile"
            type="file"
            accept="video/mp4,video/webm,video/quicktime"
            required
            hidden
            onChange={(e) => pickVideo(e.target.files?.[0])}
          />
          <video
            ref={frameVideoRef}
            controls
            playsInline
            preload="metadata"
            style={{
              width: "100%",
              aspectRatio: "16/9",
              borderRadius: 12,
              background: "#000",
              marginTop: 14,
              display: videoName ? "block" : "none",
            }}
            aria-label="Pratinjau video untuk memilih frame thumbnail"
          />
          <Label htmlFor="thumbFile">Thumbnail (opsional)</Label>
          <Input
            id="thumbFile"
            type="file"
            accept="image/jpeg,image/png,image/webp"
            ref={thumbInputRef}
            onChange={(e) => pickThumb(e.target.files?.[0])}
          />
          {thumbPreview ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={thumbPreview}
              alt="Pratinjau thumbnail"
              style={{ width: 240, aspectRatio: "16/9", objectFit: "cover", borderRadius: 12, marginTop: 10 }}
            />
          ) : null}
          <div style={{ marginTop: 10 }}>
            <button
              type="button"
              onClick={() => void captureFrame()}
              style={{
                display: "inline-flex",
                gap: 8,
                alignItems: "center",
                minHeight: 44,
                padding: "0 16px",
                borderRadius: 999,
                border: "1px solid var(--vs-border)",
                background: "var(--vs-chip-bg)",
                color: "var(--vs-text)",
                cursor: "pointer",
                font: "inherit",
              }}
            >
              <ImagePlus size={18} aria-hidden />
              Ambil frame saat ini jadi thumbnail
            </button>
          </div>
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
          {progress !== null ? (
            <div style={{ marginTop: 18 }}>
              <div
                role="progressbar"
                aria-valuenow={progress}
                aria-valuemin={0}
                aria-valuemax={100}
                aria-label="Kemajuan unggahan"
                style={{ height: 8, borderRadius: 999, background: "var(--vs-border)", overflow: "hidden" }}
              >
                <div
                  style={{
                    width: `${progress}%`,
                    height: "100%",
                    background: "var(--vs-accent)",
                    transition: "width 200ms ease",
                  }}
                />
              </div>
              <Muted>Mengunggah video... {progress}%</Muted>
            </div>
          ) : null}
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
