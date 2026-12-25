import Link from "next/link";
import { Compass } from "lucide-react";
import { createClient } from "@/infrastructure/supabase/server";
import { listCategories } from "@/modules/category/infrastructure/supabase-category-repository";
import { Card, EmptyState, Muted, PageTitle } from "@/shared/components/ui";
export default async function Page() {
  const categories = await listCategories();
  const supabase = await createClient();
  const counts = new Map<string, number>();
  if (supabase && categories.length) {
    const { data } = await supabase
      .from("videos")
      .select("category_id")
      .eq("visibility", "public")
      .eq("processing_status", "ready");
    for (const row of data ?? [])
      if (row.category_id) counts.set(row.category_id, (counts.get(row.category_id) ?? 0) + 1);
  }
  return (
    <>
      <PageTitle>Kategori</PageTitle>
      {categories.length ? (
        <div
          style={{
            display: "grid",
            gap: 16,
            gridTemplateColumns: "repeat(auto-fill,minmax(240px,1fr))",
            marginTop: 16,
          }}
        >
          {categories.map((c) => (
            <Link key={c.id} href={`/category/${c.slug}`}>
              <Card>
                <Compass size={28} aria-hidden />
                <div>
                  <strong>{c.name}</strong>
                </div>
                <Muted>{c.description || "Jelajahi video kategori ini"}</Muted>
                <Muted>{counts.get(c.id) ?? 0} video</Muted>
              </Card>
            </Link>
          ))}
        </div>
      ) : (
        <EmptyState
          title="Belum ada kategori"
          description="Kategori muncul setelah skema database dijalankan."
        />
      )}
    </>
  );
}
