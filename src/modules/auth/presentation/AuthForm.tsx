"use client";
import styled from "@emotion/styled";
import Link from "next/link";
import { useActionState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { LogIn, UserPlus, KeyRound } from "lucide-react";
import {
  Card,
  FieldError,
  Input,
  Label,
  Muted,
  PageTitle,
  SpinnerButton,
} from "@/shared/components/ui";
import {
  forgotAction,
  loginAction,
  registerAction,
  type AuthState,
} from "../application/auth-actions";
import { OAuthButtons } from "./OAuthButtons";
const schema = z.object({
  email: z.string().email("Email tidak valid"),
  password: z.string().min(8, "Kata sandi minimal 8 karakter").optional().or(z.literal("")),
  displayName: z.string().optional(),
  username: z.string().optional(),
});
type Values = z.infer<typeof schema>;
export function AuthForm({
  mode,
  next,
  initialError,
}: {
  mode: "login" | "register" | "forgot";
  next?: string;
  initialError?: string;
}) {
  const action =
    mode === "login" ? loginAction : mode === "register" ? registerAction : forgotAction;
  const [state, formAction, pending] = useActionState<AuthState, FormData>(action, {});
  const {
    register,
    formState: { errors },
  } = useForm<Values>({ resolver: zodResolver(schema) });
  const title = mode === "login" ? "Masuk" : mode === "register" ? "Buat akun" : "Lupa kata sandi";
  const Icon = mode === "login" ? LogIn : mode === "register" ? UserPlus : KeyRound;
  return (
    <Wrap>
      <Card>
        <PageTitle>{title}</PageTitle>
        {mode === "login" && next ? (
          <Muted>Masuk dulu untuk melanjutkan, kamu akan kembali ke halaman sebelumnya.</Muted>
        ) : null}
        <form action={formAction}>
          {next ? <input type="hidden" name="next" value={next} /> : null}
          {mode === "register" ? (
            <>
              <Label htmlFor="displayName">Nama tampilan</Label>
              <Input id="displayName" {...register("displayName")} required autoComplete="name" />
              <Label htmlFor="username">Nama pengguna</Label>
              <Input
                id="username"
                {...register("username")}
                required
                autoComplete="username"
                placeholder="hurufkecil_123"
              />
            </>
          ) : null}
          <Label htmlFor="email">Email</Label>
          <Input id="email" type="email" {...register("email")} required autoComplete="email" />
          {errors.email ? <FieldError>{errors.email.message}</FieldError> : null}
          {mode !== "forgot" ? (
            <>
              <Label htmlFor="password">Kata sandi</Label>
              <Input
                id="password"
                type="password"
                {...register("password")}
                required
                autoComplete={mode === "login" ? "current-password" : "new-password"}
              />
              {errors.password ? <FieldError>{errors.password.message}</FieldError> : null}
            </>
          ) : null}
          {state.error || initialError ? (
            <FieldError role="alert">{state.error ?? initialError}</FieldError>
          ) : null}
          {state.message ? <Success role="status">{state.message}</Success> : null}
          <Submit loading={pending} type="submit">
            <Icon size={18} aria-hidden />
            {title}
          </Submit>
        </form>
        {mode !== "forgot" ? <OAuthButtons next={next} /> : null}
        <Muted>
          {mode === "login" ? (
            <>
              Belum punya akun? <Link href="/register">Daftar</Link> -{" "}
              <Link href="/forgot-password">Lupa kata sandi</Link>
            </>
          ) : null}
          {mode === "register" ? (
            <>
              Sudah punya akun? <Link href="/login">Masuk</Link>
            </>
          ) : null}
          {mode === "forgot" ? (
            <>
              Ingat kata sandi? <Link href="/login">Masuk</Link>
            </>
          ) : null}
        </Muted>
      </Card>
    </Wrap>
  );
}
const Wrap = styled.div`
  max-width: 440px;
  margin: ${(p) => p.theme.spacing.lg} auto;
  @media (max-width: 700px) {
    margin: ${(p) => p.theme.spacing.sm} auto;
  }
`;
const Submit = styled(SpinnerButton)`
  width: 100%;
  margin-top: ${(p) => p.theme.spacing.lg};
`;
const Success = styled.p`
  color: ${(p) => p.theme.colors.success};
`;
