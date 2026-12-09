import { InlineNotice } from "./InlineNotice";
import { findSensitive } from "../lib/sensitiveText.js";

/** Peringatan lunak (tidak memblokir Simpan) bila teks tampak memuat data sensitif (UX-2 bagian 9). */
export function SensitiveNotice({ text }) {
  const kinds = findSensitive(text);
  if (kinds.length === 0) return null;
  return <InlineNotice tone="warning">Teks ini tampak memuat {kinds.join(", ")}. Periksa sebelum menyimpan.</InlineNotice>;
}
