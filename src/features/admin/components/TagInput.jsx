import { useId, useState } from "react";
import { AlertIcon, CloseIcon } from "@/components/common/Icons";
import { cn } from "@/lib/utils";
import { notifier } from "../services/notifier.js";

/**
 * Input chip teks bebas (UX-2 6.1): Enter atau koma menambah, Backspace pada input kosong menghapus chip terakhir,
 * tiap chip punya tombol hapus. `errors` = { [index]: pesan } (dari server, mis. stack.2); `error` = pesan seluruh daftar.
 * Id: input `field-<name>`; tombol hapus chip `field-<name>.<index>` (agar ringkasan error bisa memfokuskan).
 */
export function TagInput({ name, label, itemLabel = "Tag", hint, items, onChange, max, maxItemLength, error, errors = {}, required = false }) {
  const hintId = useId();
  const errId = useId();
  const [draft, setDraft] = useState("");
  const atMax = max !== undefined && items.length >= max;
  const itemErrors = Object.entries(errors);

  function commit(raw) {
    const parts = raw.split(",").map((s) => s.trim()).filter(Boolean);
    if (parts.length === 0) return;
    const room = max === undefined ? parts.length : Math.max(0, max - items.length);
    const next = [...items, ...parts.slice(0, room)];
    onChange(next);
    notifier.announce(`${itemLabel} ${parts.slice(0, room).join(", ")} ditambahkan. ${next.length} item`);
    setDraft("");
  }

  function remove(i) {
    notifier.announce(`${itemLabel} ${items[i]} dihapus`);
    onChange(items.filter((_, idx) => idx !== i));
    document.getElementById(`field-${name}`)?.focus();
  }

  function onKeyDown(e) {
    if (e.key === "Enter" || e.key === ",") {
      e.preventDefault(); // Enter tidak boleh mengirim form
      commit(draft);
    } else if (e.key === "Backspace" && draft === "" && items.length > 0) {
      remove(items.length - 1);
    }
  }

  return (
    <div className="flex flex-col gap-2">
      <label htmlFor={`field-${name}`} className="text-[13px] text-soft">
        {label} <span className="text-muted">{required ? "(wajib)" : "(opsional)"}</span>
      </label>
      {items.length > 0 && (
        <ul className="flex flex-wrap gap-2" aria-label={label}>
          {items.map((t, i) => (
            <li key={`${t}-${i}`} className={cn("border-line-strong inline-flex min-h-9 items-center gap-1 rounded-full border pl-3 text-[13px] text-ink", errors[i] && "border-2 border-ink")}>
              <span>{t}</span>
              <button
                type="button"
                id={`field-${name}.${i}`}
                aria-label={`Hapus ${itemLabel} ${t}`}
                onClick={() => remove(i)}
                className="grid size-9 place-items-center rounded-full text-muted hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
              >
                <CloseIcon size={12} />
              </button>
            </li>
          ))}
        </ul>
      )}
      <input
        id={`field-${name}`}
        value={draft}
        disabled={atMax}
        maxLength={maxItemLength ? maxItemLength * 2 : undefined}
        placeholder={atMax ? "Batas tercapai" : "Ketik lalu Enter atau koma"}
        aria-describedby={[hint && hintId, (error || itemErrors.length > 0) && errId].filter(Boolean).join(" ") || undefined}
        aria-invalid={error || itemErrors.length > 0 ? "true" : undefined}
        onChange={(e) => setDraft(e.target.value)}
        onKeyDown={onKeyDown}
        onBlur={() => commit(draft)}
        className={cn(
          "min-h-11 sm:min-h-9 sm:px-3 sm:py-2 rounded-xl border bg-bg px-4 py-3 text-base text-ink placeholder:text-dim sm:text-sm",
          "focus-visible:border-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink disabled:border-dashed disabled:text-dim",
          error || itemErrors.length > 0 ? "border-2 border-ink" : "border-line-strong",
        )}
      />
      {hint && <p id={hintId} className="text-[13px] text-muted">{hint}</p>}
      {(error || itemErrors.length > 0) && (
        <div id={errId} className="flex flex-col gap-1">
          {error && (
            <p className="flex items-start gap-1.5 text-[13px] text-ink">
              <span className="mt-0.5 shrink-0"><AlertIcon size={14} /></span>
              <span>Error: {error}</span>
            </p>
          )}
          {itemErrors.map(([i, msg]) => (
            <p key={i} className="flex items-start gap-1.5 text-[13px] text-ink">
              <span className="mt-0.5 shrink-0"><AlertIcon size={14} /></span>
              <span>Error: {itemLabel} {items[i] ?? Number(i) + 1}: {msg}</span>
            </p>
          ))}
        </div>
      )}
      {max !== undefined && <span className="font-mono text-[11px] text-dim">{items.length}/{max}{atMax ? " (batas)" : ""}</span>}
    </div>
  );
}
