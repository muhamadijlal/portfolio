import { AlertIcon } from "@/components/common/Icons";
import { cn } from "@/lib/utils";

/**
 * Radiogroup pil berlabel teks (radio bawaan, panah memindah pilihan). Id `field-<name>` ada di radio pertama
 * agar ringkasan error bisa memfokuskannya.
 * @param {{ name: string, label: string, options: {value: string, label: string}[], value: string, onChange: (v: string) => void, required?: boolean, error?: string, hint?: string }} props
 */
export function RadioOptions({ name, label, options, value, onChange, required = false, error, hint }) {
  return (
    <fieldset className="flex flex-col gap-2" aria-describedby={[hint && `${name}-hint`, error && `${name}-err`].filter(Boolean).join(" ") || undefined}>
      <legend className="text-[13px] text-soft">
        {label} <span className="text-muted">{required ? "(wajib)" : "(opsional)"}</span>
      </legend>
      <div className="flex flex-wrap gap-2">
        {options.map((o, i) => {
          const checked = value === o.value;
          return (
            <label
              key={o.value}
              className={cn(
                "inline-flex min-h-11 sm:min-h-8 cursor-pointer items-center rounded-full border px-4 sm:px-3 text-[14px] sm:text-[13px] has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-ink",
                checked ? "border-ink bg-ink text-bg" : "border-line-strong text-soft hover:border-ink hover:text-ink",
                error && !checked && "border-2 border-ink",
              )}
            >
              <input
                id={i === 0 ? `field-${name}` : undefined}
                type="radio"
                name={name}
                value={o.value}
                checked={checked}
                onChange={() => onChange(o.value)}
                className="sr-only"
              />
              {o.label}
            </label>
          );
        })}
      </div>
      {hint && <p id={`${name}-hint`} className="text-[13px] text-muted">{hint}</p>}
      {error && (
        <p id={`${name}-err`} className="flex items-start gap-1.5 text-[13px] text-ink">
          <span className="mt-0.5 shrink-0"><AlertIcon size={14} /></span>
          <span>Error: {error}</span>
        </p>
      )}
    </fieldset>
  );
}
