import { cn } from "@/lib/utils";

/** Penanda status/penempatan berbentuk teks (makna tidak bergantung pada warna). `strong` = kontras tinggi. */
export function Badge({ children, strong = false }) {
  return (
    <span className={cn("inline-flex items-center rounded-full border px-2.5 py-0.5 text-[11px] whitespace-nowrap", strong ? "border-accent/50 bg-accent/10 text-accent" : "border-line-strong text-soft")}>
      {children}
    </span>
  );
}
