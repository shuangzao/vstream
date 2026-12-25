import Link from "next/link";
import { createClient } from "@/infrastructure/supabase/server";
import { adminDeleteVideoAction } from "@/modules/moderation/application/admin-actions";
import { Badge, Button, Card, EmptyState, Muted } from "@/shared/components/ui";
import { formatViews } from "@/lib/format";
import { PageHeader } from "@/shared/components/PageHeader";
export default async function Page() {
  const supabase = await createClient();
  const { data } = supabase
    ? await supabase
        .from("videos")
        .select("id,title,visibility,processing_status,views_count,created_at")
        .order("created_at", { ascending: false })
        .limit(100)
    : { data: [] };
  return (
    <>
      <PageHeader title="Video" crumbs={[{ label: "Admin", href: "/admin" }, { label: "Video" }]} />
      {(data ?? []).length === 0 ? <EmptyState title="Belum ada video" /> : null}
      <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
        {(data ?? []).map((v) => (
          <Card key={v.id}>
            <Link href={`/watch/${v.id}`}>
              <strong>{v.title}</strong>
            </Link>
            <div style={{ display: "flex", gap: 8, margin: "8px 0" }}>
              <Badge>{v.visibility}</Badge>
              <Badge>{v.processing_status}</Badge>
              <Muted>{formatViews(v.views_count)} x ditonton</Muted>
            </div>
            <form action={adminDeleteVideoAction}>
              <input type="hidden" name="id" value={v.id} />
              <Button variant="danger" type="submit">
                Hapus (moderasi)
              </Button>
            </form>
          </Card>
        ))}
      </div>
    </>
  );
}
