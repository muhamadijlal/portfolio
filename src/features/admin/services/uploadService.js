import { api } from "./apiClient.js";

/**
 * `POST /api/admin/uploads` (multipart, field `file`). Mengembalikan path relatif `/uploads/<uuid>.webp`
 * atau melempar ApiError (413/415/422/401/403). Mengunggah bukan menyimpan: pemanggil menyimpan URL-nya.
 * @param {File} file
 * @returns {Promise<string>}
 */
export async function uploadImage(file) {
  const form = new FormData();
  form.append("file", file);
  const data = await api.post("/api/admin/uploads", form);
  return data.url;
}
