import { useId, useState } from "react";
import { Dialog } from "../Dialog";
import { AdminButton } from "../AdminButton";
import { isSafeHref } from "@/lib/markedText.js";

/** "contoh.com" -> "https://contoh.com"; alamat berskema lain dibiarkan agar ditolak validasi. */
export function normalizeHref(value) {
  const v = value.trim();
  if (v === "") return "";
  return /^[a-z][a-z0-9+.-]*:/i.test(v) || v.startsWith("//") ? v : `https://${v}`;
}

/**
 * Dialog kecil untuk tautan. Hanya https:// (kontrak server); `current` = href tautan di kursor (atau "").
 * Tanpa <form> (dialog dirender di dalam form artikel; form bersarang tidak valid). `onApply(href)` dan `onRemove()` ditangani pemanggil; dialog menutup lewat `onClose`.
 */
export function LinkDialog({ open, current, maxLength, onApply, onRemove, onClose }) {
  return (
    <Dialog open={open} onClose={onClose} labelledBy="link-dialog-title">
      <LinkForm key={String(open)} current={current} maxLength={maxLength} onApply={onApply} onRemove={onRemove} onClose={onClose} />
    </Dialog>
  );
}

function LinkForm({ current, maxLength, onApply, onRemove, onClose }) {
  const titleId = useId();
  const errorId = useId();
  const [value, setValue] = useState(current);
  const [error, setError] = useState(null);

  function submit() {
    const href = normalizeHref(value);
    if (!href) return setError("Alamat tautan wajib diisi");
    if (!isSafeHref(href)) return setError("Gunakan alamat https:// yang valid, tanpa spasi atau username/password");
    if (href.length > maxLength) return setError(`Maksimal ${maxLength} karakter`);
    onApply(href);
  }

  return (
    <div className="flex flex-col gap-4 p-5">
      <h2 id="link-dialog-title" className="text-lg font-medium">{current ? "Ubah tautan" : "Tambah tautan"}</h2>
      <span id={titleId} className="sr-only">Hanya alamat https yang diterima</span>
      <label className="flex flex-col gap-2 text-[13px] text-soft">
        <span>Alamat (https://)</span>
        <input
          type="text"
          inputMode="url"
          autoComplete="off"
          spellCheck={false}
          data-autofocus=""
          value={value}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              e.preventDefault();
              submit();
            }
          }}
          onChange={(e) => {
            setValue(e.target.value);
            setError(null);
          }}
          aria-invalid={error ? "true" : undefined}
          aria-describedby={error ? errorId : titleId}
          placeholder="https://contoh.com"
          className="bg-bg border-line-strong min-h-11 rounded-xl border px-4 py-2 text-base text-ink sm:min-h-9 sm:text-sm"
        />
      </label>
      {error && <p id={errorId} role="alert" className="text-[13px] text-ink">Error: {error}</p>}
      <div className="flex flex-wrap justify-end gap-2">
        {current && <AdminButton variant="outline" onClick={onRemove}>Hapus tautan</AdminButton>}
        <AdminButton variant="outline" onClick={onClose}>Batal</AdminButton>
        <AdminButton onClick={submit}>Terapkan</AdminButton>
      </div>
    </div>
  );
}
