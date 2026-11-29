/**
 * Pemeriksa lunak isi sensitif (UX-2 bagian 9): hanya peringatan di klien, tidak memblokir Simpan dan tidak
 * menggantikan validasi server. Hasil tidak dikirim ke mana pun. Mengembalikan daftar jenis yang cocok.
 */
const CHECKS = [
  { kind: "alamat IP", test: (t) => /\b(?:\d{1,3}\.){3}\d{1,3}\b/.test(t) },
  { kind: "alamat internal (localhost / .local / .internal)", test: (t) => /\blocalhost\b|\b[\w-]+\.(?:local|internal)\b/i.test(t) },
  { kind: "kredensial atau token", test: (t) => /password\s*[=:]|\btoken\b|\bsecret\b|api[_-]?key|\bsk-[A-Za-z0-9]{8,}/i.test(t) },
  { kind: "nomor yang mirip nomor telepon", test: (t) => /\d{9,}|(?:\+\d|\b0\d)[\d\s().-]{7,}\d/.test(t) },
];

/** @param {string} text @returns {string[]} */
export function findSensitive(text) {
  if (!text) return [];
  return CHECKS.filter((c) => c.test(text)).map((c) => c.kind);
}
