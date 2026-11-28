import { cn } from "@/lib/utils";

/** Teks berjalan tanpa henti; berhenti saat di-hover. */
export function Marquee({ items, className }) {
  const loop = [...items, ...items];
  return (
    <div className={cn("group overflow-hidden border-y border-line py-5", className)} aria-label={items.join(", ")}>
      <div className="flex w-max animate-marquee items-center gap-10 group-hover:[animation-play-state:paused]" aria-hidden="true">
        {loop.map((item, i) => (
          <span key={`${item}-${i}`} className="flex items-center gap-10 text-[clamp(22px,2.6vw,36px)] font-medium tracking-[-0.03em] whitespace-nowrap">
            {item}
            <span className="size-2.5 rounded-full bg-ink" />
          </span>
        ))}
      </div>
    </div>
  );
}
