import Link from "next/link";
import { createClient } from "@/infrastructure/supabase/server";
import { adminDeleteVideoAction } from "@/modules/moderation/application/admin-actions";
import { Badge, Card, EmptyState, Muted } from "@/shared/components/ui";
import { formatViews } from "@/lib/format";
import { ConfirmSubmit } from "@/shared/components/ConfirmSubmit";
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
            <ConfirmSubmit
              title="Hapus video (moderasi)?"
              description={`Video "${v.title}" akan dihapus permanen oleh moderator.`}
              action={adminDeleteVideoAction}
              hidden={{ id: v.id }}
            >
              Hapus (moderasi)
            </ConfirmSubmit>
          </Card>
        ))}
      </div>
    </>
  );
}
