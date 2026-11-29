import { useId, useLayoutEffect, useRef, useState } from "react";
import { Button } from "@/components/common/Button";
import { InlineNotice } from "./InlineNotice";
import { TextAreaField } from "./TextAreaField";
import { hasUnpairedMarkers, isSelectionBold, parseBold, toggleBold } from "../lib/boldText.js";

/**
 * Input teks dengan penanda `**tebal**` (UX-2 8.4): satu textarea (sumber kebenaran = string ber-`**`),
 * tombol Tebal (Ctrl/Cmd+B) dan pratinjau statis (tanpa word-reveal). Tanpa toolbar lain.
 */
export function BoldTextField({ name, label, value, onChange, error, max, rows = 6, required }) {
  const ref = useRef(null);
  const pending = useRef(null);
  const previewId = useId();
  const [pressed, setPressed] = useState(false);
  const unpaired = hasUnpairedMarkers(value);

  // Pulihkan seleksi setelah React menulis ulang nilai textarea.
  useLayoutEffect(() => {
    const sel = pending.current;
    if (!sel || !ref.current) return;
    pending.current = null;
    ref.current.focus();
    ref.current.setSelectionRange(sel.start, sel.end);
    setPressed(isSelectionBold(ref.current.value, sel.start, sel.end));
  }, [value]);

  function applyBold() {
    const el = ref.current;
    if (!el) return;
    const result = toggleBold(el.value, el.selectionStart, el.selectionEnd);
    pending.current = { start: result.start, end: result.end };
    onChange(result.value);
  }

  const syncPressed = () => {
    const el = ref.current;
    if (el) setPressed(isSelectionBold(el.value, el.selectionStart, el.selectionEnd));
  };

  const segments = parseBold(value);

  return (
    <div className="flex flex-col gap-3">
      <TextAreaField
        ref={ref}
        name={name}
        label={label}
        required={required}
        rows={rows}
        max={max}
        value={value}
        error={error}
        hint='Bungkus kata dengan dua bintang untuk menebalkan, mis. **sistem backend**.'
        onChange={(e) => onChange(e.target.value)}
        onSelect={syncPressed}
        onKeyDown={(e) => {
          if ((e.ctrlKey || e.metaKey) && !e.shiftKey && !e.altKey && e.key.toLowerCase() === "b") {
            e.preventDefault();
            applyBold();
          }
        }}
      >
        <div className="flex flex-wrap items-center gap-3">
          <Button size="sm" variant="outline" className="min-h-11 font-bold" aria-pressed={pressed} onClick={applyBold}>
            Tebal
          </Button>
          <span className="text-[13px] text-muted">Pilih kata lalu tekan Tebal (atau Ctrl/Cmd+B).</span>
        </div>
      </TextAreaField>

      {unpaired && <InlineNotice>Ada ** yang tidak berpasangan. Server akan menolak simpan sampai penanda berpasangan.</InlineNotice>}

      <div>
        <p className="mb-2 text-[13px] text-soft" id={previewId}>Pratinjau</p>
        <p aria-labelledby={previewId} aria-live="off" className="border-line bg-card min-h-14 rounded-xl border px-4 py-3 text-[15px] leading-7 whitespace-pre-line text-soft">
          {segments.length === 0 ? <span className="text-dim">Belum ada teks.</span> : segments.map((s, i) => (s.bold ? <strong key={i} className="font-semibold text-ink">{s.text}</strong> : <span key={i}>{s.text}</span>))}
        </p>
      </div>
    </div>
  );
}
