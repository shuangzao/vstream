import Link from "next/link";
import { redirect } from "next/navigation";
import { getCurrentProfile } from "@/infrastructure/supabase/server";
import { listCategories } from "@/modules/category/infrastructure/supabase-category-repository";
import { deleteVideoAction, updateVideoAction } from "@/modules/video/application/video-actions";
import { videoRepository } from "@/modules/video/infrastructure/supabase-video-repository";
import {
  Badge,
  Button,
  Card,
  EmptyState,
  Input,
  Label,
  LinkButton,
  Muted,
  PageTitle,
  Select,
  Textarea,
} from "@/shared/components/ui";
import { formatDate, formatViews } from "@/lib/format";
import { ConfirmSubmit } from "@/shared/components/ConfirmSubmit";
export default async function Page({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; visibility?: string }>;
}) {
  const profile = await getCurrentProfile();
  if (!profile) redirect("/login?next=/videos");
  const sp = await searchParams;
  const q = (sp.q ?? "").toLowerCase();
  const visibility = sp.visibility ?? "";
  const [allVideos, categories] = await Promise.all([
    videoRepository.listByCreator(profile.id),
    listCategories(),
  ]);
  const videos = allVideos.filter(
    (v) =>
      (!q || v.title.toLowerCase().includes(q)) && (!visibility || v.visibility === visibility),
  );
  return (
    <>
      <PageTitle>Video saya</PageTitle>
      <form
        method="get"
        style={{ display: "flex", gap: 8, flexWrap: "wrap", alignItems: "end", margin: "12px 0" }}
      >
        <div style={{ flex: "1 1 220px" }}>
          <Label>Cari video</Label>
          <Input name="q" defaultValue={sp.q ?? ""} placeholder="Judul video" />
        </div>
        <div>
          <Label>Visibilitas</Label>
          <Select name="visibility" defaultValue={visibility}>
            <option value="">Semua</option>
            <option value="public">Publik</option>
            <option value="unlisted">Tidak terdaftar</option>
            <option value="private">Pribadi</option>
          </Select>
        </div>
        <Button type="submit" variant="ghost">
          Terapkan
        </Button>
        {q || visibility ? <LinkButton href="/videos">Atur ulang</LinkButton> : null}
      </form>
      <Muted>
        Menampilkan {videos.length} dari {allVideos.length} video
      </Muted>
      {videos.length === 0 ? (
        <EmptyState
          title={allVideos.length ? "Tidak ada video yang cocok" : "Belum ada video"}
          description={allVideos.length ? "Coba kata kunci atau filter lain." : undefined}
        >
          <LinkButton href="/upload">Unggah video</LinkButton>
        </EmptyState>
      ) : null}
      <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
        {videos.map((v) => (
          <Card key={v.id}>
            <div style={{ display: "flex", gap: 14, flexWrap: "wrap", alignItems: "center" }}>
              {v.thumbnailUrl ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={v.thumbnailUrl}
                  alt=""
                  width={160}
                  height={90}
                  style={{ borderRadius: 12, objectFit: "cover", aspectRatio: "16/9" }}
                />
              ) : null}
              <Link href={`/watch/${v.id}`}>
                <strong>{v.title}</strong>
              </Link>
              <Badge>{v.visibility}</Badge>
              <Badge>{v.processingStatus}</Badge>
              <Muted>{formatViews(v.viewsCount)} x ditonton • {formatDate(v.createdAt)}</Muted>
            </div>
            <form action={updateVideoAction}>
              <input type="hidden" name="id" value={v.id} />
              <Label>Judul</Label>
              <Input name="title" defaultValue={v.title} required />
              <Label>Deskripsi</Label>
              <Textarea name="description" defaultValue={v.description} />
              <Label>Kategori</Label>
              <Select name="categoryId" defaultValue={v.categoryId ?? ""}>
                <option value="">Tanpa kategori</option>
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </Select>
              <Label>Visibilitas</Label>
              <Select name="visibility" defaultValue={v.visibility}>
                <option value="public">Publik</option>
                <option value="unlisted">Tidak terdaftar</option>
                <option value="private">Pribadi</option>
              </Select>
              <div style={{ display: "flex", gap: 8, marginTop: 16 }}>
                <Button type="submit">Simpan</Button>
              </div>
            </form>
            <div style={{ marginTop: 10 }}>
              <ConfirmSubmit
                title="Hapus video?"
                description={`Video "${v.title}" beserta komentar dan reaksinya akan dihapus permanen.`}
                action={deleteVideoAction}
                hidden={{ id: v.id }}
              >
                Hapus video
              </ConfirmSubmit>
            </div>
          </Card>
        ))}
      </div>
    </>
  );
}
