import { bySort, fromPlacement, matchStatus, placementOf } from "./listing.js";
import { checkText } from "./validation.js";

/** Logika murni proyek admin: label enum, pengelompokan daftar per lensa, slug, nilai form <-> body API, validasi klien. */

export const PROJECT_TYPE_LABELS = { webapp: "Web App", dashboard: "Dashboard", integration: "Integration", personal: "Personal" };
export const TONE_LABELS = { crimson: "Crimson", cobalt: "Cobalt", sage: "Sage", coral: "Coral", sand: "Sand", slate: "Slate", mono: "Mono" };
export const SIZE_LABELS = { sm: "Kecil", lg: "Lebar" };
export const CV_SECTION_LABELS = { JMTO: "Project Experience (JMTO)", PERSONAL: "Personal Project", EARLIER: "Earlier projects" };

/** Saran slug dari judul: huruf kecil, tanpa diakritik, pemisah satu tanda hubung, dipotong ke batas. */
export function slugify(text, max = 100) {
  return String(text ?? "")
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, max)
    .replace(/-+$/g, "");
}

/**
 * Kelompok baris proyek menurut lensa: { key, title, rows }. Lensa Situs = satu kelompok (sort_order);
 * lensa CV = satu kelompok per `cvSection` (urutan enum dari /meta, cv_sort_order); lensa Keduanya = baris situs
 * lalu kelompok "Khusus CV" (tidak bisa diurut).
 */
export function projectGroups(items, lens, sectionOrder, status = "all") {
  const keep = (r) => matchStatus(r, status);
  if (lens === "site") return [{ key: "site", title: null, rows: items.filter((r) => r.showInSite && keep(r)).sort(bySort("sortOrder")) }];
  if (lens === "cv") {
    return sectionOrder
      .map((s) => ({
        key: s,
        title: CV_SECTION_LABELS[s] ?? s,
        rows: items.filter((r) => r.showInCv && r.cvSection === s && keep(r)).sort(bySort("cvSortOrder")),
      }))
      .filter((g) => g.rows.length > 0);
  }
  const site = items.filter((r) => r.showInSite && keep(r)).sort(bySort("sortOrder"));
  const cvOnly = items.filter((r) => !r.showInSite && keep(r)).sort(bySort("sortOrder"));
  return [
    { key: "site", title: cvOnly.length ? "Tampil di situs" : null, rows: site },
    ...(cvOnly.length ? [{ key: "cvonly", title: "Khusus CV", rows: cvOnly }] : []),
  ].filter((g) => g.rows.length > 0 || g.key === "site");
}

/** Muatan PUT /order untuk satu kelompok proyek. Lensa Keduanya tidak bisa diurut. */
export function projectOrderPayload(lens, groupKey, ids) {
  if (lens === "site") return { lens: "site", ids };
  if (lens === "cv") return { lens: "cv", cvSection: groupKey, ids };
  throw new Error("Lensa Keduanya tidak bisa diurut");
}

export const EMPTY_PROJECT = {
  title: "", slug: "", category: "", type: "", year: "", summary: "", stack: [],
  tone: "slate", size: "sm", isFeatured: false,
  role: "", overview: "", challenge: "", solution: "", highlights: [], links: [],
  image: "", isActive: false, placement: "site",
  cvSection: "", cvTitle: "", cvDescription: "",
};

/** DTO admin -> nilai form. */
export const fromProject = (dto) => ({
  title: dto.title,
  slug: dto.slug ?? "",
  category: dto.category ?? "",
  type: dto.type ?? "",
  year: dto.year ?? "",
  summary: dto.summary ?? "",
  stack: dto.stack ?? [],
  tone: dto.tone ?? "slate",
  size: dto.size ?? "sm",
  isFeatured: Boolean(dto.isFeatured),
  role: dto.role ?? "",
  overview: dto.overview ?? "",
  challenge: dto.challenge ?? "",
  solution: dto.solution ?? "",
  highlights: dto.highlights ?? [],
  links: (dto.links ?? []).map((l) => ({ label: l.label ?? "", href: l.href ?? l.url ?? "" })),
  image: dto.image ?? "",
  isActive: dto.isActive,
  placement: placementOf(dto),
  cvSection: dto.cvSection ?? "",
  cvTitle: dto.cvTitle ?? "",
  cvDescription: dto.cvDescription ?? "",
});

const orNull = (s) => (typeof s === "string" && s.trim() ? s.trim() : null);

/**
 * Nilai form -> body PUT/POST penuh. Field yang disembunyikan (situs saat "CV saja", CV saat "Situs saja")
 * tetap dikirim dengan nilainya agar tidak hilang; hanya `isFeatured` dipaksa false bila tidak tampil di situs
 * (server menolak `isFeatured` tanpa `showInSite`).
 */
export function toProjectBody(v) {
  const flags = fromPlacement(v.placement);
  return {
    title: v.title.trim(),
    slug: orNull(v.slug),
    category: orNull(v.category),
    type: v.type || null,
    year: orNull(v.year),
    summary: orNull(v.summary),
    stack: v.stack.map((s) => s.trim()),
    tone: v.tone,
    size: v.size,
    isFeatured: flags.showInSite && v.isFeatured,
    role: orNull(v.role),
    overview: orNull(v.overview),
    challenge: orNull(v.challenge),
    solution: orNull(v.solution),
    highlights: v.highlights.map((s) => s.trim()),
    links: v.links.map((l) => ({ label: l.label.trim(), href: l.href.trim() })),
    image: v.image || null,
    isActive: v.isActive,
    ...flags,
    cvSection: v.cvSection || null,
    cvTitle: orNull(v.cvTitle),
    cvDescription: orNull(v.cvDescription),
  };
}

/** Validasi klien (UX saja; server sumber kebenaran). `limits` = meta.limits.project. */
export function validateProject(v, limits) {
  const e = {};
  const put = (k, msg) => msg && (e[k] = msg);
  const site = v.placement !== "cv";
  const cv = v.placement !== "site";

  put("title", checkText(v.title, { required: true, max: limits.title }));
  if (site) {
    put("slug", checkText(v.slug, { required: true, max: limits.slug }));
    if (!e.slug && !/^[a-z0-9]+(-[a-z0-9]+)*$/.test(v.slug.trim())) e.slug = "Gunakan huruf kecil, angka, dan tanda hubung tunggal (mis. portal-data)";
    put("category", checkText(v.category, { required: true, max: limits.category }));
    if (!v.type) e.type = "Pilih tipe proyek";
    put("year", checkText(v.year, { required: true, max: limits.year }));
    put("summary", checkText(v.summary, { required: true, max: limits.summary }));
    if (v.stack.length > limits.stackMax) e.stack = `Maksimal ${limits.stackMax} teknologi`;
    v.stack.forEach((s, i) => put(`stack.${i}`, checkText(s, { required: true, max: limits.stackItem })));
    put("role", checkText(v.role, { max: limits.role }));
    put("overview", checkText(v.overview, { max: limits.overview }));
    put("challenge", checkText(v.challenge, { max: limits.challenge }));
    put("solution", checkText(v.solution, { max: limits.solution }));
    if (v.highlights.length > limits.highlightsMax) e.highlights = `Maksimal ${limits.highlightsMax} butir`;
    v.highlights.forEach((s, i) => put(`highlights.${i}`, checkText(s, { required: true, max: limits.highlightItem })));
    if (v.links.length > limits.linksMax) e.links = `Maksimal ${limits.linksMax} tautan`;
    v.links.forEach((l, i) => {
      put(`links.${i}.label`, checkText(l.label, { required: true, max: limits.linkLabel }));
      put(`links.${i}.href`, checkText(l.href, { required: true, max: limits.linkHref }) ?? (/^https?:\/\/[^\s/]+/i.test(l.href.trim()) ? null : "Harus diawali http:// atau https://"));
    });
  }
  if (cv) {
    if (!v.cvSection) e.cvSection = "Pilih bagian CV";
    put("cvTitle", checkText(v.cvTitle, { required: true, max: limits.cvTitle }));
    put("cvDescription", checkText(v.cvDescription, { max: limits.cvDescription }));
    if (v.cvSection && v.cvSection !== "EARLIER" && !v.cvDescription.trim()) e.cvDescription = "Wajib diisi untuk bagian ini";
  }
  return e;
}

/** Pesan konfirmasi bila simpan menghilangkan proyek dari situs atau CV (UX-1 7.2); null bila tidak. */
export function projectLosesVisibility(saved, v) {
  const parts = [];
  if (saved.isActive && saved.showInSite && !(v.isActive && v.placement !== "cv")) parts.push("situs publik");
  if (saved.isActive && saved.showInCv && !(v.isActive && v.placement !== "site")) parts.push("CV");
  return parts.length ? `Proyek ini akan hilang dari ${parts.join(" dan ")} setelah disimpan.` : null;
}

/**
 * Teks pratinjau butir CV "Judul. Deskripsi" (UX-4: Project Experience `judul.`, Personal Project `judul –`;
 * tidak menambah pemisah bila judul sudah berakhir tanda baca). Perkiraan; hasil akhir ditentukan template CV.
 */
export function cvPreviewText({ cvSection, cvTitle, cvDescription }) {
  const title = cvTitle.trim();
  if (!title) return "";
  const ends = /[.!?:;–—-]$/.test(title);
  const sep = ends ? "" : cvSection === "PERSONAL" ? " –" : ".";
  return [`${title}${sep}`, cvDescription.trim()].filter(Boolean).join(" ");
}

/** Label ringkasan error untuk kunci berjalur (stack.N, highlights.N, links.N.field). */
export function projectErrorLabels(errors, base) {
  const out = {};
  for (const key of Object.keys(errors)) {
    let m;
    if ((m = /^stack\.(\d+)$/.exec(key))) out[key] = `Teknologi ${Number(m[1]) + 1}`;
    else if ((m = /^highlights\.(\d+)$/.exec(key))) out[key] = `Butir sorotan ${Number(m[1]) + 1}`;
    else if ((m = /^links\.(\d+)\.(label|href)$/.exec(key))) out[key] = `Tautan ${Number(m[1]) + 1} (${m[2] === "label" ? "label" : "URL"})`;
    else out[key] = base[key] ?? key;
  }
  return out;
}

/** Peta error berindeks "prefix.N" -> { [N]: pesan } untuk OrderedTextList / TagInput. */
export function indexedErrors(errors, prefix) {
  const out = {};
  for (const [key, msg] of Object.entries(errors)) {
    const m = new RegExp(`^${prefix}\\.(\\d+)$`).exec(key);
    if (m) out[Number(m[1])] = msg;
  }
  return out;
}

/** Peta error "links.N.field" -> { [N]: { label?, href? } }. */
export function linkErrors(errors) {
  const out = {};
  for (const [key, msg] of Object.entries(errors)) {
    const m = /^links\.(\d+)\.(label|href|url)$/.exec(key);
    if (m) (out[Number(m[1])] ??= {})[m[2] === "url" ? "href" : m[2]] = msg;
    else if (/^links\.(\d+)$/.test(key)) (out[Number(key.split(".")[1])] ??= {}).href = msg;
  }
  return out;
}
