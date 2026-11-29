import { isSafeHref, splitMarkedText } from "../../../lib/markedText.js";

/**
 * Konversi murni (tanpa DOM) antara blok artikel API dan JSON dokumen TipTap.
 * Kontrak blok: ../portfolio-api/docs/api.md 6.6. Aturan penting:
 * - p/quote/item list yang dikirim SELALU memuat `marks` (array, boleh []), sehingga backtick tidak di-parse lagi.
 * - Blok lama tanpa `marks` (p, item list) dimuat dengan `backtick` dikonversi menjadi mark `code`; quote lama = teks polos.
 * - text selalu di-trim dan offset marks (UTF-16) digeser/dipangkas; server tidak men-trim teks bermarks.
 * (Import relatif, bukan alias `@/`, agar modul ini bisa dites langsung dengan `node --test`.)
 */

const MARK_ORDER = { link: 0, bold: 1, italic: 2, code: 3 };
const LEGACY_CODE = /`[^`]+`/g;

/** Bentuk lama: `kode` -> teks tanpa backtick + mark code. */
export function legacyToMarks(raw) {
  let text = "";
  let last = 0;
  const marks = [];
  for (const m of raw.matchAll(LEGACY_CODE)) {
    text += raw.slice(last, m.index);
    const start = text.length;
    text += m[0].slice(1, -1);
    marks.push({ type: "code", from: start, to: text.length });
    last = m.index + m[0].length;
  }
  text += raw.slice(last);
  return { text, marks };
}

/** Pangkas spasi tepi dan geser marks; mark yang habis dibuang. */
export function trimMarked(text, marks) {
  const lead = text.length - text.trimStart().length;
  const trimmed = text.trim();
  const end = lead + trimmed.length;
  const out = [];
  for (const m of marks) {
    const from = Math.max(m.from, lead) - lead;
    const to = Math.min(m.to, end) - lead;
    if (to > from) out.push({ ...m, from, to });
  }
  return { text: trimmed, marks: out };
}

/** Urutkan, gabungkan mark sejenis yang berdempetan/tumpang tindih, dan cegah link tumpang tindih. */
export function normalizeMarks(marks) {
  const sorted = [...marks].sort((a, b) => a.from - b.from || a.to - b.to || MARK_ORDER[a.type] - MARK_ORDER[b.type]);
  const out = [];
  const open = {}; // tipe (+href untuk link) -> mark terakhir yang masih bisa diperpanjang
  let linkEnd = 0;
  for (const m of sorted) {
    const cur = { ...m };
    if (cur.type === "link") {
      cur.from = Math.max(cur.from, linkEnd); // link berikutnya tidak menimpa link sebelumnya
      if (cur.to <= cur.from) continue;
      linkEnd = cur.to;
    }
    const key = cur.type === "link" ? `link:${cur.href}` : cur.type;
    const prev = open[key];
    if (prev && cur.from <= prev.to) {
      prev.to = Math.max(prev.to, cur.to);
      if (cur.type === "link") linkEnd = prev.to;
    } else {
      open[key] = cur;
      out.push(cur);
    }
  }
  return out.map((m) => (m.type === "link" ? { type: "link", from: m.from, to: m.to, href: m.href } : { type: m.type, from: m.from, to: m.to }));
}

/** Node inline TipTap dari text + marks; "\n" -> hardBreak. */
function inlineFrom(text, marks) {
  const out = [];
  for (const seg of splitMarkedText(text, marks)) {
    const pm = [];
    if (seg.link) pm.push({ type: "link", attrs: { href: seg.link.href } });
    if (seg.bold) pm.push({ type: "bold" });
    if (seg.italic) pm.push({ type: "italic" });
    if (seg.code) pm.push({ type: "code" });
    seg.text.split("\n").forEach((piece, i) => {
      if (i > 0) out.push({ type: "hardBreak", ...(pm.length ? { marks: pm } : {}) });
      if (piece) out.push({ type: "text", text: piece, ...(pm.length ? { marks: pm } : {}) });
    });
  }
  return out;
}

const paragraph = (text, marks) => {
  const content = inlineFrom(text, marks);
  return content.length ? { type: "paragraph", content } : { type: "paragraph" };
};

function textOf(raw, marks, legacyParse) {
  if (marks !== undefined && marks !== null) return { text: raw, marks };
  return legacyParse ? legacyToMarks(raw) : { text: raw, marks: [] };
}

/** Pecah teks quote di "\n\n" menjadi paragraf; marks dipotong per paragraf. */
function quoteParagraphs(text, marks) {
  const out = [];
  let start = 0;
  for (const part of text.split("\n\n")) {
    const end = start + part.length;
    const ms = marks
      .filter((m) => m.to > start && m.from < end)
      .map((m) => ({ ...m, from: Math.max(m.from, start) - start, to: Math.min(m.to, end) - start }));
    out.push(paragraph(part, ms));
    start = end + 2;
  }
  return out;
}

/** Blok API -> dokumen TipTap. */
export function blocksToDoc(blocks) {
  const content = [];
  for (const b of blocks ?? []) {
    switch (b.type) {
      case "p": {
        const t = textOf(b.text ?? "", b.marks, true);
        content.push(paragraph(t.text, t.marks));
        break;
      }
      case "h2":
      case "h3":
        content.push({ type: "heading", attrs: { level: b.type === "h2" ? 2 : 3 }, ...(b.text ? { content: [{ type: "text", text: b.text }] } : {}) });
        break;
      case "list":
        content.push({
          type: "bulletList",
          content: (b.items ?? []).map((item) => {
            const t = typeof item === "string" ? legacyToMarks(item) : textOf(item.text ?? "", item.marks, true);
            return { type: "listItem", content: [paragraph(t.text, t.marks)] };
          }),
        });
        break;
      case "code":
        content.push({ type: "codeBlock", attrs: { language: b.lang ?? "text" }, ...(b.code ? { content: [{ type: "text", text: b.code }] } : {}) });
        break;
      case "quote": {
        const t = textOf(b.text ?? "", b.marks, false);
        content.push({ type: "blockquote", content: quoteParagraphs(t.text, t.marks) });
        break;
      }
      case "image":
        content.push({ type: "image", attrs: { src: b.src ?? "", alt: b.alt ?? "", caption: b.caption ?? "" } });
        break;
      default:
        break; // tipe tak dikenal: tidak dimuat
    }
  }
  return { type: "doc", content };
}

/** Node paragraf/heading TipTap -> { text, marks } mentah (belum di-trim). hardBreak -> "\n" (atau spasi bila singleLine). */
function readInline(node, { singleLine = false, withMarks = true } = {}) {
  let text = "";
  const runs = [];
  const open = new Map(); // kunci mark -> run terakhir (diperpanjang bila berdempetan)
  for (const child of node?.content ?? []) {
    if (child.type !== "hardBreak" && child.type !== "text") continue;
    const piece = child.type === "hardBreak" ? (singleLine ? " " : "\n") : (child.text ?? "");
    const from = text.length;
    text += piece;
    if (!withMarks || piece === "") continue;
    for (const mk of child.marks ?? []) {
      let key;
      let href;
      if (mk.type === "link") {
        href = mk.attrs?.href;
        if (!isSafeHref(href)) continue;
        key = `link:${href}`;
      } else if (mk.type === "bold" || mk.type === "italic" || mk.type === "code") key = mk.type;
      else continue;
      const prev = open.get(key);
      if (prev && prev.to === from) prev.to = text.length;
      else {
        const run = { type: mk.type, from, to: text.length, ...(href ? { href } : {}) };
        open.set(key, run);
        runs.push(run);
      }
    }
  }
  return { text, marks: runs };
}

function readTrimmed(node, opts) {
  const raw = readInline(node, opts);
  const t = trimMarked(raw.text, raw.marks);
  return { text: t.text, marks: normalizeMarks(t.marks) };
}

/**
 * Dokumen TipTap -> blok API, beserta `sources[i]` = indeks node tingkat atas yang menghasilkan blok ke-i
 * (untuk memetakan error blok ke node editor).
 */
export function docToBlocksDetailed(doc) {
  const blocks = [];
  const sources = [];
  const push = (block, index) => {
    blocks.push(block);
    sources.push(index);
  };
  (doc?.content ?? []).forEach((node, index) => {
    switch (node.type) {
      case "paragraph": {
        const t = readTrimmed(node);
        if (t.text) push({ type: "p", text: t.text, marks: t.marks }, index);
        break;
      }
      case "heading": {
        const text = readInline(node, { singleLine: true, withMarks: false }).text.trim();
        if (text) push({ type: node.attrs?.level === 3 ? "h3" : "h2", text }, index);
        break;
      }
      case "bulletList": {
        const items = [];
        for (const li of node.content ?? []) {
          const p = (li.content ?? []).find((n) => n.type === "paragraph");
          const t = readTrimmed(p, { singleLine: true });
          if (t.text) items.push({ text: t.text, marks: t.marks });
        }
        if (items.length) push({ type: "list", items }, index);
        break;
      }
      case "blockquote": {
        let text = "";
        const marks = [];
        for (const p of node.content ?? []) {
          if (p.type !== "paragraph") continue;
          const t = readTrimmed(p);
          if (!t.text) continue;
          if (text) text += "\n\n";
          for (const m of t.marks) marks.push({ ...m, from: m.from + text.length, to: m.to + text.length });
          text += t.text;
        }
        if (text) push({ type: "quote", text, marks }, index);
        break;
      }
      case "codeBlock": {
        const code = (node.content ?? []).map((n) => n.text ?? "").join("");
        if (code.trim()) push({ type: "code", lang: node.attrs?.language || "text", code }, index);
        break;
      }
      case "image":
        if (node.attrs?.src) {
          const caption = (node.attrs.caption ?? "").trim();
          push({ type: "image", src: node.attrs.src, alt: (node.attrs.alt ?? "").trim(), ...(caption ? { caption } : {}) }, index);
        }
        break;
      default:
        break;
    }
  });
  return { blocks, sources };
}

export const docToBlocks = (doc) => docToBlocksDetailed(doc).blocks;

/** Normalisasi blok (mis. dari API lama) ke bentuk keluaran editor: blocks -> doc -> blocks. Idempoten. */
export const normalizeBlocks = (blocks) => docToBlocks(blocksToDoc(blocks));
