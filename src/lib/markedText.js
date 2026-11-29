import { createElement, Fragment } from "react";

/**
 * Teks dengan format inline (marks) -> node React. Murni dan tanpa dangerouslySetInnerHTML: semua teks dirender
 * sebagai string React. Kontrak: ../portfolio-api/docs/api.md 6.6 "Marks inline".
 *
 * mark = { type: "bold" | "italic" | "code" | "link", from, to, href? }; from/to = indeks UTF-16 pada `text`.
 */

export const INLINE_CODE_CLASS = "rounded-md border border-line bg-card px-1.5 py-0.5 font-mono text-[0.86em] text-ink";
const LINK_CLASS = "text-ink underline decoration-dim underline-offset-4 hover:decoration-ink";
const TYPES = new Set(["bold", "italic", "code", "link"]);

/** Hanya https:// tanpa spasi/karakter kontrol/kredensial (selaras dengan server; pertahanan berlapis di klien). */
export function isSafeHref(href) {
  if (typeof href !== "string" || href.length > 2048) return false;
  if (!/^https:\/\//i.test(href) || /[\s\u0000-\u001F\u007F]/.test(href)) return false;
  try {
    const u = new URL(href);
    return u.protocol === "https:" && u.hostname !== "" && !u.username && !u.password;
  } catch {
    return false;
  }
}

const splitsPair = (t, i) => i > 0 && i < t.length && /[\uDC00-\uDFFF]/.test(t[i]) && /[\uD800-\uDBFF]/.test(t[i - 1]);

/** Mark yang aman dipakai: tipe dikenal, bilangan bulat, 0 <= from < to <= panjang, tidak memotong pasangan surrogate. */
function usableMarks(text, marks) {
  if (!Array.isArray(marks)) return [];
  return marks.filter(
    (m) =>
      m &&
      TYPES.has(m.type) &&
      Number.isInteger(m.from) &&
      Number.isInteger(m.to) &&
      m.from >= 0 &&
      m.to > m.from &&
      m.to <= text.length &&
      !splitsPair(text, m.from) &&
      !splitsPair(text, m.to),
  );
}

/**
 * Pecah `text` di semua batas from/to. Hasil: [{ text, bold, italic, code, link }] berurutan, `link` = mark link
 * (https saja; selain itu null, teksnya tampil polos) atau null.
 */
export function splitMarkedText(text, marks) {
  const usable = usableMarks(text, marks);
  const cuts = new Set([0, text.length]);
  for (const m of usable) {
    cuts.add(m.from);
    cuts.add(m.to);
  }
  const points = [...cuts].sort((a, b) => a - b);
  const out = [];
  for (let k = 0; k < points.length - 1; k++) {
    const a = points[k];
    const b = points[k + 1];
    const active = usable.filter((m) => m.from <= a && m.to >= b);
    const link = active.find((m) => m.type === "link" && isSafeHref(m.href)) ?? null;
    out.push({
      text: text.slice(a, b),
      bold: active.some((m) => m.type === "bold"),
      italic: active.some((m) => m.type === "italic"),
      code: active.some((m) => m.type === "code"),
      link,
    });
  }
  return out;
}

/** Bentuk lama (tanpa kunci `marks`): `kode` di dalam backtick menjadi <code>. */
function legacyText(text) {
  return text.split(/(`[^`]+`)/).map((part, i) =>
    part.startsWith("`") ? createElement("code", { key: i, className: INLINE_CODE_CLASS }, part.slice(1, -1)) : part,
  );
}

function innerNode(seg, key) {
  let node = seg.text;
  // Urutan konsisten: link terluar, lalu bold, italic, code (terdalam).
  if (seg.code) node = createElement("code", { className: INLINE_CODE_CLASS }, node);
  if (seg.italic) node = createElement("em", null, node);
  if (seg.bold) node = createElement("strong", { className: "font-semibold text-ink" }, node);
  return createElement(Fragment, { key }, node);
}

/**
 * @param {string} text
 * @param {Array|undefined} marks `undefined` = bentuk lama (backtick di-parse); array (boleh kosong) = teks polos + marks
 */
export function renderMarkedText(text, marks) {
  if (marks === undefined || marks === null) return legacyText(text);
  const segs = splitMarkedText(text, marks);
  const nodes = [];
  for (let i = 0; i < segs.length; ) {
    const link = segs[i].link;
    if (!link) {
      nodes.push(innerNode(segs[i], i));
      i++;
      continue;
    }
    // Segmen berurutan di bawah link yang sama digabung dalam satu <a>.
    const start = i;
    const children = [];
    while (i < segs.length && segs[i].link === link) children.push(innerNode(segs[i], i++));
    nodes.push(createElement("a", { key: start, href: link.href, target: "_blank", rel: "noopener noreferrer nofollow", className: LINK_CLASS }, children));
  }
  return nodes;
}
