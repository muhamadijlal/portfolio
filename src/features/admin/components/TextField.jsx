import { useId } from "react";
import { AlertIcon } from "@/components/common/Icons";
import { cn } from "@/lib/utils";

/**
 * Field teks: label di atas, petunjuk, error ("Error: ..." + ikon + border tebal, bukan hanya warna).
 * `name` menjadi id elemen (`field-<name>`) agar ringkasan error bisa memfokuskannya.
 */
export function TextField({ name, label, hint, error, required = false, readOnly = false, type = "text", className, ...rest }) {
  const hintId = useId();
  const errorId = useId();
  const describedBy = [hint && hintId, error && errorId].filter(Boolean).join(" ") || undefined;

  return (
    <div className={cn("flex flex-col gap-2", className)}>
      <label htmlFor={`field-${name}`} className="text-[13px] text-soft">
        {label} <span className="text-muted">{required ? "(wajib)" : "(opsional)"}</span>
      </label>
      <input
        id={`field-${name}`}
        name={name}
        type={type}
        required={required}
        readOnly={readOnly}
        aria-required={required || undefined}
        aria-invalid={error ? "true" : undefined}
        aria-describedby={describedBy}
        className={cn(
          "min-h-11 sm:min-h-9 sm:px-3 sm:py-2 rounded-xl border bg-bg px-4 py-3 text-base text-ink placeholder:text-dim sm:text-sm",
          "focus-visible:border-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink",
          error ? "border-2 border-ink" : "border-line-strong",
          readOnly && "border-dashed bg-card text-muted",
        )}
        {...rest}
      />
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
