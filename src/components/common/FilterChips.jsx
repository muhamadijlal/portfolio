import { cn } from "@/lib/utils";

/** Pilihan filter berbentuk pil; bisa digeser di layar kecil. */
export function FilterChips({ items, activeId, onSelect, label }) {
  return (
    <div role="radiogroup" aria-label={label} className="flex gap-2 overflow-x-auto pb-1">
      {items.map((item) => {
        const isActive = item.id === activeId;
        return (
          <button
            key={item.id}
            type="button"
            role="radio"
            aria-checked={isActive}
            onClick={() => onSelect(item.id)}
            className={cn(
              "shrink-0 rounded-full border px-4 py-2 text-[13px] whitespace-nowrap transition-colors",
              isActive ? "border-ink bg-ink text-bg" : "border-line-strong text-soft hover:border-ink hover:text-ink",
            )}
          >
            {item.label}
            {item.count !== undefined && <span className="ml-2 font-mono text-[11px] opacity-60">{item.count}</span>}
          </button>
        );
      })}
    </div>
  );
}
