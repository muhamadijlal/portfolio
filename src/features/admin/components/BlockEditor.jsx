import { useEffect, useId, useRef, useState } from "react";
import { Button } from "@/components/common/Button";
import { ChevronDownIcon, ChevronUpIcon, PlusIcon, TrashIcon } from "@/components/common/Icons";
import { cn } from "@/lib/utils";
import { BlockFields } from "./BlockFields";
import { InlineNotice } from "./InlineNotice";
import { BLOCK_NAME, BLOCK_TYPES, blockErrors, insertAt, moveBlock, newBlock, removeAt } from "../lib/blogPosts.js";
import { notifier } from "../services/notifier.js";

const ICON_BUTTON =
  "grid size-11 shrink-0 place-items-center rounded-full border border-line-strong text-ink hover:border-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink aria-disabled:cursor-not-allowed aria-disabled:border-line aria-disabled:text-dim aria-disabled:hover:border-line";
const UNDO_MS = 8000;

/** Elemen pertama yang perlu fokus pada blok yang baru ditambahkan (id = `field-content.<i>.<field>`). */
const FIRST_FIELD = { p: "text", h2: "text", h3: "text", quote: "text", list: "items.0", code: "lang", image: "src" };

/**
 * Tombol disclosure "Tambah blok" / "Sisipkan di sini" + daftar tujuh tipe. Esc menutup dan mengembalikan fokus
 * ke pemicu. `subtle` = celah antar-blok (tampil saat hover/fokus di desktop, selalu tampak di layar sentuh).
 */
function AddBlockMenu({ label, triggerId, subtle = false, disabled = false, onPick }) {
  const [open, setOpen] = useState(false);
  const triggerRef = useRef(null);
  const listId = useId();

  return (
    <div
      className={cn("flex flex-col items-start gap-2", subtle && !open && "md:opacity-0 md:transition-opacity md:focus-within:opacity-100 md:hover:opacity-100")}
      onKeyDown={(e) => {
        if (e.key === "Escape" && open) {
          e.stopPropagation();
          setOpen(false);
          triggerRef.current?.focus();
        }
      }}
    >
      <Button
        ref={triggerRef}
        id={triggerId}
        variant={subtle ? "ghost" : "outline"}
        size="sm"
        className="min-h-11"
        aria-expanded={open}
        aria-controls={open ? listId : undefined}
        aria-disabled={disabled || undefined}
        onClick={() => !disabled && setOpen((o) => !o)}
      >
        <PlusIcon size={14} /> {label}
      </Button>
      {open && (
        <ul id={listId} aria-label="Pilih tipe blok" className="flex flex-wrap gap-2">
          {BLOCK_TYPES.map((t) => (
            <li key={t.type}>
              <Button
                variant="outline"
                size="sm"
                className="min-h-11"
                onClick={() => {
                  setOpen(false);
                  onPick(t.type);
                }}
              >
                {t.label}
              </Button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

/**
 * Editor blok = formulir daftar blok (UX-2 bagian 7). Terkontrol: `blocks` (blok editor dengan `uid`) dan
 * `onChange(next)`. `errors` = peta error form lengkap (kunci `content.<i>.<field>`, dari klien atau 422).
 * Hapus langsung dengan Urungkan lokal (8 detik, tanpa permintaan ke server); tanpa seret-lepas.
 */
export function BlockEditor({ blocks, onChange, errors, blog, languages, onUploadingChange }) {
  const [undo, setUndo] = useState(null); // { block, index, name }
  const focusAfter = useRef(null);
  const atMax = blocks.length >= blog.maxBlocks;
  const maxMessage = `Batas ${blog.maxBlocks} blok tercapai`;

  useEffect(() => {
    const target = focusAfter.current;
    if (!target) return;
    focusAfter.current = null;
    document.getElementById(target)?.focus();
  });

  useEffect(() => {
    if (!undo) return undefined;
    const timer = setTimeout(() => setUndo(null), UNDO_MS);
    return () => clearTimeout(timer);
  }, [undo]);

  function add(index, type) {
    if (atMax) return;
    const block = newBlock(type);
    focusAfter.current = `field-content.${index}.${FIRST_FIELD[type]}`;
    notifier.announce(`Blok ${index + 1} ${BLOCK_NAME[type]} ditambahkan`);
    onChange(insertAt(blocks, index, block));
  }

  function move(index, delta) {
    const next = moveBlock(blocks, index, delta);
    if (!next) return;
    const b = blocks[index];
    focusAfter.current = `block-${delta < 0 ? "up" : "down"}-${b.uid}`;
    notifier.announce(`Blok ${index + 1} (${BLOCK_NAME[b.type]}) pindah ke posisi ${index + delta + 1} dari ${blocks.length}`);
    onChange(next);
  }

  function remove(index) {
    const b = blocks[index];
    const next = removeAt(blocks, index);
    const neighbor = next[index] ?? next[index - 1];
    focusAfter.current = neighbor ? `block-${neighbor.uid}` : "block-add-end";
    setUndo({ block: b, index, name: `Blok ${index + 1} (${BLOCK_NAME[b.type]})` });
    notifier.announce(`Blok ${index + 1} (${BLOCK_NAME[b.type]}) dihapus`);
    onChange(next);
  }

  function restore() {
    if (!undo) return;
    const index = Math.min(undo.index, blocks.length);
    focusAfter.current = `block-${undo.block.uid}`;
    notifier.announce(`${undo.name} dikembalikan`);
    onChange(insertAt(blocks, index, undo.block));
    setUndo(null);
  }

  const patch = (index, fields) => onChange(blocks.map((b, i) => (i === index ? { ...b, ...fields } : b)));

  return (
    <div className="flex flex-col gap-3">
      <InlineNotice>Artikel bersifat publik. Jangan menempel kredensial, token, atau data internal, termasuk di dalam blok kode dan gambar (tangkapan layar).</InlineNotice>

      {undo && (
        <div role="status" className="bg-card border-line-strong flex flex-wrap items-center justify-between gap-3 rounded-xl border px-4 py-2.5 text-[14px] text-ink">
          <span>{undo.name} dihapus.</span>
          <Button variant="outline" size="sm" className="min-h-11" onClick={restore}>Urungkan</Button>
        </div>
      )}

      {blocks.length === 0 ? (
        <p className="text-[15px] text-soft">Belum ada isi. Tambah blok pertama.</p>
      ) : (
        <ol className="flex flex-col gap-1">
          {blocks.map((block, i) => (
            <li key={block.uid} className="flex flex-col gap-1">
              <AddBlockMenu subtle label="Sisipkan di sini" disabled={atMax} onPick={(type) => add(i, type)} />
              <BlockCard
                block={block}
                index={i}
                count={blocks.length}
                errors={blockErrors(errors, i)}
                blog={blog}
                languages={languages}
                onMove={move}
                onRemove={remove}
                onPatch={(fields) => patch(i, fields)}
                onUploadingChange={onUploadingChange}
              />
            </li>
          ))}
        </ol>
      )}

      <div className="flex flex-wrap items-center gap-3">
        <AddBlockMenu label="Tambah blok" triggerId="block-add-end" disabled={atMax} onPick={(type) => add(blocks.length, type)} />
        <span className="font-mono text-[11px] text-dim">{blocks.length}/{blog.maxBlocks}</span>
        {atMax && <span className="text-[13px] text-muted">{maxMessage}</span>}
      </div>
    </div>
  );
}

function BlockCard({ block, index, count, errors, blog, languages, onMove, onRemove, onPatch, onUploadingChange }) {
  const headingId = useId();
  const n = index + 1;
  const name = BLOCK_NAME[block.type] ?? block.type;
  const first = index === 0;
  const last = index === count - 1;
  const hasError = Object.keys(errors).length > 0;

  return (
    <section
      id={`block-${block.uid}`}
      tabIndex={-1}
      aria-labelledby={headingId}
      className={cn("bg-card flex flex-col gap-4 rounded-2xl border p-4 focus:outline-none focus-visible:outline-2 focus-visible:outline-ink sm:p-5", hasError ? "border-2 border-ink" : "border-line")}
    >
      <header className="flex flex-wrap items-center justify-between gap-3">
        <h3 id={headingId} className="font-mono text-[12px] text-muted">
          Blok {n} - {name}
        </h3>
        <div className="flex items-center gap-2">
          <button type="button" id={`block-up-${block.uid}`} aria-label={`Naik: blok ${n}, ${name}`} aria-disabled={first || undefined} onClick={() => onMove(index, -1)} className={ICON_BUTTON}>
            <ChevronUpIcon />
          </button>
          <button type="button" id={`block-down-${block.uid}`} aria-label={`Turun: blok ${n}, ${name}`} aria-disabled={last || undefined} onClick={() => onMove(index, 1)} className={ICON_BUTTON}>
            <ChevronDownIcon />
          </button>
          <button type="button" aria-label={`Hapus: blok ${n}, ${name}`} onClick={() => onRemove(index)} className={ICON_BUTTON}>
            <TrashIcon />
          </button>
        </div>
      </header>
      {errors._ && <InlineNotice role="alert" tone="error">{errors._}</InlineNotice>}
      {errors.type && <InlineNotice role="alert" tone="error">{errors.type}</InlineNotice>}
      <BlockFields block={block} index={index} n={n} errors={errors} blog={blog} languages={languages} onPatch={onPatch} onUploadingChange={onUploadingChange} />
    </section>
  );
}
