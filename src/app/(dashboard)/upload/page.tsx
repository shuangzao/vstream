import { redirect } from "next/navigation";
import { getCurrentProfile } from "@/infrastructure/supabase/server";
import { listCategories } from "@/modules/category/infrastructure/supabase-category-repository";
import { UploadForm } from "@/modules/video/presentation/UploadForm";
export default async function Page() {
  const profile = await getCurrentProfile();
  if (!profile) redirect("/login?next=/upload");
  const categories = await listCategories();
  return <UploadForm categories={categories} />;
}
