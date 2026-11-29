import { AdminButton } from "./AdminButton";
import { ADMIN_ROUTES } from "../constants.js";
import { AdminPageHeader } from "./AdminPageHeader";

/** Placeholder halaman entitas yang dikerjakan task FE berikutnya. */
export function ComingSoon({ title }) {
  return (
    <>
      <AdminPageHeader title={title} description="Halaman ini segera tersedia." />
      <AdminButton to={ADMIN_ROUTES.ROOT} variant="outline">Kembali ke Dashboard</AdminButton>
    </>
  );
}

/** Rute tak dikenal di bawah /admin (UX-1 3): tampil di dalam layout admin. */
export function AdminNotFound() {
  return (
    <>
      <AdminPageHeader title="Halaman tidak ditemukan" description="Alamat ini tidak ada di admin." />
      <AdminButton to={ADMIN_ROUTES.ROOT} variant="outline">Kembali ke Dashboard</AdminButton>
    </>
  );
}
