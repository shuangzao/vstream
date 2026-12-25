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
import { formatViews } from "@/lib/format";
export default async function Page() {
  const profile = await getCurrentProfile();
  if (!profile) redirect("/login?next=/videos");
  const [videos, categories] = await Promise.all([
    videoRepository.listByCreator(profile.id),
    listCategories(),
  ]);
  return (
    <>
      <PageTitle>Video saya</PageTitle>
      {videos.length === 0 ? (
        <EmptyState title="Belum ada video">
          <LinkButton href="/upload">Unggah video</LinkButton>
        </EmptyState>
      ) : null}
      <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
        {videos.map((v) => (
          <Card key={v.id}>
            <div style={{ display: "flex", gap: 10, flexWrap: "wrap", alignItems: "center" }}>
              <strong>{v.title}</strong>
              <Badge>{v.visibility}</Badge>
              <Badge>{v.processingStatus}</Badge>
              <Muted>{formatViews(v.viewsCount)} x ditonton</Muted>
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
              <div style={{ display: "flex", gap: 10, marginTop: 16 }}>
                <Button type="submit">Simpan</Button>
              </div>
            </form>
            <form action={deleteVideoAction} style={{ marginTop: 10 }}>
              <input type="hidden" name="id" value={v.id} />
              <Button variant="danger" type="submit">
                Hapus video
              </Button>
            </form>
          </Card>
        ))}
      </div>
    </>
  );
}
