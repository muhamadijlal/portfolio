/**
 * Bantu input `**tebal**` untuk teks About (murni, tanpa DOM; diuji terpisah dari komponen).
 */

/** Pecah teks menjadi segmen [{ text, bold }] dari penanda `**x**`. Penanda yang tidak tertutup tampil apa adanya. */
export function parseBold(text) {
  return text
    .split(/(\*\*[^*]+\*\*)/)
    .filter(Boolean)
    .map((part) => (/^\*\*[^*]+\*\*$/.test(part) ? { text: part.slice(2, -2), bold: true } : { text: part, bold: false }));
}

/** true bila jumlah penanda `**` ganjil (server menolak). */
export function hasUnpairedMarkers(text) {
  return ((text.match(/\*\*/g) ?? []).length % 2) === 1;
}

/** Apakah seleksi [start, end) sudah tertebal (dibungkus di luar seleksi, atau seleksi sendiri berpenanda). */
export function isSelectionBold(text, start, end) {
  if (start === end) return false;
  const outside = text.slice(start - 2, start) === "**" && text.slice(end, end + 2) === "**" && start >= 2;
  const inside = end - start >= 4 && text.slice(start, start + 2) === "**" && text.slice(end - 2, end) === "**";
  return outside || inside;
}

/**
 * Bungkus seleksi dengan `**`; tanpa seleksi menyisipkan `****` dengan kursor di tengah; seleksi yang sudah
 * tertebal dilepas pembungkusnya.
 * @returns {{ value: string, start: number, end: number }} teks baru dan seleksi baru
 */
export function toggleBold(text, start, end) {
  if (start === end) {
    return { value: `${text.slice(0, start)}****${text.slice(end)}`, start: start + 2, end: start + 2 };
  }
  if (start >= 2 && text.slice(start - 2, start) === "**" && text.slice(end, end + 2) === "**") {
    return { value: text.slice(0, start - 2) + text.slice(start, end) + text.slice(end + 2), start: start - 2, end: end - 2 };
  }
  if (end - start >= 4 && text.slice(start, start + 2) === "**" && text.slice(end - 2, end) === "**") {
    return { value: text.slice(0, start) + text.slice(start + 2, end - 2) + text.slice(end), start, end: end - 4 };
  }
  return { value: `${text.slice(0, start)}**${text.slice(start, end)}**${text.slice(end)}`, start: start + 2, end: end + 2 };
}
