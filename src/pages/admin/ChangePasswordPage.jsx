import { AdminPageHeader, ChangePasswordForm } from "@/features/admin";

export default function ChangePasswordPage() {
  return (
    <>
      <AdminPageHeader title="Ganti password" description="Satu-satunya pengaturan akun. Tidak ada daftar pengguna." />
      <ChangePasswordForm />
    </>
  );
}
