import Link from "next/link";
import { createClient } from "@/infrastructure/supabase/server";
import { resolveReportAction } from "@/modules/moderation/application/admin-actions";
import { Badge, Button, Card, EmptyState, Muted, Select } from "@/shared/components/ui";
import { PageHeader } from "@/shared/components/PageHeader";
export default async function Page() {
  const supabase = await createClient();
  const { data } = supabase
    ? await supabase
        .from("reports")
        .select("*")
        .order("created_at", { ascending: false })
        .limit(100)
    : { data: [] };
  return (
    <>
      <PageHeader
        title="Laporan"
        crumbs={[{ label: "Admin", href: "/admin" }, { label: "Laporan" }]}
      />
      {(data ?? []).length === 0 ? <EmptyState title="Tidak ada laporan" /> : null}
      <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
        {(data ?? []).map((r) => (
          <Card key={r.id}>
            <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
              <Badge>{r.reason}</Badge>
              <Badge>{r.status}</Badge>
            </div>
            <Muted>{r.description || "Tanpa keterangan"}</Muted>
            {r.video_id ? (
              <p>
                <Link href={`/watch/${r.video_id}`}>Lihat video terlapor</Link>
              </p>
            ) : null}
            {r.comment_id ? <Muted>Komentar terlapor (id {r.comment_id})</Muted> : null}
            <Muted>Dilaporkan {new Date(r.created_at).toLocaleString("id-ID")}</Muted>
            <form action={resolveReportAction} style={{ display: "flex", gap: 8 }}>
              <input type="hidden" name="id" value={r.id} />
              <Select
                name="status"
                defaultValue={r.status === "open" ? "reviewing" : r.status}
                style={{ width: "auto" }}
                aria-label="Status laporan"
              >
                <option value="reviewing">Ditinjau</option>
                <option value="resolved">Selesai</option>
                <option value="dismissed">Ditolak</option>
              </Select>
              <Button type="submit" variant="ghost">
                Simpan status
              </Button>
            </form>
          </Card>
        ))}
      </div>
    </>
  );
}
