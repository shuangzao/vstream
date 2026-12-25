import { Card, Muted, PageTitle } from "@/shared/components/ui";
export const metadata = { title: "Syarat Layanan" };
export default function Page() {
  return (
    <div style={{ maxWidth: 760, margin: "0 auto" }}>
      <PageTitle>Syarat Layanan</PageTitle>
      <Muted>Terakhir diperbarui: 25 Desember 2026</Muted>
      <Card>
        <h2>Penggunaan layanan</h2>
        <p>
          Dengan memakai VStream kamu setuju mengunggah hanya konten yang kamu miliki haknya,
          tidak melanggar hukum, dan tidak mengandung ujaran kebencian, penipuan, atau konten
          yang membahayakan orang lain.
        </p>
        <h2>Konten pengguna</h2>
        <p>
          Kamu tetap pemilik kontenmu dan memberi VStream izin menampilkannya di platform.
          Konten yang dilaporkan dapat ditinjau dan dihapus moderator bila melanggar syarat ini.
        </p>
        <h2>Akun</h2>
        <p>
          Jaga keamanan akunmu. Aktivitas dari akunmu adalah tanggung jawabmu. Akun yang
          menyalahgunakan layanan dapat dibatasi atau dihapus.
        </p>
        <h2>Perubahan</h2>
        <p>Syarat ini dapat diperbarui; versi terbaru selalu tampil di halaman ini.</p>
      </Card>
    </div>
  );
}
