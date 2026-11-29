import { useId } from "react";
import { AlertIcon } from "@/components/common/Icons";
import { cn } from "@/lib/utils";
import { EDUCATION, MONTHS } from "../lib/period.js";

const CONTROL =
  "min-h-11 sm:min-h-9 sm:px-3 sm:py-2 rounded-xl border bg-bg px-4 py-3 text-base text-ink focus-visible:border-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink sm:text-sm";

function Group({ legend, prefix, idName, yearOnly, values, setValue, error, disabled }) {
  const errorId = useId();
  const monthKey = `${prefix}Month`;
  const yearKey = `${prefix}Year`;
  const border = error ? "border-2 border-ink" : "border-line-strong";
  return (
    <fieldset className="flex flex-col gap-2" disabled={disabled}>
      <legend className="text-[13px] text-soft">{legend} <span className="text-muted">{prefix === "start" ? "(wajib)" : "(kosong = Present)"}</span></legend>
      <div className="grid grid-cols-[1fr_6.5rem] gap-3 sm:grid-cols-[12rem_7rem]">
        {!yearOnly && (
          <select
            id={`field-${idName}`}
            aria-label={`${legend}: bulan`}
            aria-invalid={error ? "true" : undefined}
            aria-describedby={error ? errorId : undefined}
            value={values[monthKey]}
            onChange={(e) => setValue(monthKey, e.target.value)}
            className={cn(CONTROL, border, "disabled:text-dim")}
          >
            <option value="">Bulan</option>
            {MONTHS.map((m, i) => <option key={m} value={String(i + 1).padStart(2, "0")}>{m}</option>)}
          </select>
        )}
        <input
          id={yearOnly ? `field-${idName}` : undefined}
          aria-label={`${legend}: tahun`}
          aria-invalid={error ? "true" : undefined}
          aria-describedby={error ? errorId : undefined}
          inputMode="numeric"
          maxLength={4}
          autoComplete="off"
          placeholder="Tahun"
          value={values[yearKey]}
          onChange={(e) => setValue(yearKey, e.target.value.replace(/\D/g, ""))}
          className={cn(CONTROL, border, "disabled:text-dim", yearOnly && "col-span-2 sm:col-span-1")}
        />
      </div>
      {error && (
        <p id={errorId} className="flex items-start gap-1.5 text-[13px] text-ink">
          <span className="mt-0.5 shrink-0"><AlertIcon size={14} /></span>
          <span>Error: {error}</span>
        </p>
      )}
    </fieldset>
  );
}

/**
 * Periode (UX-2 8.3): bulan (select bernama) + tahun (input angka), bukan type=month. Pendidikan = tahun saja
 * (bulan otomatis Januari mulai / Desember selesai saat dikirim). "Masih berlangsung" mengosongkan selesai (Present).
 */
export function PeriodField({ kind, values, setValue, errors }) {
  const yearOnly = kind === EDUCATION;
  return (
    <div className="flex flex-col gap-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <Group legend="Mulai" prefix="start" idName="startDate" yearOnly={yearOnly} values={values} setValue={setValue} error={errors.startDate} />
        <Group legend="Selesai" prefix="end" idName="endDate" yearOnly={yearOnly} values={values} setValue={setValue} error={errors.endDate} disabled={values.ongoing} />
      </div>
      <label className="flex min-h-11 sm:min-h-9 items-center gap-3 text-[14px] text-soft">
        <input type="checkbox" checked={values.ongoing} onChange={(e) => {
            setValue("ongoing", e.target.checked);
            if (e.target.checked) {
              setValue("endMonth", "");
              setValue("endYear", "");
            }
          }} className="size-5 accent-[var(--color-ink)]" />
        Masih berlangsung (tampil &quot;Present&quot;)
      </label>
      {yearOnly && <p className="text-[13px] text-muted">Pendidikan tampil sebagai tahun saja, mis. 2018 — 2022.</p>}
    </div>
  );
}
