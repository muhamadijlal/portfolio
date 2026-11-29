import { ApiError } from "./ApiError.js";

/**
 * Ubah error API menjadi bentuk untuk form: `fields` (pesan pertama per field, dari 422) dan `general`.
 * @param {unknown} error
 * @returns {{ fields: Record<string, string>, general: string|null }}
 */
export function toFormErrors(error) {
  if (!(error instanceof ApiError)) return { fields: {}, general: "Terjadi kesalahan. Coba lagi." };

  if (error.status === 422 && error.details) {
    const fields = {};
    for (const [name, messages] of Object.entries(error.details)) fields[name] = messages?.[0] ?? "Tidak valid";
    return { fields, general: null };
  }
  if (error.status === 429) {
    const wait = error.retryAfter ? ` Coba lagi sekitar ${Math.max(1, Math.ceil(error.retryAfter / 60))} menit lagi.` : " Coba lagi nanti.";
    return { fields: {}, general: `Terlalu banyak percobaan.${wait}` };
  }
  if (error.status === 401) return { fields: {}, general: error.message };
  return { fields: {}, general: error.message };
}
