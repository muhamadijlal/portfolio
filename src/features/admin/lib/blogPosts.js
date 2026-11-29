import { SLUG_PATTERN } from "./slug.js";
import { checkText } from "./validation.js";

/**
 * Logika murni tulisan blog admin: tipe blok, operasi daftar blok, nilai form <-> body API, validasi klien (UX saja;
 * server sumber kebenaran). Kontrak blok: ../portfolio-api/docs/api.md "Tulisan blog". Batas dari `meta.limits.blogPost`
 * dan `meta.limits.blog`; allowlist bahasa dari `meta.codeLanguages`.
 */

export const BLOCK_TYPES = [
  { type: "p", label: "Paragraf" },
  { type: "h2", label: "Judul bagian (H2)" },
  { type: "h3", label: "Judul sub-bagian (H3)" },
  { type: "list", label: "Daftar" },
  { type: "code", label: "Kode" },
  { type: "quote", label: "Kutipan" },
  { type: "image", label: "Gambar" },
];
/** Nama pendek untuk pengumuman, label error, dan header blok. */
export const BLOCK_NAME = { p: "Paragraf", h2: "H2", h3: "H3", list: "Daftar", code: "Kode", quote: "Kutipan", image: "Gambar" };

const FIELD_LABEL = { text: "Teks", items: "Daftar", lang: "Bahasa", code: "Kode", src: "Gambar", alt: "Teks alternatif", caption: "Keterangan", type: "Tipe" };

let seq = 0;
/** Kunci React stabil per blok di editor; dibuang saat membuat body API. */
const nextUid = () => `blk${++seq}`;

/** Blok baru yang kosong; bahasa kode default `text`. */
export function newBlock(type) {
  const base = { uid: nextUid(), type };
  switch (type) {
    case "list": return { ...base, items: [""] };
    case "code": return { ...base, lang: "text", code: "" };
    case "image": return { ...base, src: "", alt: "", caption: "" };
    default: return { ...base, text: "" };
  }
}

/** Blok dari API -> blok editor (field opsional diisi string kosong). */
export function fromBlock(b) {
  const base = { uid: nextUid(), type: b.type };
  switch (b.type) {
    case "list": return { ...base, items: [...(b.items ?? [])] };
    case "code": return { ...base, lang: b.lang ?? "text", code: b.code ?? "" };
    case "image": return { ...base, src: b.src ?? "", alt: b.alt ?? "", caption: b.caption ?? "" };
    default: return { ...base, text: b.text ?? "" };
  }
}

/** Blok editor -> blok API (tanpa uid; teks di-trim kecuali `code`; caption kosong dibuang). */
export function toBlock(b) {
  switch (b.type) {
    case "list": return { type: "list", items: b.items.map((s) => s.trim()) };
    case "code": return { type: "code", lang: b.lang, code: b.code };
    case "image": {
      const caption = b.caption.trim();
      return { type: "image", src: b.src, alt: b.alt.trim(), ...(caption ? { caption } : {}) };
    }
    default: return { type: b.type, text: b.text.trim() };
  }
}

/** Sisipkan `block` pada indeks `index` (0 = paling atas, length = paling bawah). */
export function insertAt(blocks, index, block) {
  return [...blocks.slice(0, index), block, ...blocks.slice(index)];
}
export const removeAt = (blocks, index) => blocks.filter((_, i) => i !== index);
/** Geser blok `index` sebanyak `delta`; null bila di luar batas. */
export function moveBlock(blocks, index, delta) {
  const j = index + delta;
  if (index < 0 || index >= blocks.length || j < 0 || j >= blocks.length) return null;
  const next = [...blocks];
  [next[index], next[j]] = [next[j], next[index]];
  return next;
}

export const EMPTY_POST = { title: "", slug: "", excerpt: "", categoryId: "", tone: "slate", coverImage: "", content: [], isActive: false };

/** DTO admin -> nilai form. `categoryId` string agar cocok dengan <select>. */
export function fromPost(dto) {
  return {
    title: dto.title,
    slug: dto.slug ?? "",
    excerpt: dto.excerpt ?? "",
    categoryId: dto.categoryId == null ? "" : String(dto.categoryId),
    tone: dto.tone ?? "slate",
    coverImage: dto.coverImage ?? "",
    content: (dto.content ?? []).map(fromBlock),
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
    content: v.content.map(toBlock),
    isActive: v.isActive,
  };
}

/**
 * Masalah satu blok -> { [field]: pesan } (kunci field sama dengan jalur 422: text, items, items.N, lang, code, src, alt, caption).
 * Dipakai validasi simpan dan pratinjau (blok bermasalah tidak dikirim ke PostContent).
 * @param {object} block blok editor
 * @param {{ blog: object, langs: string[] }} ctx `meta.limits.blog` dan nilai bahasa yang diizinkan
 */
export function blockProblems(block, { blog, langs }) {
  const e = {};
  const put = (k, msg) => msg && (e[k] = msg);
  switch (block.type) {
    case "p":
      put("text", checkText(block.text, { required: true, max: blog.textBlock }));
      break;
    case "h2":
    case "h3":
      put("text", checkText(block.text, { required: true, max: blog.headingBlock }));
      break;
    case "quote":
      put("text", checkText(block.text, { required: true, max: blog.quoteBlock }));
      break;
    case "list":
      if (block.items.length === 0) e.items = "Minimal 1 item";
      else if (block.items.length > blog.listItemsMax) e.items = `Maksimal ${blog.listItemsMax} item`;
      block.items.forEach((s, i) => put(`items.${i}`, checkText(s, { required: true, max: blog.listItem })));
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
  if (!e.content && JSON.stringify(v.content.map(toBlock)).length > ctx.blog.maxContentChars) e.content = `Isi artikel terlalu besar (maks ${ctx.blog.maxContentChars} karakter)`;
  return e;
}

/** Error berjalur `content.<i>.<field>` -> { [field]: pesan } untuk blok ke-`index` (`content.<i>` saja -> `_`). */
export function blockErrors(errors, index) {
  const prefix = `content.${index}`;
  const out = {};
  for (const [key, msg] of Object.entries(errors)) {
    if (key === prefix) out._ = msg;
    else if (key.startsWith(`${prefix}.`)) out[key.slice(prefix.length + 1)] = msg;
  }
  return out;
}

/** Peta { [N]: pesan } untuk `items.N` pada satu blok daftar. */
export function itemErrors(fieldErrors) {
  const out = {};
  for (const [key, msg] of Object.entries(fieldErrors)) {
    const m = /^items\.(\d+)$/.exec(key);
    if (m) out[Number(m[1])] = msg;
  }
  return out;
}

/** Label ringkasan error: `content.3.alt` -> "Blok 4 (Gambar): Teks alternatif". */
export function postErrorLabels(errors, content) {
  const base = { title: "Judul", slug: "Slug", excerpt: "Ringkasan", categoryId: "Kategori", tone: "Tone", coverImage: "Cover", content: "Isi artikel", isActive: "Status" };
  const out = {};
  for (const key of Object.keys(errors)) {
    const m = /^content\.(\d+)(?:\.(\w+)(?:\.(\d+))?)?$/.exec(key);
    if (!m) {
      out[key] = base[key] ?? key;
      continue;
    }
    const i = Number(m[1]);
    const type = content[i]?.type;
    const where = `Blok ${i + 1}${type ? ` (${BLOCK_NAME[type]})` : ""}`;
    const field = m[2] ? FIELD_LABEL[m[2]] ?? m[2] : null;
    out[key] = field ? `${where}: ${field}${m[3] !== undefined ? ` ${Number(m[3]) + 1}` : ""}` : where;
  }
  return out;
}

/**
 * Pembagian blok untuk pratinjau: segmen berurutan { kind: "valid", blocks } (dikirim ke PostContent, tanpa uid) dan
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
    if (last?.kind === "valid") last.blocks.push(toBlock(b));
    else out.push({ kind: "valid", blocks: [toBlock(b)] });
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
