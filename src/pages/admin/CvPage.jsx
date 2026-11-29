import { AdminPageHeader, CvSettingsForm } from "@/features/admin";

export default function CvPage() {
  return (
    <>
      <AdminPageHeader title="Pengaturan CV" description="Ringkasan, lokasi, bahasa, dan nomor telepon untuk CV. Nomor telepon hanya dipakai di CV lengkap." />
      <CvSettingsForm />
    </>
  );
}
