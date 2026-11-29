import { useId } from "react";
import { AlertIcon, CheckIcon } from "@/components/common/Icons";
import { cn } from "@/lib/utils";

const OPTIONS = [
  { value: "site", label: "Situs saja", hint: "Tampil di situs, tidak di CV." },
  { value: "both", label: "Situs + CV", hint: "Tampil di situs dan di CV (data CV diisi di bawah)." },
  { value: "cv", label: "CV saja", hint: "Hanya muncul di CV. Tidak ada kartu di situs." },
];

/**
 * Kontrol "Tempat tampil" (UX-2 5): tiga kartu radio (bukan dropdown) agar akibatnya terbaca.
 * `locked`: baris dibuat lewat "Tambah baris khusus CV"; kartu lain tidak bisa dipilih.
 * Radio bawaan (panah memindah pilihan). Id `field-placement` ada di radio pertama untuk fokus error.
 */
export function PlacementField({ name = "placement", value, onChange, locked = false, error }) {
  const legendId = useId();
  const errorId = useId();
  return (
    <fieldset aria-describedby={error ? errorId : undefined} className="flex flex-col gap-2">
      <legend id={legendId} className="text-[13px] text-soft">
        Tempat tampil <span className="text-muted">(wajib)</span>
      </legend>
      <div className="grid gap-2 sm:grid-cols-3">
        {OPTIONS.map((o, i) => {
          const checked = value === o.value;
          const disabled = locked && !checked;
          return (
            <label
              key={o.value}
              className={cn(
                "flex min-h-11 sm:min-h-9 cursor-pointer flex-col gap-1 rounded-xl border p-3 has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-ink",
                checked ? "border-ink bg-raised" : "border-line-strong",
                disabled && "cursor-not-allowed border-dashed text-dim",
              )}
            >
              <span className="flex items-center justify-between gap-2 text-[14px] font-medium">
                <span>{o.label}</span>
                {checked && <CheckIcon size={14} />}
              </span>
              <span className="text-[12px] leading-5 text-muted">{o.hint}</span>
              <input
                id={i === 0 ? `field-${name}` : undefined}
                type="radio"
                name={name}
                value={o.value}
                checked={checked}
                disabled={disabled}
                onChange={() => onChange(o.value)}
                aria-describedby={locked ? `${name}-locked` : undefined}
                className="sr-only"
              />
            </label>
          );
        })}
      </div>
      {locked && <p id={`${name}-locked`} className="text-[13px] text-muted">Dibuat sebagai baris khusus CV: tempat tampil terkunci pada CV saja.</p>}
      {error && (
        <p id={errorId} className="flex items-start gap-1.5 text-[13px] text-ink">
          <span className="mt-0.5 shrink-0"><AlertIcon size={14} /></span>
          <span>Error: {error}</span>
        </p>
      )}
    </fieldset>
  );
}
