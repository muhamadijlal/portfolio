import { useRef } from "react";
import { useEditorState } from "@tiptap/react";
import { cn } from "@/lib/utils";

const BTN =
  "grid min-h-11 min-w-11 place-items-center rounded-lg border px-2 text-[13px] leading-none transition-colors sm:min-h-8 sm:min-w-8 " +
  "aria-disabled:cursor-not-allowed aria-disabled:border-line aria-disabled:text-dim aria-disabled:hover:border-line";

/**
 * Tombol toolbar: `mousedown` dicegah agar fokus/seleksi tetap di editor. `pressed` hanya untuk tombol toggle.
 * Nonaktif memakai aria-disabled (bukan `disabled`) agar fokus keyboard tidak hilang saat tombol berubah status.
 */
function ToolButton({ label, pressed, disabled, onClick, className, children, ...rest }) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      aria-pressed={pressed}
      aria-disabled={disabled || undefined}
      onMouseDown={(e) => e.preventDefault()}
      onClick={(e) => {
        if (!disabled) onClick(e);
      }}
      className={cn(BTN, pressed ? "border-ink bg-ink text-bg" : "border-line-strong text-ink hover:border-ink", className)}
      {...rest}
    >
      {children}
    </button>
  );
}

const SELECT =
  "min-h-11 rounded-lg border border-line-strong bg-bg px-2 text-[13px] text-ink sm:min-h-8 disabled:cursor-not-allowed disabled:text-dim";

function Group({ label, children }) {
  return (
    <div role="group" aria-label={label} className="flex flex-wrap items-center gap-1">
      {children}
    </div>
  );
}

const OTHER_LABEL = { bulletList: "Daftar", blockquote: "Kutipan", codeBlock: "Kode" };

/**
 * Toolbar editor artikel. Status tombol dibaca dari state editor (useEditorState) sehingga `aria-pressed` selalu
 * mengikuti kursor. Semua label berbahasa Indonesia; target sentuh 44px di bawah `sm`.
 */
export function EditorToolbar({ editor, languages, onLink, onPickImage, onMove, uploading, atMax }) {
  const fileRef = useRef(null);
  const s = useEditorState({
    editor,
    selector: ({ editor: e }) => {
      const other = ["bulletList", "blockquote", "codeBlock"].find((n) => e.isActive(n)) ?? null;
      const canFormat = e.can().toggleBold();
      return {
        block: e.isActive("heading", { level: 2 }) ? "h2" : e.isActive("heading", { level: 3 }) ? "h3" : other ? "other" : "p",
        other,
        bold: e.isActive("bold"),
        italic: e.isActive("italic"),
        code: e.isActive("code"),
        link: e.isActive("link"),
        canFormat,
        canLink: canFormat && !e.isActive("codeBlock"),
        bullet: e.isActive("bulletList"),
        quote: e.isActive("blockquote"),
        codeBlock: e.isActive("codeBlock"),
        language: e.getAttributes("codeBlock").language ?? "text",
        canUndo: e.can().undo(),
        canRedo: e.can().redo(),
        canBlock: !e.isActive("image"),
      };
    },
  });
  // Klik mouse memindahkan fokus ke editor; aktivasi keyboard (detail 0) menjaga fokus tetap di tombol.
  const run = (fn) => (e) => fn(e?.detail === 0 ? editor.chain() : editor.chain().focus()).run();

  function setBlock(value) {
    if (value === "h2" || value === "h3") editor.chain().focus().setHeading({ level: value === "h2" ? 2 : 3 }).run();
    else if (value === "p") editor.chain().focus().setParagraph().run();
  }

  return (
    <div role="toolbar" aria-label="Format artikel" aria-controls="article-editor-content" className="border-line-strong bg-card flex flex-wrap items-center gap-x-3 gap-y-2 rounded-t-xl border border-b-0 p-2">
      <Group label="Blok">
        <select aria-label="Jenis blok" value={s.block} aria-disabled={!s.canBlock || undefined} onChange={(e) => s.canBlock && setBlock(e.target.value)} className={SELECT}>
          <option value="p">Paragraf</option>
          <option value="h2">Judul bagian (H2)</option>
          <option value="h3">Judul sub-bagian (H3)</option>
          {s.other && <option value="other" disabled>{OTHER_LABEL[s.other]}</option>}
        </select>
      </Group>

      <Group label="Format teks">
        <ToolButton label="Tebal (Ctrl+B)" pressed={s.bold} disabled={!s.canFormat} onClick={run((c) => c.toggleBold())} className="font-bold">B</ToolButton>
        <ToolButton label="Miring (Ctrl+I)" pressed={s.italic} disabled={!s.canFormat} onClick={run((c) => c.toggleItalic())} className="italic">I</ToolButton>
        <ToolButton label="Kode inline" pressed={s.code} disabled={!s.canFormat} onClick={run((c) => c.toggleCode())} className="font-mono">{"</>"}</ToolButton>
        <ToolButton label="Tautan (Ctrl+K)" pressed={s.link} disabled={!s.canLink} onClick={onLink}>Tautan</ToolButton>
      </Group>

      <Group label="Struktur">
        <ToolButton label="Daftar poin" pressed={s.bullet} disabled={!s.canBlock} onClick={run((c) => c.toggleBulletList())}>Daftar</ToolButton>
        <ToolButton label="Kutipan" pressed={s.quote} disabled={!s.canBlock} onClick={run((c) => c.toggleBlockquote())}>Kutipan</ToolButton>
        <ToolButton label="Blok kode" pressed={s.codeBlock} disabled={!s.canBlock} onClick={run((c) => c.toggleCodeBlock())}>Kode</ToolButton>
        {s.codeBlock && (
          <select
            aria-label="Bahasa blok kode"
            value={s.language}
            onChange={(e) => editor.chain().focus().updateAttributes("codeBlock", { language: e.target.value }).run()}
            className={SELECT}
          >
            {languages.map((l) => (
              <option key={l.value} value={l.value}>{l.label ?? l.value}</option>
            ))}
          </select>
        )}
        <input
          ref={fileRef}
          type="file"
          accept="image/jpeg,image/png,image/webp"
          tabIndex={-1}
          aria-hidden="true"
          className="sr-only"
          onChange={(e) => {
            const file = e.target.files?.[0];
            e.target.value = "";
            if (file) onPickImage(file);
          }}
        />
        <ToolButton label="Sisipkan gambar" disabled={uploading || atMax} aria-busy={uploading || undefined} onClick={() => fileRef.current?.click()}>
          {uploading ? "Mengunggah..." : "Gambar"}
        </ToolButton>
      </Group>

      <Group label="Posisi blok">
        <ToolButton label="Pindah blok ke atas (Alt+Panah atas)" onClick={() => onMove(-1)}>Naik</ToolButton>
        <ToolButton label="Pindah blok ke bawah (Alt+Panah bawah)" onClick={() => onMove(1)}>Turun</ToolButton>
      </Group>

      <Group label="Riwayat">
        <ToolButton label="Urungkan (Ctrl+Z)" disabled={!s.canUndo} onClick={run((c) => c.undo())}>Urungkan</ToolButton>
        <ToolButton label="Ulangi (Ctrl+Shift+Z)" disabled={!s.canRedo} onClick={run((c) => c.redo())}>Ulangi</ToolButton>
      </Group>
    </div>
  );
}
