import { listCategories } from "@/modules/category/infrastructure/supabase-category-repository";
import { EmptyState, PageTitle, TabLink, Tabs } from "@/shared/components/ui";
export default async function Page() {
  const categories = await listCategories();
  return (
    <>
      <PageTitle>Kategori</PageTitle>
      {categories.length ? (
        <Tabs>
          {categories.map((c) => (
            <TabLink key={c.id} href={`/category/${c.slug}`}>
              {c.name}
            </TabLink>
          ))}
        </Tabs>
      ) : (
        <EmptyState
          title="Belum ada kategori"
          description="Kategori muncul setelah skema database dijalankan."
        />
      )}
    </>
  );
}
