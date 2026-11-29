import { useCallback, useEffect, useId, useImperativeHandle, useRef, useState } from "react";
import { EditorContent, useEditor } from "@tiptap/react";
import { InlineNotice } from "../InlineNotice";
import { blocksToDoc, docToBlocks, docToBlocksDetailed } from "../../lib/blockDoc.js";
import { blockIndexOf } from "../../lib/blogPosts.js";
import { checkImageFile, uploadErrorMessage } from "../../lib/uploadImage.js";
import { uploadImage } from "../../services/uploadService.js";
import { notifier } from "../../services/notifier.js";
import { blockErrorsKey, createExtensions, moveTopBlock, sanitizePastedHtml } from "./extensions.js";
import { EditorToolbar } from "./EditorToolbar";
import { LinkDialog } from "./LinkDialog";

const FLASH_MS = 2000;

/** Posisi dokumen (awal) node tingkat atas ke-`index`. */
function nodePos(doc, index) {
  let pos = 0;
  for (let i = 0; i < index; i++) pos += doc.child(i).nodeSize;
  return pos;
}

/**
 * Editor TipTap untuk seluruh isi artikel (menggantikan BlockEditor). Tak terkontrol: `blocks` = isi awal (blok API);
 * setiap perubahan memanggil `onChange(blocks)` dengan blok hasil `docToBlocks` (siap kirim ke API).
 * `errors` = peta error form (kunci `content.<i>...`, indeks = urutan blok hasil docToBlocks): node bersangkutan diberi
 * garis tepi. Lewat `ref`: `focusBlock(index)` memfokuskan/menyorot node penghasil blok ke-`index`.
 * Dimuat lazy oleh BlogPostForm (chunk editor terpisah dari chunk admin awal).
 */
export function ArticleEditor({ ref, blocks, onChange, errors, blog, languages, onUploadingChange }) {
  const helpId = useId();
  const maxBlocks = blog.maxBlocks;
  const [count, setCount] = useState(() => docToBlocks(blocksToDoc(blocks)).length);
  const [limitHit, setLimitHit] = useState(false);
  const [uploads, setUploads] = useState(0);
  const [imageError, setImageError] = useState(null);
  const [link, setLink] = useState({ open: false, current: "" });
  const onChangeRef = useRef(onChange);
  onChangeRef.current = onChange;
  const openLinkRef = useRef(() => {});
  const initial = useRef(null);
  if (initial.current === null) initial.current = blocksToDoc(blocks);

  const editor = useEditor({
    content: initial.current,
    extensions: createExtensions({
      languages: languages.map((l) => l.value),
      maxBlocks,
      imageLimits: { alt: blog.imageAlt, caption: blog.imageCaption },
      onLimit: () => {
        setLimitHit(true);
        notifier.announce(`Batas ${maxBlocks} blok tercapai`);
      },
      onMove: (index, total) => notifier.announce(`Blok dipindah ke posisi ${index + 1} dari ${total}`),
    }),
    editorProps: {
      attributes: {
        id: "article-editor-content",
        role: "textbox",
        "aria-multiline": "true",
        "aria-label": "Isi artikel",
        "aria-describedby": helpId,
        class: "article-editor-content",
      },
      transformPastedHTML: sanitizePastedHtml,
      handleKeyDown: (_view, e) => {
        if ((e.ctrlKey || e.metaKey) && !e.shiftKey && !e.altKey && e.key.toLowerCase() === "k") {
          e.preventDefault();
          openLinkRef.current();
          return true;
        }
        return false;
      },
    },
    onUpdate: ({ editor: ed }) => {
      const next = docToBlocks(ed.getJSON());
      setCount(next.length);
      if (next.length <= maxBlocks) setLimitHit(false);
      onChangeRef.current(next);
    },
  });

  const openLink = useCallback(() => {
    if (!editor || !editor.can().setMark("link", { href: "https://example.com" })) return;
    if (editor.isActive("codeBlock") || editor.isActive("heading")) return;
    setLink({ open: true, current: editor.getAttributes("link").href ?? "" });
  }, [editor]);
  openLinkRef.current = openLink;

  const closeLink = () => {
    setLink((l) => ({ ...l, open: false }));
    editor?.commands.focus();
  };

  function applyLink(href) {
    const chain = editor.chain().focus();
    if (editor.isActive("link")) chain.extendMarkRange("link");
    if (editor.state.selection.empty && !editor.isActive("link")) {
      chain.insertContent({ type: "text", text: href, marks: [{ type: "link", attrs: { href } }] });
    } else {
      chain.setLink({ href });
    }
    chain.run();
    setLink((l) => ({ ...l, open: false }));
  }

  function removeLink() {
    editor.chain().focus().extendMarkRange("link").unsetLink().run();
    setLink((l) => ({ ...l, open: false }));
  }

  function bumpUploads(up) {
    setUploads((n) => Math.max(0, n + (up ? 1 : -1)));
    onUploadingChange?.(up);
  }

  async function insertImage(file) {
    const problem = checkImageFile(file);
    if (problem) return setImageError(problem);
    setImageError(null);
    bumpUploads(true);
    try {
      const src = await uploadImage(file);
      const { state } = editor;
      const { $from, $to } = state.selection;
      const index = $from.depth === 0 ? Math.max(0, state.doc.childCount - 1) : $from.index(0);
      const current = state.doc.child(index);
      const emptyParagraph = current.type.name === "paragraph" && current.content.size === 0;
      const start = nodePos(state.doc, index);
      const after = $to.depth === 0 ? $to.pos : $to.after(1);
      const image = { type: "image", attrs: { src, alt: "", caption: "" } };
      const atEnd = (emptyParagraph ? start + current.nodeSize : after) >= state.doc.content.size;
      const content = atEnd ? [image, { type: "paragraph" }] : image;
      if (emptyParagraph) editor.chain().focus().insertContentAt({ from: start, to: start + current.nodeSize }, content).run();
      else editor.chain().focus().insertContentAt(after, content).run();
      setTimeout(() => focusImageAlt(src), 80);
    } catch (err) {
      setImageError(uploadErrorMessage(err));
    } finally {
      bumpUploads(false);
    }
  }

  function focusImageAlt(src) {
    editor.state.doc.forEach((node, offset) => {
      if (node.type.name !== "image" || node.attrs.src !== src) return;
      editor.view.nodeDOM(offset)?.querySelector?.("[data-image-alt]")?.focus();
    });
  }

  function moveBlock(dir) {
    const next = moveTopBlock(editor, dir);
    if (next === null) notifier.announce(dir < 0 ? "Sudah di blok paling atas" : "Sudah di blok paling bawah");
    else notifier.announce(`Blok dipindah ke posisi ${next + 1} dari ${editor.state.doc.childCount}`);
  }

  /** Fokus dan sorot node penghasil blok ke-`index` (indeks blok hasil docToBlocks). */
  const focusBlock = useCallback(
    (index, key = "") => {
      if (!editor) return;
      const { sources } = docToBlocksDetailed(editor.getJSON());
      const nodeIndex = sources[index];
      if (nodeIndex === undefined) return;
      const pos = nodePos(editor.state.doc, nodeIndex);
      const node = editor.state.doc.child(nodeIndex);
      if (node.type.name === "image") {
        editor.chain().setNodeSelection(pos).run();
        const dom = editor.view.nodeDOM(pos);
        const field = key.endsWith(".alt") || key.endsWith(".caption") ? dom?.querySelector?.("[data-image-alt]") : null;
        (field ?? dom)?.scrollIntoView?.({ block: "center" });
        field?.focus();
      } else {
        editor.chain().focus().setTextSelection(pos + 1).scrollIntoView().run();
      }
      editor.view.dispatch(editor.state.tr.setMeta(blockErrorsKey, { flash: nodeIndex }).setMeta("addToHistory", false));
      setTimeout(() => {
        if (!editor.isDestroyed) editor.view.dispatch(editor.state.tr.setMeta(blockErrorsKey, { flash: null }).setMeta("addToHistory", false));
      }, FLASH_MS);
    },
    [editor],
  );

  useImperativeHandle(ref, () => ({ focusBlock }), [focusBlock]);

  // Tandai node bermasalah (error klien/server) dengan garis tepi. Kunci string agar tidak jalan ulang tiap render form.
  const errorKeys = Object.keys(errors).join("|");
  useEffect(() => {
    if (!editor) return;
    const indexes = [...new Set(errorKeys.split("|").filter(Boolean).map(blockIndexOf).filter((i) => i !== null))];
    const { sources } = docToBlocksDetailed(editor.getJSON());
    const nodes = indexes.map((i) => sources[i]).filter((n) => n !== undefined);
    editor.view.dispatch(editor.state.tr.setMeta(blockErrorsKey, { indexes: nodes }).setMeta("addToHistory", false));
  }, [editor, errorKeys]);

  if (!editor) return <p className="text-[15px] text-soft">Memuat editor...</p>;
  const atMax = count >= maxBlocks;

  return (
    <div className="article-editor flex flex-col">
      <InlineNotice>Artikel bersifat publik. Jangan menempel kredensial, token, atau data internal, termasuk di dalam blok kode dan gambar (tangkapan layar).</InlineNotice>
      <div className="mt-3">
        <EditorToolbar editor={editor} languages={languages} onLink={openLink} onPickImage={insertImage} onMove={moveBlock} uploading={uploads > 0} atMax={atMax} />
        <EditorContent editor={editor} className="article-editor-frame" />
      </div>
      <p id={helpId} className="text-muted mt-2 text-[13px]">
        Pintasan: Ctrl+B tebal, Ctrl+I miring, Ctrl+K tautan, Alt+Panah atas/bawah memindah blok. <span className="font-mono text-[11px] text-dim">{count}/{maxBlocks} blok</span>
      </p>
      {(limitHit || atMax) && <p role="status" className="text-ink mt-1 text-[13px]">Batas {maxBlocks} blok tercapai. Gabungkan atau hapus blok sebelum menambah yang baru.</p>}
      {imageError && <InlineNotice role="alert" tone="error">{imageError}</InlineNotice>}
      <LinkDialog open={link.open} current={link.current} maxLength={blog.linkHref ?? 2048} onApply={applyLink} onRemove={removeLink} onClose={closeLink} />
    </div>
  );
}
