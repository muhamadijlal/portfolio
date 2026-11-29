import { useEffect, useId, useState } from "react";
import { AdminButton } from "./AdminButton";
import { Dialog } from "./Dialog";

/**
 * Konfirmasi hapus (UX-1 7.1): alertdialog, fokus awal di Batal, tombol destruktif berlabel eksplisit,
 * menyebut "tidak bisa dibatalkan", dan bila item Aktif ada pilihan tengah "Nonaktifkan saja".
 * `onDelete` / `onDeactivate` mengembalikan pesan error (string) bila gagal atau null bila berhasil.
 */
export function DeleteDialog({ open, title, deleteLabel, consequences, isActive, onDelete, onDeactivate, onClose }) {
  const titleId = useId();
  const bodyId = useId();
  const [busy, setBusy] = useState(null); // "delete" | "deactivate" | null
  const [error, setError] = useState(null);

  useEffect(() => {
    if (open) setError(null);
  }, [open]);

  async function run(kind, fn) {
    setBusy(kind);
    setError(null);
    const message = await fn();
    setBusy(null);
    if (message) setError(message);
    else if (kind === "deactivate") onClose();
  }

  return (
    <Dialog open={open} onClose={() => !busy && onClose()} role="alertdialog" labelledBy={titleId} describedBy={bodyId}>
      <div className="flex flex-col gap-3 p-6">
        <h2 id={titleId} className="text-xl font-medium tracking-[-0.03em]">{title}</h2>
        <div id={bodyId} className="flex flex-col gap-2 text-[15px] leading-7 text-soft">
          {consequences}
          <p>Tindakan ini permanen dan tidak bisa dibatalkan.</p>
          {isActive && onDeactivate && <p>Bila ragu, pilih Nonaktifkan saja: jadi draf dan bisa diaktifkan lagi.</p>}
          {error && <p className="text-ink">Error: {error}</p>}
        </div>
        <div className="mt-3 flex flex-wrap justify-end gap-2">
          <AdminButton variant="light" data-autofocus disabled={busy !== null} onClick={onClose}>Batal</AdminButton>
          {isActive && onDeactivate && (
            <AdminButton variant="outline" aria-busy={busy === "deactivate" || undefined} disabled={busy !== null} onClick={() => run("deactivate", onDeactivate)}>
              Nonaktifkan saja
            </AdminButton>
          )}
          <AdminButton variant="outline" aria-busy={busy === "delete" || undefined} disabled={busy !== null} onClick={() => run("delete", onDelete)}>
            {busy === "delete" ? "Menghapus..." : deleteLabel}
          </AdminButton>
        </div>
      </div>
    </Dialog>
  );
}
