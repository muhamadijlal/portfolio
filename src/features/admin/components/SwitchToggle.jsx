import { cn } from "@/lib/utils";

/** Switch (`role="switch"`) dengan teks tetap di samping ("Aktif"/"Draf"), bukan hanya posisi. */
export function SwitchToggle({ checked, onChange, label, onText = "Aktif", offText = "Draf", disabled = false, id }) {
  return (
    <button
      type="button"
      id={id}
      role="switch"
      aria-checked={checked}
      aria-label={label}
      disabled={disabled}
      onClick={() => onChange(!checked)}
      className="inline-flex min-h-11 sm:min-h-9 items-center gap-2.5 rounded-full pr-1 text-[13px] text-soft focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink disabled:cursor-not-allowed disabled:text-dim"
    >
      <span className={cn("relative h-6 w-10 shrink-0 rounded-full border transition-colors duration-150", checked ? "border-accent bg-accent" : "border-line-strong bg-bg")}>
        <span className={cn("absolute top-0.5 size-4 rounded-full transition-[left] duration-150", checked ? "left-[1.125rem] bg-on-accent" : "left-0.5 bg-muted")} />
      </span>
      <span aria-hidden="true">{checked ? onText : offText}</span>
    </button>
  );
}
