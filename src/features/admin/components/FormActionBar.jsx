import { Button } from "@/components/common/Button";

/** Bilah aksi lengket di dasar form (UX-2 3.1): status, Batal (kembali ke daftar), Simpan (submit form). */
export function FormActionBar({ dirty, isNew, busy, cancelTo, saveLabel }) {
  const status = dirty ? "Perubahan belum disimpan" : isNew ? "" : "Tidak ada perubahan";
  return (
    <div className="bg-bg/90 border-line sticky bottom-0 z-20 -mx-4 flex items-center justify-between gap-3 border-t px-4 py-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] backdrop-blur lg:-mx-8 lg:px-8">
      <span className="text-[13px] text-muted" role="status">{status}</span>
      <div className="flex items-center gap-2">
        <Button to={cancelTo} variant="ghost" className="min-h-11">Batal</Button>
        <Button type="submit" className="min-h-11" aria-busy={busy || undefined} disabled={busy} aria-disabled={(!isNew && !dirty && !busy) || undefined}>
          {busy ? "Menyimpan..." : saveLabel}
        </Button>
      </div>
    </div>
  );
}
