import { EmptyState, LinkButton } from "@/shared/components/ui";
export default function NotFound() {
  return (
    <EmptyState title="Halaman tidak ditemukan" description="Alamat yang kamu buka tidak tersedia.">
      <LinkButton href="/">Kembali ke beranda</LinkButton>
    </EmptyState>
  );
}
