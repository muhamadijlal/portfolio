import { AdminButton } from "./AdminButton";
import { InlineNotice } from "./InlineNotice";

/** State memuat/gagal/tidak ditemukan untuk halaman koleksi dan form. Mengembalikan null bila siap. */
export function LoadState({ status, error, what, onRetry }) {
  if (status === "loading") return <p role="status" className="text-[15px] text-soft">Memuat {what}...</p>;
  if (status === "notfound") return <InlineNotice role="alert" tone="error">Data tidak ditemukan. Mungkin sudah dihapus.</InlineNotice>;
  if (status === "error") {
    return (
      <div className="flex max-w-xl flex-col items-start gap-4">
        <InlineNotice role="alert" tone="error">Gagal memuat {what}. {error}</InlineNotice>
        <AdminButton variant="outline" onClick={onRetry}>Coba lagi</AdminButton>
      </div>
    );
  }
  return null;
}
