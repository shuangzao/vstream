import { createClient } from "@/infrastructure/supabase/server";
import {
  createCategoryAction,
  deleteCategoryAction,
  updateCategoryAction,
} from "@/modules/moderation/application/admin-actions";
import { Button, Card, Input, Label, Muted, SectionTitle } from "@/shared/components/ui";
import { ConfirmSubmit } from "@/shared/components/ConfirmSubmit";
import { PageHeader } from "@/shared/components/PageHeader";
export default async function Page() {
  const supabase = await createClient();
  const counts = { users: 0, videos: 0, reports: 0, comments: 0 };
  if (supabase) {
    const [u, v, r, c] = await Promise.all([
      supabase.from("profiles").select("id", { count: "exact", head: true }),
      supabase.from("videos").select("id", { count: "exact", head: true }),
      supabase.from("reports").select("id", { count: "exact", head: true }).eq("status", "open"),
      supabase.from("comments").select("id", { count: "exact", head: true }),
    ]);
    counts.users = u.count ?? 0;
    counts.videos = v.count ?? 0;
    counts.reports = r.count ?? 0;
    counts.comments = c.count ?? 0;
  }
  const { data: categories } = supabase
    ? await supabase.from("categories").select("*").order("name")
    : { data: [] };
  return (
    <>
      <PageHeader title="Admin" crumbs={[{ label: "Beranda", href: "/" }, { label: "Admin" }]} />
      <div
        style={{
          display: "grid",
          gap: 16,
          gridTemplateColumns: "repeat(auto-fit,minmax(180px,1fr))",
        }}
      >
        <Card>
          <Muted>Pengguna</Muted>
          <strong style={{ fontSize: 28 }}>{counts.users}</strong>
        </Card>
        <Card>
          <Muted>Video</Muted>
          <strong style={{ fontSize: 28 }}>{counts.videos}</strong>
        </Card>
        <Card>
          <Muted>Laporan terbuka</Muted>
          <strong style={{ fontSize: 28 }}>{counts.reports}</strong>
        </Card>
        <Card>
          <Muted>Komentar</Muted>
          <strong style={{ fontSize: 28 }}>{counts.comments}</strong>
        </Card>
      </div>
      <SectionTitle>Kelola kategori</SectionTitle>
      <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
        {(categories ?? []).map((c) => (
          <Card key={c.id}>
            <form
              action={updateCategoryAction}
              style={{ display: "flex", gap: 8, flexWrap: "wrap", alignItems: "end" }}
            >
              <input type="hidden" name="id" value={c.id} />
              <div style={{ flex: "1 1 160px" }}>
                <Label>Nama ({c.slug})</Label>
                <Input name="name" defaultValue={c.name} required />
              </div>
              <div style={{ flex: "2 1 220px" }}>
                <Label>Deskripsi</Label>
                <Input name="description" defaultValue={c.description ?? ""} />
              </div>
              <Button type="submit" variant="ghost">
                Simpan
              </Button>
            </form>
            <div style={{ marginTop: 10 }}>
              <ConfirmSubmit
                title="Hapus kategori?"
                description={`Kategori "${c.name}" akan dihapus. Video di dalamnya menjadi tanpa kategori.`}
                action={deleteCategoryAction}
                hidden={{ id: c.id }}
              >
                Hapus kategori
              </ConfirmSubmit>
            </div>
          </Card>
        ))}
        {(categories ?? []).length === 0 ? <Muted>Belum ada kategori.</Muted> : null}
      </div>
      <SectionTitle>Tambah kategori</SectionTitle>
      <Card>
        <form action={createCategoryAction}>
          <Label>Nama</Label>
          <Input name="name" required />
          <Label>Slug</Label>
          <Input name="slug" required placeholder="olahraga" />
          <Label>Deskripsi</Label>
          <Input name="description" />
          <Button type="submit" style={{ marginTop: 16 }}>
            Tambah kategori
          </Button>
        </form>
      </Card>
    </>
  );
}
