"use client";
import { AlertTriangle } from "lucide-react";
import { Button, EmptyState } from "@/shared/components/ui";
export default function ErrorPage({ reset }: { error: Error; reset: () => void }) {
  return (
    <EmptyState title="Terjadi kesalahan" description="Halaman gagal dimuat. Coba lagi.">
      <AlertTriangle size={28} aria-hidden />
      <Button onClick={reset}>Coba lagi</Button>
    </EmptyState>
  );
}
