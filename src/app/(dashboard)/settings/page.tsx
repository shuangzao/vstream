import { redirect } from "next/navigation";
import { getCurrentProfile } from "@/infrastructure/supabase/server";
import { updateProfileAction } from "@/modules/user/application/profile-actions";
import {
  Avatar,
  Button,
  Card,
  Input,
  Label,
  Muted,
  PageTitle,
  Textarea,
} from "@/shared/components/ui";
export default async function Page({
  searchParams,
}: {
  searchParams: Promise<{ saved?: string; error?: string }>;
}) {
  const profile = await getCurrentProfile();
  if (!profile) redirect("/login?next=/settings");
  const sp = await searchParams;
  return (
    <div style={{ maxWidth: 640, margin: "0 auto" }}>
      <PageTitle>Pengaturan profil</PageTitle>
      {sp.saved ? <Muted>Profil tersimpan.</Muted> : null}
      {sp.error ? <Muted>Data tidak valid. Periksa lagi.</Muted> : null}
      <Card>
        <Avatar name={profile.display_name} src={profile.avatar_url} size={72} />
        <form action={updateProfileAction}>
          <Label>Nama tampilan</Label>
          <Input name="displayName" defaultValue={profile.display_name} required />
          <Label>Nama pengguna</Label>
          <Input name="username" defaultValue={profile.username} required />
          <Label>Bio</Label>
          <Textarea name="bio" defaultValue={profile.bio ?? ""} />
          <Label>URL avatar</Label>
          <Input
            name="avatarUrl"
            defaultValue={profile.avatar_url ?? ""}
            placeholder="https://..."
          />
          <Button type="submit" style={{ marginTop: 18 }}>
            Simpan profil
          </Button>
        </form>
      </Card>
    </div>
  );
}
