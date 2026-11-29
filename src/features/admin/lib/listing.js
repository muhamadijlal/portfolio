/** Logika murni daftar admin: lensa Situs/CV/Keduanya, penempatan, pengelompokan, dan perpindahan urutan. */

export const CV_GROUP_LABELS = { BACKEND: "Backend", FRONTEND: "Frontend", DATABASE: "Database", TOOLS: "Tools" };
export const PLACEMENT_LABEL = { site: "Situs", both: "Situs + CV", cv: "CV saja" };

export const LENS_ITEMS = [
  { id: "site", label: "Situs" },
  { id: "cv", label: "CV" },
  { id: "both", label: "Keduanya" },
];
export const STATUS_ITEMS = [
  { id: "all", label: "Semua" },
  { id: "active", label: "Aktif" },
  { id: "draft", label: "Draf" },
];

export const parseLens = (v) => (v === "site" || v === "cv" ? v : "both");
export const parseStatus = (v) => (v === "active" || v === "draft" ? v : "all");

/** show_in_site / show_in_cv -> "site" | "both" | "cv" (UX-1 6.2). */
export const placementOf = (row) => (row.showInSite === false ? "cv" : row.showInCv ? "both" : "site");
export const fromPlacement = (placement) => ({ showInSite: placement !== "cv", showInCv: placement !== "site" });

export const bySort = (field) => (a, b) => (a[field] ?? 0) - (b[field] ?? 0) || a.id - b.id;
export const matchStatus = (row, status) => status === "all" || (status === "active" ? row.isActive : !row.isActive);

/**
 * Kelompok baris tech stack menurut lensa. `orderable` = bisa diurut (lensa Situs atau CV, bukan Keduanya).
 * Kelompok: { key, title, rows } (rows sudah terurut). Lensa CV: satu kelompok per `cvGroup` (urutan enum dari /meta).
 * Lensa Keduanya: baris situs dahulu, baris khusus-CV di kelompok "Khusus CV" paling bawah.
 */
export function techStackGroups(items, lens, cvGroupOrder, status = "all") {
  const keep = (r) => matchStatus(r, status);
  if (lens === "site") {
    return [{ key: "site", title: null, rows: items.filter((r) => r.showInSite && keep(r)).sort(bySort("sortOrder")) }];
  }
  if (lens === "cv") {
    return cvGroupOrder
      .map((g) => ({
        key: g,
        title: CV_GROUP_LABELS[g] ?? g,
        rows: items.filter((r) => r.showInCv && r.cvGroup === g && keep(r)).sort(bySort("cvSortOrder")),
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

/** Muatan PUT /order untuk satu kelompok tech stack. Lensa Keduanya tidak bisa diurut. */
export function techStackOrderPayload(lens, groupKey, ids) {
  if (lens === "site") return { lens: "site", ids };
  if (lens === "cv") return { lens: "cv", cvGroup: groupKey, ids };
  throw new Error("Lensa Keduanya tidak bisa diurut");
}

/** Geser `id` sebanyak `delta` posisi di dalam `ids` (tanpa mengubah array asli). Null bila di luar batas. */
export function moveId(ids, id, delta) {
  const i = ids.indexOf(id);
  const j = i + delta;
  if (i < 0 || j < 0 || j >= ids.length) return null;
  const next = [...ids];
  [next[i], next[j]] = [next[j], next[i]];
  return next;
}

export const sameIds = (a, b) => a.length === b.length && a.every((v, i) => v === b[i]);
export const pad2 = (n) => String(n).padStart(2, "0");
