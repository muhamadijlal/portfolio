import { AlertIcon, CheckCircleIcon, InfoIcon, XCircleIcon } from "@/components/common/Icons";
import { cn } from "@/lib/utils";

const TONES = {
  info: { Icon: InfoIcon, box: "border-info/40 bg-info/10", icon: "text-info" },
  success: { Icon: CheckCircleIcon, box: "border-success/40 bg-success/10", icon: "text-success" },
  warning: { Icon: AlertIcon, box: "border-warning/45 bg-warning/10", icon: "text-warning" },
  error: { Icon: XCircleIcon, box: "border-danger/45 bg-danger/10", icon: "text-danger" },
};

/**
 * Keterangan/peringatan di dekat field (bukan toast). `role="alert"` untuk kegagalan, `role="note"` untuk info.
 * `tone`: info | success | warning | error. Makna selalu lewat ikon dan teks, bukan warna saja.
 */
export function InlineNotice({ role = "note", tone = "info", className, children, ...rest }) {
  const t = TONES[tone] ?? TONES.info;
  return (
    <div role={role} className={cn("animate-fade-quick flex items-start gap-2.5 rounded-md border px-4 py-3 text-[14px] leading-6 text-soft", t.box, className)} {...rest}>
      <span className={cn("mt-[3px] shrink-0", t.icon)}><t.Icon size={16} /></span>
      <div className="min-w-0">{children}</div>
    </div>
  );
}
