"use client";
import { useActionState } from "react";
import { KeyRound } from "lucide-react";
import { resetPasswordAction, type AuthState } from "@/modules/auth/application/auth-actions";
import { Card, FieldError, Input, Label, Muted, PageTitle, SpinnerButton } from "@/shared/components/ui";
export default function Page() {
  const [state, formAction, pending] = useActionState<AuthState, FormData>(resetPasswordAction, {});
  return (
    <div style={{ maxWidth: 440, margin: "24px auto" }}>
      <Card>
        <PageTitle>Atur ulang kata sandi</PageTitle>
        <Muted>Masukkan kata sandi baru untuk akunmu.</Muted>
        <form action={formAction}>
          <Label htmlFor="password">Kata sandi baru</Label>
          <Input id="password" name="password" type="password" required minLength={8} autoComplete="new-password" />
          <Label htmlFor="confirm">Ulangi kata sandi</Label>
          <Input id="confirm" name="confirm" type="password" required minLength={8} autoComplete="new-password" />
          {state.error ? <FieldError role="alert">{state.error}</FieldError> : null}
          <SpinnerButton loading={pending} type="submit" style={{ marginTop: 18, width: "100%" }}>
            <KeyRound size={18} aria-hidden />
            Simpan kata sandi baru
          </SpinnerButton>
        </form>
      </Card>
    </div>
  );
}
