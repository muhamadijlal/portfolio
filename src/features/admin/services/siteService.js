import { api } from "./apiClient.js";

/** Kontrak: ../portfolio-api/docs/api.md bagian "Admin: CRUD konten situs". Semua mengembalikan `data` atau melempar ApiError. */

let metaPromise = null;
/** Batas panjang, enum, dan allowlist dari server (`GET /api/admin/meta`); di-cache per sesi halaman, bukan bila gagal. */
export function getAdminMeta() {
  metaPromise ??= api.get("/api/admin/meta").catch((e) => {
    metaPromise = null;
    throw e;
  });
  return metaPromise;
}

export const getSiteSettings = () => api.get("/api/admin/site-settings");

/** PATCH parsial: kirim hanya field bagian yang disimpan. */
export const updateSiteSettings = (patch) => api.patch("/api/admin/site-settings", patch);

export const getSocialLinks = () => api.get("/api/admin/social-links");
export const createSocialLink = ({ key, label, href, isActive }) => api.post("/api/admin/social-links", { key, label, href, isActive });
/** `key` tidak bisa diubah (422 bila dikirim). */
export const updateSocialLink = (id, { label, href, isActive }) => api.put(`/api/admin/social-links/${id}`, { label, href, isActive });
export const deleteSocialLink = (id) => api.delete(`/api/admin/social-links/${id}`);
