import { useId, useState } from "react";
import { AlertIcon } from "@/components/common/Icons";
import { cn } from "@/lib/utils";

/**
 * Textarea berlabel (pola sama dengan TextField). Hitung karakter muncul saat fokus atau >= 80% batas.
 * `max` hanya menampilkan hitungan dan pesan; tidak memotong isi (server tetap sumber kebenaran).
 * `ref` diteruskan ke <textarea>; `children` dirender di antara label dan textarea (mis. tombol Tebal).
 */
export function TextAreaField({ name, label, hint, error, required = false, rows = 4, max, value, className, ref, children, ...rest }) {
  const hintId = useId();
  const errorId = useId();
  const countId = useId();
  const [focused, setFocused] = useState(false);
  const length = value.trim().length;
  const showCount = Boolean(max) && (focused || length >= max * 0.8);
  const describedBy = [hint && hintId, showCount && countId, error && errorId].filter(Boolean).join(" ") || undefined;

  return (
    <div className={cn("flex flex-col gap-2", className)}>
      <label htmlFor={`field-${name}`} className="text-[13px] text-soft">
        {label} <span className="text-muted">{required ? "(wajib)" : "(opsional)"}</span>
      </label>
      {children}
      <textarea
        ref={ref}
        id={`field-${name}`}
        name={name}
        rows={rows}
        value={value}
        required={required}
        aria-required={required || undefined}
        aria-invalid={error ? "true" : undefined}
        aria-describedby={describedBy}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        className={cn(
          "min-h-11 sm:min-h-9 sm:px-3 sm:py-2 resize-y rounded-xl border bg-bg px-4 py-3 text-base leading-7 text-ink placeholder:text-dim sm:text-sm",
          "focus-visible:border-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink",
          error ? "border-2 border-ink" : "border-line-strong",
        )}
        {...rest}
      />
      <div className="flex items-start justify-between gap-4">
        <div className="flex flex-col gap-2">
          {hint && <p id={hintId} className="text-[13px] text-muted">{hint}</p>}
          {error && (
            <p id={errorId} className="flex items-start gap-1.5 text-[13px] text-ink">
              <span className="mt-0.5 shrink-0"><AlertIcon size={14} /></span>
              <span>Error: {error}</span>
            </p>
          )}
        </div>
        {showCount && <p id={countId} className="shrink-0 font-mono text-[11px] text-dim">{length}/{max}</p>}
      </div>
    </div>
  );
}
