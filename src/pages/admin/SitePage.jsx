import { AdminPageHeader, SiteSettingsForm } from "@/features/admin";

export default function SitePage() {
  return (
    <>
      <AdminPageHeader title="Pengaturan situs" description="Identitas, bio hero, About, dan tautan sosial yang tampil di situs publik. Tiap seksi disimpan sendiri." />
      <SiteSettingsForm />
    </>
  );
}
