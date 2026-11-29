import { isSafeHref } from "@/lib/markedText.js";
import { normalizeBlocks } from "./blockDoc.js";
import { SLUG_PATTERN } from "./slug.js";
import { checkText } from "./validation.js";

/**
 * Logika murni tulisan blog admin: nilai form <-> body API, validasi klien (UX saja; server sumber kebenaran).
 * Isi artikel (`content`) di nilai form = blok API siap kirim (keluaran `docToBlocks` editor TipTap; lihat blockDoc.js).
 * Kontrak blok: ../portfolio-api/docs/api.md "Tulisan blog". Batas dari `meta.limits.blogPost` dan `meta.limits.blog`;
 * allowlist bahasa dari `meta.codeLanguages`.
 */

/** Nama pendek untuk label error dan pratinjau. */
export const BLOCK_NAME = { p: "Paragraf", h2: "H2", h3: "H3", list: "Daftar", code: "Kode", quote: "Kutipan", image: "Gambar" };

const FIELD_LABEL = {
  text: "Teks",
  items: "Daftar",
  lang: "Bahasa",
  code: "Kode",
  src: "Gambar",
  alt: "Teks alternatif",
  caption: "Keterangan",
  type: "Tipe",
  marks: "Format teks",
  href: "Alamat tautan",
};

export const EMPTY_POST = { title: "", slug: "", excerpt: "", categoryId: "", tone: "slate", coverImage: "", content: [], isActive: false };

/** DTO admin -> nilai form. `categoryId` string agar cocok dengan <select>; isi artikel dinormalkan ke bentuk keluaran editor. */
export function fromPost(dto) {
  return {
    title: dto.title,
    slug: dto.slug ?? "",
    excerpt: dto.excerpt ?? "",
    categoryId: dto.categoryId == null ? "" : String(dto.categoryId),
    tone: dto.tone ?? "slate",
    coverImage: dto.coverImage ?? "",
    content: normalizeBlocks(dto.content ?? []),
    isActive: dto.isActive,
  };
}

/** Nilai form -> body POST/PUT penuh (PUT = penggantian penuh; `isActive` wajib). */
export function toPostBody(v) {
  return {
    title: v.title.trim(),
    slug: v.slug.trim(),
    excerpt: v.excerpt.trim(),
    categoryId: Number(v.categoryId),
    tone: v.tone,
    coverImage: v.coverImage || null,
    content: v.content,
    isActive: v.isActive,
  };
}

/** Masalah format inline (marks) satu teks; `prefix` mis. "" atau "items.2.". */
function markProblems(marks, blog, prefix, put) {
  const max = blog.marksMax ?? 100;
  const hrefMax = blog.linkHref ?? 2048;
  if ((marks ?? []).length > max) put(`${prefix}marks`, `Maksimal ${max} format teks per blok`);
  (marks ?? []).forEach((m, j) => {
    if (m.type !== "link") return;
    if (!isSafeHref(m.href)) put(`${prefix}marks.${j}.href`, "Tautan harus https:// yang valid");
    else if (m.href.length > hrefMax) put(`${prefix}marks.${j}.href`, `Maksimal ${hrefMax} karakter`);
  });
}

/**
 * Masalah satu blok API -> { [path]: pesan } (kunci sama dengan jalur 422: text, items.N, marks.J.href, lang, code, src, alt, caption).
 * Dipakai validasi simpan dan pratinjau (blok bermasalah tidak dikirim ke PostContent).
 * @param {object} block blok API (keluaran docToBlocks)
 * @param {{ blog: object, langs: string[] }} ctx `meta.limits.blog` dan nilai bahasa yang diizinkan
 */
export function blockProblems(block, { blog, langs }) {
  const e = {};
  const put = (k, msg) => msg && (e[k] = msg);
  switch (block.type) {
    case "p":
      put("text", checkText(block.text, { required: true, max: blog.textBlock }));
      markProblems(block.marks, blog, "", put);
      break;
    case "h2":
    case "h3":
      put("text", checkText(block.text, { required: true, max: blog.headingBlock }));
      break;
    case "quote":
      put("text", checkText(block.text, { required: true, max: blog.quoteBlock }));
      markProblems(block.marks, blog, "", put);
      break;
    case "list":
      if (block.items.length === 0) e.items = "Minimal 1 item";
      else if (block.items.length > blog.listItemsMax) e.items = `Maksimal ${blog.listItemsMax} item`;
      block.items.forEach((it, i) => {
        const item = typeof it === "string" ? { text: it } : it;
        put(`items.${i}`, checkText(item.text, { required: true, max: blog.listItem }));
        markProblems(item.marks, blog, `items.${i}.`, put);
      });
      break;
    case "code":
      if (!langs.includes(block.lang)) e.lang = "Pilih bahasa dari daftar";
      if (block.code.trim() === "") e.code = "Wajib diisi";
      else if (block.code.length > blog.codeBlock) e.code = `Maksimal ${blog.codeBlock} karakter`;
      break;
    case "image":
      if (!block.src) e.src = "Unggah gambar dulu";
      put("alt", checkText(block.alt, { required: true, max: blog.imageAlt }));
      put("caption", checkText(block.caption, { max: blog.imageCaption }));
      break;
    default:
      e.type = "Tipe blok tidak dikenal";
  }
  return e;
}

/** Validasi klien tulisan. `ctx` = { post: meta.limits.blogPost, blog: meta.limits.blog, langs } */
export function validatePost(v, ctx) {
  const e = {};
  const put = (k, msg) => msg && (e[k] = msg);
  put("title", checkText(v.title, { required: true, max: ctx.post.title }));
  put("slug", checkText(v.slug, { required: true, max: ctx.post.slug }));
  if (!e.slug && !SLUG_PATTERN.test(v.slug.trim())) e.slug = "Gunakan huruf kecil, angka, dan tanda hubung tunggal (mis. tutorial-react)";
  put("excerpt", checkText(v.excerpt, { required: true, max: ctx.post.excerpt }));
  if (!v.categoryId) e.categoryId = "Pilih kategori";
  if (v.content.length > ctx.blog.maxBlocks) e.content = `Maksimal ${ctx.blog.maxBlocks} blok`;
  else if (v.isActive && v.content.length === 0) e.content = "Tulisan aktif wajib punya minimal satu blok";
  v.content.forEach((b, i) => {
    for (const [field, msg] of Object.entries(blockProblems(b, ctx))) e[`content.${i}.${field}`] = msg;
  });
  if (!e.content && JSON.stringify(v.content).length > ctx.blog.maxContentChars) e.content = `Isi artikel terlalu besar (maks ${ctx.blog.maxContentChars} karakter)`;
  return e;
}

/** Indeks blok dari kunci error `content.<i>...` (null bila bukan kunci blok). */
export function blockIndexOf(key) {
  const m = /^content\.(\d+)(?:\.|$)/.exec(key);
  return m ? Number(m[1]) : null;
}

const snippet = (b) => {
  const t = typeof b?.text === "string" ? b.text.replace(/\s+/g, " ") : "";
  return t ? ` "${t.length > 28 ? `${t.slice(0, 28)}...` : t}"` : "";
};

/** Label ringkasan error: `content.3.alt` -> `Blok 4 (Gambar): Teks alternatif`. */
export function postErrorLabels(errors, content) {
  const base = { title: "Judul", slug: "Slug", excerpt: "Ringkasan", categoryId: "Kategori", tone: "Tone", coverImage: "Cover", content: "Isi artikel", isActive: "Status" };
  const out = {};
  for (const key of Object.keys(errors)) {
    const i = blockIndexOf(key);
    if (i === null) {
      out[key] = base[key] ?? key;
      continue;
    }
    const block = content[i];
    const where = `Blok ${i + 1}${block ? ` (${BLOCK_NAME[block.type] ?? block.type}${snippet(block)})` : ""}`;
    const path = key.split(".").slice(2);
    const itemNo = path[0] === "items" && /^\d+$/.test(path[1] ?? "") ? ` ${Number(path[1]) + 1}` : "";
    const inMarks = path.includes("marks");
    const name = path.find((p) => FIELD_LABEL[p] && p !== "marks" && p !== "href") ?? path.find((p) => FIELD_LABEL[p]);
    const field = name ? `${FIELD_LABEL[name]}${itemNo}${inMarks && name !== "marks" ? " (format teks)" : ""}` : null;
    out[key] = field ? `${where}: ${field}` : where;
  }
  return out;
}

/**
 * Pembagian blok untuk pratinjau: segmen berurutan { kind: "valid", blocks } (dikirim ke PostContent) dan
 * { kind: "invalid", index, block, reason } untuk blok yang belum lolos validasi klien.
 */
export function previewSegments(content, ctx) {
  const out = [];
  content.forEach((b, i) => {
    const problems = blockProblems(b, ctx);
    const reason = Object.values(problems)[0];
    if (reason) {
      out.push({ kind: "invalid", index: i, block: b, reason });
      return;
    }
    const last = out[out.length - 1];
    if (last?.kind === "valid") last.blocks.push(b);
    else out.push({ kind: "valid", blocks: [b] });
  });
  return out;
}

/** Pesan konfirmasi simpan bila status berubah (UX-1 4.3); null bila status tidak berubah. */
export function postVisibilityChange(saved, v) {
  if (saved.isActive && !v.isActive) return "Tulisan ini akan ditarik dari situs publik setelah disimpan. Tanggal terbit tetap tercatat dan slug bisa diubah lagi.";
  if (!saved.isActive && v.isActive) {
    return saved.publishedAt
      ? "Tulisan ini akan tampil di situs publik dan slug dikunci lagi. Tanggal terbit pertama dipertahankan."
      : "Tulisan ini akan tampil di situs publik, slug dikunci, dan tanggal terbit dicatat otomatis (pertama kali).";
  }
  return null;
}
