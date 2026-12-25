import { createClient } from "@/infrastructure/supabase/server";
import type { Category } from "../domain/category";
export async function listCategories(): Promise<Category[]> {
  const supabase = await createClient();
  if (!supabase) return [];
  const { data } = await supabase.from("categories").select("*").order("name");
  return (data ?? []).map((c) => ({
    id: c.id,
    name: c.name,
    slug: c.slug,
    description: c.description,
  }));
}
export async function getCategoryBySlug(slug: string): Promise<Category | null> {
  const all = await listCategories();
  return all.find((c) => c.slug === slug) ?? null;
}
