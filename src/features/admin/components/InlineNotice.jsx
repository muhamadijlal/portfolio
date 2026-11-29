import { AlertIcon } from "@/components/common/Icons";
import { cn } from "@/lib/utils";

/**
 * Keterangan/peringatan di dekat field (bukan toast). `role="alert"` untuk kegagalan, `role="note"` untuk info.
 * Makna selalu lewat ikon dan teks, bukan warna.
 */
export function InlineNotice({ role = "note", tone = "info", className, children, ...rest }) {
  return (
    <div role={role} className={cn("flex items-start gap-2.5 rounded-xl border bg-card px-4 py-3 text-[14px] leading-6 text-soft", tone === "error" ? "border-ink" : "border-line", className)} {...rest}>
      <span className="mt-1 shrink-0 text-ink"><AlertIcon size={15} /></span>
      <div className="min-w-0">{children}</div>
    </div>
  );
}
