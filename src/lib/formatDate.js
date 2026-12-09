const MONTHS = ["Jan", "Feb", "Mar", "Apr", "Mei", "Jun", "Jul", "Agu", "Sep", "Okt", "Nov", "Des"];

/**
 * "YYYY-MM-DD" / "YYYY-MM" → "12 Jan 2026" / "Jan 2026". Nilai lain (mis. placeholder) dikembalikan apa adanya.
 * @param {string} value
 */
export function formatDate(value) {
  const match = /^(\d{4})-(\d{2})(?:-(\d{2}))?$/.exec(value ?? "");
  if (!match) return value;
  const [, year, month, day] = match;
  const label = `${MONTHS[Number(month) - 1]} ${year}`;
  return day ? `${Number(day)} ${label}` : label;
}
