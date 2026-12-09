/** "YYYY-MM-DD" -> { year, month } (string, tanpa Date agar bebas zona waktu). */
function parts(value) {
  const [year, month] = value.split("-");
  return { year, month };
}

/**
 * Periode tampilan journey dari tanggal API (endDate null = Present).
 * Education: "2018 – 2022" (en dash, tahun saja, Q47). Lainnya: "04/2024 — Present" (em dash).
 * @param {{ kind: string, startDate: string, endDate: string | null }} entry
 */
export function formatPeriod({ kind, startDate, endDate }) {
  const start = parts(startDate);
  const end = endDate ? parts(endDate) : null;
  if (kind === "Education") return `${start.year} – ${end ? end.year : "Sekarang"}`;
  return `${start.month}/${start.year} — ${end ? `${end.month}/${end.year}` : "Sekarang"}`;
}

/** Judul tampilan: pendidikan dengan GPA -> "Jurusan · GPA 3.70". */
export function formatJourneyTitle({ kind, title, gpa }) {
  return kind === "Education" && gpa ? `${title} · GPA ${gpa}` : title;
}

/** Tempat tampilan: sertifikasi dengan lokasi -> "Penyelenggara · Kota". */
export function formatJourneyPlace({ kind, place, location }) {
  return kind === "Certification" && location ? `${place} · ${location}` : place;
}
