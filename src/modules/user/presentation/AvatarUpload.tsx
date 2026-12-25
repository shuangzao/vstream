"use client";
import { useRouter } from "next/navigation";
import { useRef, useState } from "react";
import { ImageUp } from "lucide-react";
import { createClient } from "@/infrastructure/supabase/client";
import { uploadFile } from "@/infrastructure/storage";
import { Button, FieldError } from "@/shared/components/ui";

/** Upload avatar (R2 bila terkonfigurasi, fallback Supabase Storage). */
export function AvatarUpload({ userId }: { userId: string }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  async function onChange(file: File | undefined) {
    if (!file) return;
    if (!file.type.startsWith("image/") || file.size > 2 * 1024 * 1024) {
      setError("Avatar harus gambar maksimal 2 MB.");
      return;
    }
    setBusy(true);
    setError(null);
    try {
      const { url } = await uploadFile("avatars", userId, file);
      const supabase = createClient();
      if (!supabase) throw new Error("Supabase belum dikonfigurasi.");
      const { error: err } = await supabase
        .from("profiles")
        .update({ avatar_url: url })
        .eq("id", userId);
      if (err) throw err;
      router.refresh();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Upload avatar gagal.");
    } finally {
      setBusy(false);
    }
  }
  return (
    <div style={{ margin: "14px 0" }}>
      <Button
        type="button"
        variant="ghost"
        disabled={busy}
        aria-label="Upload avatar"
        onClick={() => inputRef.current?.click()}
      >
          <ImageUp size={18} aria-hidden />
          {busy ? "Mengunggah..." : "Upload avatar"}
      </Button>
      <input
          ref={inputRef}
          type="file"
          accept="image/jpeg,image/png,image/webp"
          hidden
          onChange={(e) => void onChange(e.target.files?.[0])}
      />
      {error ? <FieldError role="alert">{error}</FieldError> : null}
    </div>
  );
}
