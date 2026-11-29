import { api } from "./apiClient.js";
import { ApiError } from "./ApiError.js";
import { toFormErrors } from "./errors.js";

/**
 * Kategori blog (BE-4c). Kontrak: ../portfolio-api/docs/api.md "Kategori blog". Body { name, slug }; respons
 * { id, name, slug, postCount, createdAt } urut nama. Tidak ada urutan/toggle.
 */
const PATH = "/api/admin/blog-categories";

export const listCategories = () => api.get(PATH);
export const createCategory = (body) => api.post(PATH, body);
export const updateCategory = (id, body) => api.put(`${PATH}/${id}`, body);
export const deleteCategory = (id) => api.delete(`${PATH}/${id}`);

/**
 * Error simpan -> { fields, general }. 422 dan 409 (nama/slug ganda: `details.name`/`details.slug`) menjadi
 * pesan per field; 409 tanpa field jatuh ke pesan umum.
 */
export function toCategoryErrors(error) {
  if (error instanceof ApiError && error.status === 409 && error.details) {
    const fields = {};
    for (const [name, messages] of Object.entries(error.details)) {
      const text = Array.isArray(messages) ? messages[0] : messages;
      if (name === "name" || name === "slug") fields[name] = text ?? error.message;
    }
    if (Object.keys(fields).length) return { fields, general: null };
  }
  return toFormErrors(error);
}

/** Pesan hapus yang gagal; 409 (masih dipakai tulisan) memakai pesan server apa adanya. */
export function toDeleteMessage(error) {
  if (error instanceof ApiError && error.status === 409) {
    const detail = error.details?._;
    return (Array.isArray(detail) ? detail[0] : detail) ?? error.message;
  }
  return toFormErrors(error).general;
}
