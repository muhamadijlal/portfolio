import { useId } from "react";
import { AdminButton } from "./AdminButton";
import { Dialog } from "./Dialog";

/** Dialog konfirmasi (alertdialog). Fokus awal ada di tombol batal, bukan tombol aksi (UX-1 7.1). */
export function ConfirmDialog({ open, title, children, confirmLabel, cancelLabel = "Batal", busy = false, onConfirm, onCancel }) {
  const titleId = useId();
  const bodyId = useId();
  return (
    <Dialog open={open} onClose={onCancel} role="alertdialog" labelledBy={titleId} describedBy={bodyId}>
      <div className="flex flex-col gap-3 p-6">
        <h2 id={titleId} className="text-xl font-medium tracking-[-0.03em]">{title}</h2>
        <div id={bodyId} className="text-[15px] leading-7 text-soft">{children}</div>
        <div className="mt-3 flex flex-wrap justify-end gap-2">
          <AdminButton variant="light" data-autofocus onClick={onCancel}>{cancelLabel}</AdminButton>
          <AdminButton variant="outline" aria-busy={busy || undefined} disabled={busy} onClick={onConfirm}>{confirmLabel}</AdminButton>
        </div>
      </div>
    </Dialog>
  );
}
