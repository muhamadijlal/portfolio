import { Extension } from "@tiptap/core";
import { Blockquote } from "@tiptap/extension-blockquote";
import { Bold } from "@tiptap/extension-bold";
import { BulletList } from "@tiptap/extension-bullet-list";
import { Code } from "@tiptap/extension-code";
import { CodeBlock } from "@tiptap/extension-code-block";
import { Document } from "@tiptap/extension-document";
import { HardBreak } from "@tiptap/extension-hard-break";
import { Heading } from "@tiptap/extension-heading";
import { Italic } from "@tiptap/extension-italic";
import { Link } from "@tiptap/extension-link";
import { ListItem } from "@tiptap/extension-list-item";
import { Paragraph } from "@tiptap/extension-paragraph";
import { Text } from "@tiptap/extension-text";
import { Dropcursor, Gapcursor, Placeholder, UndoRedo } from "@tiptap/extensions";
import { NodeSelection, Plugin, PluginKey, TextSelection } from "@tiptap/pm/state";
import { Decoration, DecorationSet } from "@tiptap/pm/view";
import { isSafeHref } from "@/lib/markedText.js";
import { ArticleImage } from "./ArticleImage.jsx";

/**
 * Skema editor artikel: hanya yang dikenal kontrak blok (p, h2/h3, daftar satu tingkat, kutipan, kode, gambar) dan
 * marks bold/italic/code/link. Tanpa StarterKit penuh, tanpa ordered list, hr, strike, underline, nesting.
 */

const SafeLink = Link.configure({
  protocols: ["https"],
  defaultProtocol: "https",
  autolink: false,
  openOnClick: false,
  linkOnPaste: false,
  // Hanya https:// yang valid; tautan lain (javascript:, data:, http:, ...) tidak pernah menjadi mark.
  isAllowedUri: (url) => isSafeHref(url),
  HTMLAttributes: { rel: "noopener noreferrer nofollow", target: "_blank", class: "article-link" },
});

/** Blok kode: atribut `language` dibatasi allowlist (`meta.codeLanguages`); tanpa marks. */
const SafeCodeBlock = CodeBlock.extend({
  marks: "",
  addOptions() {
    return { ...this.parent?.(), languages: ["text"] };
  },
  addAttributes() {
    return {
      language: {
        default: "text",
        parseHTML: (el) => {
          const raw = el.getAttribute("data-language") || /language-([\w-]+)/.exec(el.firstElementChild?.className ?? "")?.[1];
          return this.options.languages.includes(raw) ? raw : "text";
        },
        renderHTML: (attrs) => ({ "data-language": this.options.languages.includes(attrs.language) ? attrs.language : "text" }),
      },
    };
  },
});

/** Daftar satu tingkat: item = satu paragraf; tanpa Tab/Shift-Tab (tidak ada nesting dan tidak menjebak fokus). */
const FlatListItem = ListItem.extend({
  content: "paragraph",
  addKeyboardShortcuts() {
    return { Enter: () => this.editor.commands.splitListItem(this.name) };
  },
});

/** Item daftar satu baris (kontrak): Shift/Mod+Enter tidak menyisipkan baris baru di dalam daftar. */
const ListNoBreak = Extension.create({
  name: "listNoBreak",
  priority: 200,
  addKeyboardShortcuts() {
    const block = () => this.editor.isActive("listItem");
    return { "Shift-Enter": block, "Mod-Enter": block };
  },
});

const rangeOf = (doc, index) => {
  let pos = 0;
  for (let i = 0; i < index; i++) pos += doc.child(i).nodeSize;
  return { from: pos, to: pos + doc.child(index).nodeSize };
};

/** Pindahkan blok tingkat atas yang memuat kursor satu posisi (dir -1 naik, +1 turun). Mengembalikan indeks baru atau null. */
export function moveTopBlock(editor, dir) {
  const { state, view } = editor;
  const { doc, selection } = state;
  const index = selection.$from.index(0);
  const target = index + dir;
  if (target < 0 || target >= doc.childCount) return null;
  const node = doc.child(index);
  const sibling = doc.child(target);
  const { from, to } = rangeOf(doc, index);
  const insertAt = dir < 0 ? rangeOf(doc, target).from : from + sibling.nodeSize;
  const sameBlock = selection.$to.index(0) === index;
  const relFrom = selection.from - from;
  const relTo = selection.to - from;
  const tr = state.tr.delete(from, to).insert(insertAt, node);
  if (selection instanceof NodeSelection) tr.setSelection(NodeSelection.create(tr.doc, insertAt));
  else if (sameBlock) tr.setSelection(TextSelection.create(tr.doc, insertAt + relFrom, insertAt + relTo));
  else tr.setSelection(TextSelection.near(tr.doc.resolve(insertAt + 1)));
  view.dispatch(tr.scrollIntoView());
  return target;
}

/** Alt+Panah atas/bawah memindah blok tingkat atas. `onMove(newIndex, count)` dipanggil untuk pengumuman layar. */
const BlockMove = Extension.create({
  name: "blockMove",
  addOptions() {
    return { onMove: () => {} };
  },
  addKeyboardShortcuts() {
    const run = (dir) => () => {
      const next = moveTopBlock(this.editor, dir);
      if (next === null) return true; // tetap ditangani agar Alt+Panah tidak melompat kursor
      this.options.onMove(next, this.editor.state.doc.childCount);
      return true;
    };
    return { "Alt-ArrowUp": run(-1), "Alt-ArrowDown": run(1) };
  },
});

/** Tolak transaksi yang menambah jumlah blok tingkat atas melewati batas (paste/Enter/sisip gambar). */
const BlockLimit = Extension.create({
  name: "blockLimit",
  addOptions() {
    return { max: 100, onLimit: () => {} };
  },
  addProseMirrorPlugins() {
    const { max, onLimit } = this.options;
    return [
      new Plugin({
        key: new PluginKey("blockLimit"),
        filterTransaction: (tr, state) => {
          if (!tr.docChanged) return true;
          const grows = tr.doc.childCount > state.doc.childCount;
          if (grows && tr.doc.childCount > max) {
            onLimit();
            return false;
          }
          return true;
        },
      }),
    ];
  },
});

export const blockErrorsKey = new PluginKey("blockErrors");

/**
 * Dekorasi node tingkat atas (indeks node, bukan indeks blok): `has-error` untuk node bermasalah dan `is-flash` untuk
 * sorotan sesaat saat ringkasan error diklik. Meta transaksi: { indexes?: number[], flash?: number | null }.
 * Dekorasi (bukan classList manual) agar tidak terhapus saat ProseMirror memperbarui DOM.
 */
const BlockErrors = Extension.create({
  name: "blockErrors",
  addProseMirrorPlugins() {
    const build = (doc, { indexes, flash }) => {
      const decos = [];
      let pos = 0;
      doc.forEach((node, _o, i) => {
        const cls = [indexes.includes(i) && "has-error", flash === i && "is-flash"].filter(Boolean).join(" ");
        if (cls) decos.push(Decoration.node(pos, pos + node.nodeSize, { class: cls }));
        pos += node.nodeSize;
      });
      return DecorationSet.create(doc, decos);
    };
    return [
      new Plugin({
        key: blockErrorsKey,
        state: {
          init: () => ({ indexes: [], flash: null, set: DecorationSet.empty }),
          apply(tr, value) {
            const meta = tr.getMeta(blockErrorsKey);
            if (meta) {
              const next = { indexes: meta.indexes ?? value.indexes, flash: meta.flash === undefined ? value.flash : meta.flash };
              return { ...next, set: build(tr.doc, next) };
            }
            if (tr.docChanged) return { indexes: [], flash: null, set: DecorationSet.empty }; // indeks bergeser: bersihkan
            return value;
          },
        },
        props: { decorations: (state) => blockErrorsKey.getState(state).set },
      }),
    ];
  },
});

/** Bersihkan HTML tempelan: buang elemen aktif/gaya dan atribut on*; sisanya disaring skema editor. */
export function sanitizePastedHtml(html) {
  const doc = new DOMParser().parseFromString(html, "text/html");
  doc.querySelectorAll("script, style, iframe, object, embed, link, meta, form, svg, math, template").forEach((el) => el.remove());
  doc.body.querySelectorAll("*").forEach((el) => {
    for (const attr of [...el.attributes]) {
      if (/^on/i.test(attr.name) || attr.name === "style") el.removeAttribute(attr.name);
    }
  });
  return doc.body.innerHTML;
}

/**
 * @param {{ languages: string[], maxBlocks: number, imageLimits: { alt: number, caption: number }, onLimit: () => void,
 *           onMove: (index: number, count: number) => void }} o
 */
export function createExtensions({ languages, maxBlocks, imageLimits, onLimit, onMove }) {
  return [
    Document,
    Text,
    Paragraph,
    HardBreak,
    Heading.extend({ marks: "" }).configure({ levels: [2, 3] }),
    BulletList,
    FlatListItem,
    Blockquote.extend({ content: "paragraph+" }),
    SafeCodeBlock.configure({ languages, defaultLanguage: "text", enableTabIndentation: false, exitOnArrowDown: true }),
    ArticleImage.configure({ limits: imageLimits }),
    Bold,
    Italic,
    Code,
    SafeLink,
    UndoRedo,
    Dropcursor.configure({ color: "var(--color-ink)", width: 2 }),
    Gapcursor,
    Placeholder.configure({ placeholder: "Mulai menulis artikel..." }),
    ListNoBreak,
    BlockMove.configure({ onMove }),
    BlockLimit.configure({ max: maxBlocks, onLimit }),
    BlockErrors,
  ];
}
