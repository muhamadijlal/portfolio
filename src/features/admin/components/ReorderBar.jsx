import { Button } from "@/components/common/Button";
import { InlineNotice } from "./InlineNotice";

/** Bilah mode "Atur urutan": petunjuk, Batal, Simpan urutan (satu aksi batch), dan pesan gagal. */
export function ReorderBar({ reorder, busy, error, onSave, onReload }) {
  return (
    <div className="bg-card border-ink flex flex-col gap-3 rounded-2xl border p-4" role="region" aria-label="Mode atur urutan">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-[14px] text-soft">
          Mode urut: gunakan tombol Naik/Turun. Perubahan baru tersimpan setelah Simpan urutan.
          <span className="ml-2 text-muted">{reorder.dirty ? "Urutan berubah, belum disimpan." : "Belum ada perubahan."}</span>
        </p>
        <div className="flex items-center gap-2">
          <Button variant="ghost" className="min-h-11" disabled={busy} onClick={reorder.cancel}>Batal</Button>
          <Button className="min-h-11" aria-busy={busy || undefined} disabled={busy} aria-disabled={(!reorder.dirty && !busy) || undefined} onClick={onSave}>
            {busy ? "Menyimpan..." : "Simpan urutan"}
          </Button>
        </div>
      </div>
      {error && (
        <InlineNotice role="alert" tone="error">
          {error}
          {onReload && (
            <>
              {" "}
              <button type="button" className="underline underline-offset-2" onClick={onReload}>Muat ulang daftar</button>
            </>
          )}
        </InlineNotice>
      )}
    </div>
  );
}
