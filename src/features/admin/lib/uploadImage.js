import { ApiError } from "../services/ApiError.js";
import { API_BASE_URL } from "../services/apiClient.js";

export const MAX_IMAGE_BYTES = 5 * 1024 * 1024;
const ALLOWED_TYPES = ["image/jpeg", "image/png", "image/webp"];
const ALLOWED_EXT = /\.(jpe?g|png|webp)$/i;
export const IMAGE_ACCEPT = ALLOWED_TYPES.join(",");
export const IMAGE_HINT = "jpg, png, atau webp, maksimum 5 MB";

/** Path relatif server (`/uploads/<uuid>.webp`) -> URL absolut untuk <img>. URL lain dibiarkan. */
export function resolveUploadUrl(value) {
  if (!value) return null;
  return value.startsWith("/uploads/") ? `${API_BASE_URL}${value}` : value;
}

/** Cek cepat di klien (hanya untuk UX; server tetap menentukan). Mengembalikan pesan atau null. */
export function checkImageFile(file) {
  const typeOk = file.type ? ALLOWED_TYPES.includes(file.type) : ALLOWED_EXT.test(file.name);
  if (!typeOk) return `Berkas ditolak: hanya ${IMAGE_HINT}.`;
  if (file.size > MAX_IMAGE_BYTES) return "Berkas ditolak: ukuran lebih dari 5 MB.";
  if (file.size === 0) return "Berkas kosong.";
  return null;
}

/** Pesan error unggah yang jelas per status (413/415/422), selain itu pesan dari server/jaringan. */
export function uploadErrorMessage(error) {
  if (!(error instanceof ApiError)) return "Unggah gagal. Coba lagi.";
  if (error.status === 413) return "Berkas terlalu besar. Maksimum 5 MB.";
  if (error.status === 415) return `Jenis berkas tidak didukung. Hanya ${IMAGE_HINT}.`;
  if (error.status === 422) return error.details?.file?.[0] ?? "Berkas bukan gambar yang valid atau rusak.";
  return error.message;
}
