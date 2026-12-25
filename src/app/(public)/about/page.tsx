import { Card, LinkButton, Muted, PageTitle } from "@/shared/components/ui";
export const metadata = { title: "Tentang VStream" };
export default function Page() {
  return (
    <div style={{ maxWidth: 760, margin: "0 auto" }}>
      <PageTitle>Tentang VStream</PageTitle>
      <Muted>Platform berbagi dan streaming video.</Muted>
      <Card>
        <p>
          VStream adalah platform video dengan pemutar interaktif, komentar realtime, playlist,
          langganan channel, dan riwayat tontonan yang melanjutkan dari posisi terakhir.
        </p>
        <p>
          Dibangun dengan Next.js, React Aria Components, Emotion, Supabase, dan Cloudflare R2.
        </p>
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
          <LinkButton href="/">Ke Beranda</LinkButton>
          <LinkButton href="/privacy">Kebijakan Privasi</LinkButton>
          <LinkButton href="/terms">Syarat Layanan</LinkButton>
        </div>
      </Card>
    </div>
  );
}
