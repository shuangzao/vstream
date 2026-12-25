import { AuthForm } from "@/modules/auth/presentation/AuthForm";
export default async function Page({ searchParams }: { searchParams: Promise<{ next?: string }> }) {
  const sp = await searchParams;
  return <AuthForm mode="login" next={sp.next} />;
}
