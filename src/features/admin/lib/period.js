/** Periode journey: form (bulan + tahun) <-> API ("YYYY-MM"). Fungsi murni. */

export const MONTHS = ["Januari", "Februari", "Maret", "April", "Mei", "Juni", "Juli", "Agustus", "September", "Oktober", "November", "Desember"];
export const EDUCATION = "Education";

/** "2024-04" -> { month: "04", year: "2024" }; null/kosong -> { month: "", year: "" }. */
export function splitYm(ym) {
  const m = /^(\d{4})-(\d{2})$/.exec(ym ?? "");
  return m ? { month: m[2], year: m[1] } : { month: "", year: "" };
}

const validYear = (y) => /^\d{4}$/.test(y) && Number(y) >= 1970 && Number(y) <= 2199;

/**
 * Nilai form -> { startDate, endDate } untuk API. Pendidikan tahun saja: mulai YYYY-01, selesai YYYY-12.
 * `ongoing` atau selesai kosong -> endDate null (Present).
 */
export function toApiDates(v) {
  const edu = v.kind === EDUCATION;
  const startDate = `${v.startYear.trim()}-${edu ? "01" : v.startMonth}`;
  const endDate = v.ongoing || !v.endYear.trim() ? null : `${v.endYear.trim()}-${edu ? "12" : v.endMonth}`;
  return { startDate, endDate };
}

/** Validasi klien (UX saja): kunci `startDate` / `endDate`, sama dengan kunci error server. */
export function validatePeriod(v) {
  const edu = v.kind === EDUCATION;
  const errors = {};
  if (!validYear(v.startYear.trim())) errors.startDate = "Tahun mulai 4 digit (1970-2199)";
  else if (!edu && !v.startMonth) errors.startDate = "Pilih bulan mulai";

  if (!v.ongoing) {
    if (!validYear(v.endYear.trim())) errors.endDate = "Tahun selesai 4 digit (1970-2199), atau centang Masih berlangsung";
    else if (!edu && !v.endMonth) errors.endDate = "Pilih bulan selesai";
  }
  if (!errors.startDate && !errors.endDate && !v.ongoing) {
    const { startDate, endDate } = toApiDates(v);
    if (endDate < startDate) errors.endDate = "Tanggal selesai tidak boleh sebelum tanggal mulai";
  }
  return errors;
}

/** Teks periode seperti di situs/CV: "04/2024 — Present", pendidikan "2018 — 2022". Kosong bila belum lengkap. */
export function formatPeriod(kind, startDate, endDate) {
  const s = splitYm(startDate);
  if (!s.year) return "";
  const e = splitYm(endDate);
  if (kind === EDUCATION) return `${s.year} — ${e.year || "Present"}`;
  return `${s.month}/${s.year} — ${e.year ? `${e.month}/${e.year}` : "Present"}`;
}
