import { useEffect, useRef } from "react";
import { AdminButton } from "./AdminButton";
import { AlertIcon, ChevronDownIcon, ChevronUpIcon, PlusIcon, TrashIcon } from "@/components/common/Icons";
import { cn } from "@/lib/utils";
import { notifier } from "../services/notifier.js";
import { findSensitive } from "../lib/sensitiveText.js";

const ICON_BUTTON =
  "grid size-11 sm:size-9 shrink-0 place-items-center rounded-full border border-line-strong text-ink hover:border-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink aria-disabled:cursor-not-allowed aria-disabled:border-line aria-disabled:text-dim aria-disabled:hover:border-line";
const INPUT =
  "min-h-11 sm:min-h-9 sm:px-3 sm:py-2 w-full rounded-xl border bg-bg px-4 py-3 text-base text-ink placeholder:text-dim sm:text-sm focus-visible:border-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink";

const internalHref = (href) => findSensitive(href).some((k) => k.startsWith("alamat"));

/**
 * Daftar tautan {label, href} berurutan (UX-2 6.1 `LinkListEditor`): tambah, hapus, Naik/Turun.
 * `errors` = { [index]: { label?, href? } }; `listError` = pesan seluruh daftar.
 * Id input: `field-<name>.<i>.label` dan `field-<name>.<i>.href`.
 */
export function LinkListField({ name, label, hint, items, onChange, errors = {}, listError, max }) {
  const focusAfter = useRef(null);
  const atMax = max !== undefined && items.length >= max;

  useEffect(() => {
    const target = focusAfter.current;
    if (!target) return;
    focusAfter.current = null;
    document.getElementById(target)?.focus();
  });

  const setItem = (i, key, value) => onChange(items.map((it, idx) => (idx === i ? { ...it, [key]: value } : it)));

  function move(i, delta) {
    const j = i + delta;
    if (j < 0 || j >= items.length) return;
    const next = [...items];
    [next[i], next[j]] = [next[j], next[i]];
    focusAfter.current = `${name}-${delta < 0 ? "up" : "down"}-${j}`;
    notifier.announce(`Tautan ${i + 1} pindah ke posisi ${j + 1} dari ${items.length}`);
    onChange(next);
  }

  function remove(i) {
    const next = items.filter((_, idx) => idx !== i);
    focusAfter.current = next.length ? `field-${name}.${Math.min(i, next.length - 1)}.label` : `${name}-add`;
    notifier.announce(`Tautan ${i + 1} dihapus. ${next.length} tautan tersisa`);
    onChange(next);
  }

  function add() {
    if (atMax) return;
    focusAfter.current = `field-${name}.${items.length}.label`;
    notifier.announce(`Tautan ${items.length + 1} ditambahkan`);
    onChange([...items, { label: "", href: "" }]);
  }

  return (
    <fieldset className="flex flex-col gap-3">
      <legend className="text-[13px] text-soft">
        {label} <span className="text-muted">(opsional)</span>
      </legend>
      <ol className="flex flex-col gap-4">
        {items.map((it, i) => {
          const err = errors[i] ?? {};
          const labelId = `field-${name}.${i}.label`;
          const hrefId = `field-${name}.${i}.href`;
          return (
            <li key={i} className="border-line flex flex-col gap-2 rounded-xl border p-3">
              <div className="flex items-start gap-2">
                <span className="mt-3 w-6 shrink-0 text-right font-mono text-[12px] text-dim" aria-hidden="true">{i + 1}</span>
                <div className="flex min-w-0 flex-1 flex-col gap-2">
                  <input
                    id={labelId}
                    value={it.label}
                    aria-label={`Label tautan ${i + 1}`}
                    placeholder="Label, mis. Live site"
                    aria-invalid={err.label ? "true" : undefined}
                    aria-describedby={err.label ? `${labelId}-err` : undefined}
                    onChange={(e) => setItem(i, "label", e.target.value)}
                    className={cn(INPUT, err.label ? "border-2 border-ink" : "border-line-strong")}
                  />
                  <input
                    id={hrefId}
                    type="url"
                    inputMode="url"
                    value={it.href}
                    aria-label={`URL tautan ${i + 1}`}
                    placeholder="https://..."
                    aria-invalid={err.href ? "true" : undefined}
                    aria-describedby={err.href ? `${hrefId}-err` : undefined}
                    onChange={(e) => setItem(i, "href", e.target.value)}
                    className={cn(INPUT, err.href ? "border-2 border-ink" : "border-line-strong")}
                  />
                  {internalHref(it.href) && <p className="text-[13px] text-muted">URL ini tampak internal (alamat IP atau localhost). Tautan tampil publik; periksa dulu.</p>}
                  {[["label", labelId], ["href", hrefId]].map(([k, id]) =>
                    err[k] ? (
                      <p key={k} id={`${id}-err`} className="flex items-start gap-1.5 text-[13px] text-ink">
                        <span className="mt-0.5 shrink-0"><AlertIcon size={14} /></span>
                        <span>Error: {err[k]}</span>
                      </p>
                    ) : null,
                  )}
                </div>
                <div className="flex shrink-0 flex-col gap-2 sm:flex-row">
                  <button type="button" id={`${name}-up-${i}`} aria-label={`Naik: tautan ${i + 1} dari ${items.length}`} aria-disabled={i === 0 || undefined} onClick={() => move(i, -1)} className={ICON_BUTTON}>
                    <ChevronUpIcon />
                  </button>
                  <button type="button" id={`${name}-down-${i}`} aria-label={`Turun: tautan ${i + 1} dari ${items.length}`} aria-disabled={i === items.length - 1 || undefined} onClick={() => move(i, 1)} className={ICON_BUTTON}>
                    <ChevronDownIcon />
                  </button>
                  <button type="button" aria-label={`Hapus: tautan ${i + 1}`} onClick={() => remove(i)} className={ICON_BUTTON}>
                    <TrashIcon />
                  </button>
                </div>
              </div>
            </li>
          );
        })}
      </ol>
      {listError && (
        <p id={`field-${name}`} tabIndex={-1} className="flex items-start gap-1.5 text-[13px] text-ink focus:outline-none">
          <span className="mt-0.5 shrink-0"><AlertIcon size={14} /></span>
          <span>Error: {listError}</span>
        </p>
      )}
      {hint && <p className="text-[13px] text-muted">{hint}</p>}
      <div className="flex items-center gap-3">
        <AdminButton id={`${name}-add`} variant="outline" aria-disabled={atMax || undefined} onClick={add}>
          <PlusIcon size={14} /> Tambah tautan
        </AdminButton>
        {max !== undefined && <span className="font-mono text-[11px] text-dim">{items.length}/{max}{atMax ? " (batas)" : ""}</span>}
      </div>
    </fieldset>
  );
}
