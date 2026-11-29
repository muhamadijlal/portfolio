import { useState } from "react";
import { AlertIcon } from "@/components/common/Icons";
import { cn } from "@/lib/utils";
import { ImageUploadField } from "./ImageUploadField";
import { OrderedTextList } from "./OrderedTextList";
import { SelectField } from "./SelectField";
import { TextAreaField } from "./TextAreaField";
import { TextField } from "./TextField";
import { SensitiveNotice } from "./SensitiveNotice";
import { itemErrors } from "../lib/blogPosts.js";

const INLINE_HINT = "Tulis `kode` di antara tanda kutip terbalik (backtick) untuk kode inline.";

/** Kolom kode: textarea monospace tanpa wrap, tanpa pemeriksaan ejaan; Tab tetap memindah fokus. Isi = teks apa adanya. */
function CodeArea({ name, label, value, error, max, onChange }) {
  const [focused, setFocused] = useState(false);
  const showCount = focused || value.length >= max * 0.8;
  return (
    <div className="flex flex-col gap-2">
      <label htmlFor={`field-${name}`} className="text-[13px] text-soft">
        {label} <span className="text-muted">(wajib)</span>
      </label>
      <textarea
        id={`field-${name}`}
        name={name}
        rows={8}
        wrap="off"
        spellCheck={false}
        autoCapitalize="off"
        autoCorrect="off"
        value={value}
        required
        aria-required="true"
        aria-invalid={error ? "true" : undefined}
        aria-describedby={error ? `${name}-err` : undefined}
        onChange={(e) => onChange(e.target.value)}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        className={cn(
          "min-h-40 resize-y overflow-x-auto rounded-xl border bg-bg px-4 py-3 sm:px-3 sm:py-2 font-mono text-[13px] leading-6 whitespace-pre text-ink",
          "focus-visible:border-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink",
          error ? "border-2 border-ink" : "border-line-strong",
        )}
      />
      <div className="flex items-start justify-between gap-4">
        <p className="text-[13px] text-muted">Disimpan dan ditampilkan sebagai teks. Jangan menempel kredensial, token, atau IP internal.</p>
        {showCount && <p className="shrink-0 font-mono text-[11px] text-dim">{value.length}/{max}</p>}
      </div>
      {error && (
        <p id={`${name}-err`} className="flex items-start gap-1.5 text-[13px] text-ink">
          <span className="mt-0.5 shrink-0"><AlertIcon size={14} /></span>
          <span>Error: {error}</span>
        </p>
      )}
    </div>
  );
}

/**
 * Isi satu blok menurut tipenya (UX-2 7.3). `errors` = { [field]: pesan } untuk blok ini (dari klien atau 422
 * `content.<i>.<field>`); `n` = nomor blok 1-based dipakai pada label. Id field: `field-content.<index>.<field>`.
 */
export function BlockFields({ block, index, n, errors, blog, languages, onPatch, onUploadingChange }) {
  const name = (f) => `content.${index}.${f}`;
  const set = (f) => (e) => onPatch({ [f]: e.target.value });

  switch (block.type) {
    case "p":
      return (
        <>
          <TextAreaField name={name("text")} label={`Isi paragraf (blok ${n})`} required rows={4} max={blog.textBlock} value={block.text} error={errors.text} hint={INLINE_HINT} onChange={set("text")} />
          <SensitiveNotice text={block.text} />
        </>
      );
    case "h2":
    case "h3":
      return (
        <TextField
          name={name("text")}
          label={`Teks ${block.type === "h2" ? "judul bagian" : "judul sub-bagian"} (blok ${n})`}
          required
          autoComplete="off"
          value={block.text}
          error={errors.text}
          onChange={set("text")}
        />
      );
    case "quote":
      return (
        <>
          <TextAreaField name={name("text")} label={`Isi kutipan (blok ${n})`} required rows={2} max={blog.quoteBlock} value={block.text} error={errors.text} hint="Hanya teks; tanpa atribusi." onChange={set("text")} />
          <SensitiveNotice text={block.text} />
        </>
      );
    case "list":
      return (
        <>
          <OrderedTextList
            name={name("items")}
            label={`Item daftar (blok ${n})`}
            itemLabel="Item"
            required
            min={1}
            max={blog.listItemsMax}
            addLabel="Tambah item"
            hint={`${INLINE_HINT} Daftar tak berurut (tanpa angka).`}
            items={block.items}
            errors={itemErrors(errors)}
            listError={errors.items}
            onChange={(items) => onPatch({ items })}
          />
          <SensitiveNotice text={block.items.join("\n")} />
        </>
      );
    case "code":
      return (
        <>
          <SelectField
            name={name("lang")}
            label={`Bahasa (blok ${n})`}
            required
            options={languages}
            value={block.lang}
            error={errors.lang}
            hint="Hanya mengatur label; isi kode tidak diubah."
            onChange={(lang) => onPatch({ lang })}
          />
          <CodeArea name={name("code")} label={`Kode (blok ${n})`} value={block.code} max={blog.codeBlock} error={errors.code} onChange={(code) => onPatch({ code })} />
          <SensitiveNotice text={block.code} />
        </>
      );
    case "image":
      return (
        <>
          <ImageUploadField
            name={name("src")}
            label={`Gambar (blok ${n})`}
            value={block.src || null}
            alt={block.alt}
            error={errors.src}
            previewClassName="aspect-[16/9] w-56"
            onChange={(src) => onPatch({ src })}
            onUploadingChange={onUploadingChange}
          />
          <TextField
            name={name("alt")}
            label={`Teks alternatif (blok ${n})`}
            required
            autoComplete="off"
            hint='Jelaskan isi gambar untuk pembaca layar; jangan hanya "gambar".'
            value={block.alt}
            error={errors.alt}
            onChange={set("alt")}
          />
          <TextField name={name("caption")} label={`Keterangan (blok ${n})`} autoComplete="off" value={block.caption} error={errors.caption} onChange={set("caption")} />
        </>
      );
    default:
      return <p className="text-[14px] text-soft">Tipe blok tidak dikenal: {String(block.type)}.</p>;
  }
}
