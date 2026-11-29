/** Validasi klien ringan (hanya untuk UX; server tetap sumber kebenaran). Mengembalikan pesan atau null. */

export function checkText(value, { required = false, max }) {
  const v = (value ?? "").trim();
  if (required && !v) return "Wajib diisi";
  if (max && v.length > max) return `Maksimal ${max} karakter`;
  return null;
}

export function checkEmail(value, max) {
  const base = checkText(value, { required: true, max });
  if (base) return base;
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim()) ? null : "Format email tidak valid";
}

/** Telepon opsional: 7-20 karakter, angka/spasi/+/-/./kurung, minimal 7 digit. Pesan tidak memuat nilainya. */
export function checkPhone(value) {
  const v = (value ?? "").trim();
  if (!v) return null;
  if (v.length < 7) return "Minimal 7 karakter";
  if (v.length > 20) return "Maksimal 20 karakter";
  if (!/^\+?[0-9][0-9 ()\-.]*$/.test(v)) return "Hanya angka, spasi, +, -, ., dan tanda kurung";
  if (v.replace(/\D/g, "").length < 7) return "Minimal 7 digit";
  return null;
}

/** href tautan sosial: key email -> mailto:alamat@email; lainnya http(s) absolut. */
export function checkSocialHref(key, href, max) {
  const base = checkText(href, { required: true, max });
  if (base) return base;
  const v = href.trim();
  if (key === "email") return /^mailto:[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v) ? null : "Untuk email, gunakan mailto:alamat@email";
  return /^https?:\/\/[^\s/]+/i.test(v) ? null : "Harus diawali http:// atau https://";
}

/** Label ringkasan error untuk kunci berjalur seperti `roles.2` -> "Peran 3". */
export function labelsFor(errors, base, indexed = {}) {
  const out = {};
  for (const key of Object.keys(errors)) {
    const m = /^(\w+)\.(\d+)$/.exec(key);
    if (m && indexed[m[1]]) out[key] = `${indexed[m[1]]} ${Number(m[2]) + 1}`;
    else out[key] = base[key] ?? key;
  }
  return out;
}
