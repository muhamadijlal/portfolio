import { useId } from "react";
import { AlertIcon, CheckIcon } from "@/components/common/Icons";
import { TechLogo } from "@/components/common/TechLogo";
import { TECH_LOGOS } from "@/constants/techLogos";
import { cn } from "@/lib/utils";

/**
 * Pemilih logo (UX-2 8.2): radiogroup berpetak, kunci dari `TECH_LOGOS` (di-import langsung; difilter ke kunci yang
 * diterima server bila `allowed` diberikan). Roving tabindex + panah memindah pilihan. Nama teks di tiap ubin;
 * ikon `aria-hidden` agar label tidak terbaca ganda. Logo baru ditambahkan lewat kode (`techLogos.js`).
 */
export function TechLogoPicker({ value, onChange, allowed, error }) {
  const hintId = useId();
  const errorId = useId();
  const keys = Object.keys(TECH_LOGOS).filter((k) => !allowed || allowed.includes(k));
  const tabStop = keys.includes(value) ? value : keys[0];

  function onKeyDown(e) {
    const i = keys.indexOf(value);
    let next = null;
    if (e.key === "ArrowRight" || e.key === "ArrowDown") next = keys[(i + 1 + keys.length) % keys.length];
    else if (e.key === "ArrowLeft" || e.key === "ArrowUp") next = keys[(i - 1 + keys.length) % keys.length];
    if (next === null) return;
    e.preventDefault();
    onChange(next);
    document.getElementById(`logo-tile-${next}`)?.focus();
  }

  return (
    <div className="flex flex-col gap-2">
      <p id="logo-label" className="text-[13px] text-soft">
        Logo <span className="text-muted">(wajib untuk baris yang tampil di situs)</span>
      </p>
      <div
        id="field-logo"
        role="radiogroup"
        aria-labelledby="logo-label"
        aria-describedby={[hintId, error && errorId].filter(Boolean).join(" ")}
        tabIndex={-1}
        onKeyDown={onKeyDown}
        className="grid grid-cols-[repeat(auto-fill,minmax(5.5rem,1fr))] gap-2 focus:outline-none"
      >
        {keys.map((key) => {
          const checked = value === key;
          return (
            <button
              key={key}
              id={`logo-tile-${key}`}
              type="button"
              role="radio"
              aria-checked={checked}
              tabIndex={key === tabStop ? 0 : -1}
              onClick={() => onChange(key)}
              className={cn(
                "group relative flex min-h-22 flex-col items-center justify-center gap-2 rounded-xl border p-2 text-[12px] text-soft focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink",
                checked ? "border-ink bg-raised text-ink" : "border-line-strong hover:border-ink",
              )}
            >
              <span aria-hidden="true">
                <TechLogo name={key} className={cn("size-7", "group-focus-visible:fill-(--brand)", checked && "fill-(--brand)")} />
              </span>
              <span className="max-w-full truncate">{TECH_LOGOS[key].title}</span>
              {checked && <span className="absolute top-1.5 right-1.5 text-ink"><CheckIcon size={12} /></span>}
            </button>
          );
        })}
      </div>
      <p id={hintId} className="text-[13px] text-muted">Logo baru ditambahkan lewat kode (techLogos.js).</p>
      {error && (
        <p id={errorId} className="flex items-start gap-1.5 text-[13px] text-ink">
          <span className="mt-0.5 shrink-0"><AlertIcon size={14} /></span>
          <span>Error: {error}</span>
        </p>
      )}
    </div>
  );
}
