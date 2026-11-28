import { cn } from "@/lib/utils";

/** Label kecil huruf kapital di atas judul section. */
export function SectionLabel({ children, className }) {
  return <span className={cn("block text-[11px] font-medium tracking-[0.14em] text-muted uppercase", className)}>{children}</span>;
}
