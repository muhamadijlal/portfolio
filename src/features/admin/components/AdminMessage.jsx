import { Button } from "@/components/common/Button";
import { ADMIN_ROUTES } from "../constants.js";
import { AdminPageHeader } from "./AdminPageHeader";

/** Placeholder halaman entitas yang dikerjakan task FE berikutnya. */
export function ComingSoon({ title }) {
  return (
    <>
      <AdminPageHeader title={title} description="Halaman ini segera tersedia." />
      <Button to={ADMIN_ROUTES.ROOT} variant="outline">Kembali ke Dashboard</Button>
    </>
  );
}

/** Rute tak dikenal di bawah /admin (UX-1 3): tampil di dalam layout admin. */
export function AdminNotFound() {
  return (
    <>
      <AdminPageHeader title="Halaman tidak ditemukan" description="Alamat ini tidak ada di admin." />
      <Button to={ADMIN_ROUTES.ROOT} variant="outline">Kembali ke Dashboard</Button>
    </>
  );
}
