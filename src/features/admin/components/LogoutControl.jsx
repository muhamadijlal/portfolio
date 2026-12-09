import { cn } from "@/lib/utils";
import { ConfirmDialog } from "./ConfirmDialog";
import { AdminButton } from "./AdminButton";
import { LogoutIcon } from "./NavIcons";
import { useLogout } from "../hooks/useLogout";

/**
 * Tombol Keluar + dialog konfirmasi bila ada perubahan belum disimpan.
 * `variant="row"`: baris menu sidebar (ikon; `collapsed` = hanya ikon). `variant="bar"`: tombol di navbar.
 */
export function LogoutControl({ variant = "row", collapsed = false, className }) {
  const { start, confirming, confirm, cancel, busy, error } = useLogout();
  const label = busy ? "Keluar..." : "Keluar";

  return (
    <>
      {variant === "bar" ? (
        <AdminButton variant="outline" className={className} aria-busy={busy || undefined} disabled={busy} onClick={start}>
          <LogoutIcon size={16} />
          <span className="sr-only sm:not-sr-only">{label}</span>
        </AdminButton>
      ) : (
        <button
          type="button"
          title={collapsed ? "Keluar" : undefined}
          aria-busy={busy || undefined}
          disabled={busy}
          onClick={start}
          className={cn(
            "flex min-h-11 w-full items-center gap-3 rounded-md px-3 text-[14px] whitespace-nowrap text-muted transition-colors lg:min-h-9",
            "hover:bg-danger/10 hover:text-danger disabled:cursor-progress disabled:text-dim focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink",
            collapsed && "justify-center px-0",
            className,
          )}
        >
          <span className="shrink-0"><LogoutIcon /></span>
          <span className={cn(collapsed && "sr-only")}>{label}</span>
        </button>
      )}
      {error && <p role="alert" className="text-danger px-3 pt-1 text-[13px]">Error: {error}</p>}

      <ConfirmDialog
        open={confirming}
        title="Buang perubahan dan keluar?"
        confirmLabel="Buang dan keluar"
        cancelLabel="Tetap di halaman"
        onCancel={cancel}
        onConfirm={confirm}
      >
        Ada perubahan yang belum disimpan. Bila keluar sekarang, perubahan itu hilang.
      </ConfirmDialog>
    </>
  );
}
