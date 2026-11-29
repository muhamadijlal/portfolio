import { useEffect, useId, useRef } from "react";
import { AdminButton } from "./AdminButton";
import { AlertIcon, ChevronDownIcon, ChevronUpIcon, PlusIcon, TrashIcon } from "@/components/common/Icons";
import { notifier } from "../services/notifier.js";
import { cn } from "@/lib/utils";

const ICON_BUTTON =
  "grid size-11 sm:size-9 shrink-0 place-items-center rounded-full border border-line-strong text-ink hover:border-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink aria-disabled:cursor-not-allowed aria-disabled:border-line aria-disabled:text-dim aria-disabled:hover:border-line";

/**
 * Daftar teks berurutan (UX-2 8.5): tambah, hapus, Naik/Turun per item. Fokus tetap pada tombol yang sama di
 * posisi baru dan perubahan diumumkan lewat live region. Tombol di tepi `aria-disabled` (tidak hilang).
 * `errors` = { [index]: pesan }; `listError` = pesan untuk seluruh daftar. Id input: `field-<name>.<index>`.
 */
export function OrderedTextList({ name, label, itemLabel, hint, items, onChange, errors = {}, listError, min = 0, max, required = false, addLabel = "Tambah" }) {
  const hintId = useId();
  const focusAfter = useRef(null);
  const atMax = max !== undefined && items.length >= max;

  useEffect(() => {
    const target = focusAfter.current;
    if (!target) return;
    focusAfter.current = null;
    document.getElementById(target)?.focus();
  });

  const setItem = (i, value) => onChange(items.map((v, idx) => (idx === i ? value : v)));

  function move(i, delta) {
    const j = i + delta;
    if (j < 0 || j >= items.length) return;
    const next = [...items];
    [next[i], next[j]] = [next[j], next[i]];
    focusAfter.current = `${name}-${delta < 0 ? "up" : "down"}-${j}`;
    notifier.announce(`${itemLabel} ${i + 1} pindah ke posisi ${j + 1} dari ${items.length}`);
    onChange(next);
  }

  function remove(i) {
    if (items.length <= min) return;
    const next = items.filter((_, idx) => idx !== i);
    focusAfter.current = next.length ? `field-${name}.${Math.min(i, next.length - 1)}` : `${name}-add`;
    notifier.announce(`${itemLabel} ${i + 1} dihapus. ${next.length} item tersisa`);
    onChange(next);
  }

  function add() {
    if (atMax) return;
    focusAfter.current = `field-${name}.${items.length}`;
    notifier.announce(`${itemLabel} ${items.length + 1} ditambahkan`);
    onChange([...items, ""]);
  }

  return (
    <fieldset className="flex flex-col gap-2" aria-describedby={hint ? hintId : undefined}>
      <legend className="text-[13px] text-soft">
        {label} <span className="text-muted">{required ? "(wajib)" : "(opsional)"}</span>
      </legend>
      <ol className="flex flex-col gap-3">
        {items.map((value, i) => {
          const err = errors[i];
          const inputId = `field-${name}.${i}`;
          return (
            <li key={i} className="flex flex-col gap-1.5">
              <div className="flex items-center gap-2">
                <span className="w-6 shrink-0 text-right font-mono text-[12px] text-dim" aria-hidden="true">{i + 1}</span>
                <input
                  id={inputId}
                  value={value}
                  onChange={(e) => setItem(i, e.target.value)}
                  aria-label={`${itemLabel} ${i + 1}`}
                  aria-invalid={err ? "true" : undefined}
                  aria-describedby={err ? `${inputId}-err` : undefined}
                  className={cn(
                    "min-h-11 sm:min-h-9 sm:px-3 sm:py-2 min-w-0 flex-1 rounded-xl border bg-bg px-4 py-3 text-base text-ink sm:text-sm",
                    "focus-visible:border-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink",
                    err ? "border-2 border-ink" : "border-line-strong",
                  )}
                />
                <button type="button" id={`${name}-up-${i}`} aria-label={`Naik: ${itemLabel} ${i + 1} dari ${items.length}`} aria-disabled={i === 0 || undefined} onClick={() => move(i, -1)} className={ICON_BUTTON}>
                  <ChevronUpIcon />
                </button>
                <button type="button" id={`${name}-down-${i}`} aria-label={`Turun: ${itemLabel} ${i + 1} dari ${items.length}`} aria-disabled={i === items.length - 1 || undefined} onClick={() => move(i, 1)} className={ICON_BUTTON}>
                  <ChevronDownIcon />
                </button>
                <button type="button" aria-label={`Hapus: ${itemLabel} ${i + 1}`} aria-disabled={items.length <= min || undefined} onClick={() => remove(i)} className={ICON_BUTTON}>
                  <TrashIcon />
                </button>
              </div>
              {err && (
                <p id={`${inputId}-err`} className="flex items-start gap-1.5 pl-8 text-[13px] text-ink">
                  <span className="mt-0.5 shrink-0"><AlertIcon size={14} /></span>
                  <span>Error: {err}</span>
                </p>
              )}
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
      {hint && <p id={hintId} className="text-[13px] text-muted">{hint}</p>}
      <div className="flex items-center gap-3">
        <AdminButton id={`${name}-add`} variant="outline" aria-disabled={atMax || undefined} onClick={add}>
          <PlusIcon size={14} /> {addLabel}
        </AdminButton>
        {max !== undefined && <span className="font-mono text-[11px] text-dim">{items.length}/{max}{atMax ? " (batas)" : ""}</span>}
      </div>
    </fieldset>
  );
}
