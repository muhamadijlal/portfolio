import { AdminPageHeader, MediaForm } from "@/features/admin";

export default function MediaPage() {
  return (
    <>
      <AdminPageHeader title="Media" description="Potret untuk tema gelap dan terang. Gambar hanya bisa diganti, tidak dihapus. Gambar proyek dan artikel diunggah di form masing-masing." />
      <MediaForm />
    </>
  );
}
