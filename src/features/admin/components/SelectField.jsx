import { useId } from "react";
import { AlertIcon } from "@/components/common/Icons";
import { cn } from "@/lib/utils";

/**
 * <select> bawaan berlabel (pola sama dengan TextField; id `field-<name>` untuk fokus error).
 * `options` = [{ value, label }]; `placeholder` menambah opsi kosong pertama.
 */
export function SelectField({ name, label, hint, error, required = false, options, value, onChange, placeholder, className, ...rest }) {
  const hintId = useId();
  const errorId = useId();
  const describedBy = [hint && hintId, error && errorId].filter(Boolean).join(" ") || undefined;
  return (
    <div className={cn("flex flex-col gap-2", className)}>
      <label htmlFor={`field-${name}`} className="text-[13px] text-soft">
        {label} <span className="text-muted">{required ? "(wajib)" : "(opsional)"}</span>
      </label>
      <select
        id={`field-${name}`}
        name={name}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        required={required}
        aria-required={required || undefined}
        aria-invalid={error ? "true" : undefined}
        aria-describedby={describedBy}
        className={cn(
          "min-h-11 sm:min-h-9 sm:px-3 sm:py-2 rounded-xl border bg-bg px-4 py-3 text-base text-ink sm:text-sm",
          "focus-visible:border-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink",
          error ? "border-2 border-ink" : "border-line-strong",
        )}
        {...rest}
      >
        {placeholder !== undefined && <option value="">{placeholder}</option>}
        {options.map((o) => (
          <option key={o.value} value={o.value}>{o.label}</option>
        ))}
      </select>
      {hint && <p id={hintId} className="text-[13px] text-muted">{hint}</p>}
      {error && (
        <p id={errorId} className="flex items-start gap-1.5 text-[13px] text-ink">
          <span className="mt-0.5 shrink-0"><AlertIcon size={14} /></span>
          <span>Error: {error}</span>
        </p>
      )}
    </div>
  );
}
